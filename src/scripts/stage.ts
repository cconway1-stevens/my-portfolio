import { getMotion } from './motion';

/**
 * The opening scene: a spotlight on a dark stage, drawn as 1-bit dithered
 * pixels like a pencil-and-paper halftone, with dust drifting through the
 * beam. Raw WebGL, one fragment shader, no libraries.
 *
 * It renders at low resolution and is scaled up with crisp pixels, runs at
 * up to 30 frames a second, stops when the opening scene is off screen or
 * the tab is hidden, and draws one still frame when motion is off.
 * Without WebGL a CSS spotlight takes its place.
 */

const canvas = document.querySelector<HTMLCanvasElement>('[data-stage-canvas]');
const hero = canvas?.closest<HTMLElement>('.hero');

const vertex = `
attribute vec2 a;
void main() { gl_Position = vec4(a, 0.0, 1.0); }
`;

const fragment = `
precision mediump float;
uniform vec2 uRes;
uniform float uTime;
uniform vec2 uLight;

float bayer2(vec2 a) { a = floor(a); return fract(a.x / 2.0 + a.y * a.y * 0.75); }
float bayer4(vec2 a) { return bayer2(0.5 * a) * 0.25 + bayer2(a); }
float bayer8(vec2 a) { return bayer4(0.5 * a) * 0.25 + bayer2(a); }

float hash(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
float noise(vec2 p) {
  vec2 i = floor(p);
  vec2 f = fract(p);
  vec2 u = f * f * (3.0 - 2.0 * f);
  return mix(mix(hash(i), hash(i + vec2(1.0, 0.0)), u.x), mix(hash(i + vec2(0.0, 1.0)), hash(i + vec2(1.0, 1.0)), u.x), u.y);
}
float fbm(vec2 p) {
  float v = 0.0;
  float a = 0.5;
  for (int i = 0; i < 4; i++) { v += a * noise(p); p *= 2.0; a *= 0.5; }
  return v;
}

void main() {
  vec2 cell = gl_FragCoord.xy;
  vec2 uv = cell / uRes;
  float aspect = uRes.x / uRes.y;
  vec2 p = vec2(uv.x * aspect, uv.y);
  vec2 l = vec2(uLight.x * aspect, uLight.y);

  // The pool of light on the stage floor: an ellipse.
  vec2 q = (p - l) * vec2(1.0, 2.6);
  float pool = smoothstep(0.62, 0.0, length(q));

  // The beam, falling from above the top edge down to the pool.
  vec2 top = vec2(l.x + 0.18, 1.15);
  vec2 dir = normalize(l - top);
  vec2 rel = p - top;
  float along = dot(rel, dir);
  float across = abs(rel.x * dir.y - rel.y * dir.x);
  float width = 0.04 + along * 0.32;
  float beam = smoothstep(width, width * 0.35, across) * smoothstep(0.0, 0.5, along) * step(along, length(l - top) + 0.1);

  // Haze drifting through the light.
  float haze = fbm(p * 3.0 + vec2(uTime * 0.04, -uTime * 0.06));

  // Dust: single pixels rising slowly, only inside the light.
  float dust = step(0.996, hash(floor(cell / 1.0) + vec2(0.0, floor(uTime * 6.0))));

  float light = pool * (0.55 + 0.45 * haze) + beam * (0.32 + 0.5 * haze);
  light += dust * max(beam, pool) * 0.9;
  light = clamp(light, 0.0, 1.0);

  float on = step(bayer8(cell) + 0.02, light * 0.92);
  // Warm paper white, kept dim so text over it stays easy to read.
  vec3 ink = vec3(0.36, 0.36, 0.39);
  gl_FragColor = vec4(ink * on, on);
}
`;

function compile(gl: WebGLRenderingContext, type: number, src: string) {
  const s = gl.createShader(type);
  if (!s) return null;
  gl.shaderSource(s, src);
  gl.compileShader(s);
  return gl.getShaderParameter(s, gl.COMPILE_STATUS) ? s : null;
}

function start() {
  if (!canvas || !hero) return;
  const gl = canvas.getContext('webgl', { premultipliedAlpha: true, antialias: false, alpha: true });
  if (!gl) return;
  const vs = compile(gl, gl.VERTEX_SHADER, vertex);
  const fs = compile(gl, gl.FRAGMENT_SHADER, fragment);
  if (!vs || !fs) return;
  const program = gl.createProgram();
  if (!program) return;
  gl.attachShader(program, vs);
  gl.attachShader(program, fs);
  gl.linkProgram(program);
  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) return;
  gl.useProgram(program);

  const buffer = gl.createBuffer();
  gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
  const loc = gl.getAttribLocation(program, 'a');
  gl.enableVertexAttribArray(loc);
  gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0);

  const uRes = gl.getUniformLocation(program, 'uRes');
  const uTime = gl.getUniformLocation(program, 'uTime');
  const uLight = gl.getUniformLocation(program, 'uLight');

  hero.classList.add('has-stage');

  // Each dithered pixel is 3 CSS pixels.
  const PIXEL = 3;
  let w = 0;
  let h = 0;
  function resize() {
    if (!canvas || !gl) return;
    const rect = canvas.getBoundingClientRect();
    w = Math.max(1, Math.round(rect.width / PIXEL));
    h = Math.max(1, Math.round(rect.height / PIXEL));
    canvas.width = w;
    canvas.height = h;
    gl.viewport(0, 0, w, h);
  }

  // The spotlight sits to the right of the text on wide screens, and leans
  // a little toward the pointer.
  const home = () => (window.innerWidth >= 1024 ? { x: 0.72, y: 0.34 } : { x: 0.62, y: 0.22 });
  let target = home();
  let light = { ...target };
  hero.addEventListener('pointermove', (e) => {
    const r = hero.getBoundingClientRect();
    const base = home();
    target = {
      x: base.x + ((e.clientX - r.left) / r.width - 0.5) * 0.12,
      y: base.y - ((e.clientY - r.top) / r.height - 0.5) * 0.06,
    };
  });
  hero.addEventListener('pointerleave', () => (target = home()));

  let visible = true;
  let raf = 0;
  let last = 0;
  const t0 = performance.now();

  function draw(now: number) {
    if (!gl) return;
    light.x += (target.x - light.x) * 0.06;
    light.y += (target.y - light.y) * 0.06;
    gl.uniform2f(uRes, w, h);
    gl.uniform1f(uTime, (now - t0) / 1000);
    gl.uniform2f(uLight, light.x, light.y);
    gl.clearColor(0, 0, 0, 0);
    gl.clear(gl.COLOR_BUFFER_BIT);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
  }

  function loop(now: number) {
    raf = 0;
    if (!visible || document.hidden || getMotion() !== 'on') return;
    if (now - last >= 1000 / 30) {
      last = now;
      draw(now);
    }
    raf = requestAnimationFrame(loop);
  }

  function play() {
    if (getMotion() !== 'on') {
      // One still frame.
      target = home();
      light = { ...target };
      draw(t0 + 4000);
      return;
    }
    if (!raf) raf = requestAnimationFrame(loop);
  }

  resize();
  play();

  new IntersectionObserver((entries) => {
    visible = entries[0]?.isIntersecting ?? true;
    if (visible) play();
  }).observe(hero);
  document.addEventListener('visibilitychange', () => {
    if (!document.hidden) play();
  });
  document.addEventListener('motionchange', () => play());
  window.addEventListener('resize', () => {
    resize();
    target = home();
    play();
    if (getMotion() !== 'on') draw(t0 + 4000);
  });
}

start();

export {};
