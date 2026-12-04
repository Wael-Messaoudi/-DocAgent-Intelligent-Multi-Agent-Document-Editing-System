# Architecture de DocAgent

## Vue d'ensemble

DocAgent est composé de deux applications indépendantes :

- un **frontend React** (interface de travail + widget intégrable) ;
- un **backend FastAPI** qui héberge l'orchestrateur, les agents et les services (diff, export, parsing, sessions).

Le backend est la seule brique qui parle au LLM. Le frontend ne contient aucune logique d'IA.

Le schéma complet est dans [`architecture.svg`](architecture.svg) (exportable en PNG depuis un navigateur).

```mermaid
flowchart TB
    subgraph Client
        UI[Interface React<br/>Document · Modifications · Chat · Résultats]
        W[DocAgentWidget<br/>intégré au projet principal]
    end

    subgraph Backend["Backend FastAPI"]
        API[Routes REST]
        ORC{Orchestrateur}
        AN[Agent Analyse]
        CO[Agent Correction]
        VE[Agent Vérification]
        ST[Agent Structuration]
        RE[Agent Recherche]
        SVC[Services : LLM · Diff · Export · Parser · RAG · Sessions]
    end

    LLM[(LLM : Gemini / OpenAI / Mistral / Ollama)]

    UI --> API
    W --> API
    API --> ORC
    ORC --> AN & CO & VE & ST & RE
    AN & CO & VE & ST & RE --> SVC
    SVC --> LLM
```

## Flux d'une demande en langage naturel

```mermaid
sequenceDiagram
    actor U as Utilisateur
    participant F as Frontend
    participant B as API /api/chat
    participant O as Orchestrateur
    participant C as Agent Correction
    participant L as LLM
    participant D as Diff Service

    U->>F: « Corrige seulement l'introduction »
    F->>B: POST /api/chat {document_id, message, history}
    B->>O: chat(session, message)
    O->>L: classification de l'intention
    L-->>O: {intent: "correct", scope_instruction: "..."}
    O->>C: run(text, scope_instruction)
    C->>L: texte + consigne
    L-->>C: {changes: [{original, proposed, reason}]}
    C->>D: locate_changes(text, changes)
    D-->>C: modifications valides + positions + diff mot à mot
    C-->>O: Change[]
    O-->>B: ChatResponse {agent, reply, changes}
    B-->>F: JSON
    F-->>U: vue avant / après (accepter / refuser)
```

## Rôle de chaque agent

| Agent | Fichier | Entrée | Sortie |
|---|---|---|---|
| Orchestrateur | `agents/orchestrator.py` | message + historique | `IntentDecision` → appelle l'agent adapté |
| Analyse | `agents/analysis_agent.py` | texte | `DocumentAnalysis` |
| Correction | `agents/correction_agent.py` | texte + consigne | `Change[]` |
| Vérification | `agents/verification_agent.py` | texte | `IssuesReport` |
| Structuration | `agents/structuring_agent.py` | texte (+ consigne) | `StructuredSummary` ou `StructuredDocument` |
| Recherche | `agents/research_agent.py` | question + passages | `ResearchAnswer` |

Chaque agent hérite de `BaseAgent`, charge son prompt depuis `app/prompts/*.md` et renvoie un **JSON validé** par un modèle Pydantic (`schemas/`).

## Fiabilité

1. **Sortie structurée** : le schéma JSON du modèle Pydantic est ajouté au prompt ; la réponse est extraite et validée. En cas d'échec, une relance est faite avec le message d'erreur.
2. **Anti-hallucination des corrections** : `diff_service.locate_changes` ne garde que les modifications dont le texte `original` existe réellement dans le document, sans chevauchement. Les autres sont écartées.
3. **Contrôle humain** : aucune modification n'est appliquée sans statut `accepted`. `apply_changes` n'applique que celles-là, de la fin vers le début du texte pour conserver les positions.
4. **Erreurs LLM** : toute erreur (quota, réseau, clé invalide, sortie invalide) devient une `LLMError`, renvoyée au client en HTTP 502 avec un message lisible.

## Sessions et données

- Un document = une **session en mémoire** (`services/store.py`), identifiée par un id aléatoire de 12 caractères.
- Contenu d'une session : texte courant, texte d'origine, modifications proposées, dernier rapport de cohérence, dernière analyse, dernière synthèse.
- Expiration automatique après `SESSION_TTL_MINUTES` d'inactivité ; suppression immédiate via `DELETE /api/documents/{id}`.
- Aucun fichier ni base de données : rien n'est écrit sur disque.

## Cycle de vie des modifications

```
correct → [pending] → decide → [accepted | rejected] → apply → texte mis à jour
                                                         └→ liste des modifications vidée
```

Après `apply`, les positions du texte ont changé : les modifications restantes seraient invalides, elles sont donc supprimées. L'analyse, la synthèse et le rapport de cohérence sont également invalidés.

## Ajouter un nouvel agent

1. Créer `backend/app/prompts/mon_agent.md`.
2. Créer le schéma de sortie dans `backend/app/schemas/`.
3. Créer `backend/app/agents/mon_agent.py` (hérite de `BaseAgent`).
4. L'instancier dans `Orchestrator.__init__`, ajouter une méthode d'action et une branche dans `chat()`.
5. Ajouter la valeur d'intention dans `IntentDecision` et la décrire dans `prompts/orchestrator.md`.
6. Exposer une route dans `api/routes_analysis.py` si besoin, puis un bouton dans `Workspace.jsx`.

## Limites techniques

- Sessions en mémoire : un seul processus (pas de montée en charge horizontale sans stockage partagé).
- Pas de découpage automatique des documents très longs (limite `MAX_CHARS`).
- Pas d'OCR pour les PDF scannés.
