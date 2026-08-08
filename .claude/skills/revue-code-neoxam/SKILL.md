---
name: revue-code-neoxam
description: a utiliser quand on demande une revue de code sur un fichier ou un module TypeScript/Java de ce depot (TextGen Hub), avant merge ou en autonomie. Distinct du skill code-review integre : celui-ci applique les conventions specifiques a ce depot. Couvre securite, performance, maintenabilite, style.
---

# Revue de code — TextGen Hub

## Methode
Audite le fichier fourni sur 4 angles : securite, performance, maintenabilite, style.
Pour chaque angle, un tableau avec les colonnes : Severite | Fichier:ligne | Constat | Recommandation.

## Echelle de severite (fixe, a respecter a chaque revue)
- Critique : faille exploitable ou perte de donnees possible
- Eleve : impact fonctionnel reel mais non exploitable immediatement
- Moyen : dette technique a traiter avant merge
- Faible : amelioration facultative

## Garde-fou
Ce skill audite en LECTURE SEULE. Ne jamais modifier de fichier sans validation explicite de l'utilisateur.

## Bugs intentionnels du depot
Avant de signaler un defaut, verifier CLAUDE.md. Ce depot contient des bugs pedagogiques volontaires reserves a des modules de formation specifiques. Si un defaut correspond a un bug deja liste, le signaler comme "bug pedagogique connu, non a corriger sans validation explicite" plutot que comme un defaut a corriger immediatement.

## Enrichissement outille
Avant de produire la revue, lance npm audit --json sur le projet et integre les vulnerabilites reellement detectees dans la section Securite. Si npm audit echoue ou ne trouve rien, indique-le explicitement plutot que de l'omettre.

## Criteres detailles
Voir reference.md pour la liste complete des points a verifier par angle.

## Enrichissement MCP (optionnel, si serveur GitHub connecte)
Si un serveur MCP GitHub est disponible (mcp__github__*), verifie s'il existe des
issues ou Pull Requests deja ouvertes en lien avec le fichier audite, et mentionne-les
dans la synthese finale. Si aucun serveur MCP n'est connecte, ignore cette section
sans le signaler comme un manque.