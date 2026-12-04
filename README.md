# 📄 DocAgent — Assistant documentaire multi-agents

> Projet réalisé pour la **Nuit de l'Info** — défi *DocAgent : Intelligent Multi-Agent Document Editing System* (Quicky Prime).

DocAgent est une fonctionnalité intelligente qui **analyse, corrige, vérifie et structure** les contenus documentaires d'une application web (rapports, comptes rendus, fiches, formulaires...). Elle fonctionne seule **et** s'intègre dans n'importe quel projet web grâce à une API REST et un widget React.

🔗 **Démo en ligne** : _à compléter_ · **API (Swagger)** : _à compléter_`/docs`

---

## ✨ Fonctionnalités

| Besoin du défi | Ce que fait DocAgent |
|---|---|
| Soumettre / importer un document | Texte collé ou fichier **TXT, MD, PDF, DOCX** (glisser-déposer) |
| Analyser le contenu | Type de document, langue, ton, sections, entités (dates, montants, noms) |
| Interagir en langage naturel | Chat : « corrige seulement l'introduction », « rends le ton plus formel »... |
| Corrections / reformulations ciblées | Modifications proposées passage par passage, avec justification |
| Détecter incohérences et manques | Contradictions, incohérences, informations manquantes, ambiguïtés + **score de cohérence** |
| Synthèse structurée | Résumé exécutif, points clés, données clés, actions, questions ouvertes |
| Visualiser avant de valider | Vue **avant / après** mot à mot, accepter / refuser chaque modification |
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
| **Vérification** | Contradictions, incohérences, infos manquantes | `IssuesReport` |
| **Structuration** | Synthèse et document réorganisé | `StructuredSummary` / `StructuredDocument` |
| **Recherche** | Répond à partir de passages du document (RAG) | `ResearchAnswer` |

### Choix techniques justifiés

