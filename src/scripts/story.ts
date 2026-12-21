import { getMotion } from './motion';

/**
 * The scroll story:
 *  - the chapter index marks where you are and fills in each chapter's colour as you pass it
 *  - the paper plane follows your scroll, picks up the colour of the chapter it is flying
 *    through, and lands on Contact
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
function setCurrent(id: string) {
  if (id === currentId) return;
  currentId = id;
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
let celebrated = false;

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
  if (section) plane.style.setProperty('--plane-fill', section.dataset.planeColor || '#ffffff');

  // Land on Contact.
  if (contact) {
    const top = contact.getBoundingClientRect().top;
    const hasLanded = top < window.innerHeight * 0.55;
    plane.classList.toggle('landed', hasLanded);
    if (hasLanded) {
      landed?.classList.add('arrived');
      if (!celebrated) {
        celebrated = true;
        window.setTimeout(burst, 650);
      }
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


/* ---------------- Colour blooms ---------------- */

// Chapters with colour start blank and the colour spreads out from the plane when you arrive.
const bloomable = sections.filter((s) => Number(s.dataset.stage) >= 1 && Number(s.dataset.stage) <= 5);
bloomable.forEach((s) => s.classList.add('can-bloom'));

function bloomUpTo(current: HTMLElement | undefined) {
  if (!current) return;
  const line = window.innerHeight * 0.75;
  const planeBox = plane?.getBoundingClientRect();
  for (const s of bloomable) {
    if (s.classList.contains('bloomed')) continue;
    const rect = s.getBoundingClientRect();
    if (rect.top > line) continue;
    // Start the bloom where the plane is, or at the top right if it is hidden.
    const px = planeBox && planeBox.width ? planeBox.left + planeBox.width / 2 : window.innerWidth;
    const py = planeBox && planeBox.width ? planeBox.top + planeBox.height / 2 : rect.top;
    s.style.setProperty('--bx', `${Math.round(px - rect.left)}px`);
    s.style.setProperty('--by', `${Math.round(Math.max(0, py - rect.top))}px`);
    s.classList.add('bloomed');
  }
}

/* ---------------- Flight trail ---------------- */

// A dotted line drawn behind the plane, through the whole page, as you scroll.
const trail = document.querySelector<SVGSVGElement>('[data-trail]');
const trailPath = document.querySelector<SVGPathElement>('[data-trail-path]');
const trailMask = document.querySelector<SVGPathElement>('[data-trail-mask]');
const trailGrad = document.querySelector<SVGLinearGradientElement>('[data-trail-grad]');
const trailBox = document.querySelector<SVGMaskElement>('[data-trail-maskbox]');
let trailReady = false;

function buildTrail() {
  trailReady = false;
  if (!trail || !trailPath || !trailMask || !trailGrad || !plane) return;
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

  // The trail picks up each chapter's colour on the way down.
  trailGrad.setAttribute('y2', String(height));
  trailGrad.replaceChildren(
    ...sections.flatMap((s) => {
      const color = s.id === 'contact' ? '#fde68a' : s.id === 'start' ? '#d4d4d8' : getComputedStyle(s).getPropertyValue('--accent').trim() || '#111111';
      const stops = [s.offsetTop / height, (s.offsetTop + s.offsetHeight) / height];
      return stops.map((o) => {
        const stop = document.createElementNS('http://www.w3.org/2000/svg', 'stop');
        stop.setAttribute('offset', Math.min(1, Math.max(0, o)).toFixed(4));
        stop.setAttribute('stop-color', color);
        return stop;
      });
    }),
  );
  trailReady = true;
}

function updateTrail(progress: number) {
  if (!trailReady || !trailMask) return;
  trailMask.setAttribute('stroke-dashoffset', (1 - progress).toFixed(4));
}

/* ---------------- Landing burst ---------------- */

const confettiColors = ['#fde68a', '#a7f3d0', '#bfdbfe', '#fbcfe8', '#fdba74', '#c4b5fd', '#ffffff'];

