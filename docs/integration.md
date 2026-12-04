# Intégrer DocAgent dans le projet principal

DocAgent est conçu pour être **indépendant du domaine fonctionnel** du projet : il traite du texte, d'où qu'il vienne. Trois modes d'intégration, du plus simple au plus flexible.

## Préalable : autoriser l'origine du projet principal

Le backend DocAgent doit accepter les appels venant du projet principal (CORS) :

```env
CORS_ORIGINS=https://mon-projet.vercel.app,http://localhost:3000
```

## Mode 1 — Widget React (projet principal en React)

1. Copier dans le projet principal :
   - `frontend/src/integration/DocAgentWidget.jsx`
   - `frontend/src/pages/Workspace.jsx`
   - les dossiers `components/`, `hooks/`, `store/`, `services/`, `utils/`, `styles/`
2. Ajouter la dépendance : `npm install zustand`.
3. Utiliser le widget :

```jsx
import DocAgentWidget from "./integration/DocAgentWidget";

function PageRapport() {
  const [rapport, setRapport] = useState("");

  return (
    <>
      <textarea value={rapport} onChange={(e) => setRapport(e.target.value)} />

      <DocAgentWidget
        apiUrl="https://docagent-api.onrender.com"
        initialText={rapport}
        onApply={(texteFinal) => setRapport(texteFinal)}
        label="✨ Améliorer avec DocAgent"
      />
    </>
  );
}
```

| Prop | Rôle |
|---|---|
| `apiUrl` | URL du backend DocAgent |
| `initialText` | Texte du projet à analyser (chargé automatiquement à l'ouverture) |
| `onApply(texte)` | Appelé quand l'utilisateur clique sur « Utiliser ce texte » |
| `label` | Texte du bouton flottant |

> Le CSS (`styles/global.css`) est global : vérifier qu'il n'entre pas en conflit avec celui du projet principal.

## Mode 2 — Appels REST (n'importe quelle technologie)

Séquence minimale :

```js
const API = "https://docagent-api.onrender.com";

// 1. Envoyer le contenu du projet
const doc = await fetch(`${API}/api/documents/text`, {
  method: "POST",
  headers: { "Content-Type": "application/json" },
  body: JSON.stringify({ text: contenuDuRapport, filename: "rapport.txt" }),
}).then((r) => r.json());

// 2. Vérifier la cohérence
const issues = await fetch(`${API}/api/analysis/${doc.id}/verify`, { method: "POST" }).then((r) => r.json());

// 3. Proposer des corrections, puis tout accepter et appliquer
await fetch(`${API}/api/analysis/${doc.id}/correct`, {
  method: "POST",
  headers: { "Content-Type": "application/json" },
  body: JSON.stringify({ instruction: "" }),
});
await fetch(`${API}/api/changes/${doc.id}/accept-all`, { method: "POST" });
const final = await fetch(`${API}/api/changes/${doc.id}/apply`, { method: "POST" }).then((r) => r.json());

// 4. Récupérer le rapport final
window.open(`${API}/api/documents/${doc.id}/export?format=pdf`);
```

Équivalent en ligne de commande :

```bash
curl -X POST http://localhost:8000/api/documents/text \
  -H "Content-Type: application/json" \
  -d '{"text": "Mon rapport...", "filename": "rapport.txt"}'

curl -X POST http://localhost:8000/api/analysis/<ID>/verify
```

## Mode 3 — iframe (solution de secours)

Si le projet principal ne peut ni utiliser React ni appeler l'API :

```html
<iframe src="https://docagent.vercel.app" style="width:100%;height:80vh;border:0"></iframe>
```

L'utilisateur colle son texte dans DocAgent. Ce mode ne transmet pas automatiquement le contenu du projet : à réserver au dépannage.

## Scénarios d'intégration à démontrer au jury

| Domaine du projet principal | Utilisation de DocAgent |
|---|---|
| Collecte de signalements / informations | Générer un **rapport structuré** à partir des données collectées |
| Formulaires et fiches descriptives | Détecter les **champs manquants** et les incohérences avant envoi |
| Comptes rendus, procès-verbaux | **Corriger** et harmoniser, puis exporter en Word / PDF |
| Contenus éditoriaux | **Simplifier** le texte pour le rendre accessible |

## Checklist avant la démo

- [ ] `CORS_ORIGINS` contient l'URL du projet principal déployé.
- [ ] Le backend DocAgent est réveillé (offre gratuite Render : première requête lente).
- [ ] Le bouton / widget est visible sur une page réelle du projet principal.
- [ ] Un texte réel du projet (pas un exemple) passe par DocAgent et revient dans le projet.
