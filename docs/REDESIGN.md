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

## 6. Round two: the cinema pass

### What makes omp.sh feel cutting edge

- **One strong motif, done with restraint.** A dithered, pixel-art planet glows on a near-black stage, with slow dust drifting through it. It is the only big visual, so the eye lands on it at once.
- **Texture instead of gloss.** Film grain and ordered dithering make the screen feel physical, like a projected print rather than a flat web page.
- **Proof that it's alive.** The numbered rail on the left (01 to 08) opens short "live" replays of the product working. Motion is used to show the real thing, not to decorate.
- **Fast to read anyway.** Big plain headline, one accent colour, a skip link, and every section reachable in one click.

### What the research says works (and stays accessible)

- **Scroll-driven CSS is now everywhere.** `animation-timeline: view()` runs on the compositor with no JavaScript. Chrome has had it since version 115, Safari since 26, and Firefox shipped it in version 159 (October 2026). Older browsers simply skip the effect and show the finished page.
- **Moving things need a stop button.** WCAG 2.2.2 (Pause, Stop, Hide) requires a way to stop anything that moves for more than five seconds. The site has a Motion toggle in the header, and the stats monitor can be hidden. WCAG 2.3.3 asks that motion triggered by scrolling can be turned off; the toggle starts from the visitor's "reduce motion" setting.
- **Speed is part of the design.** Google's "good" Core Web Vitals are LCP at 2.5 seconds or less, INP at 200 ms or less and CLS at 0.1 or less. Heavy 3D libraries make LCP and INP worse on phones.
- **Readable text.** Body copy is kept to about 50 to 75 characters per line (WCAG 1.4.8 sets 80 as the limit), with 4.5:1 contrast or better everywhere, including on the dark stage.

### Why not three.js

three.js is about 170 KB of JavaScript before any scene code, which is roughly ten times this site's whole script budget. The one 3D-looking effect needed here, a dithered spotlight with haze and dust, fits in a single fragment shader of a few dozen lines. It renders at a third of screen resolution, caps itself at 30 frames a second, pauses when off screen or in a background tab, and draws a still frame when motion is off.

### What was built

1. **The stage.** The opening is a dark theater with a dithered WebGL spotlight that leans toward the pointer, film grain, and a "Now showing" marquee.
2. **Scenes.** Each chapter is a scene with a large outlined scene number, and the chapter index is drawn as a strip of film.
3. **Sketch to final cut.** Every project image starts as a pencil sketch (made at build time by `scripts/make-sketches.mjs`) and wipes to the finished image as it scrolls into view. Role cards draw in from a dashed pencil outline.
4. **The director's monitor.** A small live panel shows frames per second, page weight, script size, paint timings, layout shift, DOM size, scroll position and the current scene, all measured in the visitor's own browser. It can be hidden and remembers that choice.

### Sources

