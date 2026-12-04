# Confidentialité, RGPD et AI Act

> Analyse indicative réalisée par l'équipe pour un projet de hackathon. Ce n'est pas un avis juridique ; la réglementation et ses dates d'application évoluent : à vérifier avant tout usage en production.

## 1. Données traitées

| Donnée | Où | Durée |
|---|---|---|
| Texte du document soumis | Mémoire du backend (session) | `SESSION_TTL_MINUTES` (60 min par défaut) après la dernière activité |
| Texte envoyé au LLM | Fournisseur LLM choisi | Selon les conditions du fournisseur |
| Clés API | Variables d'environnement serveur | Jamais dans Git (`.env` ignoré) |

Aucune base de données, aucun fichier persistant, aucun compte utilisateur, aucun cookie de suivi.

## 2. Principes RGPD appliqués

- **Minimisation** : seul le texte nécessaire au traitement est envoyé ; rien n'est collecté en plus.
- **Limitation de la conservation** : expiration automatique des sessions.
- **Droit à l'effacement** : bouton « Supprimer & nouveau » et route `DELETE /api/documents/{id}` (suppression immédiate).
- **Sécurité** : secrets hors du dépôt, CORS restreint aux origines déclarées, limites de taille (`MAX_UPLOAD_MB`, `MAX_CHARS`).
- **Pas de journalisation du contenu** : les logs techniques ne contiennent pas le texte des documents.

## 3. Point d'attention : le fournisseur LLM

Avec un LLM cloud, le contenu du document est transmis à un sous-traitant.

| Option | Implication |
|---|---|
| Gemini / OpenAI | Transfert de données hors UE possible ; vérifier les conditions et le contrat de traitement (DPA) ; **ne pas soumettre de données sensibles** |
| Mistral (API) | Fournisseur européen |
| **Ollama (modèle local)** | **Aucune donnée ne quitte le serveur** : `LLM_PROVIDER=openai` et `OPENAI_BASE_URL=http://localhost:11434/v1` |

Le changement de fournisseur ne demande aucune modification de code (`services/llm_client.py`).

## 4. AI Act (règlement européen sur l'IA)

Positionnement envisagé : assistant d'édition de documents, **hors des cas d'usage à haut risque** de l'annexe III (pas de décision sur des personnes, pas d'évaluation, pas de recrutement, etc.). Il relèverait plutôt du **risque limité**, avec des obligations de **transparence**.

Mesures prises, en cohérence avec cet esprit :

- **Transparence** : l'interface indique clairement que les propositions viennent d'agents IA (nom de l'agent affiché sur chaque réponse du chat).
- **Supervision humaine** : aucune modification n'est appliquée sans validation explicite de l'utilisateur ; tout est visible et justifié (champ « raison » sur chaque correction).
- **Traçabilité** : chaque correction montre le passage d'origine et la proposition ; il est possible de revenir au texte d'origine.
- **Robustesse** : sorties validées par schéma, passages inventés écartés automatiquement.
- **Limites annoncées** : le README documente les limites connues du système.

## 5. Recommandations avant un usage réel

1. Choisir un fournisseur offrant un DPA et un hébergement conforme (ou un modèle local).
2. Informer les utilisateurs que leur texte est traité par un modèle d'IA.
3. Interdire le dépôt de données sensibles (santé, données d'enfants, etc.) sans cadre adapté.
4. Ajouter une authentification et un chiffrement du transport (HTTPS, déjà fourni par Render / Vercel).
5. Faire valider le positionnement AI Act par un juriste si le produit sort du cadre du hackathon.
