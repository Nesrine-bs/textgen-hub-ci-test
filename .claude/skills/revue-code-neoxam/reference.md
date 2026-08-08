# Criteres detailles de revue — revue-code-neoxam

## Securite
- Validation des entrees (bornes, NaN, Infinity, valeurs negatives non voulues)
- Secrets en dur (mots de passe, tokens, cles API)
- Injection (SQL, commande, template)
- Authentification/autorisation sur les routes exposees
- Gestion des erreurs qui ne fuit pas d'information sensible

## Performance
- Complexite algorithmique (boucles imbriquees, recherches lineaires repetees)
- Requetes N+1 potentielles
- Chargement de donnees non pagine

## Maintenabilite
- Duplication de logique (DRY)
- Nombres magiques non nommes
- Complexite cyclomatique elevee
- Coherence entre le code et sa documentation (pas de commentaire obsolete)
- Chevauchement avec des skills deja existants (ex. skill code-review integre)

## Style
- Coherence avec les conventions du depot (voir CLAUDE.md)
- Nommage clair
- Pas de code mort ou commente