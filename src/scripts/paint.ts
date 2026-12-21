import { getMotion } from './motion';

/**
 * Rev D: the finished painting behind the last four sheets.
 *
 * Three passes in plain WebGL 1, no libraries:
 *  1. a dusk sky over an airfield, painted procedurally at low resolution
 *  2. a generalized Kuwahara filter (8 sectors, polynomial weights) that flattens it
 *     into brush-like patches of colour
 *  3. an impasto pass: each pixel gets a stroke height (dabs laid along a flow field,
 *     with bristle ridges), a surface normal from that height, and light from a lamp
 *     that follows your pointer (or your scroll on touch screens), so the paint has
 *     real raised texture with highlights
 *
 * It renders at reduced resolution, at most 30 frames a second, only while a Rev D
 * sheet is on screen and the tab is visible. With motion off it paints one still frame.
 * Without WebGL the baked still painting (textures/oil.webp) shows instead.
 */

const VERT = `
attribute vec2 aPos;
varying vec2 vUv;
void main() {
  vUv = aPos * 0.5 + 0.5;
  gl_Position = vec4(aPos, 0.0, 1.0);
}`;

const NOISE = `
float hash(vec2 p) {
  p = fract(p * vec2(123.34, 456.21));
  p += dot(p, p + 45.32);
  return fract(p.x * p.y);
}
float noise(vec2 p) {
  vec2 i = floor(p);
  vec2 f = fract(p);
  vec2 u = f * f * (3.0 - 2.0 * f);
  return mix(mix(hash(i), hash(i + vec2(1.0, 0.0)), u.x),
             mix(hash(i + vec2(0.0, 1.0)), hash(i + vec2(1.0, 1.0)), u.x), u.y);
}
float fbm(vec2 p) {
  float v = 0.0;
  float a = 0.5;
  for (int i = 0; i < 5; i++) {
    v += a * noise(p);
    p *= 2.03;
    a *= 0.5;
  }
  return v;
}`;

const SCENE = `
precision highp float;
varying vec2 vUv;
uniform float uTime;
uniform float uScroll;
uniform float uAspect;
${NOISE}
void main() {
  vec2 uv = vUv;
  vec2 p = vec2(uv.x * uAspect, uv.y);
  float t = uTime * 0.015 + uScroll * 0.5;

  vec2 q = vec2(fbm(p * 1.5 + vec2(0.0, t)), fbm(p * 1.5 + vec2(5.2, 1.3 - t)));
  vec2 w = p + 0.35 * q;

  float horizon = 0.3 + 0.04 * fbm(vec2(p.x * 2.0, 1.0));
  float sky = smoothstep(horizon, 1.0, uv.y + 0.08 * (q.y - 0.5));
  vec3 top = mix(vec3(0.18, 0.30, 0.52), vec3(0.13, 0.17, 0.36), uScroll);
  vec3 mid = mix(vec3(0.52, 0.62, 0.78), vec3(0.60, 0.48, 0.60), uScroll);
  vec3 low = mix(vec3(0.93, 0.77, 0.50), vec3(0.95, 0.58, 0.32), uScroll);
  vec3 col = mix(low, mid, smoothstep(0.0, 0.35, sky));
  col = mix(col, top, smoothstep(0.35, 1.0, sky));

  float cl = fbm(w * vec2(1.1, 4.2) + vec2(t * 2.0, 0.0));
  vec3 cloud = mix(vec3(0.96, 0.89, 0.80), vec3(0.98, 0.72, 0.58), uScroll);
  col = mix(col, cloud, smoothstep(0.55, 0.8, cl) * smoothstep(horizon + 0.05, horizon + 0.4, uv.y) * 0.75);

  vec2 sp = vec2(0.74 * uAspect, horizon + 0.12 - 0.09 * uScroll);
  float sd = length(p - sp);
  col = mix(col, vec3(1.0, 0.90, 0.62), smoothstep(0.075, 0.05, sd));
  col += vec3(0.22, 0.13, 0.04) * exp(-sd * 6.0);

  float h1 = horizon + 0.03 * sin(p.x * 3.0 + 1.0) + 0.05 * (fbm(vec2(p.x * 3.0, 2.0)) - 0.5);
  float h2 = horizon - 0.11 + 0.04 * sin(p.x * 2.2 + 4.0) + 0.05 * (fbm(vec2(p.x * 4.0, 7.0)) - 0.5);
  vec3 g1 = mix(vec3(0.27, 0.35, 0.22), vec3(0.45, 0.35, 0.19), fbm(w * 6.0));
  vec3 g2 = mix(vec3(0.12, 0.17, 0.11), vec3(0.21, 0.16, 0.10), fbm(w * 5.0 + 3.0));
  col = mix(col, g1, step(uv.y, h1));
  col = mix(col, g2, step(uv.y, h2));

  // A runway, drawn in perspective, for the plane to land on.
  float rx = (uv.x - 0.42) / max(0.02, (h2 - uv.y) * 1.6 + 0.004);
  float runway = step(uv.y, h2 - 0.005) * smoothstep(1.0, 0.85, abs(rx)) * smoothstep(0.0, 0.08, h2 - uv.y);
  col = mix(col, vec3(0.36, 0.33, 0.30), runway * 0.85);

  col *= 0.9 + 0.2 * fbm(w * 9.0);
  gl_FragColor = vec4(col, 1.0);
}`;

