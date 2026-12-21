import { getMotion } from './motion';

/**
 * Live stats about this page, measured in the visitor's browser with the
 * standard Performance APIs. Nothing is sent anywhere.
 */

const hud = document.querySelector<HTMLElement>('[data-hud]');
const panel = document.querySelector<HTMLElement>('[data-hud-panel]');
const toggle = document.querySelector<HTMLButtonElement>('[data-hud-toggle]');
const hideButton = document.querySelector<HTMLButtonElement>('[data-hud-hide]');
const showButtons = document.querySelectorAll<HTMLButtonElement>('[data-hud-show]');
const chipFps = document.querySelector<HTMLElement>('[data-hud-chip-fps]');
const chipWeight = document.querySelector<HTMLElement>('[data-hud-chip-weight]');
const chipLabel = document.querySelector<HTMLElement>('[data-hud-chip-label]');
const chipLive = document.querySelector<HTMLElement>('[data-hud-chip-live]');
// The chip reads "Live stats" until there is a real reading, so it never shows dashes.
function showChipLive() {
  if (chipLive?.hidden) {
    chipLive.hidden = false;
    if (chipLabel) chipLabel.hidden = true;
  }
}
const spark = document.querySelector<SVGPolylineElement>('[data-hud-spark]');
const cell = (key: string) => document.querySelector<HTMLElement>(`[data-stat="${key}"]`);

const KEY = 'hud';
const kb = (bytes: number) =>
  bytes >= 1024 * 1024 ? `${(bytes / 1024 / 1024).toFixed(2)} MB` : `${Math.max(1, Math.round(bytes / 1024))} KB`;
const ms = (n: number) => (n >= 1000 ? `${(n / 1000).toFixed(2)} s` : `${Math.round(n)} ms`);

function set(key: string, text: string) {
  const el = cell(key);
  if (el && el.textContent !== text) el.textContent = text;
}

/* ---------- Visibility ---------- */

function setHidden(hidden: boolean) {
  if (!hud) return;
  hud.hidden = hidden;
  showButtons.forEach((b) => ((b.closest('li') ?? b).hidden = !hidden));
  try {
    localStorage.setItem(KEY, hidden ? 'hidden' : 'shown');
  } catch {
    /* storage blocked */
  }
  if (!hidden) startFps();
}

function setOpen(open: boolean) {
  if (!panel || !toggle) return;
  panel.hidden = !open;
  toggle.setAttribute('aria-expanded', String(open));
  if (open) refresh();
}

toggle?.addEventListener('click', () => setOpen(panel?.hidden === true));
hideButton?.addEventListener('click', () => {
  setOpen(false);
  setHidden(true);
  showButtons[0]?.focus();
});
showButtons.forEach((b) =>
  b.addEventListener('click', () => {
    setHidden(false);
    toggle?.focus();
  }),
);
document.addEventListener('keydown', (e) => {
  if (e.key === 'Escape' && panel && !panel.hidden) {
    setOpen(false);
    toggle?.focus();
  }
});

/* ---------- Page weight and timings ---------- */

let lcp = 0;
let cls = 0;
let lcpSupported = false;
let clsSupported = false;

try {
  new PerformanceObserver((list) => {
    const entries = list.getEntries();
    const lastEntry = entries[entries.length - 1];
    if (lastEntry) lcp = lastEntry.startTime;
  }).observe({ type: 'largest-contentful-paint', buffered: true });
  lcpSupported = true;
} catch {
  /* not supported in this browser */
}

try {
  new PerformanceObserver((list) => {
    for (const entry of list.getEntries() as (PerformanceEntry & { value: number; hadRecentInput: boolean })[]) {
      if (!entry.hadRecentInput) cls += entry.value;
    }
  }).observe({ type: 'layout-shift', buffered: true });
  clsSupported = true;
} catch {
  /* not supported in this browser */
}

