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

## 8. Focused direction: "Rev A to Rev D" (built on this branch)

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

## 9. Role wording drafts (not live yet)

These drafts come from research into how recruiters screen engineers in 2025 and 2026. Nothing here is on the live site yet. Text in [square brackets] needs a fact from Cameron before it ships.


### 9.1. Key takeaways from the research

1. **Automatic ATS rejection is mostly a myth; volume is the real filter.** In Enhancv's recruiter interviews, only two recruiters said their systems reject on content or match score. Automated knockouts are for hard requirements (work authorisation, clearance, degree, location). Technical roles can draw 2,000+ applicants, so a human skims fast and early applicants get seen first. Source: https://news.clearancejobs.com/2026/07/29/recruiters-reveal-ats-doesnt-kill-your-resume-its-overwhelming-volume/
2. **Keyword matching is real but basic, and newer tools match meaning.** A former Meta, Google and Uber recruiter describes most ATS as "keyword matching and basic inference" and advises using the posting's exact job title and terms. Built In (Sept 2026) adds that newer AI screeners match synonyms, so stuffing exact phrases "won't do you any good"; work the employer's language in only where it is true. Sources: https://wellfound.com/blog/stop-overthinking-ai-what-recruiters-actually-see-when-you-apply and https://builtin.com/articles/ai-resume-screening-writing-advice
3. **The first skim is about 7 seconds and lands on titles, employers and dates.** Ladders' 2018 eye tracking study measured 7.4 seconds; simple layouts with clear headings and bulleted accomplishments did best, while clutter, columns and long sentences did worst. So titles, companies and dates must be accurate and easy to find. Sources: https://www.hrdive.com/news/eye-tracking-study-shows-recruiters-look-at-resumes-for-74-seconds/541582/ and https://mentorcruise.com/blog/what-a-software-engineer-resume-needs-to-get-interviews-ats-and-the-6-second-sca/
4. **Write each bullet as action, scope, outcome.** Open with a past tense verb that shows ownership, state the size of the system, team or work, then say what changed. "Talk about what you did," not what the team did. Sources: https://mentorcruise.com/blog/what-a-software-engineer-resume-needs-to-get-interviews-ats-and-the-6-second-sca/ and https://ocs.yale.edu/resources/writing-impactful-resume-bullets/
5. **Only claim numbers you can defend in an interview.** Interviewers probe numbers on the phone screen; overstated scope or false precision is spotted "in 60 seconds." Use operational measures you actually know (time, error rate, people, volume). Source: https://www.techinterview.org/post/3233474604/quantifying-impact-engineering-resume/?format=md
6. **No number? Use scope, frequency, ranges, or an observable change.** Honest ranges ("7 to 12 students a year"), frequency ("40 to 50 a week") and scale (people served, team size) are fine. If no reliable figure exists, describe what changed, such as a manual step nobody does anymore. Sources: https://www.themuse.com/advice/how-to-quantify-your-resume-bullets-when-you-dont-work-with-numbers and https://mentorcruise.com/blog/what-a-software-engineer-resume-needs-to-get-interviews-ats-and-the-6-second-sca/
7. **Duty lists read like a job description.** "Responsible for" tells a recruiter nothing about how you performed. Ask: what did I do that someone else in the role might not have, and what would this job look like done badly? Sources: https://enhancv.com/blog/what-are-red-flags-on-a-resume and https://askamanager.org/2014/02/how-to-rewrite-your-resume-to-focus-on-accomplishments-not-just-job-duties.html
8. **Trust is low in 2026, so generic or inflated text costs more.** Greenhouse's Nov 2026 survey of 1,347 recruiters and hiring managers: 90% of U.S. employers believe they turned away real candidates whose applications seemed fake or AI generated; 49% have seen claimed skills candidates did not have. Vague, polished, unverifiable claims now look like a risk. Source: https://www.greenhouse.com/newsroom/nine-in-ten-employers-believe-theyve-turned-away-real-candidates-as-ai-floods-job-applications
9. **Buzzwords without evidence are dismissed as fluff.** LinkedIn's own analysis of overused profile words (passionate, strategic, expert, creative, excellent) recommends replacing them with concrete evidence rather than a different buzzword. Sources: https://www.cbsnews.com/news/linked-in-resume-tips-buzzwords (2017, still cited) and https://enhancv.com/blog/what-are-red-flags-on-a-resume
10. **Skills section: only what you can discuss, grouped, tied to evidence.** Dice: "don't ever list a skill you don't know"; group by category and show where you used it. MentorCruise suggests about 8 to 12 relevant tools per group. Sources: https://www.dice.com/career-advice/customize-resumes-technical-skills-section and https://mentorcruise.com/blog/what-a-software-engineer-resume-needs-to-get-interviews-ats-and-the-6-second-sca/
11. **For a lead, state team size, the kind of leadership, and which actions were yours.** Keep the official title and clarify in a note if needed; name specific practices you introduced. Source: https://resumeworded.com/lead-a-team-resume-key-advice
12. **A portfolio must match the resume and show evidence, not claims.** Dice: consistency between portfolio and resume, business relevance, clear stories (situation, task, action, result). Underdog.io: "Every claim needs an exhibit a stranger can open"; for leads, show judgment (trade-offs, failures, ownership boundaries), with sanitised write-ups where work is confidential. A half-built portfolio hurts more than none. Sources: https://www.dice.com/career-advice/how-to-create-a-project-portfolio-that-will-actually-land-you-a-job, https://underdog.io/blog/software-engineer-portfolio and https://wellfound.com/blog/stop-overthinking-ai-what-recruiters-actually-see-when-you-apply

