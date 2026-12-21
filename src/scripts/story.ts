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
    if (hasLanded) landed?.classList.add('arrived');
  }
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
window.addEventListener('resize', onScroll);
document.addEventListener('motionchange', (e) => {
  const motion = (e as CustomEvent<string>).detail;
  if (motion === 'on') {
    startMotion();
  } else {
    reveals.forEach((el) => el.classList.add('in'));
    landed?.classList.add('arrived');
  }
});

onScroll();
if (getMotion() === 'on') {
  startMotion();
} else {
  reveals.forEach((el) => el.classList.add('in'));
  landed?.classList.add('arrived');
}
