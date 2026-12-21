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

// Colours from src/styles/global.css. On the 3D sheets text sits on panels at 90%
// opacity over a dark scene; the panel colour below is what that comes to.
const ink = '#1c1d1f';
const inkSoft = '#4a4d52';
const paper = '#f4f1e8';
const card = '#faf8f2';
const pairs = [
  ['Rev A body text on paper', ink, paper],
  ['Rev A secondary text on paper', inkSoft, paper],
  ['Rev A body text on a card', ink, card],
  ['Rev A secondary text on a card', inkSoft, card],
  ['Rev A text on a major grid line', inkSoft, '#dcdcd8'],
  ['index current sheet', ink, '#e9e4d6'],
  ['index sheet', inkSoft, paper],
  ['primary button', '#ffffff', ink],
  ['render label', '#ffffff', ink],
  ['Rev B heading on blueprint', '#eef4ff', '#12345e'],
  ['Rev B secondary on blueprint', '#c3d4ea', '#12345e'],
  ['Rev B card heading', '#ffffff', '#0e2a4e'],
  ['Rev B card text', '#eef4ff', '#0e2a4e'],
  ['Rev B card secondary', '#c3d4ea', '#0e2a4e'],
  ['Rev B link and summary', '#9fd0ff', '#0e2a4e'],
  ['Revs C to G text on a panel', '#eef3fa', '#0e1626'],
  ['Revs C to G secondary text on a panel', '#b7c4d6', '#0e1626'],
  ['Revs C to G link on a panel', '#8cc8ff', '#0e1626'],
  ['Revs C to G secondary on the bare board', '#b7c4d6', '#0a1424'],
  ['scene readout', '#eef3fa', '#0a101c'],
  ['primary button on a dark sheet', '#06101f', '#8cc8ff'],
  ['contact form field text', '#eef3fa', '#070d18'],
  ['contact form field border (non-text, 3:1)', '#8394ad', '#070d18', 3],
  ['online stamp (decoration, checked anyway)', '#6dffa6', '#0e1626'],
  ['terminal text', '#8dffb5', '#050a07'],
  ['terminal secondary', '#5fc98a', '#050a07'],
  ['terminal table heading', '#c9ffdc', '#050a07'],
  ['stats panel secondary', inkSoft, card],
];

let failed = 0;
for (const [name, fg, bg, min = 4.5] of pairs) {
  const r = ratio(fg, bg);
  const ok = r >= min;
  if (!ok) failed++;
  console.log(`${ok ? 'pass' : 'FAIL'}  ${r.toFixed(2).padStart(5)}:1  ${name}`);
}
process.exitCode = failed ? 1 : 0;
