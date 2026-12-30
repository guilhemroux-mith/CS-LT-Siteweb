import { defineConfig } from 'astro/config';
import sitemap from '@astrojs/sitemap';

// Sortie 100 % statique (réglage par défaut d'Astro).
export default defineConfig({
  site: 'https://clubdessportsdelatania.fr',
  trailingSlash: 'always',
  build: { format: 'directory' },
  devToolbar: { enabled: false },
  integrations: [sitemap()],
});
