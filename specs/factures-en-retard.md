# Feature : Endpoint de listing des factures en retard

## Contexte métier

L'application expose aujourd'hui `GET /api/invoices/demo`, qui fabrique une seule facture à la volée sans aucune persistance. Il n'existe donc nulle part une véritable liste de factures dans laquelle chercher celles en retard.

`src/services/invoice.service.ts` contient déjà `isOverdue(invoice, today?)`, une fonction pure qui détermine si une facture est en retard (statut ni `paid` ni `cancelled`, et échéance dépassée). Cette fonction n'est aujourd'hui appelée nulle part et fait partie des fonctions non testées du fichier (couverture volontairement faible — défaut intentionnel #7 du dépôt, réservé au module de formation "Revue de code & tests"). Elle doit être réutilisée telle quelle, sans modification.

Il n'existe aujourd'hui aucune liste de factures nulle part, ni en base ni en mémoire. Décision validée avec l'utilisatrice : la nouvelle fonctionnalité s'appuie sur une **liste de factures en mémoire**, ajoutée directement dans `invoice.service.ts`, sur le modèle du tableau `users: User[]` déjà utilisé comme stockage simple dans `src/services/auth.service.ts` — pas de nouvelle table SQLite, pas de modification de `src/db.ts`.

## Comportement attendu (Given / When / Then)

**Scénario 1 — Facture non payée en retard**
- Given une facture de statut `sent` ou `draft` dont la date d'échéance (`dueDate`) est dans le passé
- When on appelle `GET /api/invoices/overdue`
- Then cette facture apparaît dans la liste retournée, enrichie de son montant TTC calculé

**Scénario 2 — Facture payée en retard exclue**
- Given une facture de statut `paid` dont la date d'échéance est dans le passé
- When on appelle `GET /api/invoices/overdue`
- Then cette facture n'apparaît pas dans la liste retournée

**Scénario 3 — Facture annulée en retard exclue**
- Given une facture de statut `cancelled` dont la date d'échéance est dans le passé
- When on appelle `GET /api/invoices/overdue`
- Then cette facture n'apparaît pas dans la liste retournée

**Scénario 4 — Facture à échéance future exclue**
- Given une facture de statut `sent` dont la date d'échéance est dans le futur
- When on appelle `GET /api/invoices/overdue`
- Then cette facture n'apparaît pas dans la liste retournée

**Scénario 5 — Aucune facture en retard**
- Given un jeu de factures en base dont aucune n'est en retard
- When on appelle `GET /api/invoices/overdue`
- Then l'endpoint retourne un tableau vide, sans erreur levée

## Contraintes techniques (stack, perfs, compat)

- Stack : TypeScript, cœur applicatif `src/` (Express) — aucun lien avec le module Java `java-batch/`
- Stockage en mémoire : un tableau `invoices: Invoice[]` de démo déclaré dans `invoice.service.ts`, sur le modèle du tableau `users: User[]` de `src/services/auth.service.ts` — pas de nouvelle table SQLite, pas de modification de `src/db.ts`
- La fonction de filtrage doit réutiliser `isOverdue()` telle qu'elle existe déjà dans `invoice.service.ts`, sans la modifier
- Réponse JSON de l'endpoint : tableau d'objets facture, chacun enrichi d'un champ `ttc` calculé via `calculateTTC` (déjà utilisée par `/api/invoices/demo`)
- Pas de contrainte de performance particulière (volumes attendus faibles, usage pédagogique)
- Compatibilité : suit les conventions TypeScript existantes du dépôt (types exportés, routes déclarées dans `createApp()`)

## Hors périmètre

- Aucune modification de `isOverdue`, `applyLatePenalty`, `canBeCancelled`, `nextStatus` (fonctions déjà existantes et non testées — défaut intentionnel #7, réservé au module "Revue de code & tests")
- Pas de tests ajoutés pour les fonctions existantes non testées ci-dessus — seule la nouvelle fonction de listing est testée
- Pas de pagination, tri personnalisé, ni filtrage additionnel (par date, par montant, etc.) sur l'endpoint
- Pas d'authentification/autorisation sur l'endpoint (cohérent avec les autres routes de démo actuelles, toutes ouvertes)
- Pas de route de création/modification/suppression de factures (l'endpoint est en lecture seule)

## Critères d'acceptation (checklist testable)

- [ ] Un tableau `invoices: Invoice[]` de démo est déclaré dans `invoice.service.ts`, couvrant tous les statuts et des échéances passées/futures
- [ ] Une fonction `listOverdueInvoices(today?: Date): Invoice[]` est exportée depuis `invoice.service.ts` et réutilise `isOverdue()`
- [ ] `GET /api/invoices/overdue` renvoie un tableau JSON contenant uniquement les factures en retard
- [ ] Chaque facture retournée inclut son montant TTC (`ttc`), calculé via `calculateTTC`
- [ ] Les factures `paid` ou `cancelled` à échéance passée sont exclues de la liste
- [ ] Les factures à échéance future sont exclues de la liste
- [ ] Quand aucune facture n'est en retard, l'endpoint renvoie un tableau vide sans erreur
- [ ] `isOverdue`, `applyLatePenalty`, `canBeCancelled`, `nextStatus` restent inchangées
- [ ] Des tests Jest couvrent les 5 scénarios ci-dessus, avec un `today` fixe passé en paramètre pour rester déterministes

## Fichiers concernés

- `src/services/invoice.service.ts` (modifié) — tableau `invoices` de démo en mémoire + nouvelle fonction `listOverdueInvoices`
- `src/app.ts` (modifié) — nouvelle route `GET /api/invoices/overdue`
- `tests/invoice.service.test.ts` (modifié) — tests Jest pour `listOverdueInvoices`
