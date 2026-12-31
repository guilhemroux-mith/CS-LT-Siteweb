// Groupes du club et calcul des jours, partagés par le contrôle des contenus et la page Planning.
export const groupes = ['U8/U10', 'U12', 'U14', 'U16', 'U18/U21'] as const;
/** Catégories d'âge des compétitions. Un groupe du club en réunit une ou deux. */
export const categories = ['U8', 'U10', 'U12', 'U14', 'U16', 'U18', 'U21'] as const;
export type Groupe = (typeof groupes)[number];

/** Liste des jours AAAA-MM-JJ, bornes comprises. */
export function joursEntre(debut: string, fin: string) {
  const jours: string[] = [];
  for (let t = Date.parse(debut); t <= Date.parse(fin); t += 86_400_000) {
    jours.push(new Date(t).toISOString().slice(0, 10));
  }
  return jours;
}

// Règle de la FFS : pour la saison 2026-2027, les U12 sont nés en 2015 et 2016.
const etendue = { U8: 2, U10: 2, U12: 2, U14: 2, U16: 2, U18: 2, U21: 3 };

/** Âge atteint dans l'année où la saison commence. Exemple : « 10-11 ans ». */
export function ages(groupe: Groupe) {
  const cats = groupe.split('/') as (keyof typeof etendue)[];
  const max = Number(cats.at(-1)!.slice(1)) - 1;
  const min = Number(cats[0].slice(1)) - etendue[cats[0]];
  return `${min}-${max} ans`;
}

/** Années de naissance par catégorie, d'après le nom de la saison (« 2026-2027 »). */
export function naissances(groupe: Groupe, saison: string) {
  const annee = Number(saison.slice(0, 4));
  const liste = (groupe.split('/') as (keyof typeof etendue)[])
    .map((c) => {
      const derniere = annee - Number(c.slice(1)) + etendue[c];
      return `${groupe.includes('/') ? `${c} ` : ''}${derniere - etendue[c] + 1}-${derniere}`;
    })
    .join(', ');
  return `Années de naissance : ${liste}`;
}
