// @ts-check
import { defineConfig } from 'astro/config';
import sitemap from '@astrojs/sitemap';

// `site` is used for canonical links, the Open Graph image and the sitemap.
// Set SITE_URL on the host once the final domain is decided. Until then it
// follows the host's own production address (Vercel or Netlify).
const env = process.env;
const site =
  env.SITE_URL ||
  (env.VERCEL_PROJECT_PRODUCTION_URL ? `https://${env.VERCEL_PROJECT_PRODUCTION_URL}` : '') ||
  (env.NETLIFY && env.URL) ||
  'https://verdant-toffee-de3197.netlify.app';

export default defineConfig({
  site,
  trailingSlash: 'ignore',
  // Three.js is one lazy chunk, loaded only near the 3D chapters.
  vite: { build: { chunkSizeWarningLimit: 700 } },
  integrations: [
    sitemap({
      filter: (page) => !page.includes('/thanks') && !page.includes('/404'),
    }),
  ],
});
