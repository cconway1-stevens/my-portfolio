import {
  ACESFilmicToneMapping,
  AdditiveBlending,
  BackSide,
  BoxGeometry,
  BufferAttribute,
  BufferGeometry,
  CanvasTexture,
  Color,
  ConeGeometry,
  CylinderGeometry,
  DirectionalLight,
  DoubleSide,
  EdgesGeometry,
  ExtrudeGeometry,
  Fog,
  GridHelper,
  Group,
  HemisphereLight,
  InstancedMesh,
  LineBasicMaterial,
  LineSegments,
  Material,
  Mesh,
  MeshBasicMaterial,
  MeshStandardMaterial,
  Object3D,
  Path,
  PerspectiveCamera,
  Plane,
  PlaneGeometry,
  PointLight,
  Points,
  PointsMaterial,
  RepeatWrapping,
  Scene,
  ShaderMaterial,
  Shape,
  SRGBColorSpace,
  Sprite,
  SpriteMaterial,
  Vector3,
  WebGLRenderer,
} from 'three';
import { getMotion } from './motion';

/**
 * The 3D half of the story: a Raspberry Pi mount being engineered.
 *
 *   Rev C  CAD model    a wireframe spins and fills in with solid surfaces
 *   Rev D  Stress test  the part bends under load, coloured blue (low) to red (high)
 *   Rev E  3D print     printed layer by layer, then the Pi drops into place
 *   Rev F  First boot   the camera dives into the processor; the terminal takes over
 *   Rev G  Online       the finished part, powered on
 *
 * Scrolling picks the stage and how far through it you are. Everything here is decoration
 * behind real HTML text and is hidden from screen readers. With motion off, each stage is a
 * still picture that only changes when you reach the next chapter.
 *
 * Units: 1 unit is 10 mm. The Pi 4 board is 85 x 56 mm with holes 58 x 49 mm apart.
 */

type Stage = 'C' | 'D' | 'E' | 'F' | 'G';
const STAGES: Stage[] = ['C', 'D', 'E', 'F', 'G'];

const smooth = (a: number, b: number, x: number) => {
  const t = Math.min(1, Math.max(0, (x - a) / (b - a)));
  return t * t * (3 - 2 * t);
};
const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
const clamp01 = (x: number) => Math.min(1, Math.max(0, x));

function bounceOut(x: number) {
  const n = 7.5625;
  const d = 2.75;
  if (x < 1 / d) return n * x * x;
  if (x < 2 / d) return n * (x -= 1.5 / d) * x + 0.75;
  if (x < 2.5 / d) return n * (x -= 2.25 / d) * x + 0.9375;
  return n * (x -= 2.625 / d) * x + 0.984375;
}

/** A soft round dot, used for sparks and LED glows. */
function glowTexture() {
  const c = document.createElement('canvas');
  c.width = c.height = 64;
  const g = c.getContext('2d')!;
  const grd = g.createRadialGradient(32, 32, 0, 32, 32, 32);
  grd.addColorStop(0, 'rgba(255,255,255,1)');
  grd.addColorStop(0.25, 'rgba(255,255,255,0.75)');
  grd.addColorStop(1, 'rgba(255,255,255,0)');
  g.fillStyle = grd;
  g.fillRect(0, 0, 64, 64);
  const t = new CanvasTexture(c);
  t.colorSpace = SRGBColorSpace;
  return t;
}

/** A pool of light on the floor, which doubles as a soft contact shadow ring. */
function poolTexture() {
  const c = document.createElement('canvas');
  c.width = c.height = 256;
  const g = c.getContext('2d')!;
  const grd = g.createRadialGradient(128, 128, 0, 128, 128, 128);
  grd.addColorStop(0, 'rgba(120,150,200,0.55)');
  grd.addColorStop(0.18, 'rgba(10,14,22,0.9)');
  grd.addColorStop(0.32, 'rgba(70,95,140,0.35)');
  grd.addColorStop(1, 'rgba(0,0,0,0)');
  g.fillStyle = grd;
  g.fillRect(0, 0, 256, 256);
  const t = new CanvasTexture(c);
  t.colorSpace = SRGBColorSpace;
  return t;
}

/** Diagonal hatching: how drawings mark a fixed support. */
function hatchTexture() {
  const c = document.createElement('canvas');
  c.width = c.height = 64;
  const g = c.getContext('2d')!;
  g.fillStyle = '#1a2436';
  g.fillRect(0, 0, 64, 64);
  g.strokeStyle = '#3f5878';
  g.lineWidth = 3;
  for (let i = -64; i < 128; i += 16) {
    g.beginPath();
    g.moveTo(i, 64);
    g.lineTo(i + 64, 0);
    g.stroke();
  }
  const t = new CanvasTexture(c);
  t.colorSpace = SRGBColorSpace;
  t.wrapS = t.wrapT = RepeatWrapping;
  t.repeat.set(6, 4);
  return t;
}

/* ------------------------------------------------------------------ */
/* The part                                                            */
/* ------------------------------------------------------------------ */

