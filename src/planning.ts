// Groupes du club et calcul des jours, partagés par le contrôle des contenus et la page Planning.
export const groupes = ['U8/U10', 'U12', 'U14', 'U16', 'U18/U21'] as const;
export type Groupe = (typeof groupes)[number];

/** Liste des jours AAAA-MM-JJ, bornes comprises. */
export function joursEntre(debut: string, fin: string) {
  const jours: string[] = [];
  for (let t = Date.parse(debut); t <= Date.parse(fin); t += 86_400_000) {
    jours.push(new Date(t).toISOString().slice(0, 10));
  }
  return jours;
}
