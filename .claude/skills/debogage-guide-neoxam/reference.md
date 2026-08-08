# Reference — debogage-guide-neoxam

## Commandes d'instrumentation par langage

### TypeScript (racine du depot)
Ajoute des logs cibles ou un test Jest minimal qui isole le comportement suspect, puis execute :

```bash
npm test -- <pattern>       # cible un fichier de test, ex : npm test -- invoice.service
npm test -- -t "nom du test"   # cible un test precis par son nom
```

`<pattern>` correspond au nom du fichier de test concerne (ex. `invoice.service` pour cibler `tests/invoice.service.test.ts`). Lis le resultat reel avant de conclure.

### Java (`java-batch/`)
Meme logique, a lancer depuis le dossier `java-batch/` :

```bash
mvn test -Dtest=<NomDeLaClasseDeTest>
```

## Categories de bugs deja rencontrees sur ce depot (Jour 3)

- **Fuseau horaire** — un calcul de date/heure depend implicitement du fuseau du serveur d'execution (ex. `toLocaleDateString()` sur un timestamp UTC).
- **Race conditions** — deux operations concurrentes lisent puis ecrivent une meme valeur partagee sans synchronisation, et l'ordre d'execution reel change le resultat.
- **Cumul en double** — des montants ou totaux accumules avec un type flottant (`double`) au lieu d'un type decimal exact, provoquant une derive d'arrondi sur de grands volumes.
- **Verrouillage concurrentiel (deadlock)** — deux transactions concurrentes verrouillent des ressources dans un ordre oppose et se bloquent mutuellement.
- **Regeneration incorrecte de valeurs stables** — une valeur censee rester stable entre deux appels (ex. un sel de hachage) est regeneree a chaque execution, cassant une comparaison qui devrait reussir.

## Questions a se poser avant une hypothese

- Le symptome est-il **reproductible a chaque fois**, ou **intermittent** ? Un comportement intermittent oriente vers une race condition, un ordre d'execution non deterministe ou une dependance a l'environnement (horloge, fuseau, charge).
- Le symptome est-il **lie a la charge ou a la concurrence** (plusieurs requetes/threads en parallele) plutot qu'a un appel isole ?
- Un **commit recent** coincide-t-il avec l'apparition du bug (`git log`, `git log -p <fichier>`) ? Un changement recent sur le fichier concerne ou ses dependances directes est une piste a verifier avant d'en chercher une plus lointaine.