const KUWAHARA = `
precision highp float;
varying vec2 vUv;
uniform sampler2D uTex;
uniform vec2 uTexel;
#define RADIUS 5
void main() {
  vec3 m[8];
  vec3 s[8];
  float ws[8];
  for (int k = 0; k < 8; k++) { m[k] = vec3(0.0); s[k] = vec3(0.0); ws[k] = 0.0; }
  float zeta = 2.0 / float(RADIUS);
  float zc = 0.58;
  float sinZ = sin(zc);
  float eta = (zeta + cos(zc)) / (sinZ * sinZ);
  float w[8];
  for (int y = -RADIUS; y <= RADIUS; y++) {
    for (int x = -RADIUS; x <= RADIUS; x++) {
      vec2 v = vec2(float(x), float(y)) / float(RADIUS);
      if (dot(v, v) > 1.0) continue;
      vec3 c = texture2D(uTex, vUv + vec2(float(x), float(y)) * uTexel).rgb;
      float sum = 0.0;
      float vxx = zeta - eta * v.x * v.x;
      float vyy = zeta - eta * v.y * v.y;
      float z;
      z = max(0.0, v.y + vxx);  w[0] = z * z;
      z = max(0.0, -v.x + vyy); w[2] = z * z;
      z = max(0.0, -v.y + vxx); w[4] = z * z;
      z = max(0.0, v.x + vyy);  w[6] = z * z;
      vec2 r = 0.70710678 * vec2(v.x - v.y, v.x + v.y);
      vxx = zeta - eta * r.x * r.x;
      vyy = zeta - eta * r.y * r.y;
      z = max(0.0, r.y + vxx);  w[1] = z * z;
      z = max(0.0, -r.x + vyy); w[3] = z * z;
      z = max(0.0, -r.y + vxx); w[5] = z * z;
      z = max(0.0, r.x + vyy);  w[7] = z * z;
      for (int k = 0; k < 8; k++) sum += w[k];
      float g = exp(-3.125 * dot(v, v)) / max(sum, 1e-4);
      for (int k = 0; k < 8; k++) {
        float wk = w[k] * g;
        m[k] += c * wk;
        s[k] += c * c * wk;
        ws[k] += wk;
      }
    }
  }
  vec3 outc = vec3(0.0);
  float total = 0.0;
  for (int k = 0; k < 8; k++) {
    if (ws[k] <= 0.0) continue;
    vec3 mk = m[k] / ws[k];
    vec3 sk = abs(s[k] / ws[k] - mk * mk);
    float a = 1.0 / (1.0 + pow((sk.r + sk.g + sk.b) * 1000.0, 4.0));
    outc += mk * a;
    total += a;
  }
  gl_FragColor = vec4(outc / max(total, 1e-4), 1.0);
}`;