---

### 9.2. Rewritten intro and contact paragraphs

#### intro.description1 (current)
> I'm a software engineer with a passion for solving tough problems and sparking innovation. I thrive on teamwork, collaborating with clients and dev squads to deliver top-notch results. ...

#### intro.description1 (draft)
> I'm a Task Lead at P17 Solutions. I work on POP, the Proxy Offload Program, a supplemental data feed to the FAA's System Wide Information Management (SWIM) network, and I lead a team of about 15. Before P17 I worked with clients on software projects at F&S Digital, built an interface for a NASA Earth Science Technology Office testbed, did DoD-funded research at Stevens Institute of Technology, and taught engineering and STEM labs.

Shorter alternative (if the hero needs two lines):
> Task Lead at P17 Solutions, leading a team of about 15 on an FAA data feed that supplements SWIM. Earlier: client software at F&S Digital, a NASA testbed interface, and DoD-funded research at Stevens.

#### intro.description2 (current)
> Thanks for stopping by my little corner of the internet. Dive in, explore my work, and let's make something awesome together. ... Hit that button and let's brew up some great ideas!

#### intro.description2 (draft)
> I'm open to conversations about software engineering and engineering lead roles, and about the work on this page. Email is the fastest way to reach me. You can also book a time on my calendar or find me on LinkedIn and GitHub.

(Swap the first sentence for whatever Cameron actually wants: open to roles, open to contract work, or just happy to talk. Do not claim "open to work" unless that is true; current employers read portfolios too.)

---

### 9.3. Roles (newest first)

#### Task Lead · P17 Solutions · October 2024 to present
**Summary:** Lead the team that owns POP end to end, a supplemental data feed to the FAA's SWIM network, from engineering and nationwide sustainment to support, documentation and budget.

- Lead a team of about 15 that owns POP (Proxy Offload Program), a supplemental data feed to the FAA's System Wide Information Management (SWIM) network. Joined as a software engineer in October 2024, promoted to team lead in 2025 and to Task Lead in October 2026.
- Virtualized the POP system [from what to what, e.g. physical servers to VMs; platform].
- Sustain the POP hardware fleet at over 150 sites nationwide, including Alaska, and rolled out new hardware across them.
- Run tier one and tier two engineering support for POP, including the support hotline and regular sustainment calls with the FAA [who joins the calls].
- Own documentation, technical analysis and budget control for the program.
- As Task Lead, manage the task order and the team, from budget and staffing through technical delivery, on top of the engineering and support work.
- Support the FAA stakeholders who depend on POP data, including ABACUS and CountOps, the FAA's air traffic count systems.
- [result: one concrete outcome you can stand behind, e.g. what the virtualization changed, uptime, how fast tickets close, a budget kept]