const HOLES: [number, number][] = [
  [-3.9, -2.45],
  [1.9, -2.45],
  [-3.9, 2.45],
  [1.9, 2.45],
];
const BASE_T = 0.4; // base plate thickness
const STANDOFF_H = 0.6;
const SEAT_Y = BASE_T + STANDOFF_H; // where the board sits
const WALL_Z0 = -3.6;
const WALL_Z1 = -3.2;
const WALL_H = 5.0;

function roundedRect(path: Shape | Path, x0: number, y0: number, x1: number, y1: number, r: number) {
  path.moveTo(x0 + r, y0);
  path.lineTo(x1 - r, y0);
  path.quadraticCurveTo(x1, y0, x1, y0 + r);
  path.lineTo(x1, y1 - r);
  path.quadraticCurveTo(x1, y1, x1 - r, y1);
  path.lineTo(x0 + r, y1);
  path.quadraticCurveTo(x0, y1, x0, y1 - r);
  path.lineTo(x0, y0 + r);
  path.quadraticCurveTo(x0, y0, x0 + r, y0);
}

function circle(x: number, y: number, r: number) {
  const p = new Path();
  p.absarc(x, y, r, 0, Math.PI * 2, true);
  return p;
}

/** Every part of the mount, with its transform baked in, so all share one coordinate space. */
function mountGeometries(small: boolean): BufferGeometry[] {
  const seg = small ? 6 : 10;
  const out: BufferGeometry[] = [];

  // Base plate: rounded corners, a screw hole under each standoff and three vent slots.
  const base = new Shape();
  roundedRect(base, -5, -3.6, 5, 3.6, 0.6);
  for (const [x, z] of HOLES) base.holes.push(circle(x, -z, 0.13));
  for (const dz of [-1.1, 0, 1.1]) {
    const slot = new Path();
    roundedRect(slot, -2.6, dz - 0.22, 1.2, dz + 0.22, 0.2);
    base.holes.push(slot);
  }
  const baseGeo = new ExtrudeGeometry(base, {
    depth: BASE_T,
    bevelEnabled: true,
    bevelThickness: 0.04,
    bevelSize: 0.04,
    bevelSegments: 1,
    curveSegments: seg,
  });
  baseGeo.translate(0, 0, 0.04);
  baseGeo.scale(1, 1, (BASE_T - 0.08) / BASE_T);
  baseGeo.rotateX(-Math.PI / 2);
  out.push(baseGeo);

  // Standoffs, one under each mounting hole of the board.
  for (const [x, z] of HOLES) {
    const s = new CylinderGeometry(0.3, 0.36, STANDOFF_H, small ? 14 : 20);
    s.translate(x, BASE_T + STANDOFF_H / 2, z);
    out.push(s);
  }

  // The wall bracket at the back, with two keyhole slots for screws.
  const wall = new Shape();
  roundedRect(wall, -5, 0, 5, WALL_H, 0.6);
  for (const x of [-3, 3]) {
    const key = new Path();
    key.absarc(x, 3.9, 0.38, Math.PI, 0, true);
    key.lineTo(x + 0.16, 3.25);
    key.absarc(x, 3.25, 0.16, 0, Math.PI, true);
    key.lineTo(x - 0.38, 3.9);
    wall.holes.push(key);
  }
  const wallGeo = new ExtrudeGeometry(wall, { depth: WALL_Z1 - WALL_Z0, bevelEnabled: false, curveSegments: seg });
  wallGeo.translate(0, 0, WALL_Z0);
  out.push(wallGeo);

  // Two gussets tie the wall to the base.
  for (const x of [-4.55, 4.55]) {
    const g = new Shape();
    g.moveTo(0, 0);
    g.lineTo(1.7, 0);
    g.lineTo(0, 1.9);
    g.closePath();
    const geo = new ExtrudeGeometry(g, { depth: 0.3, bevelEnabled: false });
    geo.rotateY(-Math.PI / 2);
    geo.translate(x + 0.15, BASE_T, WALL_Z1);
    out.push(geo);
  }
  return out;
}

/* ------------------------------------------------------------------ */
/* The Raspberry Pi                                                    */
/* ------------------------------------------------------------------ */

