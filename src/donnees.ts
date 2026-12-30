// Accès aux contenus de src/data et src/content, partagé par toutes les pages.
import { getCollection, getEntry } from 'astro:content';

export const club = (await getEntry('club', 'club'))!.data;
export const saison = (await getEntry('saison', 'saison'))!.data;

const rang = { gold: 0, partenaire: 1, institutionnel: 2 };

/** Partenaires actifs, classés par niveau puis par ordre. */
export async function partenairesActifs() {
  const liste = await getCollection('partenaires', ({ data }) => data.actif);
  return liste.sort(
    (a, b) =>
      rang[a.data.niveau] - rang[b.data.niveau] || (a.data.ordre ?? 99) - (b.data.ordre ?? 99),
  );
}

/** Événements publiés, du plus proche au plus lointain. */
export async function evenementsPublies() {
  const liste = await getCollection('evenements', ({ data }) => data.publie);
  return liste.sort((a, b) => a.data.date_debut.localeCompare(b.data.date_debut));
}