- **Orchestration maison (sans framework d'agents)** : un routeur + des agents spécialisés. Plus léger, plus facile à expliquer et à déboguer qu'un framework lourd.
- **Sorties structurées (JSON + Pydantic)** : chaque agent renvoie un schéma validé, avec une relance automatique si la sortie est invalide.
- **Anti-hallucination sur les corrections** : une modification n'est retenue que si le passage « original » existe réellement dans le texte (`diff_service.locate_changes`). Sinon elle est écartée.
- **Humain dans la boucle** : rien n'est appliqué sans validation explicite (accepter / refuser).
- **Fournisseur LLM interchangeable** : un seul point d'accès (`llm_client.py`), changement via `LLM_PROVIDER`.

---

## 🧰 Technologies

- **Backend** : Python 3.12, FastAPI, Pydantic v2, pypdf, python-docx, ReportLab
- **LLM** : Gemini (par défaut) ou API compatible OpenAI (OpenAI, Mistral, Ollama)
- **RAG** : recherche par mots-clés par défaut ; ChromaDB en option (`USE_CHROMADB=true`)
- **Frontend** : React 18, Vite, Zustand, CSS pur
- **Déploiement** : Docker / Docker Compose, Render (backend), Vercel (frontend)

---

## 📁 Structure du projet

```
docagent/
├── backend/                 # API FastAPI + agents
│   └── app/
│       ├── api/             # Routes (documents, analyse, chat, modifications)
│       ├── agents/          # Orchestrateur + agents spécialisés
│       ├── prompts/         # Prompts des agents (Markdown)
│       ├── schemas/         # Modèles Pydantic (formats d'échange)
│       ├── services/        # LLM, parsing, diff, export, RAG, sessions
│       └── utils/
├── frontend/                # Interface React
│   └── src/
│       ├── components/      # editor, chat, analysis, export, common
│       ├── hooks/ store/ services/
│       ├── pages/Workspace.jsx
│       └── integration/DocAgentWidget.jsx   # widget intégrable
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
cp .env.example .env        # puis renseigner GEMINI_API_KEY
docker compose up --build
```

- Frontend : http://localhost:5173
- Backend : http://localhost:8000 (doc interactive : http://localhost:8000/docs)

### Option 2 — Sans Docker

**Backend**
```bash
cd backend
python -m venv .venv
source .venv/bin/activate          # Windows : .venv\Scripts\activate
pip install -r requirements.txt
cp .env.example .env               # renseigner la clé API
uvicorn app.main:app --reload
```

**Frontend** (dans un second terminal)
```bash
cd frontend
npm install
npm run dev
```

> En local, le proxy Vite redirige `/api` vers `http://localhost:8000` : aucune configuration CORS nécessaire.

### Variables d'environnement principales

| Variable | Description | Défaut |
|---|---|---|
| `LLM_PROVIDER` | `gemini` ou `openai` (compatible OpenAI/Mistral/Ollama) | `gemini` |
| `LLM_MODEL` | Nom du modèle (à vérifier selon ton compte) | `gemini-3.5-flash-lite` |
| `GEMINI_API_KEY` / `OPENAI_API_KEY` | Clé API du fournisseur choisi | — |
| `OPENAI_BASE_URL` | URL de l'API compatible OpenAI | `https://api.openai.com/v1` |
| `CORS_ORIGINS` | Origines autorisées (virgules) | `http://localhost:5173` |
| `MAX_CHARS` | Taille maximale d'un document | `60000` |
| `SESSION_TTL_MINUTES` | Durée de vie des documents en mémoire | `60` |
| `USE_CHROMADB` | Active la recherche vectorielle | `false` |
| `VITE_API_URL` | URL du backend vue par le navigateur (production) | vide |

---

## 🎬 Scénario de démonstration

1. Cliquer sur **« ✨ Charger un exemple »** (compte rendu avec fautes, deux budgets contradictoires, une date impossible, des infos manquantes).
2. **Analyser** → type, sections, entités détectées.
3. **Vérifier** → contradiction de budget (5000 € / 8000 €), date du « 30 février », décision contradictoire sur la base de données, planning sans date de tests.
4. **Corriger** (ou dans le chat : *« corrige seulement l'introduction »*) → vue avant/après, accepter / refuser, **Appliquer**.
5. **Synthèse** et **Structurer** → résultat organisé, éléments manquants marqués `[À COMPLÉTER]`.
6. **Exporter** en Word ou PDF.

---

## 🔌 API REST

Documentation interactive : `/docs` (Swagger).

| Méthode | Route | Description |
|---|---|---|
| POST | `/api/documents/text` | Créer un document depuis du texte |
| POST | `/api/documents/upload` | Importer un fichier (TXT, MD, PDF, DOCX) |
| GET | `/api/documents/{id}` | Récupérer le document courant |
| GET | `/api/documents/{id}/export?format=docx\|pdf\|md\|json\|txt` | Exporter |
| DELETE | `/api/documents/{id}` | Supprimer immédiatement les données |
| POST | `/api/analysis/{id}/analyze` | Analyse documentaire |
| POST | `/api/analysis/{id}/verify` | Vérification de cohérence |
| POST | `/api/analysis/{id}/correct` | Propositions de correction (`{"instruction": "..."}`) |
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

**Cas React** — copier le dossier `frontend/src` (ou `DocAgentWidget.jsx` et ses dépendances) puis :

```jsx
import DocAgentWidget from "./integration/DocAgentWidget";

<DocAgentWidget
  apiUrl="https://docagent-api.onrender.com"
  initialText={rapport}                 // texte du projet à améliorer
  onApply={(texteFinal) => setRapport(texteFinal)}
/>
```

**Autre technologie** — appeler directement l'API (voir tableau ci-dessus) :
1. `POST /api/documents/text` avec le contenu du projet → récupérer l'`id`.
2. `POST /api/analysis/{id}/verify`, `/correct`, `/summary`...
3. `GET /api/documents/{id}/export?format=pdf` pour obtenir le rapport final.

Détails complémentaires : `docs/integration.md`.

---

## 🔒 RGPD et AI Act

- **Aucune persistance** : les documents vivent uniquement en mémoire du serveur, avec expiration automatique (`SESSION_TTL_MINUTES`).
- **Droit à l'effacement immédiat** : bouton « Supprimer » et route `DELETE /api/documents/{id}`.
- **Pas de clé ni de donnée personnelle dans Git** : `.env` est ignoré.
- **Transparence** : les modifications proposées par l'IA sont toujours **visibles et justifiées** avant validation ; l'utilisateur garde le contrôle final.
- **Souveraineté** : le fournisseur LLM est interchangeable ; un **modèle local (Ollama)** permet de ne jamais envoyer les documents à un tiers (`LLM_PROVIDER=openai`, `OPENAI_BASE_URL=http://localhost:11434/v1`).
- **Point d'attention** : avec un LLM cloud, le contenu du document est transmis au fournisseur. Ne pas y déposer de données sensibles sans accord adapté.

---

## ☁️ Déploiement

**Backend (Render)**
- Type : Web Service · Root directory : `backend`
- Build : `pip install -r requirements.txt`
- Start : `uvicorn app.main:app --host 0.0.0.0 --port $PORT`
- Variables : `LLM_PROVIDER`, `LLM_MODEL`, `GEMINI_API_KEY`, `CORS_ORIGINS=<URL du frontend>`

**Frontend (Vercel)**
- Root directory : `frontend` · Framework : Vite
- Variable : `VITE_API_URL=<URL du backend Render>`

> ⚠️ Sur l'offre gratuite de Render, le service s'endort après inactivité : le **réveiller avant la démo**.

---

## ⚠️ Limites connues

- Les sessions sont stockées en mémoire : un redémarrage du serveur les efface, et un déploiement multi-instances nécessiterait un stockage partagé (Redis, par exemple).
- Documents limités à `MAX_CHARS` caractères (60 000 par défaut) ; pas de découpage automatique des très longs documents.
- Les PDF scannés (images) ne sont pas lus : il n'y a pas d'OCR.
- L'export PDF gère les caractères latins (accents français inclus), pas les alphabets non latins.
- Après « Appliquer », la liste des modifications est vidée (les positions changent) : relancer une correction pour de nouvelles propositions.
- La qualité de la détection d'incohérences dépend du modèle LLM utilisé.

---

## 👥 Équipe

_À compléter : noms et rôles des membres._

## 📜 Licence

_À compléter._
