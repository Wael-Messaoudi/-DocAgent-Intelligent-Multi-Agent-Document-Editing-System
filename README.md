# 📄 DocAgent — Assistant documentaire multi-agents

> Projet réalisé pour la **Nuit de l'Info** — défi *DocAgent : Intelligent Multi-Agent Document Editing System* (Quicky Prime).

DocAgent est une fonctionnalité intelligente qui **analyse, corrige, vérifie et structure** les contenus documentaires d'une application web (rapports, comptes rendus, fiches, formulaires...).

Elle fonctionne de manière autonome et peut s'intégrer dans n'importe quel projet web grâce à une API REST et un widget React.

---

## ✨ Fonctionnalités

| Besoin du défi | Ce que fait DocAgent |
|---|---|
| Soumettre / importer un document | Texte collé ou fichier **TXT, MD, PDF, DOCX** (glisser-déposer) |
| Analyser le contenu | Type de document, langue, ton, sections, entités (dates, montants, noms) |
| Interagir en langage naturel | Chat : « corrige seulement l'introduction », « rends le ton plus formel »... |
| Corrections / reformulations ciblées | Modifications proposées passage par passage, avec justification |
| Détecter incohérences et manques | Contradictions, incohérences, informations manquantes, ambiguïtés et score de cohérence |
| Synthèse structurée | Résumé exécutif, points clés, données clés, actions, questions ouvertes |
| Visualiser avant de valider | Vue **avant / après**, accepter / refuser chaque modification |
| Exporter | Word, PDF, Markdown, JSON (avec analyses), texte |

---

## 🏗️ Architecture

```mermaid
flowchart LR
    U[Utilisateur] --> F[Frontend React]
    F -->|REST /api| B[Backend FastAPI]
    B --> O{Orchestrateur}
    O --> A1[Agent Analyse]
    O --> A2[Agent Correction]
    O --> A3[Agent Vérification]
    O --> A4[Agent Structuration]
    O --> A5[Agent Recherche / RAG]
    A1 & A2 & A3 & A4 & A5 --> L[(LLM : Gemini / OpenAI / Mistral / Ollama)]
    A2 --> D[Diff Service]
    B --> S[(Sessions en mémoire)]
    B --> X[Export : DOCX · PDF · MD · JSON]
```

### Les agents

| Agent | Rôle | Sortie (JSON validé par Pydantic) |
|---|---|---|
| **Orchestrateur** | Comprend la demande en langage naturel et choisit l'agent | `IntentDecision` |
| **Analyse** | Structure, type, entités clés | `DocumentAnalysis` |
| **Correction** | Fautes, reformulation, simplification, portée ciblée | `Change[]` (original → proposé) |
| **Vérification** | Contradictions, incohérences, informations manquantes | `IssuesReport` |
| **Structuration** | Synthèse et document réorganisé | `StructuredSummary` / `StructuredDocument` |
| **Recherche** | Répond à partir de passages du document (RAG) | `ResearchAnswer` |

### Choix techniques justifiés

