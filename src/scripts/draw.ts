import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { DrawSVGPlugin } from 'gsap/DrawSVGPlugin';
import { getMotion } from './motion';

/**
 * The drawing layer. Everything here is decoration on top of real HTML text:
 *  - Rev A: pencil boxes are sketched around cards, and the opening drawing lays itself out
 *  - from Rev B on: dimension lines are drawn as their sheet scrolls past
 *  - margin notes are written in from left to right
 *  - Revs C to G: the 3D model is loaded only when you get close to it
 * With motion off (the header toggle or the system setting), every line is shown finished
 * and nothing moves.
 */

gsap.registerPlugin(ScrollTrigger, DrawSVGPlugin);

const SVGNS = 'http://www.w3.org/2000/svg';

/* ---------------- Pencil boxes ---------------- */

// A small seeded random, so each box keeps the same wobble between visits and resizes.
function rng(seed: number) {
  let t = seed >>> 0;
  return () => {
    t += 0x6d2b79f5;
    let r = Math.imul(t ^ (t >>> 15), 1 | t);
    r ^= r + Math.imul(r ^ (r >>> 7), 61 | r);
    return ((r ^ (r >>> 14)) >>> 0) / 4294967296;
  };
}

// Two loose passes around a rectangle, the way you would sketch a box by hand:
// lines bow a little, corners overshoot, and the second pass never quite matches the first.
function roughRect(w: number, h: number, seed: number): string[] {
  const r = rng(seed);
  const j = (n: number) => (r() - 0.5) * 2 * n;
  const side = (x1: number, y1: number, x2: number, y2: number) => {
    const len = Math.hypot(x2 - x1, y2 - y1);
    const ux = (x2 - x1) / len;
    const uy = (y2 - y1) / len;
    const over1 = 2 + r() * 6;
    const over2 = 2 + r() * 6;
    const ax = x1 - ux * over1 + j(1.2);
    const ay = y1 - uy * over1 + j(1.2);
    const bx = x2 + ux * over2 + j(1.2);
    const by = y2 + uy * over2 + j(1.2);
    const bow = j(Math.min(4, len * 0.01));
    const mx = (ax + bx) / 2 - uy * bow;
    const my = (ay + by) / 2 + ux * bow;
    return `M${ax.toFixed(1)} ${ay.toFixed(1)} Q${mx.toFixed(1)} ${my.toFixed(1)} ${bx.toFixed(1)} ${by.toFixed(1)}`;
  };
  const pass = () => [side(0, 0, w, 0), side(w, 0, w, h), side(w, h, 0, h), side(0, h, 0, 0)].join(' ');
  return [pass(), pass()];
}

const PAD = 8;
const boxes = Array.from(document.querySelectorAll<HTMLElement>('.sketch-box'));

function sketchBox(el: HTMLElement, i: number) {
  const w = el.offsetWidth;
  const h = el.offsetHeight;
  if (!w || !h) return;
  let svg = el.querySelector<SVGSVGElement>(':scope > .rough');
  if (!svg) {
    svg = document.createElementNS(SVGNS, 'svg');
    svg.classList.add('rough');
    svg.setAttribute('aria-hidden', 'true');
    svg.setAttribute('focusable', 'false');
    for (let k = 0; k < 2; k++) svg.appendChild(document.createElementNS(SVGNS, 'path'));
    el.prepend(svg);
  }
  svg.setAttribute('viewBox', `${-PAD} ${-PAD} ${w + PAD * 2} ${h + PAD * 2}`);
  svg.setAttribute('width', String(w + PAD * 2));
  svg.setAttribute('height', String(h + PAD * 2));
  const paths = roughRect(w, h, 1013 * (i + 1));
  svg.querySelectorAll('path').forEach((p, k) => p.setAttribute('d', paths[k]));
}

function sketchAll() {
  boxes.forEach(sketchBox);
}

/* ---------------- Animations ---------------- */

let ctx: gsap.Context | null = null;

function finish() {
  ctx?.revert();
  ctx = null;
  document.documentElement.classList.add('drawn');
}

