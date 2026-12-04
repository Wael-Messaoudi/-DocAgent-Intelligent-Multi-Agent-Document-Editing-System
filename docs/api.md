# Documentation de l'API

Base URL locale : `http://localhost:8000` · Swagger interactif : `/docs`

Toutes les routes travaillent sur un **document** identifié par son `id` (voir `POST /api/documents/text`).
Les erreurs ont la forme `{"detail": "message"}` : 400 (entrée invalide), 404 (document inconnu ou session expirée), 413 (trop volumineux), 502 (erreur LLM).

---

## Documents

### `POST /api/documents/text`
```json
// requête
{ "text": "Compte rendu de réunion...", "filename": "compte-rendu.txt" }

// réponse
{ "id": "a1b2c3d4e5f6", "filename": "compte-rendu.txt", "text": "...", "word_count": 182, "char_count": 1204 }
```

### `POST /api/documents/upload`
`multipart/form-data`, champ `file` (`.txt`, `.md`, `.pdf`, `.docx`). Même réponse que ci-dessus.

### `GET /api/documents/{id}`
Retourne le document courant (texte à jour après `apply`).

### `GET /api/documents/{id}/export?format=docx`
Formats : `docx`, `pdf`, `md`, `json`, `txt`. Retourne le fichier en téléchargement.
Le format `json` contient `text` + `analysis`, `issues`, `summary` (si disponibles).

### `DELETE /api/documents/{id}`
Supprime immédiatement les données. Réponse `204`.

---

## Agents

### `POST /api/analysis/{id}/analyze`
```json
{
  "doc_type": "compte rendu de réunion",
  "language": "français",
  "title": "Projet Plateforme Citoyenne",
  "main_topic": "Cadrage du projet et décisions techniques",
  "tone": "neutre",
  "sections": [{ "title": "Budget", "summary": "Répartition du budget du projet." }],
  "entities": [{ "type": "montant", "value": "5000 euros" }],
  "quality_notes": ["Plusieurs fautes d'orthographe", "Dates incohérentes"]
}
```

### `POST /api/analysis/{id}/verify`
```json
{
  "consistency_score": 45,
  "verdict": "Le document contient plusieurs contradictions bloquantes.",
  "issues": [
    {
      "id": "i1",
      "type": "contradiction",
      "severity": "high",
      "excerpt": "budget total ... 5000 euros … budget de 8000 euros",
      "description": "Deux montants différents sont annoncés pour le même budget.",
      "suggestion": "Confirmer le montant validé et harmoniser le document."
    }
  ]
}
```
`type` : `contradiction` · `inconsistency` · `missing_info` · `ambiguity` — `severity` : `high` · `medium` · `low`.

### `POST /api/analysis/{id}/correct`
```json
// requête (instruction facultative)
{ "instruction": "Corrige uniquement l'introduction, ton formel" }

// réponse
[
  {
    "id": "c1",
    "category": "spelling",
    "original": "developper",
    "proposed": "développer",
    "reason": "Accent manquant",
    "status": "pending",
    "start": 112,
    "diff": [
      { "op": "delete", "text": "developper" },
      { "op": "insert", "text": "développer" }
    ]
  }
]
```
`category` : `spelling` · `grammar` · `style` · `simplification` · `structure`.

### `POST /api/analysis/{id}/summary`
```json
{
  "title": "...",
  "executive_summary": "...",
  "key_points": ["..."],
  "sections": [{ "title": "...", "summary": "..." }],
  "key_data": [{ "type": "date", "value": "12 mars 2025" }],
  "action_items": ["..."],
  "open_questions": ["..."]
}
```

### `POST /api/analysis/{id}/structure`
```json
// requête (instruction facultative)
{ "instruction": "Présente sous forme de fiche" }

// réponse
{ "markdown": "# Titre\n## Section\n- point\n- [À COMPLÉTER]", "missing_fields": ["Date de l'événement"] }
```

---

## Chat en langage naturel

### `POST /api/chat`
```json
// requête
{
  "document_id": "a1b2c3d4e5f6",
  "message": "Quelles informations manquent ?",
  "history": [{ "role": "user", "content": "..." }, { "role": "assistant", "content": "..." }]
}

// réponse : un seul des champs de résultat est renseigné selon l'intention détectée
{
  "agent": "verification",
  "intent": "verify",
  "reply": "4 problème(s) détecté(s). Score de cohérence : 45/100.",
  "changes": [],
  "issues": { "...": "..." },
  "analysis": null,
  "summary": null,
  "structured": null
}
```
Intentions : `analyze` · `correct` · `verify` · `summarize` · `structure` · `research` · `chitchat`.

---

## Modifications (avant / après)

| Route | Corps | Effet |
|---|---|---|
| `GET /api/changes/{id}` | — | Liste les modifications en cours |
| `POST /api/changes/{id}/decide` | `{"decisions": [{"change_id": "c1", "status": "accepted"}]}` | Accepte / refuse (`accepted`, `rejected`, `pending`) |
| `POST /api/changes/{id}/accept-all` | — | Accepte toutes les modifications |
| `POST /api/changes/{id}/apply` | — | Applique les modifications **acceptées**, retourne le document mis à jour |
| `POST /api/changes/{id}/reset` | — | Revient au texte d'origine |

---

## Système

### `GET /api/health`
```json
{ "status": "ok", "provider": "gemini", "model": "gemini-3.5-flash-lite" }
```