const IMPASTO = `
precision highp float;
varying vec2 vUv;
uniform sampler2D uPaint;
uniform vec2 uRes;
uniform vec2 uLight;
uniform float uScale;
${NOISE}
float strokes(vec2 p) {
  float h = 0.0;
  vec2 cell = vec2(46.0, 19.0) * uScale;
  for (int layer = 0; layer < 2; layer++) {
    float fl = float(layer);
    vec2 g = (p + cell * 0.5 * fl) / cell;
    vec2 id = floor(g);
    vec2 f = (fract(g) - 0.5) * cell;
    float rnd = hash(id + fl * 17.0);
    float ang = (noise(id * 0.18 + fl * 3.0) - 0.5) * 1.8 + (rnd - 0.5) * 0.6;
    vec2 dir = vec2(cos(ang), sin(ang));
    vec2 lp = vec2(dot(f, dir), dot(f, vec2(-dir.y, dir.x)));
    float r = length(lp / vec2(cell.x * 0.8, cell.y * 0.75));
    float shape = smoothstep(1.0, 0.45, r);
    // Paint piles up at the edge of a stroke, which is what catches the light.
    float ridge = smoothstep(0.5, 0.78, r) * smoothstep(1.02, 0.8, r);
    float bristle = noise(vec2(lp.y * 0.45 / uScale + rnd * 50.0, lp.x * 0.03 / uScale));
    h += (shape * (0.5 + 0.5 * bristle) + ridge * 0.55) * (0.7 + 0.3 * rnd);
  }
  return h;
}
float lum(vec3 c) { return dot(c, vec3(0.299, 0.587, 0.114)); }
float height(vec2 p) {
  vec3 c = texture2D(uPaint, p / uRes).rgb;
  return strokes(p) * 0.7 + lum(c) * 0.5;
}
void main() {
  vec2 p = vUv * uRes;
  float e = 1.5;
  float hx = height(p + vec2(e, 0.0)) - height(p - vec2(e, 0.0));
  float hy = height(p + vec2(0.0, e)) - height(p - vec2(0.0, e));
  vec3 n = normalize(vec3(-hx * 10.0, -hy * 10.0, 1.0));
  vec3 base = texture2D(uPaint, vUv + n.xy * 0.004).rgb;
  vec3 L = normalize(vec3((uLight - vUv) * vec2(uRes.x / uRes.y, 1.0), 0.55));
  float diff = clamp(dot(n, L), 0.0, 1.0);
  vec3 H = normalize(L + vec3(0.0, 0.0, 1.0));
  float spec = pow(max(dot(n, H), 0.0), 26.0) * 0.42;
  vec3 col = base * (0.62 + 0.52 * diff) + spec * vec3(1.0, 0.97, 0.9);
  col *= 0.97 + 0.03 * sin(p.x * 1.7 / uScale) * sin(p.y * 1.7 / uScale);
  gl_FragColor = vec4(col, 1.0);
}`;

type Pass = { prog: WebGLProgram; loc: (name: string) => WebGLUniformLocation | null };

function compile(gl: WebGLRenderingContext, frag: string): Pass {
  const make = (type: number, src: string) => {
    const sh = gl.createShader(type)!;
    gl.shaderSource(sh, src);
    gl.compileShader(sh);
    if (!gl.getShaderParameter(sh, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(sh) ?? 'shader');
    return sh;
  };
  const prog = gl.createProgram()!;
  gl.attachShader(prog, make(gl.VERTEX_SHADER, VERT));
  gl.attachShader(prog, make(gl.FRAGMENT_SHADER, frag));
  gl.bindAttribLocation(prog, 0, 'aPos');
  gl.linkProgram(prog);
  if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(prog) ?? 'link');
  const cache = new Map<string, WebGLUniformLocation | null>();
  return {
    prog,
    loc: (name) => {
      if (!cache.has(name)) cache.set(name, gl.getUniformLocation(prog, name));
      return cache.get(name)!;
    },
  };
}

