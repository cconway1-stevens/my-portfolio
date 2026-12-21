import { getMotion } from './motion';

/**
 * The scroll story:
 *  - the sheet index marks where you are and which revision (A to D) you are reading
 *  - the paper plane follows your scroll, changes medium with the revision it is flying
 *    through (pencil, ink, watercolor, paint), and lands on Contact
 *  - sections fade in as they arrive
 * Everything here is decoration. With scripts off or animations off, every word is still on
 * the page in the same order.
 */

const sections = Array.from(document.querySelectorAll<HTMLElement>('[data-chapter]'));
const indexLinks = new Map<string, HTMLAnchorElement>();
document.querySelectorAll<HTMLAnchorElement>('[data-index-link]').forEach((a) => {
  indexLinks.set(a.dataset.indexLink!, a);
});

/* ---------------- Chapter index ---------------- */

let currentId = '';
const revNames: Record<string, string> = { A: 'Drafting', B: 'Stabilizing', C: 'Prototyping', D: 'Final draft' };
const revLetter = document.querySelector<HTMLElement>('[data-current-rev-letter]');
const revName = document.querySelector<HTMLElement>('[data-current-rev-name]');

function setCurrent(id: string) {
  if (id === currentId) return;
  currentId = id;
  const rev = document.getElementById(id)?.dataset.rev ?? 'A';
  document.documentElement.dataset.rev = rev;
  if (revLetter) revLetter.textContent = rev;
  if (revName) revName.textContent = revNames[rev] ?? '';
  indexLinks.forEach((a, key) => {
    if (key === id) {
      a.setAttribute('aria-current', 'true');
      a.classList.add('visited');
      // On small screens the index is a horizontal strip: keep the current chapter in view.
      const strip = a.closest('ol');
      if (strip && strip.scrollWidth > strip.clientWidth) {
        const li = a.parentElement as HTMLElement;
        strip.scrollLeft = li.offsetLeft - strip.clientWidth / 2 + li.offsetWidth / 2;
      }
    } else {
      a.removeAttribute('aria-current');
    }
  });
  // Every chapter before the current one has been visited.
  let reached = false;
  for (const s of sections) {
    const link = indexLinks.get(s.id);
    if (!link) continue;
    if (!reached) link.classList.add('visited');
    if (s.id === id) reached = true;
  }
}

function currentSection(): HTMLElement | undefined {
  const line = window.innerHeight * 0.35;
  let current = sections[0];
  for (const s of sections) {
    if (s.getBoundingClientRect().top <= line) current = s;
  }
  return current;
}

/* ---------------- Reveals ---------------- */

const reveals = document.querySelectorAll<HTMLElement>('.reveal');
const revealObserver: IntersectionObserver | null =
  'IntersectionObserver' in window
    ? new IntersectionObserver(
        (entries) => {
          for (const e of entries) {
            if (e.isIntersecting) {
              e.target.classList.add('in');
              revealObserver?.unobserve(e.target);
            }
          }
        },
        { rootMargin: '0px 0px -10% 0px' },
      )
    : null;
reveals.forEach((el) => (revealObserver ? revealObserver.observe(el) : el.classList.add('in')));

/* ---------------- Paper plane ---------------- */

const plane = document.querySelector<HTMLElement>('[data-plane]');
const landed = document.querySelector<HTMLElement>('[data-landed-plane]');
const contact = document.getElementById('contact');
let lastX = 0;
let lastY = 0;
let angle = 0;
let introDone = false;

function planePosition(progress: number) {
  const w = window.innerWidth;
  const h = window.innerHeight;
  const size = plane?.offsetWidth ?? 48;

  // Small screens: the plane rides the bottom edge of the chapter strip like a
  // progress bar, so it never covers the text you are reading.
  if (w < 1024) {
    const strip = document.querySelector('.chapter-index')?.getBoundingClientRect();
    const y = (strip ? strip.bottom : 100) - size / 2;
    return { x: 8 + progress * (w - size - 16), y };
  }

  // Wide screens: fly in the gutter to the right of the text column.
  const column = document.querySelector('.chapter .inner')?.getBoundingClientRect();
  const left = (column ? column.right : w * 0.8) + 12;
  const right = w - size - 12;
  const sway = (Math.sin(progress * Math.PI * 9) + 1) / 2;
  const x = right > left ? left + (right - left) * sway : w - size - 4;
  const y = h * (0.22 + 0.5 * progress) + Math.sin(progress * Math.PI * 4) * h * 0.06;
  return { x, y };
}

function updatePlane() {
  if (!plane) return;
  const max = document.documentElement.scrollHeight - window.innerHeight;
  const progress = max > 0 ? Math.min(1, Math.max(0, window.scrollY / max)) : 0;
  const { x, y } = planePosition(progress);
  const dx = x - lastX;
  const dy = y - lastY;
  if (Math.abs(dx) + Math.abs(dy) > 0.5) {
    const target = (Math.atan2(dy, dx) * 180) / Math.PI;
    angle += (target - angle) * 0.25;
  }
  lastX = x;
  lastY = y;
  if (introDone) {
    plane.style.transform = `translate3d(${x}px, ${y}px, 0) rotate(${angle.toFixed(1)}deg)`;
  }

  const section = currentSection();
  if (section && plane.dataset.rev !== section.dataset.rev) plane.dataset.rev = section.dataset.rev ?? 'A';

  // Land on Contact.
  if (contact) {
    const top = contact.getBoundingClientRect().top;
    const hasLanded = top < window.innerHeight * 0.55;
    plane.classList.toggle('landed', hasLanded);
    if (hasLanded) {
      landed?.classList.add('arrived');
    }
  }

  updateTrail(progress);
}

