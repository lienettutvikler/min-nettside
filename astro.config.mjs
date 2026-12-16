import { defineConfig } from 'astro/config';
import sitemap from '@astrojs/sitemap';
import react from '@astrojs/react';
import tailwindcss from '@tailwindcss/vite';

export default defineConfig({
  site: 'https://lienettutvikler.no',
  trailingSlash: 'never',
  build: { format: 'file', inlineStylesheets: 'always' },
  compressHTML: true,
  prefetch: { prefetchAll: true, defaultStrategy: 'hover' },
  integrations: [
    // React brukes bare til interaktive «øyer» (shadcn-komponenter i src/components/ui)
    react(),
    sitemap({
      filter: (page) => !/\/(takk|404)$/.test(page.replace(/\/$/, '')),
    }),
  ],
  vite: { plugins: [tailwindcss()] },
  image: { responsiveStyles: false },
});
