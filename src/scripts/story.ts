import { getMotion } from './motion';
import { revs } from '../data/chapters';

/**
 * The scroll story:
 *  - the sheet index marks where you are and which revision (A to G) you are reading
 *  - sections fade in as they arrive
 *  - the finished part is stamped "Online" when Contact arrives
 * The 3D model lives in scene.ts and the boot screen in terminal.ts.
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
const revNames: Record<string, string> = Object.fromEntries(Object.entries(revs).map(([k, r]) => [k, r.name]));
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

/* ---------------- Contact: stamped when it arrives ---------------- */

const contactPanel = document.querySelector<HTMLElement>('#contact .inner');
function markArrived() {
  contactPanel?.classList.add('arrived');
}
const contactObserver: IntersectionObserver | null =
  'IntersectionObserver' in window && contactPanel
    ? new IntersectionObserver(
        (entries) => {
          if (entries.some((e) => e.isIntersecting)) {
            markArrived();
            contactObserver?.disconnect();
          }
        },
        { threshold: 0.3 },
      )
    : null;
if (contactObserver && contactPanel) contactObserver.observe(contactPanel);
else markArrived();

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
  });
}

function showEverything() {
  reveals.forEach((el) => el.classList.add('in'));
  markArrived();
  showAllFinished();
}

window.addEventListener('scroll', onScroll, { passive: true });
window.addEventListener('resize', onScroll);
window.addEventListener('load', onScroll);
document.addEventListener('motionchange', (e) => {
  if ((e as CustomEvent<string>).detail === 'off') showEverything();
});

onScroll();
if (getMotion() === 'off') showEverything();