function weights() {
  const nav = performance.getEntriesByType('navigation')[0] as PerformanceNavigationTiming | undefined;
  const resources = performance.getEntriesByType('resource') as PerformanceResourceTiming[];
  const size = (e: PerformanceResourceTiming) => e.transferSize || e.encodedBodySize || 0;
  let total = nav ? size(nav) : 0;
  let js = 0;
  let cached = nav ? nav.transferSize === 0 : false;
  for (const r of resources) {
    total += size(r);
    if (r.initiatorType === 'script' || /\.m?js(\?|$)/.test(r.name)) js += size(r);
    if (r.transferSize !== 0) cached = false;
  }
  return { total, js, cached };
}

function scrollStats() {
  const max = document.documentElement.scrollHeight - window.innerHeight;
  const pct = max > 0 ? Math.round((window.scrollY / max) * 100) : 100;
  const current = document.querySelector<HTMLElement>('[data-index-link][aria-current="true"]');
  const scene = current
    ? `${current.querySelector('.num')?.textContent ?? ''} ${current.textContent?.replace(/^\s*\d+\s*/, '').trim() ?? ''}`.trim()
    : document.title.split('|')[0].trim();
  return { pct, scene };
}

function refresh() {
  const w = weights();
  const weightText = `${kb(w.total)}${w.cached ? ' (cached)' : ''}`;
  set('weight', weightText);
  if (chipWeight && chipWeight.textContent !== kb(w.total)) chipWeight.textContent = kb(w.total);
  set('js', kb(w.js));
  const fcp = performance.getEntriesByName('first-contentful-paint')[0];
  set('fcp', fcp ? ms(fcp.startTime) : 'not reported');
  set('lcp', lcpSupported && lcp ? ms(lcp) : 'not reported by this browser');
  set('cls', clsSupported ? cls.toFixed(3) : 'not reported by this browser');
  set('dom', document.getElementsByTagName('*').length.toLocaleString());
  const s = scrollStats();
  set('scroll', `${s.pct}%`);
  set('scene', s.scene || 'Opening');
  set('3d', document.documentElement.dataset.scene3d || 'Not loaded yet');
  set('motion', getMotion() === 'on' ? 'on' : 'off (reduced)');
}

/* ---------- Frame rate ---------- */

const samples: number[] = [];
let frames = 0;
let windowStart = 0;
let fpsRaf = 0;

function fpsLoop(now: number) {
  fpsRaf = 0;
  if (!hud || hud.hidden || document.hidden) return;
  if (!windowStart) windowStart = now;
  frames += 1;
  const elapsed = now - windowStart;
  if (elapsed >= 1000) {
    const fps = Math.round((frames * 1000) / elapsed);
    frames = 0;
    windowStart = now;
    samples.push(fps);
    if (samples.length > 30) samples.shift();
    if (chipFps) chipFps.textContent = String(fps);
    showChipLive();
    set('fps', `${fps} fps`);
    if (spark) {
      const top = Math.max(60, ...samples);
      spark.setAttribute(
        'points',
        samples.map((v, i) => `${((i / 29) * 120).toFixed(1)},${(24 - (v / top) * 22).toFixed(1)}`).join(' '),
      );
    }
    if (panel && !panel.hidden) refresh();
    else if (chipWeight) chipWeight.textContent = kb(weights().total);
  }
  fpsRaf = requestAnimationFrame(fpsLoop);
}

function startFps() {
  windowStart = 0;
  frames = 0;
  if (!fpsRaf) fpsRaf = requestAnimationFrame(fpsLoop);
}

document.addEventListener('visibilitychange', () => {
  if (!document.hidden) startFps();
});

/* ---------- Start ---------- */

let saved: string | null = null;
try {
  saved = localStorage.getItem(KEY);
} catch {
  /* storage blocked */
}
if (hud) {
  hud.classList.add('ready');
  setHidden(saved !== 'shown');
  window.addEventListener('load', () => setTimeout(refresh, 0));
}

export {};
