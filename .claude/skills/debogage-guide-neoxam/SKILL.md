---
name: debogage-guide-neoxam
description: A utiliser des qu'un bug est signale sur TextGen Hub SANS cause connue : stack trace obscure, comportement intermittent, "ca plante parfois", "je ne sais pas pourquoi ca echoue", symptome flou. Impose une methode stricte de diagnostic en 3 temps (hypotheses multiples, confirmation par instrumentation reelle, test discriminant) avant tout correctif. Distinct de revue-code-neoxam (relecture de code sans bug signale) et a ne pas utiliser si la cause du bug est deja evidente a la lecture (typo, import manquant...) - dans ce cas corriger directement apres validation. Verifie systematiquement si le bug correspond a un des bugs pedagogiques deja references dans CLAUDE.md avant de traiter quoi que ce soit.
---

# Diagnostic de bug — TextGen Hub

## Quand ce skill s'applique
Uniquement quand un bug est signale sans cause identifiee : erreur intermittente, stack trace, comportement inattendu dont l'origine n'est pas evidente a la lecture du code. Si la cause saute aux yeux (typo, import manquant, faute de frappe visible), ce skill est inutile — corrige directement apres validation de l'utilisatrice. Si la demande est une relecture de code sans bug signale, utilise `revue-code-neoxam` a la place.

## Etape 0 — Bug pedagogique deja connu ?
Avant toute hypothese, lis la "Carte des bugs et defauts intentionnels" dans le `CLAUDE.md` a la racine du depot et compare le fichier/symptome signale a ce tableau.

- **Correspondance trouvee** : dis-le explicitement a l'utilisatrice (ex. "Ce bug ressemble au bug pedagogique #X, reserve au module '<module>'") et demande-lui confirmation qu'on est bien arrive a ce module de formation avant de continuer. Ne traite jamais ce cas comme un bug "nouveau" et ne propose aucun correctif silencieux.
- **Aucune correspondance** : poursuis normalement avec la methode ci-dessous.

## Recherche prealable — issues GitHub similaires (si MCP GitHub connecte)
Avant de formuler tes propres hypotheses, utilise `mcp__github__search_issues` (ou `list_issues`) pour verifier si un bug similaire a deja ete signale sur ce depot. Cherche par mots-cles du symptome et par fichier concerne. Si une issue pertinente existe, appuie-toi dessus pour affiner ou completer tes hypotheses plutot que repartir de zero, et mentionne-la a l'utilisatrice. Si aucun serveur MCP GitHub n'est connecte, ou si la recherche ne remonte rien, indique-le brievement et poursuis sans bloquer le diagnostic.

## Methode en 3 temps (ordre obligatoire)

### 1. Hypotheses multiples, avant tout correctif
Formule au moins deux ou trois hypotheses distinctes et plausibles sur la cause du bug, en t'appuyant sur le symptome decrit, la lecture du code et les issues trouvees le cas echeant. Presente-les toutes a l'utilisatrice avant d'en privilegier une seule. Ne saute jamais directement a une correction, meme si une hypothese te parait evidente : une intuition non verifiee peut etre fausse, et corriger au hasard masque souvent le vrai probleme au lieu de le resoudre.

### 2. Confirmation par instrumentation reelle, jamais par deduction
Choisis l'hypothese la plus probable et confirme-la (ou infirme-la) par une observation reelle et reproductible — jamais seulement par relecture ou raisonnement sur le code. La deduction peut aider a prioriser les hypotheses de l'etape 1, mais ne peut jamais servir de preuve finale : elle ne montre pas ce qui se passe reellement a l'execution.

Moyens d'instrumentation a privilegier sur ce depot : ajoute des logs cibles ou un test minimal qui isole le comportement suspect, puis execute la suite de tests correspondante et lis le resultat reel avant de conclure — voir `reference.md` pour la syntaxe exacte par langage.

Si aucune hypothese ne se confirme, retourne a l'etape 1 et formule-en de nouvelles — ne force jamais une conclusion sur une observation ambigue.

### 3. Test discriminant
Une fois l'hypothese confirmee, ecris ou identifie un test qui isole specifiquement la cause confirmee : un test qui aurait echoue avant correction, et qui echouerait encore si l'une des causes ecartees a l'etape 1 etait en jeu a la place. Un test qui verifie seulement "ca marche maintenant" ne suffit pas — il doit demontrer que c'est bien CETTE cause, et pas une autre, qui est responsable du symptome.

## Garde-fou principal
Ne propose jamais de correctif tant que l'hypothese n'a pas ete confirmee par instrumentation reelle (etape 2). Une hypothese plausible, meme partagee par l'utilisatrice, reste une hypothese tant qu'elle n'a pas ete observee en execution.

## Pour la restitution a l'utilisatrice
L'utilisatrice est formatrice, pas developpeuse experte. A chaque etape, explique en une ou deux phrases simples ce que tu fais et pourquoi (ex. "je verifie X en executant Y, pour confirmer que Z est bien la cause") plutot que du jargon condense. Garde le detail technique (logs, code, sortie brute des tests) disponible mais ne le mets pas en avant sans qu'elle le demande.
