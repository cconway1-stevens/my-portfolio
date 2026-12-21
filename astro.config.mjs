// @ts-check
import { defineConfig } from 'astro/config';
import sitemap from '@astrojs/sitemap';

// Change `site` to the final domain when it is decided. It is used for the
// canonical URL, the Open Graph image URL and the sitemap.
export default defineConfig({
  site: 'https://verdant-toffee-de3197.netlify.app',
  trailingSlash: 'ignore',
  integrations: [
    sitemap({
      filter: (page) => !page.includes('/thanks') && !page.includes('/404'),
    }),
  ],
});