**Questions for Cameron**
- (Answered: joined October 2024, team lead 2025, Task Lead since October 2026.)
- What do you and the team build or operate day to day? (Answered: virtualization, nationwide hardware sustainment, tier 1 and 2 support and hotline, sustainment calls, documentation, analysis and budget.) Which languages, platforms and virtualization tools?
- How is the team of about 15 made up (developers, testers, analysts), and is it engineers reporting to you or a project team you coordinate?
- One or two results you can stand behind: uptime, latency, data volume, defects fixed, a delivery milestone, a practice you introduced as lead.
- Is there anything about POP, ABACUS or CountOps you are not allowed to say publicly? (Check with P17 before publishing.)
- Do you hold a security clearance or public trust? It is a top knockout filter for federal contract roles, but list it only if you are comfortable sharing it.

---

#### Electrical Engineering Lab Instructor · Stevens Institute of Technology · Sep 2023 to May 2024
**Summary:** Ran an undergraduate electrical engineering lab course at Stevens.

- Ran an undergraduate electrical engineering lab course [course name, number of students and sections], supervising lab projects from start to each milestone.
- Revised the lab curriculum with faculty [what you added or changed].
- Gave students one-on-one and group feedback on lab work and written reports.
- Kept oscilloscopes, signal generators and multimeters calibrated and the lab running safely.

**Questions for Cameron**
- Which course, how many students, how many sections per week?
- What specifically did you change in the curriculum, and did it stick after you left?

---

#### Administrative Graduate Assistant · Art Harper Saturday Academy · Aug 2023 to May 2024
**Summary:** Coordinated operations for a Saturday STEM academy with a staff of about 18.

- Managed an $8,000 discretionary budget and coordinated scheduling, resources and events with a staff of about 18.
- Reviewed 200+ applications a year and coordinated interviews for incoming participants.
- Served as the main contact for 100+ students and parents.
- Organized 20+ events a year and represented the academy and its NSF-funded STEM PUSH work at annual conferences [result: what changed, and how you know].

**Questions for Cameron**
- The current text claims a 50% rise in engagement and retention, a 15% rise in funding, a 60% improvement in student performance and a 40% rise in community involvement. Which of these were measured, by whom, and against what baseline? If none can be backed up, leave them out.
- Were the Pittsburgh DEI in STEM conferences (now listed under Resident Assistant) part of this role? If so, name them here.

---

#### Systems Researcher · NASA [confirm employer of record] · May 2023 to Sep 2023
**Summary:** Built a graphical interface for the NOS Testbed at NASA's Earth Science Technology Office in one summer.

- Built a graphical user interface for the NOS Testbed at NASA's Earth Science Technology Office (ESTO) in one month [stack used].
- Ran user testing and revised the interface from the feedback [result: number of testers, and what they could do afterwards that they could not before].
- Presented the finished interface to stakeholders at NASA Headquarters.
- Wrote the technical documentation and user manual for the interface.

**Questions for Cameron**
- Were you employed by NASA, or did you work on a NASA ESTO project through Stevens (the location says Hoboken)? Background checks verify the employer, so the company line must match. If it was through Stevens, use "Stevens Institute of Technology (NASA ESTO project)".
- What did you build it with (language, framework)?
- Is NOS the New Observing Strategies testbed? Spelling it out helps readers.
- The current text says "40% increase in user satisfaction" and "record one-month timeframe." How was satisfaction measured, and whose record? If you cannot say, drop both.
- Can you show a screenshot or a public link? That is the kind of exhibit a portfolio should have.

---

