# Feature : Rapport de synthèse réutilisable (texte brut)

## Contexte métier

L'application ne dispose aujourd'hui d'aucune fonction générique pour transformer une liste de lignes (libellé + montant) en un rapport de synthèse en texte brut, réutilisable depuis n'importe quel endroit du code.

Deux éléments existants s'en approchent mais ne conviennent pas comme base :

- `src/legacy/LegacyRenderer.ts` sait déjà produire ce type de texte (lignes `{label, amount}` → texte avec total), mais il s'agit du fichier volontairement marqué "God Class" (défaut intentionnel #6 du dépôt, réservé au module de formation Refactoring) : switch géant sur le type de rapport, calcul du total dupliqué dans chaque branche. Il ne doit être ni corrigé ni étendu tant que ce module n'est pas atteint.
- `src/services/report.service.ts` ne fait que grouper des transactions par jour (`groupByDay`/`totalForDay`) ; il ne produit aucun texte.

Il n'existe pas non plus de dossier `utils/`/`shared/` dans le dépôt : chaque service métier est un fichier autonome sous `src/services/`, exportant des fonctions pures importées directement où besoin (voir `src/app.ts`). La nouvelle fonctionnalité doit suivre ce même pattern pour rester cohérente avec le reste du code.

## Comportement attendu (Given / When / Then)

**Scénario 1 — Rapport avec plusieurs lignes**
- Given une liste de lignes structurées `{ label: string; amount: number }` non vide
- When on appelle la fonction de génération de rapport de synthèse avec cette liste
- Then elle retourne un total égal à la somme des montants, et un texte brut contenant un en-tête, une ligne par entrée au format `label: montant.toFixed(2) €`, et une ligne de pied `TOTAL: total.toFixed(2) €`

**Scénario 2 — Titre personnalisé**
- Given une liste de lignes et un titre fourni explicitement
- When on génère le rapport de synthèse
- Then l'en-tête du texte reprend ce titre (`=== <titre> ===`)

**Scénario 3 — Titre par défaut**
- Given une liste de lignes sans titre fourni
- When on génère le rapport de synthèse
- Then l'en-tête utilise un titre par défaut (`=== RAPPORT DE SYNTHÈSE ===`)

**Scénario 4 — Liste vide**
- Given une liste de lignes vide
- When on génère le rapport de synthèse
- Then le total retourné vaut 0, et le texte contient l'en-tête suivi directement de `TOTAL: 0.00 €`, sans erreur levée

## Contraintes techniques (stack, perfs, compat)

- Stack : TypeScript, cœur applicatif `src/` (pas de lien avec le module Java `java-batch/`)
- Fonction pure, sans effet de bord (pas de `console.log`, pas d'accès DB/HTTP) — condition pour rester facilement réutilisable et testable partout dans l'appli
- Aucune dépendance vers `src/legacy/LegacyRenderer.ts` (pas de couplage avec le fichier voué au refactoring)
- Format de sortie texte brut cohérent avec le style déjà utilisé dans le dépôt (montants formatés à 2 décimales suivis de `€`)
- Pas de contrainte de performance particulière (volumes de lignes attendus faibles, usage pédagogique)
- Compatibilité : suit les conventions TypeScript existantes du dépôt (types exportés, `rootDir: "src"`)

## Hors périmètre

- Aucune nouvelle route HTTP (décision validée avec l'utilisatrice) : la fonction est uniquement exportée et réutilisable par import direct, comme `template.service.ts` ou `invoice.service.ts`
- Aucune modification de `src/legacy/LegacyRenderer.ts` (bug/défaut intentionnel #6, réservé au module Refactoring)
- Aucune modification de `src/services/report.service.ts` (bug intentionnel #2, réservé au module Débogage avancé)
- Aucune modification de `src/app.ts`
- Pas de gestion de lignes non structurées (simples chaînes de texte sans montant) — hors périmètre de cette spec

## Critères d'acceptation (checklist testable)

- [ ] Une fonction `generateSummaryReport(lines, title?)` est exportée depuis un nouveau service dédié
- [ ] Avec une liste de plusieurs lignes, le `total` retourné correspond exactement à la somme des montants
- [ ] Le texte généré contient une ligne par entrée au format `label: montant.toFixed(2) €`
- [ ] Le texte généré se termine par une ligne `TOTAL: total.toFixed(2) €`
- [ ] Avec un titre fourni, l'en-tête du texte reprend ce titre
- [ ] Sans titre fourni, l'en-tête utilise le titre par défaut `RAPPORT DE SYNTHÈSE`
- [ ] Avec une liste vide, le total vaut 0 et aucune erreur n'est levée
- [ ] La fonction ne produit aucun effet de bord (pas de log, pas d'accès DB/HTTP/fichier)
- [ ] `src/legacy/LegacyRenderer.ts` et `src/services/report.service.ts` restent inchangés
- [ ] Des tests Jest couvrent les 4 scénarios ci-dessus

## Fichiers concernés

- `src/services/summaryReport.service.ts` (nouveau) — implémentation de `generateSummaryReport`
- `tests/summaryReport.service.test.ts` (nouveau) — tests Jest sur le modèle de `tests/invoice.service.test.ts`