- **Orchestration maison (sans framework d'agents)** : un routeur et des agents spécialisés. Plus léger, plus facile à expliquer et à déboguer.
- **Sorties structurées (JSON + Pydantic)** : chaque agent renvoie un schéma validé, avec une relance automatique si la sortie est invalide.
- **Anti-hallucination sur les corrections** : une modification n'est retenue que si le passage original existe réellement dans le texte (`diff_service.locate_changes`).
- **Humain dans la boucle** : rien n'est appliqué sans validation explicite (accepter / refuser).
- **Fournisseur LLM interchangeable** : un seul point d'accès (`llm_client.py`), changement via `LLM_PROVIDER`.

---

## 🧰 Technologies

- **Backend** : Python 3.12, FastAPI, Pydantic v2, pypdf, python-docx, ReportLab
- **LLM** : Gemini (par défaut) ou API compatible OpenAI (OpenAI, Mistral, Ollama)
- **RAG** : recherche par mots-clés par défaut ; ChromaDB en option (`USE_CHROMADB=true`)
- **Frontend** : React 18, Vite, Zustand, CSS pur
- **Outils** : Git, GitHub, Docker, Docker Compose

---

## 📁 Structure du projet

```text
docagent/
├── backend/                 # API FastAPI + agents
│   └── app/
│       ├── api/             # Routes (documents, analyse, chat, modifications)
│       ├── agents/          # Orchestrateur + agents spécialisés
│       ├── prompts/         # Prompts des agents (Markdown)
│       ├── schemas/         # Modèles Pydantic (formats d'échange)
│       ├── services/        # LLM, parsing, diff, export, RAG, sessions
│       └── utils/
│
├── frontend/                # Interface React
│   └── src/
│       ├── components/      # Editor, chat, analysis, export, common
│       ├── hooks/
│       ├── store/
│       ├── services/
│       ├── pages/Workspace.jsx
│       └── integration/DocAgentWidget.jsx
│
├── docs/                    # Documentation complémentaire
├── samples/                 # Documents de démonstration
├── docker-compose.yml
├── .env.example
└── README.md
```

---

## 🚀 Installation

### Option 1 — Docker (le plus simple)

```bash
cp .env.example .env
```

Renseigner ensuite la variable `GEMINI_API_KEY` dans le fichier `.env`.

Lancer l'application :

```bash
docker compose up --build
```

L'application sera accessible aux adresses suivantes :

| Service | URL |
|---|---|
| Frontend | http://localhost:5173 |
| Backend | http://localhost:8000 |
| Documentation interactive | http://localhost:8000/docs |

### Option 2 — Sans Docker

**Backend**

```bash
cd backend

python -m venv .venv
```

Activer l'environnement virtuel :

```bash
# Windows PowerShell
.venv\Scripts\Activate.ps1

# Linux / macOS
source .venv/bin/activate
```

Installer les dépendances :

```bash
pip install -r requirements.txt
```

Configurer les variables d'environnement dans `.env`, puis démarrer le serveur :

```bash
uvicorn app.main:app --reload
```

**Frontend** (dans un second terminal)

```bash
cd frontend

npm install
npm run dev
```

Le frontend sera accessible sur :

http://localhost:5173

En local, le proxy Vite redirige `/api` vers `http://localhost:8000` : aucune configuration CORS supplémentaire n'est nécessaire.

### Variables d'environnement principales

| Variable | Description | Défaut |
|---|---|---|
| `LLM_PROVIDER` | `gemini` ou `openai` (compatible OpenAI/Mistral/Ollama) | `gemini` |
| `LLM_MODEL` | Nom du modèle utilisé | Selon configuration |
| `GEMINI_API_KEY` / `OPENAI_API_KEY` | Clé API du fournisseur choisi | — |
| `OPENAI_BASE_URL` | URL de l'API compatible OpenAI | `https://api.openai.com/v1` |
| `CORS_ORIGINS` | Origines autorisées (séparées par des virgules) | `http://localhost:5173` |
| `MAX_CHARS` | Taille maximale d'un document | `60000` |
| `SESSION_TTL_MINUTES` | Durée de vie des documents en mémoire | `60` |
| `USE_CHROMADB` | Active la recherche vectorielle | `false` |

---

## 🎬 Scénario de démonstration

### Test 1 — Compte rendu incohérent

Fichier : `compte_rendu_incoherent.docx`

1. Importer le document.
2. Cliquer sur **Vérifier**.
3. Détecter les décisions contradictoires.
4. Identifier le total du budget incorrect (8500 au lieu de 9000).
5. Détecter Rania à la fois présente et absente.
6. Identifier l'incohérence entre la date du rapport et la mention « une semaine après ».
7. Détecter une action sans responsable ni échéance.
8. Proposer une correction ciblée depuis un problème détecté.

### Test 2 — Fiche incomplète

Fichier : `fiche_incomplete.pdf`

1. Importer le PDF.
2. Cliquer sur **Structurer**.
3. Identifier les informations manquantes : date, lieu, tarif et contact.
4. Afficher les champs manquants avec la mention `[À COMPLÉTER]`.
5. Cliquer sur **Vérifier**.
6. Détecter la contradiction entre 50 places et 30 participants.

### Test 3 — Rapport contenant des erreurs

Fichier : `rapport_avec_erreurs.txt`

1. Importer le document.
2. Cliquer sur **Vérifier**.
3. Détecter les incohérences du nombre de participants (120, 150 et 110).
4. Identifier le problème budgétaire : dépenses de 6200 contre ressources de 5500.
5. Cliquer sur **Corriger**.
6. Visualiser les modifications proposées.
7. Accepter ou refuser chaque correction.
8. Appliquer les modifications acceptées.
9. Générer une synthèse.
10. Exporter le résultat en Word ou PDF.

---

## 🔌 API REST

Documentation interactive disponible sur :

`http://localhost:8000/docs`

| Méthode | Route | Description |
|---|---|---|
| POST | `/api/documents/text` | Créer un document depuis du texte |
| POST | `/api/documents/upload` | Importer un fichier (TXT, MD, PDF, DOCX) |
| GET | `/api/documents/{id}` | Récupérer le document courant |
| GET | `/api/documents/{id}/export?format=docx\|pdf\|md\|json\|txt` | Exporter le document |
| DELETE | `/api/documents/{id}` | Supprimer immédiatement les données |
| POST | `/api/analysis/{id}/analyze` | Analyse documentaire |
| POST | `/api/analysis/{id}/verify` | Vérification de cohérence |
| POST | `/api/analysis/{id}/correct` | Propositions de correction |
| POST | `/api/analysis/{id}/summary` | Synthèse structurée |
| POST | `/api/analysis/{id}/structure` | Document restructuré |
| POST | `/api/chat` | Demande en langage naturel (orchestrateur) |
| GET | `/api/changes/{id}` | Lister les modifications proposées |
| POST | `/api/changes/{id}/decide` | Accepter / refuser des modifications |
| POST | `/api/changes/{id}/accept-all` | Tout accepter |
| POST | `/api/changes/{id}/apply` | Appliquer les modifications acceptées |
| POST | `/api/changes/{id}/reset` | Revenir au texte d'origine |
| GET | `/api/health` | État du service |

---

## 🧩 Intégration dans le projet principal

DocAgent peut être intégré dans une application React grâce au composant `DocAgentWidget`.

**Exemple React :**

```jsx
import DocAgentWidget from "./integration/DocAgentWidget";

<DocAgentWidget
  apiUrl="http://localhost:8000"
  initialText={rapport}
  onApply={(texteFinal) => setRapport(texteFinal)}
/>
```

**Pour les autres technologies**, il est possible d'utiliser directement l'API REST :

1. Envoyer le contenu du projet via `POST /api/documents/text` et récupérer l'identifiant du document.
2. Appeler les routes `/verify`, `/correct`, `/summary` ou `/structure`.
3. Récupérer le document final et l'exporter dans le format souhaité.

Documentation complémentaire : `docs/integration.md`.

---

## 🔒 RGPD et AI Act

- **Aucune persistance** : les documents vivent uniquement en mémoire du serveur, avec expiration automatique (`SESSION_TTL_MINUTES`).
- **Droit à l'effacement immédiat** : bouton « Supprimer » et route `DELETE /api/documents/{id}`.
- **Protection des clés API** : le fichier `.env` est ignoré par Git.
- **Transparence** : les modifications proposées par l'IA sont visibles et justifiées avant validation ; l'utilisateur garde le contrôle final.
- **Souveraineté** : le fournisseur LLM est interchangeable ; un modèle local avec Ollama permet de ne pas envoyer les documents à un fournisseur cloud.
- **Point d'attention** : avec un LLM cloud, le contenu du document est transmis au fournisseur. Il ne faut pas y déposer de données sensibles sans accord adapté.

---

## ⚠️ Limites connues

- Les sessions sont stockées en mémoire : un redémarrage du serveur les efface.
- Les documents sont limités à `MAX_CHARS` caractères (60 000 par défaut).
- Les PDF scannés sous forme d'images ne sont pas lus : il n'y a pas d'OCR.
- L'export PDF gère les caractères latins, notamment les accents français, mais pas les alphabets non latins.
- Après « Appliquer », la liste des modifications est vidée : il faut relancer une correction pour obtenir de nouvelles propositions.
- La qualité de la détection des incohérences dépend du modèle LLM utilisé.

---

## 👥 Équipe

**Projet :** DocAgent — Intelligent Multi-Agent Document Editing System

**Événement :** La Nuit de l'Info

**Défi :** DocAgent — Quicky Prime

**Membres de l'équipe :**
- À compléter avec les noms et responsabilités des membres.

---

## 📜 Licence

À compléter selon la licence choisie pour le projet.

---

<p align="center">
  **DocAgent — Des documents plus intelligents, plus clairs et plus fiables grâce à l'IA.**
</p>