function buildPi() {
  const pi = new Group();
  const std = (color: number, roughness = 0.6, metalness = 0) =>
    new MeshStandardMaterial({ color, roughness, metalness });
  const silver = std(0xc4c9d0, 0.35, 0.85);
  const black = std(0x16171a, 0.7);
  const gold = std(0xd9b45a, 0.35, 0.9);

  const pcb = new Mesh(new BoxGeometry(8.5, 0.14, 5.6), std(0x1d7a3e, 0.55));
  pcb.position.y = 0.07;
  pi.add(pcb);

  for (const [x, z] of HOLES) {
    const ring = new Mesh(new CylinderGeometry(0.2, 0.2, 0.15, 16), gold);
    ring.position.set(x, 0.08, z);
    pi.add(ring);
  }

  const add = (w: number, h: number, d: number, m: Material, x: number, z: number) => {
    const b = new Mesh(new BoxGeometry(w, h, d), m);
    b.position.set(x, 0.14 + h / 2, z);
    pi.add(b);
    return b;
  };

  const soc = add(1.5, 0.14, 1.5, silver, -1.1, 0.15);
  add(1.0, 0.1, 1.45, black, 0.75, 0.3); // memory
  add(0.7, 0.08, 0.7, black, 1.95, 1.35); // USB controller

  // Ports on the right edge: two USB stacks and Ethernet.
  add(1.75, 1.55, 1.3, silver, 3.75, -1.9);
  add(1.75, 1.55, 1.3, silver, 3.75, -0.15);
  add(2.1, 1.35, 1.6, silver, 3.55, 1.85); // Ethernet
  // Ports on the front edge: power and two micro HDMI.
  add(0.9, 0.32, 0.75, silver, -3.0, 2.55);
  add(0.65, 0.28, 0.7, silver, -1.75, 2.6);
  add(0.65, 0.28, 0.7, silver, -0.45, 2.6);
  add(0.6, 0.55, 0.65, black, 0.85, 2.55); // audio jack

  // GPIO header: 2 x 20 pins along the back edge.
  add(5.1, 0.25, 0.5, black, -0.7, -2.45);
  const pinGeo = new BoxGeometry(0.064, 0.6, 0.064);
  const pins = new InstancedMesh(pinGeo, gold, 40);
  const tmp = new Object3D();
  for (let i = 0; i < 40; i++) {
    tmp.position.set(-3.1 + (i % 20) * 0.254, 0.14 + 0.3 + 0.12, -2.45 + (i < 20 ? -0.127 : 0.127));
    tmp.updateMatrix();
    pins.setMatrixAt(i, tmp.matrix);
  }
  pi.add(pins);

  // Status LEDs: power (red) and activity (green), plus the Ethernet lights.
  const ledPower = new MeshStandardMaterial({ color: 0x3a0d0d, emissive: 0xff3030, emissiveIntensity: 0 });
  const ledAct = new MeshStandardMaterial({ color: 0x0d3a1a, emissive: 0x30ff70, emissiveIntensity: 0 });
  add(0.18, 0.1, 0.12, ledPower, -3.95, 2.0);
  add(0.18, 0.1, 0.12, ledAct, -3.95, 1.7);

  return { pi, soc, ledPower, ledAct };
}

/* ------------------------------------------------------------------ */
/* The stress test: a heat map shader                                  */
/* ------------------------------------------------------------------ */

const stressVert = /* glsl */ `
  uniform float uLoad;
  varying vec3 vPos;
  varying vec3 vNormal;
  void main() {
    vec3 p = position;
    vPos = p;
    // The plate is held by the wall, so it sags the further it reaches out (exaggerated).
    float reach = max(p.z - ${WALL_Z1.toFixed(2)}, 0.0) / 6.8;
    p.y -= uLoad * 0.55 * reach * reach;
    vNormal = normalize(normalMatrix * normal);
    gl_Position = projectionMatrix * modelViewMatrix * vec4(p, 1.0);
  }
`;

const stressFrag = /* glsl */ `
  uniform float uLoad;
  uniform float uTime;
  varying vec3 vPos;
  varying vec3 vNormal;

  vec3 ramp(float t) {
    t = clamp(t, 0.0, 1.0);
    return clamp(vec3(1.5 - abs(4.0 * t - 3.0), 1.5 - abs(4.0 * t - 2.0), 1.5 - abs(4.0 * t - 1.0)), 0.0, 1.0);
  }

  float sq(float x) {
    return x * x;
  }

  float hole(vec2 p, vec2 c) {
    vec2 d = p - c;
    return exp(-dot(d, d) / 0.3);
  }

  void main() {
    vec3 p = vPos;
    // Bending is worst where the plate meets the wall...
    float joint = exp(-sq((p.y - ${BASE_T.toFixed(2)}) / 0.8)) * exp(-sq(p.z - ${WALL_Z1.toFixed(2)}));
    // ...and eased where the gussets brace it.
    joint *= 1.0 - 0.5 * exp(-sq((abs(p.x) - 4.55) / 0.7));
    // The wall carries the load down to its screws.
    float wall = step(p.z, ${(WALL_Z1 + 0.05).toFixed(2)}) * (1.0 - smoothstep(0.4, ${WALL_H.toFixed(1)}, p.y)) * 0.45;
    // The board's weight lands on the standoffs.
    float holes = hole(p.xz, vec2(-3.9, -2.45)) + hole(p.xz, vec2(1.9, -2.45))
                + hole(p.xz, vec2(-3.9, 2.45)) + hole(p.xz, vec2(1.9, 2.45));
    float s = joint + wall + holes * 0.4;
    float load = uLoad * (1.0 + 0.04 * sin(uTime * 3.0));
    float t = 0.1 + clamp(s * load, 0.0, 1.0) * 0.9;

    vec3 col = ramp(t);
    // Contour bands, the way simulation tools draw them.
    float band = abs(fract(t * 9.0) - 0.5);
    col *= 0.82 + 0.18 * smoothstep(0.0, 0.06, band);
    vec3 n = normalize(vNormal);
    float light = 0.38 + 0.7 * max(dot(n, normalize(vec3(0.45, 0.8, 0.55))), 0.0);
    gl_FragColor = vec4(col * light, 1.0);
    #include <tonemapping_fragment>
    #include <colorspace_fragment>
  }
`;

