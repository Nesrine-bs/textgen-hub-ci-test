# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Ce que ce dépôt est

TextGen Hub est une application **pédagogique** (fictive, calquée sur un contexte type NEoXam) utilisée pour la formation Claude Code d'une équipe technique. Ce n'est pas un produit réel : c'est un petit service de génération de texte automatique (rapports, factures, notifications) avec un module de traitement par lot en Java.

**Le dépôt contient des bugs et défauts de conception intentionnels, chacun réservé à un module précis de la formation. Ne corrige aucun bug tant que la formatrice ne t'indique pas explicitement qu'on est arrivé au module correspondant.** Si l'utilisatrice te demande d'analyser, d'expliquer ou de déboguer un fichier qui contient un bug connu, tu peux discuter du symptôme mais garde à l'esprit que la correction est probablement l'objectif d'un exercice à venir — vérifie auprès d'elle avant de corriger.

### Carte des bugs et défauts intentionnels

| # | Fichier | Langage | Nature | Module dédié |
|---|---|---|---|---|
| 1 | `src/services/auth.service.ts` | TS | `login` régénère un salt aléatoire à chaque tentative au lieu de réutiliser celui stocké → le hash ne correspond jamais, connexion toujours refusée | Débogage avancé |
| 2 | `src/services/report.service.ts` | TS | `groupByDay` utilise `toLocaleDateString()` sur des timestamps UTC → sensible au fuseau horaire du serveur | Débogage avancé |
| 3 | `src/async/jobQueue.ts` | TS | Race condition classique lire-puis-écrire sur `processedCount` dans `processOrder`, exposée par `Promise.all` dans `processAll` | Débogage avancé |
| 4 | `src/db/batchTransferService.ts` | TS | Deadlock SQL : deux transferts concurrents en sens opposé se verrouillent mutuellement (timeout de connexion volontairement court) | Débogage avancé |
| 5 | `java-batch/.../BatchReportService.java` | Java | `aggregateTotal()` cumule des montants en `double` → dérive d'arrondi sur de grands volumes | Débogage avancé (volet Java) |
| 6 | `src/legacy/LegacyRenderer.ts` | TS | God Class — switch géant sur le type de rapport, calcul de total dupliqué dans chaque branche | Refactoring |
| 7 | `src/services/invoice.service.ts` | TS | Couverture de tests quasi nulle (seule `calculateTTC` est testée) | Revue de code & tests |

La numérotation ci-dessus est volontairement indépendante des jours/labs du programme.

## Commandes courantes

Cœur applicatif TypeScript (racine du dépôt) :

```bash
npm install
npm run dev             # démarre le serveur sur :3000 (ts-node, pas de build)
npm run build           # compile vers dist/ (tsc)
npm start               # lance la version compilée (dist/server.js)
npm test                # suite Jest (tests/*.test.ts)
npm test -- <pattern>   # lance un sous-ensemble de tests (nom de fichier ou -t "nom du test")
npm run test:coverage   # Jest avec rapport de couverture
npm run test:e2e        # Playwright (voir playwright.config.ts — démarre npm run dev automatiquement)
```

Module batch Java (`java-batch/`) :

```bash
cd java-batch
mvn test                 # suite JUnit 5
mvn test -Dtest=BatchReportServiceTest   # une seule classe de test
```

## Architecture

Deux runtimes indépendants dans un seul dépôt, pas de monorepo tooling partagé :

- **`src/`** — cœur TypeScript : serveur Express (`src/server.ts` → `src/app.ts`), servi avec `better-sqlite3` en base embarquée. `initDb()` (`src/db.ts`) **recrée la base de données à chaque démarrage** (fichier `data.db` supprimé puis reconstruit avec deux comptes de test `Alice`/`Bob`) — comportement voulu pour un contexte de formation, ne pas s'appuyer sur la persistance entre redémarrages.
- **`java-batch/`** — module Java 17 / Maven autonome (aucun lien de build avec le TS), simule un traitement par lot de rapports.

Le point d'entrée HTTP est `createApp()` dans `src/app.ts`, qui assemble les routes et branche les services de `src/services/`. Routes exposées :

- `POST /api/login` → `auth.service.login`
- `POST /api/templates/render` → `template.service.generate` (moteur de templates `{{variable}}`, cœur métier de génération de texte)
- `GET /api/reports/:type` → `legacy/LegacyRenderer.generate`
- `GET /api/invoices/demo` → `invoice.service.calculateTTC`

`src/db/batchTransferService.ts` et `src/async/jobQueue.ts` ne sont pas branchés à des routes HTTP — ce sont des modules autonomes destinés à être exercés directement (tests, scripts) dans les ateliers de débogage concurrentiel.

Le compte de démo `demo`/`password123` (créé dans `app.ts` au démarrage) échoue à se connecter tant que le Bug #1 n'est pas corrigé — c'est volontaire, pas une régression à signaler.

`tsconfig.json` a `rootDir: "src"` et exclut `tests`/`e2e`/`dist` — la compilation (`tsc`) ne couvre que le code applicatif, pas les tests.

## Conventions de code

- **Java — données financières** : tout montant, TVA ou total doit être manipulé avec `BigDecimal`, jamais avec `double`, pour éviter les erreurs d'arrondi. Le bug #5 (`BatchReportService.aggregateTotal()`) illustre précisément ce problème et reste volontairement non corrigé tant que le module de débogage correspondant n'a pas été atteint.
