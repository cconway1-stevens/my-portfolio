// Checks every text/background colour pair used by the colour story against
// WCAG 2.1 AA (4.5:1 for normal text). Run: node scripts/check-contrast.mjs
const lum = (hex) => {
  const c = hex.replace('#', '').match(/../g).map((h) => parseInt(h, 16) / 255);
  const [r, g, b] = c.map((v) => (v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4));
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
};
const ratio = (a, b) => {
  const [x, y] = [lum(a), lum(b)].sort((p, q) => q - p);
  return (x + 0.05) / (y + 0.05);
};

const ink = '#111111';
const inkSoft = '#3f3f46';
const chapters = [
  ['first-lessons', '#111111', '#fafafa'],
  ['hands-on', '#1d4ed8', '#f5f8ff'],
  ['shipping', '#0f766e', '#effaf8'],
  ['research', '#6d28d9', '#f6f2ff'],
  ['now', '#0e7490', '#effbfd'],
  ['builds', '#c2410c', '#fff6ef'],
  ['toolbox', '#be185d', '#fff1f7'],
];
const pairs = [
  ['body text on white', ink, '#ffffff'],
  ['secondary text on white', inkSoft, '#ffffff'],
  ['index current item', ink, '#f4f4f5'],
  ['index item', inkSoft, '#ffffff'],
  ['primary button', '#ffffff', ink],
  ['ruled paper line under text', ink, '#f0f0f0'],
  ['form field border (non-text, 3:1)', '#52525b', '#ffffff', 3],
];
for (const [id, accent, tint] of chapters) {
  pairs.push([`${id}: body text on tint`, ink, tint]);
  pairs.push([`${id}: secondary text on tint`, inkSoft, tint]);
  pairs.push([`${id}: accent text on tint`, accent, tint]);
  pairs.push([`${id}: accent text on white card`, accent, '#ffffff']);
}
for (const stop of ['#1e3a8a', '#5b21b6', '#9d174d', '#9a3412']) {
  pairs.push([`contact: white text on gradient ${stop}`, '#ffffff', stop]);
}

let failed = 0;
for (const [name, fg, bg, min = 4.5] of pairs) {
  const r = ratio(fg, bg);
  const ok = r >= min;
  if (!ok) failed++;
  console.log(`${ok ? 'pass' : 'FAIL'}  ${r.toFixed(2).padStart(5)}:1  ${name}`);
}
process.exitCode = failed ? 1 : 0;
