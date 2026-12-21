// Bakes the paper and paint textures used behind the Rev C and Rev D sections.
// They are drawn with SVG filters once, at build time, so visitors never pay for
// the filters. Run: node scripts/bake-textures.mjs
import sharp from 'sharp';
import { mkdirSync } from 'node:fs';

mkdirSync('public/textures', { recursive: true });

// Rev C: loose watercolor washes, soft edges that bleed and pool.
const wash = (w, h, seed, blobs) => `
<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}">
  <defs>
    <filter id="bleed" x="-20%" y="-20%" width="140%" height="140%">
      <feTurbulence type="fractalNoise" baseFrequency="0.011" numOctaves="4" seed="${seed}" result="n"/>
      <feDisplacementMap in="SourceGraphic" in2="n" scale="110" xChannelSelector="R" yChannelSelector="G" result="d"/>
      <feGaussianBlur in="d" stdDeviation="1.2" result="soft"/>
      <feGaussianBlur in="d" stdDeviation="14" result="inner"/>
      <feComposite in="soft" in2="inner" operator="arithmetic" k2="1.5" k3="-0.75" result="pooled"/>
      <feTurbulence type="fractalNoise" baseFrequency="0.05" numOctaves="3" seed="${seed + 7}" result="g"/>
      <feColorMatrix in="g" type="matrix" values="0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  0 0 0 -0.6 1.15" result="grain"/>
      <feComposite in="pooled" in2="grain" operator="in"/>
    </filter>
  </defs>
  <g filter="url(#bleed)">
    ${blobs.map(([x, y, rx, ry, c, o]) => `<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" fill="${c}" fill-opacity="${o}"/>`).join('')}
  </g>
</svg>`;

await sharp(Buffer.from(
  wash(1400, 900, 3, [
    [260, 220, 300, 170, '#3b6ea5', 0.28],
    [1100, 160, 260, 140, '#d9a441', 0.26],
    [820, 640, 360, 190, '#2f8f83', 0.22],
    [300, 720, 240, 130, '#c46a4a', 0.18],
    [700, 360, 220, 120, '#7a8fc4', 0.16],
  ]),
))
  .webp({ quality: 70 })
  .toFile('public/textures/watercolor.webp');

// A single wash for cards, tinted later with CSS.
await sharp(Buffer.from(wash(700, 420, 11, [[350, 210, 300, 160, '#3b6ea5', 0.35]])))
  .webp({ quality: 70 })
  .toFile('public/textures/wash.webp');

// Rev D fallback: a still oil sky for visitors without WebGL.
const oil = `
<svg xmlns="http://www.w3.org/2000/svg" width="1800" height="1200" viewBox="-100 -100 1800 1200">
  <defs>
    <linearGradient id="sky" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stop-color="#25406b"/>
      <stop offset="0.45" stop-color="#6c7fa6"/>
      <stop offset="0.62" stop-color="#e2a95c"/>
      <stop offset="0.7" stop-color="#b9603a"/>
      <stop offset="1" stop-color="#2d3a2c"/>
    </linearGradient>
    <filter id="paint" filterUnits="userSpaceOnUse" x="-300" y="-300" width="2200" height="1600">
      <feTurbulence type="fractalNoise" baseFrequency="0.004 0.03" numOctaves="3" seed="5" result="n"/>
      <feDisplacementMap in="SourceGraphic" in2="n" scale="90" xChannelSelector="R" yChannelSelector="G" result="d"/>
      <feTurbulence type="fractalNoise" baseFrequency="0.012 0.07" numOctaves="2" seed="9" result="s"/>
      <feDiffuseLighting in="s" surfaceScale="3" lighting-color="#ffffff" result="light">
        <feDistantLight azimuth="235" elevation="55"/>
      </feDiffuseLighting>
      <feComposite in="d" in2="light" operator="arithmetic" k1="1.05" k2="0" k3="0" k4="0"/>
    </filter>
  </defs>
  <g filter="url(#paint)">
    <rect x="-200" y="-200" width="2000" height="1400" fill="url(#sky)"/>
    <ellipse cx="1150" cy="600" rx="120" ry="110" fill="#f6d58a" fill-opacity="0.85"/>
    <path d="M-200 720 C 300 650 520 700 800 690 C 1100 680 1300 640 1800 700 L1800 1200 L-200 1200 Z" fill="#344331"/>
    <path d="M-200 820 C 400 780 900 860 1800 800 L1800 1200 L-200 1200 Z" fill="#1f2a1d"/>
  </g>
</svg>`;
await sharp(Buffer.from(oil)).extract({ left: 100, top: 100, width: 1600, height: 1000 }).webp({ quality: 72 }).toFile('public/textures/oil.webp');

console.log('baked textures in public/textures');