#### Graduate Research Assistant (DoD-funded project) · Stevens Institute of Technology · Dec 2022 to Aug 2023
**Summary:** Ran experiments on sustainable wastewater treatment for a Department of Defense funded research project.

- Ran experiments on sustainable wastewater treatment technologies as one of a 5-person research team on a DoD-funded project [result: nutrient removal improvement; the current text says 15%].
- Operated and calibrated IC and HPLC instruments to collect and analyze experimental data.
- Published the findings in a peer-reviewed journal [citation: authors, title, journal, year, link].
- Presented the research at national conferences [names and years].

**Questions for Cameron**
- Is the 15% nutrient removal figure from your own measurements? If yes, keep it and name the baseline (compared with what?). If not, leave it out.
- Full citation for the paper and your author position.
- Which conferences, and did you present a talk or a poster?
- The title "Graduate Research Assistant for DoD" reads as if DoD employed you. Suggest the title above unless DoD was the employer.

---

#### Head Teaching Assistant · Art Harper Saturday Academy · Sep 2022 to Aug 2023
**Summary:** Led and trained the teaching assistants and tutors for a Saturday STEM academy serving students from disadvantaged communities.

- Trained, supported and evaluated [number] teaching assistants and tutors.
- Helped recruit and select new teaching assistants and tutors.
- Built teaching strategies and curricula with academy staff, matched to student needs [one example].
- Acted as liaison to partner schools, community organizations and volunteers.

**Questions for Cameron**
- How many TAs and tutors did you lead, and how many students did they serve?
- One thing you changed in how TAs were trained or evaluated.

---

#### Junior Software Engineer · F&S Digital · May 2022 to Oct 2024
**Summary:** Junior software engineer working directly with clients on requirements, planning and delivery.

- Led a team of 5 developers on client projects, meeting requirements ahead of deadline and under budget [confirm, and name one project; the current 20% productivity figure needs a source or should go].
- Planned and delivered 10+ software development projects for clients including [confirm: State Farm, Electronic Arts, StubHub] [what you built: product type, stack].
- Ran 50+ customer interviews to gather software requirements [result: what changed in the requirements or the product].
- Served as the main point of contact between clients and the development team, and worked with vendors including the Greater Atlantic City Chamber and the Garden State Film Festival.

**Questions for Cameron**
- When did this role end? It is still marked as current (endDate null) while you are at P17.
- Were Netflix, Amazon, Dell, State Farm, Electronic Arts, StubHub, Hard Rock, Outback Steakhouse and VSCO direct clients of F&S Digital, and are you allowed to name them? The list sits next to local organizations, so a recruiter will ask. Name only clients you can explain in an interview.
- What did you actually build? Languages, frameworks, the kind of product. This role is the main software evidence before P17 and currently names no technology.
- How did a junior title lead a team of 5? Say it plainly (for example "led a 5-person project team") so it does not read as inflated.
- The 30%, 25%, 40%, 20% and 35% figures: which were measured, and how? Drop any you cannot back up. The "cutting-edge solutions that reduced technological challenges by 40%" bullet was removed because it does not say what was built.

---

#### Technical Support and Media Relations Specialist · Ocean Heights Auto and Tire · Sep 2021 to Oct 2024
**Summary:** Handled customer technical support and ran the social media and web channels for an auto and tire shop.

- Answered customer technical questions about automotive products and services.
- Managed the shop's social media, website and blog [platforms, posting frequency, any change in reach or traffic].
- Handled media inquiries and worked with local media outlets and influencers [one example].

**Questions for Cameron**
- Is this still current? It is marked endDate null since 2021.
- Was it part-time or seasonal? For engineering roles, consider moving it to a one-line "Other experience" entry or dropping it.
- Title in the data says "Media Relation"; corrected here to "Media Relations". Confirm.

---

#### Biomedical and Technical Engineering Intern · US Instruments INC · May 2021 to Sep 2021
**Summary:** Engineering intern working on device repair, diagnostic tools and customer feedback driven UI changes.