- omp.sh, studied in a browser on 21 December 2026
- [MDN: animation-timeline](https://developer.mozilla.org/en-US/docs/Web/CSS/animation-timeline)
- [W3C: Understanding SC 2.2.2 Pause, Stop, Hide](https://www.w3.org/WAI/WCAG21/Understanding/pause-stop-hide.html)
- [W3C: Understanding SC 2.3.3 Animation from Interactions](https://www.w3.org/WAI/WCAG21/Understanding/animation-from-interactions.html)
- [web.dev: Web Vitals](https://web.dev/articles/vitals)
- [W3C: Understanding SC 1.4.8 Visual Presentation](https://www.w3.org/WAI/WCAG21/Understanding/visual-presentation.html)

## 7. Round three: removing the "AI slop" look (plan, not built yet)

Cameron felt the demo reads as generic AI output. Design writing from 2026 lists the
same tells again and again: default fonts, purple gradients, centred hero plus three
cards, identical fade-ups, count-up stats, hover-lift cards, pulsing dots, all-caps
mono labels, decorative 01/02/03 numbering, big-number stat rows and filler copy.

### Tells the demo has today
1. Decorative numbering everywhere: "SCENE 06" mono-caps labels, giant outlined ghost
   numbers and a 00 to 09 film strip.
2. An effects pile with no story reason: count-up stats, the same fade-up on every
   block, tilt-and-lift cards, confetti, a pulsing "rec" dot and an fps/KB chip.
3. A big-number stat row ("82 tools in the toolbox").
4. No chosen typeface (system fonts) and a rainbow of chapter accents ending in a
   purple gradient finale.
5. One identical white rounded card for every role, about 13 times in a row.
6. Copy that sounds generated: "top-notch results", "brew up some great ideas",
   percentages with no source.

### What to change first
1. Keep one signature (the paper plane) and cut the other tricks.
2. Choose real type: one display face and one text face, self-hosted, avoiding Inter
   and the "tasteful default" list (Space Grotesk, Geist, Instrument Serif, Fraunces).
3. One palette grounded in his own world, not a rainbow.
4. Vary the layout by chapter instead of repeating one card.
5. Rewrite the copy in his own voice, with real artifacts (screenshots, a diagram,
   a photo) as proof instead of effects.

### Directions to choose from
- **A. Flight plan:** the plane flies over an aeronautical-chart style map; each role is
  a flight progress strip, like the ones air traffic control uses; palette from
  sectional charts. Grounded in his FAA data work.
- **B. Real sketchbook:** his own drawings or photos of paper, grid paper, pencil margin
  notes, ink only where work shipped.
- **C. Quiet cinema:** black and white film, one accent, fewer and bigger scenes.

Keeps: Astro, WCAG 2.1 AA, privacy page, accessibility statement, reduced motion, the
fast chapter index (as plain names, not numbers).

### Sources
- https://www.925studios.co/blog/ai-slop-design-tells
- https://lucadidomenico.studio/en/blog/ai-generated-ui-6-signs-ai-slop
- https://github.com/funboy322/avoid-ai-design
- https://www.joshuasnoddy.com/blog/why-ai-websites-look-the-same/
- References that avoid the tells: https://www.joshwcomeau.com/, https://rauno.me/,
  https://pudding.cool/, https://bruno-simon.com/

## 8. Focused direction: "Rev A to Rev D" (plan, not built yet)

Cameron's brief (Dec 21, on a call): start as real scratch work and grow more complex,
from drafting to stabilizing to prototyping to final draft, with the art moving from a
simple sketch to an oil painting, an engineering undertone, and rich animation.

The site becomes one drawing that gets revised as you scroll. Each stage is a revision,
like an engineering drawing's revision block, and the drawing itself gets more complete,
not just restyled.

| Rev | Stage | Chapters | Medium | Motion |
|---|---|---|---|---|
| A | Drafting | Start, First lessons | Graphite on graph paper, construction lines, margin notes, eraser smudges | Lines draw themselves with a slight hand wobble; the plane is a pencil outline |
| B | Stabilizing | Hands on, Shipping software | Ink over pencil, blueprint style: dimension lines, centerlines, callouts | Ink traces over the pencil on scroll; dimensions and callouts snap in |
| C | Prototyping | Research and teaching | Watercolor washes bleeding into wireframes; real screenshots of his NASA interface | Washes bloom from the edges; wireframe parts become the real thing |
| D | Final draft | Now (P17), Things I built, Contact | Oil paint with visible brush strokes | Paint is applied across the scene as you arrive; the plane is fully painted and lands |

### How to build it in Astro
- **GSAP with ScrollTrigger, DrawSVG and MotionPath** (all free since 2025): scroll
  timelines, self-drawing lines and the plane flying a real path.
- **SVG filters** (feTurbulence and feDisplacementMap) for pencil grain, hand wobble and
  wash edges. Light, no WebGL needed for Rev A to C.
- **One WebGL canvas behind the text** for Rev D (and wash blending in Rev C), using OGL
  (small) or Three.js. A Kuwahara filter turns the illustration into oil paint, plus a
  brush-relief pass. Rendered at reduced resolution and capped frame rate, paused when
  off screen, loaded after the page is readable.
- **All text stays real HTML** above the art, so screen readers, search and zoom work.

### Accessibility and speed
- Reduced motion: each Rev shows a finished still image of its stage, with no scrolling
  effects. The Motion toggle stays.
- The chapter index keeps working by keyboard, by name.
- No scroll hijacking. Native scrolling only.
- Budget: page readable before any effect loads; WebGL only on capable devices, with a
  static painted image as the fallback.

### Where AI-made versions of this usually fail
- A noise texture pasted over everything instead of a medium that changes.
- The same filter on every section, so nothing evolves.
- Oil-paint filters turned up until text and shapes go to mush.
- Text drawn inside the canvas, which screen readers can't read.
- Scroll hijacking and jank on phones.
- Effects with no meaning. Here every change marks a real step in his career.

### What gets cut from today's demo
Ghost numbers and "SCENE 06" labels (replaced by real revision blocks), count-up stats,
tilt cards, confetti, the pulsing dot, the rainbow accents and the purple finale. The
stats monitor moves to a small "how this was made" footer link.

### References for the medium shift
- What the Rain Saw, a painted scroll film (Codrops, Dec 2026):
  https://tympanus.net/codrops/2026/12/02/what-the-rain-saw/
- Susurrus, a watercolor world with a Kuwahara pass: https://susurrus.vercel.app/
  (write-up: https://tympanus.net/codrops/2026/04/24/susurrus-crafting-a-cozy-watercolor-world-with-three-js-and-shaders/)
- On Crafting Painterly Shaders, Maxime Heckel:
  https://blog.maximeheckel.com/posts/on-crafting-painterly-shaders
- Bruno Simon's portfolio for interactive craft: https://bruno-simon.com/
- GSAP free announcement: https://webflow.com/blog/gsap-becomes-free
- Pencil effect in SVG: https://css-tricks.com/creating-a-pencil-effect-in-svg/

### Rev D with real paint texture (impasto)
Yes, feasible. The oil stage gets a height map of brush strokes (thick paint ridges),
turned into a normal map and lit in the shader, so strokes catch the light and the
highlights shift as you scroll or move the mouse.
- Build: the Kuwahara pass for colour, a stroke height map (painted or generated along
  the stroke direction), normals from that height, and simple lighting with a moving
  light. Three.js or OGL, one canvas, inside an Astro island loaded after the text.
- Cost: one or two extra full-screen passes. At reduced resolution and a 30fps cap this
  stays light on laptops; the textures are the main download (aim under about 400 KB,
  loaded only when Rev D is near).
- Phones: pre-baked normal map, lower resolution, the light moves with scroll only.
- No WebGL or reduced motion: a still, pre-rendered painted image with the lighting
  baked in.
- Reference: What the Rain Saw adds brush-stroke relief on top of its paint filter
  (https://tympanus.net/codrops/2026/12/02/what-the-rain-saw/).