function introFlight() {
  if (!plane) return;
  const start = { x: -60, y: -40 };
  const end = planePosition(0);
  if (typeof plane.animate !== 'function') {
    introDone = true;
    plane.classList.add('ready');
    updatePlane();
    return;
  }
  plane.style.transform = `translate3d(${start.x}px, ${start.y}px, 0) rotate(30deg)`;
  plane.classList.add('ready');
  const anim = plane.animate(
    [
      { transform: `translate3d(${start.x}px, ${start.y}px, 0) rotate(30deg)` },
      { transform: `translate3d(${end.x * 0.55}px, ${end.y * 0.4}px, 0) rotate(-10deg)`, offset: 0.6 },
      { transform: `translate3d(${end.x}px, ${end.y}px, 0) rotate(15deg)` },
    ],
    { duration: 2200, easing: 'cubic-bezier(.25,.6,.3,1)', fill: 'forwards' },
  );
  anim.onfinish = () => {
    introDone = true;
    lastX = end.x;
    lastY = end.y;
    angle = 15;
    anim.cancel();
    updatePlane();
  };
}


/* ---------------- Flight trail ---------------- */

// A centre line (long dash, short dash) drawn behind the plane as you scroll, in the
// medium of each revision it passes through.
const trail = document.querySelector<SVGSVGElement>('[data-trail]');
const trailPath = document.querySelector<SVGPathElement>('[data-trail-path]');
const trailMask = document.querySelector<SVGPathElement>('[data-trail-mask]');
const trailBox = document.querySelector<SVGMaskElement>('[data-trail-maskbox]');
let trailReady = false;

function buildTrail() {
  trailReady = false;
  if (!trail || !trailPath || !trailMask || !plane) return;
  const wide = window.innerWidth >= 1024 && getMotion() === 'on';
  trail.classList.toggle('on', wide);
  if (!wide) return;

  const doc = document.documentElement;
  const width = doc.clientWidth;
  // Measure without the trail itself, so it never makes the page longer.
  trail.setAttribute('height', '0');
  const height = doc.scrollHeight;
  const max = height - window.innerHeight;
  if (max <= 0) return;
  trail.setAttribute('width', String(width));
  trail.setAttribute('height', String(height));
  trail.setAttribute('viewBox', `0 0 ${width} ${height}`);
  trailBox?.setAttribute('x', '0');
  trailBox?.setAttribute('y', '0');
  trailBox?.setAttribute('width', String(width));
  trailBox?.setAttribute('height', String(height));

  const size = plane.offsetWidth || 48;
  const landAt = contact ? contact.offsetTop : height;
  const pts: string[] = [];
  const steps = 360;
  for (let i = 0; i <= steps; i++) {
    const p = i / steps;
    const { x, y } = planePosition(p);
    const docY = y + p * max + size / 2;
    if (docY > landAt) break;
    pts.push(`${(x + size / 2).toFixed(1)},${docY.toFixed(1)}`);
  }
  if (pts.length < 2) return;
  const d = `M${pts.join(' L')}`;
  trailPath.setAttribute('d', d);
  trailMask.setAttribute('d', d);

  trailReady = true;
}

function updateTrail(progress: number) {
  if (!trailReady || !trailMask) return;
  trailMask.setAttribute('stroke-dashoffset', (1 - progress).toFixed(4));
}

/* Sketch to final cut: each project image "renders" once most of it is on screen */
const medias = Array.from(document.querySelectorAll<HTMLElement>('.project .media'));
const renderObserver: IntersectionObserver | null =
  'IntersectionObserver' in window
    ? new IntersectionObserver(
        (entries) => {
          for (const e of entries) {
            if (!e.isIntersecting) continue;
            renderObserver?.unobserve(e.target);
            e.target.classList.add('rendered');
          }
        },
        { threshold: 0.55 },
      )
    : null;
if (renderObserver) medias.forEach((m) => renderObserver.observe(m));
else medias.forEach((m) => m.classList.add('rendered'));

function showAllFinished() {
  medias.forEach((m) => m.classList.add('rendered'));
}

/* ---------------- Wiring ---------------- */

let ticking = false;
function onScroll() {
  if (ticking) return;
  ticking = true;
  requestAnimationFrame(() => {
    ticking = false;
    const s = currentSection();
    if (s) setCurrent(s.id);
    if (getMotion() === 'on') updatePlane();
  });
}

function startMotion() {
  if (!plane) return;
  if (window.scrollY < 40) {
    introFlight();
  } else {
    introDone = true;
    plane.classList.add('ready');
    updatePlane();
  }
}

window.addEventListener('scroll', onScroll, { passive: true });
window.addEventListener('resize', () => {
  buildTrail();
  onScroll();
});
document.addEventListener('motionchange', (e) => {
  const motion = (e as CustomEvent<string>).detail;
  buildTrail();
  if (motion === 'on') {
    startMotion();
  } else {
    reveals.forEach((el) => el.classList.add('in'));
    landed?.classList.add('arrived');
    showAllFinished();
  }
});

buildTrail();
// Fonts and images can change the page height, so measure the trail again once they settle.
window.addEventListener('load', () => {
  buildTrail();
  onScroll();
});
onScroll();
if (getMotion() === 'on') {
  startMotion();
} else {
  showAllFinished();
  reveals.forEach((el) => el.classList.add('in'));
  landed?.classList.add('arrived');
}