- Diagnosed and repaired microchips for Parks Flow Lab devices.
- Helped build new diagnostic tools [result: the current text says diagnosis time fell by about 2 to 3 weeks; from what to what?].
- Updated UI and UX protocols based on customer feedback [what changed for users].
- Ran annual maintenance checks on terminals and gave technical support to clients.

**Questions for Cameron**
- The 16% efficiency and 20% satisfaction figures: how were they measured? Drop if unknown.
- "2 to 3 weeks" faster diagnosis: what was the turnaround before and after?
- Confirm the product name "Parks Flow Lab" spelling.

---

#### Lab Assistant · Art Harper Saturday Academy · Sep 2020 to May 2022
**Summary:** Ran hands-on STEM lab sessions for high school students.

- Ran hands-on STEM experiments for high school students and gave one-on-one help during lab sessions.
- Designed lab activities and projects with teaching staff and fit them to the curriculum [result: what changed, and how you know].
- Prepared and maintained lab equipment, tracked inventory and ordered supplies.
- Compiled and analyzed lab data that informed changes to teaching methods and lab procedures.

**Questions for Cameron**
- "Improving practical understanding by 87%" is the clearest example of a number a recruiter will not believe. Was there a pre and post test? If not, remove it.
- How many students per session or per term?

---

#### Resident Assistant · Stevens Institute of Technology · Aug 2020 to May 2024
**Summary:** [Confirm] Resident assistant for a Stevens residence hall.

Draft, using only the RA tasks that appear in the site's skills list:
- Handled incident reports, maintenance requests and room transfers for [number] residents in [hall].
- Resolved conflicts between residents and connected them with support resources.

**Questions for Cameron**
- The current bullets describe academy administration, CRM software and the STEM PUSH grant, not residence life. They look copied from the Art Harper roles. What did you actually do as an RA, and for how many residents?
- Should the STEM PUSH and Pittsburgh conference bullets move to the Administrative Graduate Assistant role?
- The "50% enrollment increase" and "24% participation increase" claims: which role do they belong to, and can you back them up?

---

#### STEM Mathematics Tutor · Art Harper Saturday Academy · Mar 2019 to May 2020
**Summary:** [Confirm] The title says math tutor; the bullets describe peer mental health support.

If the bullets are right (and the title should change):
- Gave peer support to 100+ students.
- Ran 15 workshops on stress management, mental health awareness and coping strategies [result: the current text says counseling participation rose 20%; how was that measured?].
- Created mental health education materials that reached 500+ students, and helped organize awareness events attended by 300+ students.
- Worked with professional counselors to build and run peer support programs.

If it was math tutoring: [subjects, grade levels, number of students, and one outcome].

**Questions for Cameron**
- Which is right, the title or the bullets? This is the most obvious mismatch on the page.
- Did the tutoring and peer support happen in the same role?

---

#### Flags across the page
- **Two roles marked current that probably ended:** F&S Digital (since May 2022) and Ocean Heights Auto and Tire (since Sep 2021). With P17 as the current job, three "present" roles will confuse the 7-second skim.
- **Miscategorised content:** Resident Assistant and STEM Mathematics Tutor bullets do not match their titles.
- **Show the Art Harper progression as one story.** Tutor (2019), Lab Assistant (2020), Head TA (2022), Administrative Graduate Assistant (2023) is a clear four-year progression into leadership, useful context for the P17 team lead promotion. Group them under one company heading.
- **Employer names must survive a background check:** NASA and "for DoD" titles likely need "Stevens Institute of Technology" as the employer.
- **Cut every percentage that cannot be explained in one sentence.** The page currently has about 20.
- **Skills section is too long to be credible** (over 80 tags, including Ruby on Rails, PHP, Kubernetes, Hugging Face, QuickBooks, Audacity). Trim each group to the 8 to 12 tools Cameron could discuss in an interview, and drop Accounting Software, Audio Editing and Document Editing for engineering audiences.
- **No education entry is visible in this file.** The graduate roles imply a Stevens degree; add degree and year if it is not shown elsewhere.

---

