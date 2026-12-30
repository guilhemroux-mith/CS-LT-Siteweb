// Dates des contenus : texte AAAA-MM-JJ, affiché en français.
const long = new Intl.DateTimeFormat('fr-FR', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' });
const versDate = (jour: string) => new Date(`${jour}T00:00:00Z`);

export const dateLongue = (jour: string) => long.format(versDate(jour));

export const periode = (debut: string, fin?: string) =>
  fin && fin !== debut ? long.formatRange(versDate(debut), versDate(fin)) : dateLongue(debut);