function burst() {
  if (!contact || getMotion() !== 'on') return;
  const layer = document.createElement('div');
  layer.className = 'confetti';
  layer.setAttribute('aria-hidden', 'true');
  contact.appendChild(layer);
  const box = contact.getBoundingClientRect();
  const from = landed?.getBoundingClientRect();
  const ox = from ? from.left + from.width / 2 - box.left : box.width / 2;
  const oy = from ? from.top + from.height / 2 - box.top : 120;
  const pieces = window.innerWidth < 640 ? 45 : 80;
  let left = pieces;
  for (let i = 0; i < pieces; i++) {
    const el = document.createElement('i');
    if (i % 3 === 0) el.className = 'tri';
    el.style.background = confettiColors[i % confettiColors.length];
    el.style.left = `${ox}px`;
    el.style.top = `${oy}px`;
    layer.appendChild(el);
    const angle = -Math.PI / 2 + (Math.random() - 0.5) * Math.PI * 1.3;
    const speed = 220 + Math.random() * 380;
    const dx = Math.cos(angle) * speed;
    const dy = Math.sin(angle) * speed;
    const fall = 380 + Math.random() * 420;
    const spin = (Math.random() - 0.5) * 1080;
    const anim = el.animate(
      [
        { transform: 'translate(0, 0) rotate(0deg)', opacity: 1 },
        { transform: `translate(${dx * 0.8}px, ${dy * 0.8}px) rotate(${spin * 0.5}deg)`, opacity: 1, offset: 0.35 },
        { transform: `translate(${dx * 1.15}px, ${dy * 0.4 + fall}px) rotate(${spin}deg)`, opacity: 0 },
      ],
      { duration: 1800 + Math.random() * 900, easing: 'cubic-bezier(.2,.6,.4,1)', fill: 'forwards' },
    );
    anim.onfinish = () => {
      left -= 1;
      if (left === 0) layer.remove();
    };
  }
}

/* ---------------- Tilting project cards ---------------- */

const finePointer = window.matchMedia('(hover: hover) and (pointer: fine)');
document.querySelectorAll<HTMLElement>('.project').forEach((card) => {
  card.addEventListener('pointermove', (e) => {
    if (!finePointer.matches || getMotion() !== 'on') return;
    const r = card.getBoundingClientRect();
    const px = (e.clientX - r.left) / r.width - 0.5;
    const py = (e.clientY - r.top) / r.height - 0.5;
    card.classList.add('tilting');
    card.style.transform = `perspective(900px) rotateX(${(-py * 9).toFixed(2)}deg) rotateY(${(px * 11).toFixed(2)}deg) translateY(-4px)`;
    card.style.setProperty('--mx', `${((px + 0.5) * 100).toFixed(1)}%`);
    card.style.setProperty('--my', `${((py + 0.5) * 100).toFixed(1)}%`);
  });
  card.addEventListener('pointerleave', () => {
    card.classList.remove('tilting');
    card.style.transform = '';
  });
});

/* ---------------- Numbers that count up ---------------- */

const counters = Array.from(document.querySelectorAll<HTMLElement>('[data-count]'));
function countUp(el: HTMLElement) {
  const target = Number(el.dataset.count) || 0;
  const start = performance.now();
  const duration = 1400;
  const tick = (now: number) => {
    const t = Math.min(1, (now - start) / duration);
    const eased = 1 - Math.pow(1 - t, 3);
    el.textContent = String(Math.round(target * eased));
    if (t < 1) requestAnimationFrame(tick);
  };
  requestAnimationFrame(tick);
}
const counterObserver: IntersectionObserver | null =
  'IntersectionObserver' in window
    ? new IntersectionObserver(
        (entries) => {
          for (const e of entries) {
            if (!e.isIntersecting) continue;
            counterObserver?.unobserve(e.target);
            if (getMotion() === 'on') countUp(e.target as HTMLElement);
          }
        },
        { threshold: 0.6 },
      )
    : null;
if (getMotion() === 'on' && counterObserver) {
  counters.forEach((el) => {
    el.textContent = '0';
    counterObserver.observe(el);
  });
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
  counters.forEach((el) => (el.textContent = el.dataset.count ?? el.textContent));
  bloomable.forEach((s) => s.classList.add('bloomed'));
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
    if (getMotion() === 'on') {
      updatePlane();
      bloomUpTo(s);
    }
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
    bloomUpTo(currentSection());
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