### 9.4. Top questions for Cameron (at most 10)

1. At P17: official title, start date, what you and the team build day to day (languages, platforms), and one result you can stand behind.
2. Do you hold a clearance or public trust you are willing to list? Is there anything about POP you must not say publicly?
3. F&S Digital (ended Oct 2024, answered): what you built and with which technology, and which named clients you can publicly claim.
4. Ocean Heights Auto and Tire (ended Oct 2024, answered): keep, shorten to one line, or drop?
5. NASA and DoD roles: was Stevens the employer of record?
6. DoD research: full journal citation, your author position, the conferences, and whether the 15% figure is your own measured result.
7. Resident Assistant: what you actually did and for how many residents; where the STEM PUSH bullets belong.
8. STEM Mathematics Tutor: is the role tutoring or peer support?
9. For each remaining percentage: how was it measured? If you cannot say, may we delete it?
10. Degree, major and graduation year from Stevens.

---

### 9.5. Sources

- https://news.clearancejobs.com/2026/07/29/recruiters-reveal-ats-doesnt-kill-your-resume-its-overwhelming-volume/
- https://wellfound.com/blog/stop-overthinking-ai-what-recruiters-actually-see-when-you-apply
- https://builtin.com/articles/ai-resume-screening-writing-advice
- https://www.hrdive.com/news/eye-tracking-study-shows-recruiters-look-at-resumes-for-74-seconds/541582/
- https://mentorcruise.com/blog/what-a-software-engineer-resume-needs-to-get-interviews-ats-and-the-6-second-sca/
- https://ocs.yale.edu/resources/writing-impactful-resume-bullets/
- https://www.techinterview.org/post/3233474604/quantifying-impact-engineering-resume/?format=md
- https://www.themuse.com/advice/how-to-quantify-your-resume-bullets-when-you-dont-work-with-numbers
- https://enhancv.com/blog/what-are-red-flags-on-a-resume
- https://askamanager.org/2014/02/how-to-rewrite-your-resume-to-focus-on-accomplishments-not-just-job-duties.html
- https://www.greenhouse.com/newsroom/nine-in-ten-employers-believe-theyve-turned-away-real-candidates-as-ai-floods-job-applications
- https://www.cbsnews.com/news/linked-in-resume-tips-buzzwords
- https://www.dice.com/career-advice/customize-resumes-technical-skills-section
- https://www.dice.com/career-advice/how-to-create-a-project-portfolio-that-will-actually-land-you-a-job
- https://resumeworded.com/lead-a-team-resume-key-advice
- https://underdog.io/blog/software-engineer-portfolio

---

## 10. Review pass (December 21, 2026)

Applied from an outside review Cameron shared, on this branch only:

- Credibility: every percentage claim removed from role bullets; counts Cameron gave (100+, 200+, 20+, 50+, 10+, team of 5, $8,000) kept. Section 9.3 drafts now live, without the bracketed blanks.
- Resident Assistant and STEM Mathematics Tutor bullets replaced with best guesses at Cameron's request, based on Stevens' own pages for Residence Life (live-in floor staff, on-call duty, programs, conflict resolution, referrals, facility reporting) and the Art Harper Saturday Academy (Saturday math course, math lab and project design course for sophomores who finished Algebra I). Cameron to confirm.
- The original peer support bullets (now off the page) are in git history if any of them belong to another role.
- Signal: toolbox cut to Primary, Supporting and Familiar (best guess, Cameron to confirm); office, accounting and audio tools dropped. Case notes added for POP and the NASA NOS Testbed interface, using only Cameron's own facts.
- Polish: quick links at the top of the short version, "Engineering portfolio" in place of "first draft", stats chip reads "Live stats" until it has a reading, GitHub and LinkedIn no longer repeated in the footer, honeypot field hidden from screen readers, updated meta description.

Sources: https://www.stevens.edu/student-life/the-stevens-experience/living-at-stevens/office-of-residential-education and https://www.stevens.edu/admissions/pre-college-programs/art-harper-saturday-academy
