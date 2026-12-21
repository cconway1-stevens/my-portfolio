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

// Colours from src/styles/global.css. Washes and paint sit under semi-opaque
// panels; the backgrounds below are the darkest a panel can get.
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
  ['Rev C body text on the darkest wash', ink, '#c4d0de'],
  ['Rev C secondary text on the darkest wash', inkSoft, '#c4d0de'],
  ['Rev C link on the darkest wash', '#1f4e79', '#c4d0de'],
  ['Rev C link on paper', '#1f4e79', '#f7f2e7'],
  ['Rev D body text on a panel', ink, '#fbf8f1'],
  ['Rev D secondary text on a panel', inkSoft, '#fbf8f1'],
  ['Rev D link on a panel', '#8a3412', '#fbf8f1'],
  ['Rev D link on the form', '#8a3412', '#fffdf8'],
  ['stats panel secondary', inkSoft, card],
  ['form field border (non-text, 3:1)', '#52525b', '#ffffff', 3],
];

let failed = 0;
for (const [name, fg, bg, min = 4.5] of pairs) {
  const r = ratio(fg, bg);
  const ok = r >= min;
  if (!ok) failed++;
  console.log(`${ok ? 'pass' : 'FAIL'}  ${r.toFixed(2).padStart(5)}:1  ${name}`);
}
process.exitCode = failed ? 1 : 0;
