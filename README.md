# Site du Club des Sports de La Tania

Site statique construit avec [Astro](https://astro.build).

## Voir le site sur son ordinateur

Il faut Node.js 24.

    npm install
    npm run dev

Ouvrir ensuite http://localhost:4321.

## Mettre à jour le site

Tout ce qui change se trouve dans ces fichiers. On peut les modifier directement sur github.com, avec l'icône crayon.

| Je veux changer | Fichier |
|---|---|
| Un partenaire | `src/data/partenaires.yaml`, et son logo dans `src/assets/partenaires` |
| Un événement | Un fichier par événement dans `src/content/evenements`, en copiant `_modele.md` |
| Le programme des vacances (page Planning) | `src/data/planning.yaml` |
| Le calendrier des compétitions (page Planning) | `src/data/competitions.yaml` |
| Les tests d'entrée, les entraîneurs, la section adultes | `src/data/saison.yaml` |
| L'adresse, le mail, les réseaux, les mentions légales | `src/data/club.yaml` |

Les réglages s'écrivent « oui » ou « non », et les dates sous la forme AAAA-MM-JJ.

En cas d'erreur (champ manquant, date impossible, logo introuvable), la construction s'arrête et indique le fichier et le champ à corriger. La version en ligne ne change pas. Pour vérifier avant de publier :

    npm run build

## Règles

- Ce dépôt deviendra public. N'y mettre aucune donnée d'adhérent, aucun tarif, RIB, contrat ou mot de passe.
- Les documents internes vont dans `docs/` ou `interne/`, deux dossiers ignorés par Git.
- Aucune photo où un athlète est reconnaissable, aucun nom d'athlète sans accord écrit.
