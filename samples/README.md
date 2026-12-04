# Documents de démonstration

Trois documents réalistes, volontairement imparfaits, pour la démo de DocAgent.
Chacun contient des défauts connus : ils permettent de vérifier que l'assistant les détecte.

| Fichier | Format | Défauts attendus |
|---|---|---|
| `rapport_avec_erreurs.txt` | TXT | Fautes (« numerique », « nous avont », « ce sont investis »...) · **120 vs 150 participants** (et le détail fait 110) · **budget « respecté »** alors que dépenses (6200) > ressources (5500) · pas de conclusion · responsable non précisé |
| `compte_rendu_incoherent.docx` | Word | **Date incohérente** (rapport « une semaine après » mais le 3 avril) · membre à la fois **présent et absent** · **solution A choisie puis solution B retenue** · **total du budget faux** (8500 au lieu de 9000) · action sans responsable ni échéance |
| `fiche_incomplete.pdf` | PDF | **Champs vides** (date, lieu, tarif, contact) · **nombre de places contradictoire** (50 / 30) · fautes de frappe |

## Scénario conseillé pour la démo

1. Importer `compte_rendu_incoherent.docx` (montre l'import Word).
2. **Vérifier** : la contradiction A/B et le total de budget doivent apparaître en gravité haute.
3. **Corriger** puis passer en revue le diff avant/après.
4. Importer `fiche_incomplete.pdf` → **Structurer** : les champs vides sont marqués `[À COMPLÉTER]`.
5. **Exporter** en Word ou PDF.