function animate() {
  ctx?.revert();
  document.documentElement.classList.remove('drawn');
  ctx = gsap.context(() => {
    // The opening drawing: construction lines, then the outline, then dimensions and notes.
    const hero = document.querySelector('[data-hero-drawing]');
    if (hero) {
      const tl = gsap.timeline({ defaults: { ease: 'power1.inOut' }, delay: 0.2 });
      tl.from(hero.querySelectorAll('[data-draw="cons"] > *'), { drawSVG: 0, duration: 0.7, stagger: 0.08 })
        .from(hero.querySelectorAll('[data-draw="obj"] > *'), { drawSVG: 0, duration: 1.1, stagger: 0.2 }, '-=0.3')
        .from(hero.querySelectorAll('[data-draw="dims"] > *'), { drawSVG: 0, duration: 0.5, stagger: 0.06 }, '-=0.2')
        .from(hero.querySelectorAll('[data-draw="notes"] > *'), { opacity: 0, duration: 0.4, stagger: 0.12 }, '-=0.2');
      gsap.from('.hero .lettering', { clipPath: 'inset(0 100% 0 0)', duration: 1.4, ease: 'power2.out', delay: 0.5 });
    }

    // Pencil boxes sketch themselves in as each card arrives.
    boxes.forEach((el) => {
      const paths = el.querySelectorAll(':scope > .rough path');
      if (!paths.length) return;
      gsap.from(paths, {
        drawSVG: 0,
        duration: 0.9,
        stagger: 0.25,
        ease: 'power1.inOut',
        clearProps: 'strokeDasharray,strokeDashoffset',
        scrollTrigger: { trigger: el, start: 'top 88%', once: true },
      });
    });

    // Dimension lines stretch out from the label as the heading scrolls up the page.
    document.querySelectorAll<HTMLElement>('.dim').forEach((dim) => {
      gsap.from(dim.querySelectorAll('[data-dim-line]'), {
        scaleX: 0,
        ease: 'none',
        scrollTrigger: { trigger: dim, start: 'top 92%', end: 'top 55%', scrub: 0.6 },
      });
      gsap.from(dim.querySelectorAll('.dim-end'), {
        opacity: 0,
        scrollTrigger: { trigger: dim, start: 'top 60%', toggleActions: 'play none none reverse' },
        duration: 0.3,
      });
    });

    // Margin notes are written in, left to right.
    document.querySelectorAll<HTMLElement>('.margin-note').forEach((note) => {
      gsap.from(note, {
        clipPath: 'inset(0 100% 0 0)',
        duration: 1.2,
        ease: 'power1.out',
        scrollTrigger: { trigger: note, start: 'top 85%', once: true },
      });
    });
  });
}

/* ---------------- Revs C to G: the 3D model ---------------- */

// The scene only shows while one of its chapters is on screen, so the margins of the
// paper and blueprint chapters stay paper.
const sceneSheets = document.querySelectorAll<HTMLElement>('.scene-sheet');
const root = document.documentElement;
if (sceneSheets.length && 'IntersectionObserver' in window) {
  const visible = new Set<Element>();
  const sceneIo = new IntersectionObserver((entries) => {
    for (const e of entries) {
      if (e.isIntersecting) visible.add(e.target);
      else visible.delete(e.target);
    }
    root.classList.toggle('scene-in-view', visible.size > 0);
    document.dispatchEvent(new Event('sceneview'));
  });
  sceneSheets.forEach((el) => sceneIo.observe(el));
} else {
  root.classList.add('scene-in-view');
}

// Three.js is only downloaded when you get close to the first 3D chapter, and only if the
// browser can draw it. Without WebGL the chapters keep a plain dark drafting board.
function webglOk() {
  try {
    const c = document.createElement('canvas');
    return Boolean(c.getContext('webgl2') || c.getContext('webgl'));
  } catch {
    return false;
  }
}
let sceneLoaded = false;
const saveData = (navigator as Navigator & { connection?: { saveData?: boolean } }).connection?.saveData;
// Decide up front, so a phone without WebGL never shows empty windows waiting for a model.
const canDraw3d = sceneSheets.length > 0 && !saveData && webglOk();
if (sceneSheets.length > 0 && !canDraw3d) {
  root.classList.add('no-webgl');
  root.dataset.scene3d = saveData ? 'Off (data saver)' : 'Off (no WebGL)';
}
function loadScene() {
  if (sceneLoaded || !canDraw3d) return;
  sceneLoaded = true;
  root.dataset.scene3d = 'Loading';
  import('./scene')
    .then((m) => m.startScene())
    .catch(() => {
      root.classList.add('no-webgl');
      root.dataset.scene3d = 'Off (could not start)';
    });
}
// Load as soon as any 3D chapter comes near, so a jump from the sheet list to a later
// chapter still finds the model ready.
if (canDraw3d && 'IntersectionObserver' in window) {
  const io = new IntersectionObserver(
    (entries) => {
      if (entries.some((e) => e.isIntersecting)) {
        io.disconnect();
        loadScene();
      }
    },
    { rootMargin: '150% 0px 150% 0px' },
  );
  sceneSheets.forEach((el) => io.observe(el));
} else if (canDraw3d) {
  loadScene();
}

/* ---------------- Wiring ---------------- */

sketchAll();
if (getMotion() === 'on') animate();
else finish();

let resizeTimer = 0;
window.addEventListener('resize', () => {
  window.clearTimeout(resizeTimer);
  resizeTimer = window.setTimeout(() => {
    sketchAll();
    ScrollTrigger.refresh();
  }, 150);
});
window.addEventListener('load', () => {
  sketchAll();
  ScrollTrigger.refresh();
});
document.addEventListener('motionchange', (e) => {
  if ((e as CustomEvent<string>).detail === 'on') animate();
  else finish();
});