/* ------------------------------------------------------------------ */
/* The scene                                                           */
/* ------------------------------------------------------------------ */

interface Pose {
  r: number;
  az: number;
  el: number;
  target: Vector3;
}

export function startScene(): void {
  const host = document.querySelector<HTMLElement>('[data-scene]');
  const canvas = host?.querySelector<HTMLCanvasElement>('[data-scene-canvas]');
  if (!host || !canvas) return;
  const fadeEl = host.querySelector<HTMLElement>('[data-scene-fade]');
  const captionEl = host.querySelector<HTMLElement>('[data-scene-caption]');
  const root = document.documentElement;

  const small = window.matchMedia('(max-width: 63.99rem), (pointer: coarse)').matches;

  const renderer = new WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, small ? 1.25 : 1.75));
  renderer.outputColorSpace = SRGBColorSpace;
  renderer.toneMapping = ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.05;
  renderer.localClippingEnabled = true;

  const scene = new Scene();
  const bg = new Color(0x0a1424);
  scene.fog = new Fog(bg.getHex(), 28, 70);
  const camera = new PerspectiveCamera(34, 1, 0.05, 200);

  /* Lights */
  const hemi = new HemisphereLight(0xc4d6ff, 0x0c0f16, 0.7);
  const key = new DirectionalLight(0xffffff, 1.8);
  key.position.set(7, 11, 9);
  const rim = new DirectionalLight(0x5a9cff, 1.4);
  rim.position.set(-9, 6, -11);
  const nozzleLight = new PointLight(0xff8a3c, 0, 7, 1.6);
  const ledLight = new PointLight(0x4dff88, 0, 6, 1.6);
  scene.add(hemi, key, rim, nozzleLight, ledLight);

  /* Floor: a CAD grid, a print bed and a pool of light */
  const grid = new GridHelper(90, 90, 0x2f7fc4, 0x173456);
  const gridMats = (Array.isArray(grid.material) ? grid.material : [grid.material]) as Material[];
  gridMats.forEach((m) => {
    m.transparent = true;
    m.depthWrite = false;
  });
  grid.position.y = -0.02;
  scene.add(grid);

  const pool = new Mesh(
    new PlaneGeometry(26, 26),
    new MeshBasicMaterial({ map: poolTexture(), transparent: true, depthWrite: false }),
  );
  pool.rotation.x = -Math.PI / 2;
  pool.position.y = -0.03;
  scene.add(pool);

  const bedMat = new MeshStandardMaterial({ color: 0x24272d, roughness: 0.75, metalness: 0.2, transparent: true });
  const bed = new Mesh(new BoxGeometry(13, 0.3, 10), bedMat);
  bed.position.y = -0.17;
  scene.add(bed);

  /* The mount */
  const mount = new Group();
  scene.add(mount);
  const clip = new Plane(new Vector3(0, -1, 0), 100);
  const pla = new MeshStandardMaterial({
    color: 0x9fb4cc,
    roughness: 0.55,
    metalness: 0.02,
    transparent: true,
    clippingPlanes: [clip],
  });
  const capMat = new MeshBasicMaterial({ color: 0xff7a2e, side: BackSide, clippingPlanes: [clip] });
  const stressMat = new ShaderMaterial({
    uniforms: { uLoad: { value: 0 }, uTime: { value: 0 } },
    vertexShader: stressVert,
    fragmentShader: stressFrag,
  });
  const edgeMat = new LineBasicMaterial({ color: 0x6fd0ff, transparent: true, depthWrite: false });

  const parts: Mesh[] = [];
  const caps: Mesh[] = [];
  const edges = new Group();
  for (const geo of mountGeometries(small)) {
    const m = new Mesh(geo, pla);
    parts.push(m);
    mount.add(m);
    const c = new Mesh(geo, capMat);
    caps.push(c);
    mount.add(c);
    edges.add(new LineSegments(new EdgesGeometry(geo, 28), edgeMat));
  }
  mount.add(edges);

  // Load arrows for the stress test, one over each standoff.
  const arrows = new Group();
  const arrowMat = new MeshBasicMaterial({ color: 0xf2f5fa, transparent: true });
  for (const [x, z] of HOLES) {
    const a = new Group();
    const shaft = new Mesh(new CylinderGeometry(0.05, 0.05, 1.3, 8), arrowMat);
    shaft.position.y = 0.95;
    const head = new Mesh(new ConeGeometry(0.18, 0.4, 12), arrowMat);
    head.rotation.x = Math.PI;
    head.position.y = 0.2;
    a.add(shaft, head);
    a.position.set(x, SEAT_Y, z);
    arrows.add(a);
  }
  mount.add(arrows);

  // The wall the mount hangs on, hatched the way drawings mark a fixed support.
  const wallMat = new MeshBasicMaterial({ map: hatchTexture(), transparent: true, side: DoubleSide, depthWrite: false });
  const wallPlane = new Mesh(new PlaneGeometry(15, 9), wallMat);
  wallPlane.position.set(0, 3.2, WALL_Z0 - 0.03);
  mount.add(wallPlane);

  /* The Pi */
  const { pi, soc, ledPower, ledAct } = buildPi();
  mount.add(pi);
  const glowTex = glowTexture();
  const glow = (color: number) =>
    new Sprite(new SpriteMaterial({ map: glowTex, color, blending: AdditiveBlending, depthWrite: false, transparent: true }));
  const glowPower = glow(0xff4040);
  glowPower.position.set(-3.95, 0.3, 2.0);
  const glowAct = glow(0x40ff80);
  glowAct.position.set(-3.95, 0.3, 1.7);
  const glowEth = glow(0xffb340);
  glowEth.position.set(4.62, 1.2, 2.3);
  pi.add(glowPower, glowAct, glowEth);

  /* The printer's nozzle */
  const printer = new Group();
  const metal = new MeshStandardMaterial({ color: 0x3a3e45, roughness: 0.45, metalness: 0.7 });
  const alu = new MeshStandardMaterial({ color: 0xc9cdd3, roughness: 0.35, metalness: 0.8 });
  const brass = new MeshStandardMaterial({ color: 0xd8a84a, roughness: 0.3, metalness: 1 });
  const carriage = new Mesh(new BoxGeometry(1.3, 1.0, 1.1), metal);
  carriage.position.y = 1.55;
  const heater = new Mesh(new BoxGeometry(0.85, 0.45, 0.85), alu);
  heater.position.y = 0.72;
  const nozzle = new Mesh(new ConeGeometry(0.24, 0.42, 18), brass);
  nozzle.rotation.x = Math.PI;
  nozzle.position.y = 0.26;
  const tipGlow = glow(0xff8a3c);
  tipGlow.scale.setScalar(0.9);
  printer.add(carriage, heater, nozzle, tipGlow);
  const rail = new Mesh(new BoxGeometry(18, 0.32, 0.32), metal);
  scene.add(printer, rail);

  /* Sparks from the hot nozzle */
  const SPARKS = small ? 28 : 70;
  const sparkPos = new Float32Array(SPARKS * 3);
  const sparkCol = new Float32Array(SPARKS * 3);
  const sparkVel = new Float32Array(SPARKS * 3);
  const sparkLife = new Float32Array(SPARKS);
  const sparkGeo = new BufferGeometry();
  sparkGeo.setAttribute('position', new BufferAttribute(sparkPos, 3));
  sparkGeo.setAttribute('color', new BufferAttribute(sparkCol, 3));
  const sparks = new Points(
    sparkGeo,
    new PointsMaterial({
      size: 0.16,
      map: glowTex,
      vertexColors: true,
      blending: AdditiveBlending,
      depthWrite: false,
      transparent: true,
    }),
  );
  sparks.frustumCulled = false;
  scene.add(sparks);
  let sparkNext = 0;

  /* ---------------- State ---------------- */

  const cad = new Color(0x9fb4cc);
  const filament = new Color(0xefece4);
  const bgs: Record<Stage, Color> = {
    C: new Color(0x0a1626),
    D: new Color(0x0b1019),
    E: new Color(0x07080b),
    F: new Color(0x050806),
    G: new Color(0x0a1020),
  };

  // Values that ease toward their targets each frame.
  const v = {
    wire: 1,
    solid: 0,
    grid: 1,
    bed: 0,
    poolA: 0.6,
    load: 0,
    arrows: 0,
    wallA: 0,
    printH: 100,
    nozzle: 0,
    drop: 0,
    led: 0,
    fade: 0,
    spin: 0,
    orbit: 0,
    shiftX: 0,
    shiftY: 0,
  };
  const pose: Pose = { r: 30, az: 0.6, el: 0.42, target: new Vector3(0, 1.6, 0) };
  const camTarget = new Vector3();
  let stage: Stage = 'C';
  let p = 0;
  let time = 0;
  let last = performance.now();
  let running = false;
  let first = true;
  let width = 0;
  let height = 0;

  const sections = Array.from(document.querySelectorAll<HTMLElement>('[data-chapter]')).filter((s) =>
    STAGES.includes(s.dataset.rev as Stage),
  );

  function readScroll() {
    const line = window.innerHeight * 0.5;
    let current = sections[0];
    for (const s of sections) if (s.getBoundingClientRect().top <= line) current = s;
    if (!current) return;
    stage = current.dataset.rev as Stage;
    const r = current.getBoundingClientRect();
    p = clamp01((line - r.top) / Math.max(1, r.height));

    // Keep the model in the open space beside the text on wide screens, and above it on small ones.
    const inner = current.querySelector('.inner');
    const wide = window.innerWidth >= 1200;
    const w = window.innerWidth;
    const h = window.innerHeight;
    let want: number;
    if (wide && inner) {
      // Centre the part in the open space right of the text, sized to fit that space.
      const right = Math.min(inner.getBoundingClientRect().right, w * 0.7);
      const free = w - right;
      targetShiftX = right + free / 2 - w / 2;
      targetShiftY = 0;
      want = Math.min(free, h * 0.7);
    } else {
      // Above the text: the top half of the screen, full width.
      targetShiftX = 0;
      targetShiftY = h * 0.14;
      want = Math.min(w * 0.86, h * 0.44);
    }
    // At distance 1 the part spans about 0.96 of the screen height; stand back until it fits.
    zoom = Math.max(0.9, (0.96 * h) / Math.max(120, want));
  }
  let targetShiftX = 0;
  let targetShiftY = 0;
  let zoom = 1.6;

  function resize() {
    width = window.innerWidth;
    height = window.innerHeight;
    renderer.setSize(width, height, false);
    camera.aspect = width / height;
    camera.updateProjectionMatrix();
  }

  /** What each stage wants, given how far through it you are. */
  function targets(still: boolean) {
    const s = stage;
    const q = still ? ({ C: 0.75, D: 1, E: 0.5, F: 0, G: 1 } as const)[s] : p;
    const t = {
      wire: 0,
      solid: 1,
      grid: 0,
      bed: 0,
      poolA: 0.8,
      load: 0,
      arrows: 0,
      wallA: 0,
      printH: 100,
      nozzle: 0,
      drop: 1,
      led: 1,
      fade: 0,
      spinSpeed: 0,
      orbitSpeed: 0,
      pose: { r: 22 * zoom, az: 0.55, el: 0.3, target: new Vector3(0, 1.6, 0) } as Pose,
    };
    if (s === 'C') {
      t.wire = 1;
      t.solid = smooth(0.2, 0.8, q);
      t.grid = 1;
      t.poolA = 0.35;
      t.drop = 0;
      t.led = 0;
      t.spinSpeed = 0.55 * (1 - 0.7 * smooth(0.5, 1, q));
      t.pose = { r: 19 * zoom, az: 0.65, el: 0.42, target: new Vector3(0, 1.7, 0) };
    } else if (s === 'D') {
      t.wire = 0.3;
      t.grid = 0.55;
      t.poolA = 0.35;
      t.load = smooth(0.08, 0.6, q);
      t.arrows = smooth(0.0, 0.25, q);
      t.wallA = 0.9;
      t.drop = 0;
      t.led = 0;
      t.spinSpeed = 0.04;
      t.pose = { r: 21.5 * zoom, az: 0.95 + 0.25 * q, el: 0.33, target: new Vector3(0, 1.3, 0.4) };
    } else if (s === 'E') {
      const build = smooth(0.03, 0.7, q);
      t.bed = 1;
      t.poolA = 0.55;
      t.printH = build < 0.999 ? lerp(-0.05, WALL_H + 0.1, build) : 100;
      t.nozzle = q < 0.74 ? 1 : 0;
      t.drop = smooth(0.78, 0.96, q);
      t.led = 0;
      t.orbitSpeed = 0.14;
      t.pose = { r: 22 * zoom, az: 0.7 + q * 0.9, el: 0.27, target: new Vector3(0, 1.2 + build * 1.0, 0) };
    } else if (s === 'F') {
      const dive = smooth(0.04, 0.5, q);
      t.bed = 1 - dive;
      t.poolA = 0.55;
      t.led = 1;
      t.fade = still ? 0 : smooth(0.4, 0.56, q);
      const socWorld = new Vector3();
      soc.getWorldPosition(socWorld);
      t.pose = {
        r: lerp(21 * zoom, 0.9, dive),
        az: lerp(0.5, 0.15, dive),
        el: lerp(0.55, 1.25, dive),
        target: new Vector3(0, 1.4, 0).lerp(socWorld, dive),
      };
    } else {
      t.poolA = 1;
      t.spinSpeed = 0.22;
      t.pose = { r: 22 * zoom, az: 0.5, el: 0.28, target: new Vector3(0, 1.5, 0) };
    }
    return t;
  }

  function apply(dt: number, still: boolean) {
    const t = targets(still);
    const k = still ? 1 : 1 - Math.exp(-dt * 3.2);
    const kFast = still ? 1 : 1 - Math.exp(-dt * 7);
    v.wire += (t.wire - v.wire) * k;
    v.solid += (t.solid - v.solid) * k;
    v.grid += (t.grid - v.grid) * k;
    v.bed += (t.bed - v.bed) * k;
    v.poolA += (t.poolA - v.poolA) * k;
    v.load += (t.load - v.load) * k;
    v.arrows += (t.arrows - v.arrows) * k;
    v.wallA += (t.wallA - v.wallA) * k;
    v.nozzle += (t.nozzle - v.nozzle) * kFast;
    v.led += (t.led - v.led) * k;
    v.fade += (t.fade - v.fade) * kFast;
    // The print height and the drop follow the scroll closely; jumps (100 = not printing) snap.
    v.printH = Math.abs(t.printH - v.printH) > 20 || still ? t.printH : v.printH + (t.printH - v.printH) * kFast;
    v.drop = still ? t.drop : v.drop + (t.drop - v.drop) * kFast;
    v.shiftX += (targetShiftX - v.shiftX) * (still ? 1 : kFast);
    v.shiftY += (targetShiftY - v.shiftY) * (still ? 1 : kFast);
    if (!still) {
      v.spin += dt * t.spinSpeed;
      v.orbit += dt * t.orbitSpeed;
    }

    // Camera: ease the pose, then place the camera on a sphere around the target.
    const kp = still || first ? 1 : 1 - Math.exp(-dt * 2.4);
    pose.r += (t.pose.r - pose.r) * kp;
    pose.az += (t.pose.az - pose.az) * kp;
    pose.el += (t.pose.el - pose.el) * kp;
    pose.target.lerp(t.pose.target, kp);
    first = false;

    const r = pose.r;
    const az = pose.az + v.orbit;
    camTarget.copy(pose.target);
    camera.position.set(
      camTarget.x + r * Math.cos(pose.el) * Math.sin(az),
      camTarget.y + r * Math.sin(pose.el),
      camTarget.z + r * Math.cos(pose.el) * Math.cos(az),
    );
    camera.lookAt(camTarget);
    camera.setViewOffset(width, height, -v.shiftX, v.shiftY, width, height);

    // Background and fog
    bg.lerp(bgs[stage], k);
    renderer.setClearColor(bg);
    const fog = scene.fog as Fog;
    fog.color.copy(bg);
    fog.near = r + 6;
    fog.far = r + 40;

    // The part's look for this stage
    const stress = stage === 'D' && v.load > 0.01;
    const mat: Material = stress ? stressMat : pla;
    for (const m of parts) if (m.material !== mat) m.material = mat;
    stressMat.uniforms.uLoad.value = v.load;
    stressMat.uniforms.uTime.value = time;
    pla.opacity = v.solid;
    pla.depthWrite = v.solid > 0.6;
    pla.visible = v.solid > 0.01 || stress;
    pla.color.copy(cad).lerp(filament, stage === 'C' || stage === 'D' ? 0 : 1);
    edgeMat.opacity = v.wire;
    edgeMat.color.setHex(stage === 'C' ? 0x6fd0ff : 0x0b1424);
    edges.visible = v.wire > 0.01;
    gridMats.forEach((m) => {
      m.opacity = v.grid * 0.8;
    });
    grid.visible = v.grid > 0.01;
    (pool.material as MeshBasicMaterial).opacity = v.poolA;
    bedMat.opacity = v.bed;
    bed.visible = v.bed > 0.01;
    arrowMat.opacity = v.arrows;
    arrows.visible = stage === 'D' && v.arrows > 0.01;
    arrows.children.forEach((a) => {
      a.position.y = SEAT_Y - v.load * 0.12 + (still ? 0 : Math.sin(time * 4) * 0.04);
    });
    wallMat.opacity = v.wallA * 0.7;
    wallPlane.visible = v.wallA > 0.01;
    mount.rotation.y = v.spin + (stage === 'C' && still ? 0.6 : 0);

    // Printing: everything above the current layer is clipped away, and the cut glows hot.
    const printing = v.printH < WALL_H + 0.05;
    clip.constant = v.printH;
    caps.forEach((c) => (c.visible = printing));
    printer.visible = v.nozzle > 0.02 && printing;
    rail.visible = printer.visible;
    nozzleLight.intensity = printer.visible ? v.nozzle * (6 + (still ? 0 : Math.sin(time * 40) * 1.2)) : 0;
    if (printer.visible) {
      const h = Math.max(0, v.printH);
      const tri = (x: number) => 2 * Math.abs(2 * (x - Math.floor(x + 0.5))) - 1;
      const nx = still ? 1.2 : 4.4 * tri(time * 0.45);
      let nz: number;
      if (h < BASE_T + 0.02) nz = still ? 0.6 : 3.2 * Math.sin(time * 1.7);
      else if (h < SEAT_Y) nz = Math.sin(time * 0.9) > 0 ? -2.45 : 2.45;
      else nz = -3.4;
      const tip = new Vector3(nx, h + 0.04, nz).applyMatrix4(mount.matrixWorld);
      printer.position.x += (tip.x - printer.position.x) * (still ? 1 : kFast);
      printer.position.z += (tip.z - printer.position.z) * (still ? 1 : kFast);
      printer.position.y = tip.y;
      rail.position.set(0, printer.position.y + 1.55, printer.position.z);
      nozzleLight.position.set(printer.position.x, printer.position.y + 0.1, printer.position.z);
      tipGlow.material.opacity = 0.75 + (still ? 0 : Math.sin(time * 30) * 0.2);
    }
    updateSparks(dt, printer.visible && !still);

    // The Pi drops in once the print is done.
    pi.visible = v.drop > 0.001;
    pi.position.y = SEAT_Y + (1 - bounceOut(clamp01(v.drop))) * 7;

    // Power and activity lights.
    const blink = still ? 1 : Math.sin(time * 9) > 0.2 || Math.sin(time * 2.3) > 0.7 ? 1 : 0.15;
    ledPower.emissiveIntensity = v.led * 2.2;
    ledAct.emissiveIntensity = v.led * 2.2 * blink;
    glowPower.material.opacity = v.led * 0.9;
    glowAct.material.opacity = v.led * 0.9 * blink;
    glowEth.material.opacity = v.led * (stage === 'G' ? 0.7 : 0.3) * (still ? 1 : 0.7 + 0.3 * Math.sin(time * 5));
    glowPower.scale.setScalar(0.7);
    glowAct.scale.setScalar(0.7);
    glowEth.scale.setScalar(0.6);
    ledLight.intensity = v.led * (stage === 'G' ? 3.5 : 1.5);
    const ledWorld = new Vector3(-3.95, 1.4, 1.8).applyMatrix4(mount.matrixWorld);
    ledLight.position.copy(ledWorld);

    // Moody light for the print, bright and clean for the finished part.
    const moody = stage === 'E' || stage === 'F';
    key.intensity += ((moody ? 0.7 : 1.8) - key.intensity) * k;
    hemi.intensity += ((moody ? 0.25 : 0.7) - hemi.intensity) * k;
    rim.intensity += ((moody ? 2.2 : stage === 'G' ? 1.8 : 1.3) - rim.intensity) * k;

    if (fadeEl) fadeEl.style.opacity = v.fade.toFixed(3);
    updateCaption(still);
  }

  function updateSparks(dt: number, on: boolean) {
    const tip = printer.position;
    if (on) {
      sparkNext -= dt;
      while (sparkNext <= 0) {
        sparkNext += 0.018;
        let i = 0;
        for (let j = 0; j < SPARKS; j++) if (sparkLife[j] <= 0) { i = j; break; }
        sparkLife[i] = 0.35 + Math.random() * 0.45;
        sparkPos.set([tip.x, tip.y + 0.02, tip.z], i * 3);
        const a = Math.random() * Math.PI * 2;
        const sp = 0.8 + Math.random() * 1.8;
        sparkVel.set([Math.cos(a) * sp, 0.6 + Math.random() * 1.6, Math.sin(a) * sp], i * 3);
      }
    }
    for (let i = 0; i < SPARKS; i++) {
      if (sparkLife[i] > 0) {
        sparkLife[i] -= dt;
        sparkVel[i * 3 + 1] -= 5 * dt;
        sparkPos[i * 3] += sparkVel[i * 3] * dt;
        sparkPos[i * 3 + 1] = Math.max(tip.y - 0.05, sparkPos[i * 3 + 1] + sparkVel[i * 3 + 1] * dt);
        sparkPos[i * 3 + 2] += sparkVel[i * 3 + 2] * dt;
      }
      const f = Math.max(0, sparkLife[i]) * 1.6;
      sparkCol.set([f, f * 0.62, f * 0.25], i * 3);
    }
    sparkGeo.attributes.position.needsUpdate = true;
    sparkGeo.attributes.color.needsUpdate = true;
    sparks.visible = on || sparkLife.some((l) => l > 0);
  }

  let lastCaption = '';
  function updateCaption(still: boolean) {
    if (!captionEl) return;
    let text = '';
    if (stage === 'C') text = `CAD  ·  ${v.solid < 0.95 ? 'wireframe to solid' : 'solid model'}  ·  ${Math.round(v.solid * 100)}%`;
    else if (stage === 'D') text = `Stress test  ·  load ${Math.round(v.load * 100)}%  ·  blue low, red high`;
    else if (stage === 'E') {
      const layers = 250;
      const h = v.printH > 50 ? WALL_H : Math.max(0, v.printH);
      const layer = Math.round((h / WALL_H) * layers);
      text = v.drop > 0.5 ? '3D print  ·  done  ·  Pi fitted' : `3D print  ·  layer ${layer} of ${layers}${still ? '' : '  ·  210 °C'}`;
    } else if (stage === 'F') text = 'First boot  ·  into the processor';
    else text = 'Online  ·  power on, all checks passed';
    if (text !== lastCaption) {
      captionEl.textContent = text;
      lastCaption = text;
    }
  }

  /* ---------------- Loop ---------------- */

  function frame(now: number) {
    if (!running) return;
    const dt = Math.min(0.05, Math.max(0, (now - last) / 1000));
    last = now;
    time += dt;
    readScroll();
    apply(dt, false);
    renderer.render(scene, camera);
    requestAnimationFrame(frame);
  }

  function still() {
    readScroll();
    apply(0, true);
    renderer.render(scene, camera);
  }

  function inView() {
    return root.classList.contains('scene-in-view') && !document.hidden;
  }

  function sync() {
    const want = inView() && getMotion() === 'on';
    if (want && !running) {
      running = true;
      last = performance.now();
      requestAnimationFrame(frame);
    } else if (!want) {
      running = false;
      if (inView()) still();
    }
  }

  resize();
  still();
  root.classList.add('scene-ready');
  const tris = renderer.info.render.triangles;
  root.dataset.scene3d = `WebGL ${renderer.capabilities.isWebGL2 ? 2 : 1}, ${Math.round(tris / 100) / 10}k triangles`;

  window.addEventListener('resize', () => {
    resize();
    if (!running) still();
  });
  let scrollQueued = false;
  window.addEventListener(
    'scroll',
    () => {
      if (running || scrollQueued) return;
      scrollQueued = true;
      requestAnimationFrame(() => {
        scrollQueued = false;
        if (!running && inView()) still();
      });
    },
    { passive: true },
  );
  document.addEventListener('visibilitychange', sync);
  document.addEventListener('motionchange', sync);
  document.addEventListener('sceneview', sync);
  canvas.addEventListener('webglcontextlost', (e) => {
    e.preventDefault();
    running = false;
    root.classList.remove('scene-ready');
    root.classList.add('no-webgl');
    root.dataset.scene3d = 'Off (graphics reset)';
  });
  sync();
}
