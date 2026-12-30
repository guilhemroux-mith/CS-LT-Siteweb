import { defineCollection } from 'astro:content';
import { z } from 'astro/zod';
import { file, glob } from 'astro/loaders';
import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { parse } from 'yaml';

// Ce fichier contrôle les contenus. Une erreur arrête la construction du site :
// la version en ligne reste alors inchangée.

const vide = (v: unknown) => (v === null || v === '' ? undefined : v);
const facultatif = <T extends z.ZodType>(type: T) => z.preprocess(vide, type.optional());

const texte = (champ: string) =>
  z.preprocess(vide, z.string({ error: `« ${champ} » est obligatoire (texte).` }).trim().min(1));

const lien = z.url({ protocol: /^https?$/, error: 'Adresse invalide : elle doit commencer par https://' });

const ouiNon = (champ: string) =>
  z.preprocess(
    (v) => (v === true ? 'oui' : v === false ? 'non' : v),
    z.enum(['oui', 'non'], { error: `« ${champ} » doit être « oui » ou « non ».` }),
  ).transform((v) => v === 'oui');

// Les dates restent du texte AAAA-MM-JJ, pour refuser un 31 février au lieu de le décaler.
const jour = (champ: string) =>
  z.string({ error: `« ${champ} » est obligatoire, au format AAAA-MM-JJ.` }).refine(
    (v) => {
      const d = new Date(`${v}T00:00:00Z`);
      return /^\d{4}-\d{2}-\d{2}$/.test(v) && !Number.isNaN(d.getTime()) && d.toISOString().startsWith(v);
    },
    { error: `« ${champ} » n'est pas une date valide (format AAAA-MM-JJ).` },
  );

// Dans l'en-tête d'un événement, Astro livre la date déjà convertie (un 31 février devient un 3 mars).
// On relit donc le fichier d'origine pour vérifier ce qui a été écrit.
const jourFrontmatter = (champ: string) =>
  z.preprocess((v) => (v instanceof Date ? v.toISOString().slice(0, 10) : v), jour(champ));

const dossierEvenements = 'src/content/evenements';
for (const fichier of readdirSync(dossierEvenements)) {
  if (!fichier.endsWith('.md') || fichier.startsWith('_')) continue;
  const entete = readFileSync(`${dossierEvenements}/${fichier}`, 'utf8').split(/^---\s*$/m)[1] ?? '';
  for (const [, champ, valeur] of entete.matchAll(/^(date_debut|date_fin):\s*["']?(\d{4}-\d{2}-\d{2})/gm)) {
    if (!jour(champ).safeParse(valeur).success) {
      throw new Error(`${fichier} : « ${champ} » n'est pas une date valide (${valeur}).`);
    }
  }
}

const image = (dossier: string) =>
  z.string().refine((nom) => existsSync(`src/assets/${dossier}/${nom}`), {
    error: `Image introuvable dans src/assets/${dossier}.`,
  });

const partenaires = defineCollection({
  loader: file('src/data/partenaires.yaml', { parser: (t) => parse(t) }),
  schema: z
    .strictObject({
      id: z.string().optional(),
      nom: texte('nom'),
      niveau: z.enum(['gold', 'partenaire', 'institutionnel'], {
        error: '« niveau » doit être gold, partenaire ou institutionnel.',
      }),
      logo: facultatif(image('partenaires')),
      url: facultatif(lien),
      ordre: facultatif(z.number()),
      actif: ouiNon('actif'),
    })
    .refine((p) => !p.actif || p.logo, {
      error: 'Un partenaire actif doit avoir un logo.',
      path: ['logo'],
    }),
});

const evenements = defineCollection({
  loader: glob({ pattern: '[^_]*.md', base: dossierEvenements }),
  schema: z
    .strictObject({
      titre: texte('titre'),
      date_debut: jourFrontmatter('date_debut'),
      date_fin: facultatif(jourFrontmatter('date_fin')),
      horaire: facultatif(z.string()),
      lieu: facultatif(z.string()),
      resume: texte('resume').refine((v) => v.length <= 160, {
        error: '« resume » dépasse 160 caractères.',
      }),
      image: facultatif(image('evenements')),
      image_alt: facultatif(z.string()),
      lien: facultatif(lien),
      publie: ouiNon('publie'),
    })
    .refine((e) => !e.image || e.image_alt, {
      error: '« image_alt » est obligatoire quand il y a une image.',
      path: ['image_alt'],
    })
    .refine((e) => !e.date_fin || e.date_fin >= e.date_debut, {
      error: '« date_fin » est avant « date_debut ».',
      path: ['date_fin'],
    }),
});

const club = defineCollection({
  loader: file('src/data/club.yaml', { parser: (t) => ({ club: parse(t) }) }),
  schema: z.strictObject({
    nom: texte('nom'),
    adresse: texte('adresse'),
    mail: facultatif(z.email({ error: 'Adresse mail invalide.' })),
    instagram: lien,
    facebook: lien,
    siret: texte('siret'),
    rna: texte('rna'),
    directeur_publication: texte('directeur_publication'),
    mecenat_actif: ouiNon('mecenat_actif'),
    indexation: ouiNon('indexation'),
  }).refine((c) => !c.indexation || c.mail, {
    error: '« mail » est obligatoire pour la mise en ligne.',
    path: ['mail'],
  }),
});

const saison = defineCollection({
  loader: file('src/data/saison.yaml', { parser: (t) => ({ saison: parse(t) }) }),
  schema: z.strictObject({
    nom: texte('nom'),
    tests_date: facultatif(jour('tests_date')),
    tests_lieu: facultatif(z.string()),
    entraineurs: z.array(z.strictObject({ prenom: texte('prenom'), role: texte('role') })),
    section_adultes_active: ouiNon('section_adultes_active'),
  }),
});

export const collections = { partenaires, evenements, club, saison };