function target(gl: WebGLRenderingContext, w: number, h: number) {
  const tex = gl.createTexture()!;
  gl.bindTexture(gl.TEXTURE_2D, tex);
  gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, w, h, 0, gl.RGBA, gl.UNSIGNED_BYTE, null);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
  const fb = gl.createFramebuffer()!;
  gl.bindFramebuffer(gl.FRAMEBUFFER, fb);
  gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, tex, 0);
  return { tex, fb, w, h };
}

export function startPaint(): void {
  const root = document.documentElement;
  const layer = document.querySelector<HTMLElement>('[data-paint-layer]');
  const canvas = document.querySelector<HTMLCanvasElement>('[data-paint-canvas]');
  const painted = Array.from(document.querySelectorAll<HTMLElement>('[data-chapter][data-rev="D"]'));
  if (!layer || !canvas || !painted.length) return;

  const gl = canvas.getContext('webgl', { antialias: false, alpha: false, powerPreference: 'low-power' });
  if (!gl) {
    root.classList.add('no-webgl');
    return;
  }

  let scene: Pass;
  let kuwa: Pass;
  let imp: Pass;
  try {
    scene = compile(gl, SCENE);
    kuwa = compile(gl, KUWAHARA);
    imp = compile(gl, IMPASTO);
  } catch {
    root.classList.add('no-webgl');
    return;
  }

  const quad = gl.createBuffer();
  gl.bindBuffer(gl.ARRAY_BUFFER, quad);
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW);
  gl.enableVertexAttribArray(0);
  gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);

  const coarse = window.matchMedia('(pointer: coarse)').matches;
  let W = 0;
  let H = 0;
  let scale = 1;
  let rawT: ReturnType<typeof target> | null = null;
  let flatT: ReturnType<typeof target> | null = null;

  function resize() {
    const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
    scale = (coarse ? 0.5 : 0.75) * dpr;
    W = Math.max(2, Math.round(window.innerWidth * scale));
    H = Math.max(2, Math.round(window.innerHeight * scale));
    canvas!.width = W;
    canvas!.height = H;
    const lw = Math.max(2, Math.round(W * 0.42));
    const lh = Math.max(2, Math.round(H * 0.42));
    if (rawT) {
      gl!.deleteTexture(rawT.tex);
      gl!.deleteFramebuffer(rawT.fb);
    }
    if (flatT) {
      gl!.deleteTexture(flatT.tex);
      gl!.deleteFramebuffer(flatT.fb);
    }
    rawT = target(gl!, lw, lh);
    flatT = target(gl!, lw, lh);
    sceneDirty = true;
  }

  // Where the lamp is, in 0..1 from the bottom left. It eases toward its target.
  const light = { x: 0.3, y: 0.85 };
  const lightTarget = { x: 0.3, y: 0.85 };
  let scroll = 0;
  let sceneDirty = true;
  let lastScene = 0;
  let lastFrame = 0;
  let visible = false;
  let raf = 0;
  const t0 = performance.now();

  function scrollProgress() {
    const first = painted[0];
    const start = first.offsetTop - window.innerHeight;
    const end = document.documentElement.scrollHeight - window.innerHeight;
    return Math.min(1, Math.max(0, (window.scrollY - start) / Math.max(1, end - start)));
  }

  function paintScene(time: number) {
    gl!.bindFramebuffer(gl!.FRAMEBUFFER, rawT!.fb);
    gl!.viewport(0, 0, rawT!.w, rawT!.h);
    gl!.useProgram(scene.prog);
    gl!.uniform1f(scene.loc('uTime'), time);
    gl!.uniform1f(scene.loc('uScroll'), scroll);
    gl!.uniform1f(scene.loc('uAspect'), W / H);
    gl!.drawArrays(gl!.TRIANGLE_STRIP, 0, 4);

    gl!.bindFramebuffer(gl!.FRAMEBUFFER, flatT!.fb);
    gl!.useProgram(kuwa.prog);
    gl!.activeTexture(gl!.TEXTURE0);
    gl!.bindTexture(gl!.TEXTURE_2D, rawT!.tex);
    gl!.uniform1i(kuwa.loc('uTex'), 0);
    gl!.uniform2f(kuwa.loc('uTexel'), 1 / rawT!.w, 1 / rawT!.h);
    gl!.drawArrays(gl!.TRIANGLE_STRIP, 0, 4);
  }

  function paintSurface() {
    gl!.bindFramebuffer(gl!.FRAMEBUFFER, null);
    gl!.viewport(0, 0, W, H);
    gl!.useProgram(imp.prog);
    gl!.activeTexture(gl!.TEXTURE0);
    gl!.bindTexture(gl!.TEXTURE_2D, flatT!.tex);
    gl!.uniform1i(imp.loc('uPaint'), 0);
    gl!.uniform2f(imp.loc('uRes'), W, H);
    gl!.uniform2f(imp.loc('uLight'), light.x, light.y);
    gl!.uniform1f(imp.loc('uScale'), scale);
    gl!.drawArrays(gl!.TRIANGLE_STRIP, 0, 4);
  }

  function frame(now: number) {
    raf = 0;
    if (!visible || document.hidden || getMotion() !== 'on') return;
    raf = requestAnimationFrame(frame);
    if (now - lastFrame < 33) return; // 30 frames a second is plenty for paint
    lastFrame = now;
    light.x += (lightTarget.x - light.x) * 0.08;
    light.y += (lightTarget.y - light.y) * 0.08;
    // The sky drifts slowly; repaint it a few times a second, or when you scroll.
    if (sceneDirty || now - lastScene > 120) {
      paintScene((now - t0) / 1000);
      lastScene = now;
      sceneDirty = false;
    }
    paintSurface();
  }

  function still() {
    paintScene(0);
    paintSurface();
  }

  function wake() {
    if (getMotion() !== 'on') {
      still();
      return;
    }
    if (!raf && visible && !document.hidden) raf = requestAnimationFrame(frame);
  }

  resize();
  scroll = scrollProgress();
  still();
  root.classList.add('paint-ready');

  const io = new IntersectionObserver((entries) => {
    for (const e of entries) e.target.classList.toggle('paint-visible', e.isIntersecting);
    visible = painted.some((s) => s.classList.contains('paint-visible'));
    root.classList.toggle('paint-on', visible);
    wake();
  });
  painted.forEach((s) => io.observe(s));

  window.addEventListener(
    'scroll',
    () => {
      scroll = scrollProgress();
      sceneDirty = true;
      if (coarse || !window.matchMedia('(hover: hover)').matches) {
        lightTarget.x = 0.15 + scroll * 0.7;
        lightTarget.y = 0.9 - scroll * 0.3;
      }
      if (getMotion() !== 'on' && visible) still();
    },
    { passive: true },
  );
  window.addEventListener(
    'pointermove',
    (e) => {
      if (e.pointerType !== 'mouse') return;
      lightTarget.x = e.clientX / window.innerWidth;
      lightTarget.y = 1 - e.clientY / window.innerHeight;
    },
    { passive: true },
  );
  let resizeTimer = 0;
  window.addEventListener('resize', () => {
    window.clearTimeout(resizeTimer);
    resizeTimer = window.setTimeout(() => {
      resize();
      still();
      wake();
    }, 150);
  });
  document.addEventListener('visibilitychange', wake);
  document.addEventListener('motionchange', wake);
  canvas.addEventListener('webglcontextlost', (e) => {
    e.preventDefault();
    cancelAnimationFrame(raf);
    root.classList.remove('paint-ready');
    root.classList.add('no-webgl');
  });
}
