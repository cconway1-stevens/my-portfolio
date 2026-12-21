# Cameron Conway: portfolio

A scroll-driven portfolio built with [Astro](https://astro.build). It opens on a plain white page with black type. A paper plane drifts in and leads you down the page. The early chapters are pencil-on-paper black and white, colour creeps in chapter by chapter, and the plane lands on the full-colour Contact section. A chapter index on the side (a strip on phones) lets anyone skip straight to what they need.

## Run it

```bash
npm install
npm run dev       # http://localhost:4321
npm run build     # static site in dist/
npm run preview   # serve dist/ locally
node scripts/check-contrast.mjs   # WCAG AA contrast check for every colour stage
```

Node 22.23.4 or newer is required by Astro 7.

## Where things live

| What | Where |
| --- | --- |
| All text content: roles, projects, skills, links | `src/data/portfolio.ts` |
| Chapters, their order and their colours | `src/data/chapters.ts` |
| Home page | `src/pages/index.astro` |
| Privacy, accessibility, 404, form thank-you pages | `src/pages/` |
| Paper plane, chapter index, reveals | `src/scripts/story.ts` |
| Motion on/off toggle | `src/scripts/motion.ts` |
| Styles | `src/styles/global.css` |
| Project images (optimised to WebP at build) | `src/assets/projects/` |

To add a role, add it to `jobs` in `src/data/portfolio.ts` with a `chapter`. To add a chapter, add it to `src/data/chapters.ts`, pick an accent that passes `scripts/check-contrast.mjs`, and add its roles.

## Accessibility

Built to WCAG 2.1 AA: skip link, landmarks, keyboard access with visible focus, 4.5:1 text contrast at every colour stage, decorative motion hidden from screen readers, `prefers-reduced-motion` respected, and a Motion toggle in the header. See `/accessibility/` on the site.

## Deploy

The site is plain static files in `dist/`, so it runs on Netlify or Vercel with no changes.

- **Netlify:** builds with `npm run build` and publishes `dist/` (see `netlify.toml`). With no other setting, the contact form is a Netlify Form named `contact`.
- **Vercel:** import the repository in Vercel; it detects Astro and uses `vercel.json` for headers. Netlify Forms do not exist there, so set `PUBLIC_FORM_ENDPOINT` to a Formspree form address (`https://formspree.io/f/...`) in the Vercel project's environment variables. Without it, the form is replaced by the email and Calendly links.
- **Either host:** set `SITE_URL` to the final domain once there is one. It drives canonical links, Open Graph and the sitemap. Until then the host's own production address is used.

The privacy page names the host and the form service from the same settings, so it stays accurate.

The audit of the previous site and the research behind this design are in `docs/REDESIGN.md`.
