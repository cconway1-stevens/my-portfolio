# Portfolio redesign: audit and direction

Branch: `claude/astro-redesign`, cut from `first-life` at `f36f303` (July 2024). `first-life`, `gh-pages` and the Netlify deploy are untouched.

## 1. Audit of the current site

**Stack.** Create React App via `react-scripts` 1.x (2018), React 17, CRACO 5, Tailwind 2 through the PostCSS 7 compat build, `react-ga` (Universal Analytics, now retired) plus a gtag snippet. Deployed to Netlify (`verdant-toffee-de3197`) with a Netlify form, and to GitHub Pages via `gh-pages`. This toolchain will not install or build cleanly on current Node without a rewrite, so a migration is the natural moment to modernize.

**Structure.** One page: About, Projects ("Apps I've Built"), Skills, Experience, Contact, plus a floating Calendly badge.

**What works and is worth keeping**
- Real, detailed content: 11 roles (F&S Digital, NASA NOS-T, Stevens lab instructor and DoD research, US Instruments, Ocean Heights Auto & Tire, Art Harper Saturday Academy), 4 projects, a resume.
- The Experience section already has search, a filter and Expand/Collapse all. That instinct (let visitors get to facts fast) is exactly right and should carry over.
- A skip link, Lighthouse CI on Netlify, analytics events on key clicks, a Calendly booking path.

**What holds it back**
- Page weight: `public/` is 36 MB. `ChoreNScore.svg` (14 MB), `personalsite.png` (14 MB) and `this-site.svg` (3.9 MB) are embedded raster images.
- Project cards hide their title and description until hover (`opacity-0 hover:opacity-100`), so on phones and with a keyboard the projects are just images.
- The nav links to Past Work, Skills and Hire Me only; there is no link to Experience, which is the strongest section.
- The skip link targets `#main-content`, which does not exist.
- Hero is a stock "coding" illustration and a generic intro; nothing says what you do now or what makes you different.
- Skills lists 11 categories and about 80 tags (including items like "Room Transfers"), which dilutes the real strengths.
- Experience is dense: 5 to 10 bullets per role, and some bullets do not match their role (the STEM Mathematics Tutor entry describes mental health peer counseling).
- Content stops in mid-2024. Current work is missing.
- The Calendly badge re-initializes once per letter of a typewriter effect (14 times on load).
- Resume opens a Canva embed; `public/Resume.pdf` exists but is not linked.
- Leftovers: `src/components/temp/`, Lorem ipsum testimonials in `data.js`, a template README, a Netlify form named `test`.

`portfolio-3d` (pushed the same day) is the unmodified ladunjexa 3D template with placeholder data (Starbucks, Tesla, "Car Rent"), so `my-portfolio` is the real latest version.

## 2. Research: scroll-driven storytelling that still lets people skim

Reference sites
- Joffrey Spitzer, Astro + GSAP (SplitText reveals, Flip transitions, ScrollTrigger slider), write-up on Codrops: https://tympanus.net/codrops/2026/02/18/joffrey-spitzer-portfolio-a-minimalist-astro-gsap-build-with-reveals-flip-transitions-and-subtle-motion/ , site https://joffreyspitzer.com/
- Joe Garner: sections reveal step by step like chapters. https://www.joegarnerdesign.com/
- Maxime Guillon: scrolling moves a camera through a 3D house; rooms reveal skills. https://www.maximeguillon.com/
- Jesse Ermens: scroll-triggered 3D forms with text effects. https://www.jesseermens.nl/
- Valeriia Shchebetovska: smooth scrollytelling with micro-interactions. https://www.shchebet.design/
- Roundup: https://reallygooddesigns.com/interactive-portfolio-examples/

Techniques
- Astro ships zero JS by default; interactive pieces load as islands only where needed.
- GSAP ScrollTrigger (pinning, scrubbed timelines) for the story beats; Lenis for smooth scroll.
- Native CSS scroll-driven animations (`animation-timeline: view()`) for light reveals as progressive enhancement. MDN notes that unsupported browsers need a fallback: https://developer.mozilla.org/en-US/docs/Web/CSS/CSS_scroll-driven_animations/Timelines
- Astro View Transitions for page-to-page morphs (project card into case study).
- Respect `prefers-reduced-motion`: the story collapses to a clean static layout.

Patterns for fast access (the counterweight to the story)
- Sticky chapter index that shows progress and jumps to any section.
- A "Quick view" toggle or `/resume` route: one screen with role, contact, top skills, current job, PDF download.
- Command palette (Cmd/Ctrl+K) to jump to a project, role or contact.
- Every project and role has its own URL, so links can be shared.

## 3. Proposed directions (pick one)

A. **Story first, with a quick view.** A pinned hero, then scroll chapters (Engineer, Researcher, Builder, Teacher) with scrubbed animations; a sticky chapter rail and a Quick view toggle. Astro + GSAP + Lenis. Most "wow", most build work.

B. **Editorial and fast.** Large type, restrained motion (CSS scroll-driven reveals only), a bento grid of projects with case-study pages and View Transitions. Very fast, easy to maintain, less cinematic.

C. **One 3D moment.** Direction B plus a single Three.js scene in the hero (loaded as an island) that reacts to scroll. Middle ground.

Recommendation: A, keeping B's performance rules (images under 300 KB, Lighthouse 90+).

## 4. Open questions
- What should the site lead with today (current role and focus)?
- Which projects to feature, and should any newer repos be added?
- Deploy target: keep Netlify, or move to GitHub Pages / Vercel?

## 5. Built: direction A (story first)

Cameron picked direction A with a paper plane concept: a plain white page with black type, a paper plane that drifts in and leads the scroll, chapters that move from black and white to full colour, the plane landing on a full-colour Contact section, and a pinned chapter index for skimmers. Requirements added: ADA compliance (WCAG 2.1 AA) and a privacy page.

What changed from the old site
- Create React App replaced by Astro 7: static HTML, about 2 KB of JavaScript for the story.
- Built output went from a 36 MB `public/` folder to about 0.7 MB in `dist/`, with project images served as WebP.
- Project titles and descriptions are always visible (no hover-only content).
- Experience is told oldest to newest in four chapters; each role shows two highlights with the rest behind a "more" disclosure. No content was removed.
- New pages: Privacy, Accessibility, 404 and a form thank-you page.
- SEO: canonical URLs, Open Graph image, JSON-LD Person data, sitemap and robots.txt.
- Removed: Google Analytics, the Calendly script (now a plain link), the embedded Google Map and old campus address, Lorem ipsum testimonials, the unused `temp` components.

Still open
- Nothing in the content is newer than mid-2024. The final full-colour chapter should hold current work.
- F&S Digital and Ocean Heights Auto & Tire show "Present"; an older entry in the data said F&S ended January 2024.
- The STEM Mathematics Tutor bullets describe peer counselling, not tutoring.
- DocuTransform links to the `chat-helper` repo; there is also a `DocuTransform` repo.
- The privacy page says messages are kept only as long as needed; confirm that matches how you handle them.
- `site` in `astro.config.mjs` and `public/robots.txt` point at the Netlify URL; change them if you use a custom domain.
