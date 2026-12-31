/**
 * Three.js scene for the home page hero: a sample microcontroller board built from real
 * component models (KiCad 3D library, CC-BY-SA 4.0 with the KiCad libraries exception).
 * Loaded on the client only, by Board3D.
 */
import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { BOARD_PARTS, type BoardPart } from './parts';

type PartObj = BoardPart & {
  holder: THREE.Group;
  meshes: THREE.Mesh<THREE.BufferGeometry, THREE.MeshPhysicalMaterial>[];
  size: THREE.Vector3;
  box: THREE.Box3;
  drop: number;
  shown: boolean;
};

export type BoardCallbacks = {
  onHover: (p: BoardPart | null) => void;
  onFocus: (p: BoardPart | null) => void;
  onPowered: (on: boolean) => void;
};

export type BoardApi = {
  setLift: (on: boolean) => void;
  rebuild: () => void;
  unfocus: () => void;
  dispose: () => void;
};

const MODEL_URL = (key: string) => `/models/kicad/${key}.glb`;
const BW = 68;
const BD = 50;
const TOP = 1.72;
const S = 30; // texture pixels per mm

const TRACES: [number, number][][] = [
  ...[0, 1, 2, 3].map((k): [number, number][] => [[-7 + k, -8.2], [-7 + k, -11 - 1.1 * k], [-14 + 2.54 * k, -11 - 1.1 * k], [-14 + 2.54 * k, -19.6]]),
  [[-8.2, -5], [-15.5, -5], [-15.5, -12], [-16.8, -12]],
  [[-25.6, -2], [-25, -2], [-25, -12], [-23.2, -12]],
  [[-25.6, 0.5], [-11, 0.5], [-11, -1], [-8.2, -1]],
  [[1, -8.2], [1, -10.9]],
  [[4.2, -4], [13.2, -4]],
  [[4.2, -2.5], [13.2, -2.5]],
  ...[0, 1, 2].map((k): [number, number][] => [[4.2, 3.6 - 1.1 * k], [6.7 + 2.54 * k, 3.6 - 1.1 * k], [6.7 + 2.54 * k, 19.6]]),
  [[-13.3, 7], [-6, 7], [-6, 4.2]],
  [[-25.6, 3.5], [-22, 3.5], [-22, 7], [-20.7, 7]],
  [[-3, 4.2], [-3, 9.6]],
  [[-14.2, 18], [-12, 18], [-12, 15.4], [-11.4, 15.4]],
  [[-24, 11.6], [-24, 10], [-20.7, 10]],
  [[13, 6], [10, 6], [10, 9], [-4.6, 9], [-4.6, 13.2]],
];

/** footprint pads in part-local mm: x, z, width, depth */
const twoPad = (gap: number, w: number, d: number): number[][] => [[-gap, 0, w, d], [gap, 0, w, d]];
const PADS: Record<string, number[][]> = {
  cap: twoPad(0.8, 0.8, 0.95),
  res: twoPad(0.8, 0.8, 0.95),
  led: twoPad(0.8, 0.8, 0.95),
  ind: twoPad(1, 1, 1.35),
  xtal: [[-1.1, -0.8, 1.4, 1.15], [1.1, -0.8, 1.4, 1.15], [-1.1, 0.8, 1.4, 1.15], [1.1, 0.8, 1.4, 1.15]],
  lqfp: Array.from({ length: 16 }).flatMap((_, i) => {
    const p = -3.75 + i * 0.5;
    return [[p, -5.75, 0.3, 1.5], [p, 5.75, 0.3, 1.5], [-5.75, p, 1.5, 0.3], [5.75, p, 1.5, 0.3]];
  }),
  qfn: Array.from({ length: 8 }).flatMap((_, i) => {
    const p = -2.275 + i * 0.65;
    return [[p, -3.4, 0.35, 0.8], [p, 3.4, 0.35, 0.8], [-3.4, p, 0.8, 0.35], [3.4, p, 0.8, 0.35]];
  }),
  sot223: [[-2.3, 3.15, 1, 1.9], [0, 3.15, 1, 1.9], [2.3, 3.15, 1, 1.9], [0, -3.15, 3.6, 1.9]],
  sw: [[-3.1, -1.75, 1.2, 1], [3.1, -1.75, 1.2, 1], [-3.1, 1.75, 1.2, 1], [3.1, 1.75, 1.2, 1]],
  esp32: [
    ...Array.from({ length: 14 }).flatMap((_, i) => [[-9, 11.2 - i * 1.27, 1.6, 0.9], [9, 11.2 - i * 1.27, 1.6, 0.9]]),
    ...Array.from({ length: 10 }).map((_, i) => [-5.7 + i * 1.27, 12.75, 0.9, 1.6]),
  ],
};
const RINGS: Record<string, number[][]> = {
  sock10: Array.from({ length: 10 }).map((_, k) => [0, 2.54 * k]),
  sock8: Array.from({ length: 8 }).map((_, k) => [0, 2.54 * k]),
  hdr23: [[0, 0], [2.54, 0], [0, 2.54], [2.54, 2.54], [0, 5.08], [2.54, 5.08]],
  jst: [[0, 0], [2, 0]],
};
const ORDER = ['U1', 'M1', 'J1', 'J2', 'J3', 'U2', 'U3', 'J4', 'J5', 'SW1', 'Y1', 'L1', 'C1', 'C2', 'C3', 'C4', 'C5', 'C6', 'C7', 'C8', 'C9', 'R1', 'R2', 'R3', 'D1', 'D2'];

const rot = (x: number, z: number, deg: number): [number, number] => {
  const t = (deg * Math.PI) / 180;
  const c = Math.cos(t);
  const s = Math.sin(t);
  return [x * c + z * s, -x * s + z * c];
};
const PX = (x: number, z: number): [number, number] => [(x + BW / 2) * S, (z + BD / 2) * S];
const WHITE = new THREE.Color(0xffffff);
const easeOut = (t: number) => 1 - Math.pow(1 - t, 3);
const easeInOut = (t: number) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);

export async function mountBoard(view: HTMLElement, hoverCard: HTMLElement, cb: BoardCallbacks, signature: string): Promise<BoardApi> {
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const coarse = matchMedia('(pointer: coarse)').matches;
  const disposables: { dispose: () => void }[] = [];
  const track = <T extends { dispose: () => void }>(d: T) => (disposables.push(d), d);

  /* ---------------------------------------------------------- renderer + scene */
  const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, powerPreference: 'high-performance' });
  renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.05;
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;

  const scene = new THREE.Scene();
  const pmrem = new THREE.PMREMGenerator(renderer);
  const envRT = pmrem.fromScene(new RoomEnvironment(), 0.04);
  scene.environment = envRT.texture;
  scene.environmentIntensity = 0.9;
  pmrem.dispose();
  track(envRT);

  const camera = new THREE.PerspectiveCamera(26, 1, 1, 1000);
  const REST_POS = new THREE.Vector3(0, 98, 118);
  const REST_LOOK = new THREE.Vector3(0, -2, 2);
  const INTRO_POS = new THREE.Vector3(-70, 170, 175);
  camera.position.copy(REST_POS);
  camera.lookAt(REST_LOOK);

  scene.add(new THREE.HemisphereLight(0xffffff, 0x2a3440, 0.45));
  const key = new THREE.DirectionalLight(0xfff6ea, 2.6);
  key.position.set(45, 110, 60);
  key.castShadow = true;
  key.shadow.mapSize.set(2048, 2048);
  Object.assign(key.shadow.camera, { left: -60, right: 60, top: 60, bottom: -60, near: 10, far: 300 });
  key.shadow.bias = -0.0004;
  key.shadow.normalBias = 0.03;
  key.shadow.radius = 4;
  scene.add(key);
  const rim = new THREE.DirectionalLight(0x6cc4ff, 1.5);
  rim.position.set(-80, 40, -90);
  scene.add(rim);

  const ground = new THREE.Mesh(new THREE.PlaneGeometry(600, 600), new THREE.ShadowMaterial({ opacity: 0.16 }));
  ground.rotation.x = -Math.PI / 2;
  ground.position.y = -7;
  ground.receiveShadow = true;
  scene.add(ground);

  const rig = new THREE.Group();
  scene.add(rig);
  const boardGroup = new THREE.Group();
  rig.add(boardGroup);

  /* ---------------------------------------------------------- models */
  const loader = new GLTFLoader();
  const keys = [...new Set(BOARD_PARTS.map((p) => p.m))];
  const sources: Record<string, THREE.Object3D> = {};
  await Promise.all(
    keys.map(async (k) => {
      sources[k] = (await loader.loadAsync(MODEL_URL(k))).scene;
    }),
  );

  const partObjs: PartObj[] = [];
  const pickMeshes: THREE.Mesh[] = [];
  for (const p of BOARD_PARTS) {
    const holder = new THREE.Group();
    const model = sources[p.m].clone(true);
    model.rotation.x = -Math.PI / 2; // KiCad models are Z-up
    holder.add(model);
    holder.rotation.y = (p.r * Math.PI) / 180;
    holder.position.set(p.x, TOP, p.z);
    const meshes = finish(model, p.m);
    boardGroup.add(holder);
    holder.updateMatrixWorld(true);
    const box = new THREE.Box3().setFromObject(holder);
    const obj: PartObj = { ...p, holder, meshes, box, size: box.getSize(new THREE.Vector3()), drop: 0, shown: false };
    meshes.forEach((m) => {
      m.userData.part = obj;
      pickMeshes.push(m);
    });
    partObjs.push(obj);
  }
  const byId = (id: string) => partObjs.find((q) => q.id === id)!;

  const boardTex = boardTextures(partObjs, renderer, signature);
  const tex = boardTex.textures;
  Object.values(tex).forEach(track);
  const board = makeBoard(tex);
  boardGroup.add(board);

  addMark(byId('U1'), [['MB32F405', 92, 150, 700], ['ARM CORTEX-M4', 56, 240], ['2547 · 168MHZ', 50, 320]], 9, 9, 1.52);
  addMark(byId('U3'), [['USB-UART', 96, 170, 700], ['QFN32  2546', 60, 280]], 6, 6, 0.89);
  addMark(byId('M1'), [['WROOM-32E', 64, 120, 700], ['Wi-Fi · BLE', 44, 190], ['4 MB FLASH', 44, 250]], 15.5, 16, 3.12, '#5d646d', 4.5);

  /* LEDs and signal pulses */
  const glowTex = track(glowTexture());
  // additive light washes every colour towards cyan on the blue board, so trace pulses blend normally to keep the palette colour
  const glow = (color: number, size: number, additive = true) => {
    const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: glowTex, color, transparent: true, blending: additive ? THREE.AdditiveBlending : THREE.NormalBlending, depthWrite: false, opacity: 0 }));
    s.scale.setScalar(size);
    return s;
  };
  const leds = partObjs.filter((p) => p.led).map((p) => {
    const s = glow(p.led!, 9);
    s.position.set(p.x, TOP + 1.2, p.z);
    boardGroup.add(s);
    return { p, s };
  });
  const pulseMat = new THREE.MeshBasicMaterial({ color: 0xbfe9ff, transparent: true, opacity: 0 });
  const pulseGeo = new THREE.SphereGeometry(0.28, 12, 12);
  const pulses = TRACES.map((t, i) => {
    const pts = t.map(([x, z]) => new THREE.Vector3(x, TOP + 0.12, z));
    const seg: number[] = [];
    let len = 0;
    for (let k = 1; k < pts.length; k++) {
      const l = pts[k].distanceTo(pts[k - 1]);
      seg.push(l);
      len += l;
    }
    const core = new THREE.Mesh(pulseGeo, pulseMat);
    const halo = glow(0x2aa8ff, 3.2, false);
    core.add(halo);
    boardGroup.add(core);
    return { pts, seg, len, core, halo, off: (i * 0.37) % 1, speed: 16 + (i % 4) * 3 };
  });
  const along = (p: (typeof pulses)[number], u: number) => {
    let d = u * p.len;
    for (let k = 0; k < p.seg.length; k++) {
      if (d <= p.seg[k]) return p.pts[k].clone().lerp(p.pts[k + 1], d / p.seg[k]);
      d -= p.seg[k];
    }
    return p.pts[p.pts.length - 1];
  };

  /* leader lines for "lift the parts" */
  const leaderGeo = new THREE.BufferGeometry();
  const leaderPos = new Float32Array(partObjs.length * 6);
  leaderGeo.setAttribute('position', new THREE.BufferAttribute(leaderPos, 3));
  const leaders = new THREE.LineSegments(leaderGeo, new THREE.LineBasicMaterial({ color: 0x0a65ff, transparent: true, opacity: 0 }));
  boardGroup.add(leaders);

  /* glow colours follow the site palette (--blue / --blue-bright), live while the palette tool is used */
  const statusLed = leds.find(({ p }) => p.id === 'D1');
  let lastMask = '';
  const applyTheme = () => {
    const css = getComputedStyle(document.documentElement);
    const read = (name: string, fallback: string) => {
      const c = new THREE.Color();
      try {
        c.setStyle(css.getPropertyValue(name).trim() || fallback);
      } catch {
        c.setStyle(fallback);
      }
      return c;
    };
    const accent = read('--blue', '#0a65ff');
    const bright = read('--blue-bright', '#21a7ff');
    pulseMat.color.copy(bright).lerp(WHITE, 0.4);
    pulses.forEach((p) => p.halo.material.color.copy(bright));
    leaders.material.color.copy(accent);
    rim.color.copy(bright).lerp(WHITE, 0.35);
    partObjs.forEach((p) => {
      if (!p.led) p.meshes.forEach((m) => m.material.emissive.copy(accent));
    });
    const mask = maskFromAccent(accent);
    if (mask.base !== lastMask) {
      lastMask = mask.base;
      boardTex.repaint(mask);
    }
    if (statusLed) {
      statusLed.p.led = bright.getHex();
      statusLed.s.material.color.copy(bright);
    }
  };
  applyTheme();
  const themeWatch = new MutationObserver(applyTheme);
  themeWatch.observe(document.documentElement, { attributes: true, attributeFilter: ['style', 'class'] });

  const canvas = renderer.domElement;
  view.appendChild(canvas);

  /* ---------------------------------------------------------- resize */
  const resize = () => {
    const w = view.clientWidth;
    const h = view.clientHeight;
    if (!w || !h) return;
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    camera.zoom = Math.min(1.2, (w / h) * 0.76); // keep the whole board in frame at any panel shape
    camera.updateProjectionMatrix();
  };
  const ro = new ResizeObserver(resize);
  ro.observe(view);
  resize();

  /* ---------------------------------------------------------- build sequence */
  const BOARD_IN = 700;
  const STEP = 85;
  const DROP = 520;
  let buildStart = -1;
  let powered = false;
  let lift = 0;
  let liftTarget = 0;
  type CamAnim = { t0: number; dur: number; from: THREE.Vector3; to: THREE.Vector3; lookFrom: THREE.Vector3; lookTo: THREE.Vector3 };
  let camAnim: CamAnim | null = null;
  const currentLook = REST_LOOK.clone();

  const build = () => {
    buildStart = performance.now();
    if (powered) cb.onPowered(false);
    powered = false;
    if (!reduce) camAnim = { t0: performance.now(), dur: 2600, from: INTRO_POS.clone(), to: REST_POS.clone(), lookFrom: REST_LOOK.clone(), lookTo: REST_LOOK.clone() };
  };
  const buildState = (now: number) => {
    if (buildStart < 0) return { boardT: 0, done: false };
    const t = reduce ? 1e9 : now - buildStart;
    ORDER.forEach((id, i) => {
      const p = byId(id);
      const k = Math.min(1, Math.max(0, (t - BOARD_IN - i * STEP) / DROP));
      p.drop = 1 - easeOut(k);
      p.shown = k > 0;
    });
    return { boardT: Math.min(1, t / BOARD_IN), done: t > BOARD_IN + ORDER.length * STEP + DROP + 150 };
  };

  /* ---------------------------------------------------------- interaction */
  let yaw = -0.42;
  let pitch = 0;
  let tYaw = -0.42;
  let tPitch = 0;
  let dragging = false;
  let moved = 0;
  let lastX = 0;
  let lastY = 0;
  let lastInteract = 0;
  let hovered: PartObj | null = null;
  let focused: PartObj | null = null;
  let px = 0;
  let py = 0;
  const ray = new THREE.Raycaster();
  const ndc = new THREE.Vector2();
  const v3 = new THREE.Vector3();

  const glowOn = (p: PartObj, on: boolean) => p.meshes.forEach((m) => {
    if (!p.led) m.material.emissiveIntensity = on ? 0.45 : 0;
  });
  const pickAt = (e: PointerEvent): PartObj | null => {
    const r = canvas.getBoundingClientRect();
    ndc.set(((e.clientX - r.left) / r.width) * 2 - 1, -((e.clientY - r.top) / r.height) * 2 + 1);
    ray.setFromCamera(ndc, camera);
    const hit = ray.intersectObjects(pickMeshes, false)[0];
    return hit ? (hit.object.userData.part as PartObj) : null;
  };
  const setHover = (p: PartObj | null) => {
    if (hovered === p) return;
    if (hovered && hovered !== focused) glowOn(hovered, false);
    hovered = p;
    if (p) glowOn(p, true);
    canvas.classList.toggle('over', !!p);
    cb.onHover(p && !focused ? p : null);
  };
  const focus = (p: PartObj) => {
    if (focused && focused !== p) glowOn(focused, false);
    focused = p;
    glowOn(p, true);
    cb.onHover(null);
    cb.onFocus(p);
    p.holder.getWorldPosition(v3);
    const c = v3.clone();
    c.y += p.size.y * 0.5 + 2;
    const dist = 34 + Math.max(p.size.x, p.size.z) * 2.2;
    const to = c.clone().add(new THREE.Vector3(0.18, 0.78, 1).normalize().multiplyScalar(dist));
    camAnim = { t0: performance.now(), dur: reduce ? 1 : 950, from: camera.position.clone(), to, lookFrom: currentLook.clone(), lookTo: c };
  };
  const unfocus = () => {
    if (!focused) return;
    glowOn(focused, false);
    focused = null;
    cb.onFocus(null);
    camAnim = { t0: performance.now(), dur: reduce ? 1 : 900, from: camera.position.clone(), to: REST_POS.clone(), lookFrom: currentLook.clone(), lookTo: REST_LOOK.clone() };
  };

  const onDown = (e: PointerEvent) => {
    moved = 0;
    lastX = e.clientX;
    lastY = e.clientY;
    if (coarse && e.pointerType === 'touch') return; // touch scrolls the page; taps still pick
    dragging = true;
    canvas.setPointerCapture(e.pointerId);
    canvas.classList.add('dragging');
    lastInteract = performance.now();
  };
  const onMove = (e: PointerEvent) => {
    const r = canvas.getBoundingClientRect();
    px = (e.clientX - r.left) / r.width - 0.5;
    py = (e.clientY - r.top) / r.height - 0.5;
    if (dragging) {
      const dx = e.clientX - lastX;
      const dy = e.clientY - lastY;
      moved += Math.abs(dx) + Math.abs(dy);
      lastX = e.clientX;
      lastY = e.clientY;
      tYaw += dx * 0.007;
      tPitch = Math.max(-0.22, Math.min(0.42, tPitch + dy * 0.004));
      lastInteract = performance.now();
      return;
    }
    if (e.pointerType === 'touch') {
      moved += Math.abs(e.clientX - lastX) + Math.abs(e.clientY - lastY);
      return;
    }
    setHover(pickAt(e));
  };
  const onUp = (e: PointerEvent) => {
    canvas.classList.remove('dragging');
    dragging = false;
    if (moved < 6) {
      const p = pickAt(e);
      if (p) focus(p);
      else unfocus();
    }
    lastInteract = performance.now();
  };
  const onLeave = () => {
    if (!dragging) setHover(null);
    px = 0;
    py = 0;
  };
  const onKey = (e: KeyboardEvent) => {
    if (e.key === 'Escape') unfocus();
  };
  canvas.addEventListener('pointerdown', onDown);
  canvas.addEventListener('pointermove', onMove);
  canvas.addEventListener('pointerup', onUp);
  canvas.addEventListener('pointerleave', onLeave);
  window.addEventListener('keydown', onKey);

  /* ---------------------------------------------------------- loop */
  let visible = false;
  let started = false;
  const io = new IntersectionObserver(
    (entries) => {
      visible = entries[0].isIntersecting;
      if (visible && !started) {
        started = true;
        build();
      }
    },
    { threshold: 0.25 },
  );
  io.observe(view);
  const clock = new THREE.Clock();

  renderer.setAnimationLoop(() => {
    if (!visible) return;
    const now = performance.now();
    const t = clock.getElapsedTime();
    const st = buildState(now);

    boardGroup.position.y = (1 - easeOut(st.boardT)) * -18;
    lift += (liftTarget - lift) * (reduce ? 1 : 0.08);
    partObjs.forEach((p, i) => {
      const big = Math.max(p.size.x, p.size.z);
      const liftH = lift * (6 + (big > 8 ? 16 : big > 3 ? 11 : 6) + (i % 3) * 2);
      p.holder.visible = buildStart >= 0 && p.shown;
      p.holder.position.y = TOP + p.drop * 42 + liftH;
      leaderPos.set([p.x, TOP, p.z, p.x, TOP + liftH, p.z], i * 6);
    });
    leaderGeo.attributes.position.needsUpdate = true;
    leaders.material.opacity = lift * 0.55;

    if (st.done && !powered) {
      powered = true;
      cb.onPowered(true);
    }
    leds.forEach(({ p, s }) => {
      const on = powered && (p.id === 'D2' || reduce || Math.sin(t * 5.2) > -0.1);
      s.material.opacity += ((on ? 0.95 : 0) - s.material.opacity) * 0.35;
      s.position.y = p.holder.position.y + 1.1;
      p.meshes.forEach((m) => {
        m.material.emissive.setHex(p.led!);
        m.material.emissiveIntensity = on ? 1.6 : 0;
      });
    });
    pulseMat.opacity += ((powered && lift < 0.05 ? 1 : 0) - pulseMat.opacity) * 0.05;
    pulses.forEach((p) => {
      p.halo.material.opacity = pulseMat.opacity * 0.85;
      p.core.position.copy(along(p, reduce ? 0.5 : (p.off + (t * p.speed) / p.len) % 1));
    });

    if (!dragging && !focused && now - lastInteract > 3500 && !reduce) tYaw += (-0.42 + Math.sin(t * 0.28) * 0.32 - tYaw) * 0.01;
    yaw += (tYaw - yaw) * 0.09;
    pitch += (tPitch - pitch) * 0.09;
    rig.rotation.y = yaw;
    rig.rotation.x = pitch * 0.6;

    if (camAnim) {
      const k = Math.min(1, (now - camAnim.t0) / camAnim.dur);
      const e = easeInOut(k);
      camera.position.lerpVectors(camAnim.from, camAnim.to, e);
      currentLook.lerpVectors(camAnim.lookFrom, camAnim.lookTo, e);
      if (k >= 1) camAnim = null;
    } else if (!focused) {
      camera.position.x += (REST_POS.x + px * 10 - camera.position.x) * 0.04;
      camera.position.y += (REST_POS.y - py * 6 - camera.position.y) * 0.04;
    }
    camera.lookAt(currentLook);

    if (hovered && !focused) {
      hovered.holder.getWorldPosition(v3);
      v3.y += hovered.size.y + 1;
      v3.project(camera);
      const x = (v3.x * 0.5 + 0.5) * view.clientWidth - 24;
      const y = (-v3.y * 0.5 + 0.5) * view.clientHeight - hoverCard.offsetHeight - 16;
      hoverCard.style.transform = `translate(${x}px, ${y}px)`;
    }
    renderer.render(scene, camera);
  });

  return {
    setLift: (on) => {
      liftTarget = on ? 1 : 0;
    },
    rebuild: () => {
      unfocus();
      liftTarget = 0;
      build();
    },
    unfocus,
    dispose: () => {
      renderer.setAnimationLoop(null);
      ro.disconnect();
      io.disconnect();
      themeWatch.disconnect();
      canvas.removeEventListener('pointerdown', onDown);
      canvas.removeEventListener('pointermove', onMove);
      canvas.removeEventListener('pointerup', onUp);
      canvas.removeEventListener('pointerleave', onLeave);
      window.removeEventListener('keydown', onKey);
      scene.traverse((o) => {
        const m = o as THREE.Mesh;
        if (m.geometry) m.geometry.dispose();
        const mats = Array.isArray(m.material) ? m.material : m.material ? [m.material] : [];
        mats.forEach((mat) => {
          (mat as THREE.MeshStandardMaterial).map?.dispose();
          mat.dispose();
        });
      });
      disposables.forEach((d) => d.dispose());
      renderer.dispose();
      canvas.remove();
    },
  };

  /* ---------------------------------------------------------- helpers */
  function addMark(p: PartObj, lines: [string, number, number, number?][], w: number, d: number, h: number, ink = '#a8aeb5', z = 0) {
    const c = document.createElement('canvas');
    c.width = 512;
    c.height = Math.round((512 * d) / w);
    const g = c.getContext('2d')!;
    g.fillStyle = ink;
    lines.forEach(([txt, size, y, weight]) => {
      g.font = `${weight ?? 600} ${size}px ui-monospace, Consolas, monospace`;
      g.fillText(txt, 40, y);
    });
    g.beginPath();
    g.arc(60, c.height - 60, 18, 0, 7);
    g.fill();
    const t = new THREE.CanvasTexture(c);
    t.colorSpace = THREE.SRGBColorSpace;
    t.anisotropy = 8;
    const m = new THREE.Mesh(
      new THREE.PlaneGeometry(w, d),
      new THREE.MeshStandardMaterial({ map: t, transparent: true, roughness: 0.8, polygonOffset: true, polygonOffsetFactor: -2 }),
    );
    m.rotation.x = -Math.PI / 2;
    m.position.set(0, h, z);
    p.holder.add(m);
  }
}

/** Swap the flat KiCad colours for physically based materials. */
function finish(root: THREE.Object3D, kind: string) {
  const meshes: THREE.Mesh<THREE.BufferGeometry, THREE.MeshPhysicalMaterial>[] = [];
  root.traverse((o) => {
    const mesh = o as THREE.Mesh<THREE.BufferGeometry, THREE.MeshStandardMaterial>;
    if (!mesh.isMesh) return;
    mesh.castShadow = true;
    mesh.receiveShadow = true;
    const c = mesh.material.color;
    const { r, g, b } = c;
    let col = c.clone().convertSRGBToLinear();
    let metal = 0;
    let rough = 0.5;
    let clear = 0;
    if (r > 0.58 && r < 0.7 && Math.abs(r - g) < 0.03) [col, metal, rough] = [new THREE.Color('#cfd3d8'), 1, 0.28]; // tin leads
    else if (r > 0.74 && Math.abs(r - g) < 0.03 && b > 0.55) [col, rough] = [new THREE.Color('#ebe7dc'), 0.62]; // ceramic / nylon
    else if (r > 0.6 && g > 0.4 && b < 0.3) [col, metal, rough] = [new THREE.Color('#e2b660'), 1, 0.24]; // gold
    else if (r < 0.06 && g < 0.06 && b < 0.06) [col, rough, clear] = [new THREE.Color('#17191d'), 0.4, 0.35]; // black epoxy
    if (kind === 'esp32' && r > 0.08 && r < 0.15) [col, metal, rough] = [new THREE.Color('#c2c7cd'), 1, 0.34]; // shield can
    if (kind === 'usb' && r > 0.05 && r < 0.09) [col, metal, rough] = [new THREE.Color('#c9ced4'), 1, 0.26]; // shell
    if (kind === 'sw' && r > 0.35 && r < 0.45) [col, metal, rough] = [new THREE.Color('#b9bec4'), 1, 0.35];
    if (kind === 'led' && g > 0.35 && r < 0.2) [col, rough] = [new THREE.Color('#dff4ff'), 0.15];
    mesh.material.dispose();
    const m = new THREE.MeshPhysicalMaterial({ color: col, metalness: metal, roughness: rough, clearcoat: clear, clearcoatRoughness: 0.4, emissive: 0x0a65ff, emissiveIntensity: 0 });
    (mesh as unknown as THREE.Mesh<THREE.BufferGeometry, THREE.MeshPhysicalMaterial>).material = m;
    meshes.push(mesh as unknown as THREE.Mesh<THREE.BufferGeometry, THREE.MeshPhysicalMaterial>);
  });
  return meshes;
}

function boardTextures(parts: PartObj[], renderer: THREE.WebGLRenderer, signature: string) {
  const W = BW * S;
  const H = BD * S;
  const mk = (): [HTMLCanvasElement, CanvasRenderingContext2D] => {
    const c = document.createElement('canvas');
    c.width = W;
    c.height = H;
    return [c, c.getContext('2d')!];
  };
  const [cCol, g] = mk();
  const [cBump, b] = mk();
  const [cOrm, o] = mk();
  const draw = (mask: MaskColors) => {
    g.fillStyle = mask.base;
    g.fillRect(0, 0, W, H);
    g.fillStyle = mask.pour;
    g.fillRect(2 * S, 2 * S, W - 4 * S, H - 4 * S);
    b.fillStyle = '#000';
    b.fillRect(0, 0, W, H);
    o.fillStyle = 'rgb(0,105,0)'; // G = roughness, B = metalness
    o.fillRect(0, 0, W, H);

    const pathOf = (ctx: CanvasRenderingContext2D, pts: [number, number][]) => {
      ctx.beginPath();
      pts.forEach(([x, z], i) => {
        const [px, pz] = PX(x, z);
        if (i) ctx.lineTo(px, pz);
        else ctx.moveTo(px, pz);
      });
    };
    for (const ctx of [g, b]) {
      ctx.lineJoin = 'round';
      ctx.lineCap = 'round';
      ctx.lineWidth = 0.42 * S;
    }
    TRACES.forEach((t) => {
      g.strokeStyle = mask.trace;
      pathOf(g, t);
      g.stroke();
      b.strokeStyle = '#7a7a7a';
      pathOf(b, t);
      b.stroke();
    });
    const pad = (x: number, z: number, w: number, d: number) => {
      const [px, pz] = PX(x - w / 2, z - d / 2);
      g.fillStyle = '#d6ad55';
      g.fillRect(px, pz, w * S, d * S);
      b.fillStyle = '#fff';
      b.fillRect(px, pz, w * S, d * S);
      o.fillStyle = 'rgb(0,70,255)';
      o.fillRect(px, pz, w * S, d * S);
    };
    const disc = (ctx: CanvasRenderingContext2D, fill: string, x: number, z: number, r: number) => {
      ctx.fillStyle = fill;
      ctx.beginPath();
      ctx.arc(x, z, r * S, 0, 7);
      ctx.fill();
    };
    const ring = (x: number, z: number, r1: number, r2: number) => {
      const [px, pz] = PX(x, z);
      disc(g, '#d6ad55', px, pz, r1);
      disc(o, 'rgb(0,70,255)', px, pz, r1);
      disc(b, '#fff', px, pz, r1);
      disc(g, '#06101b', px, pz, r2);
      disc(b, '#000', px, pz, r2);
    };
    parts.forEach((p) => {
      const swap = Math.abs(p.r) === 90;
      (PADS[p.m] ?? []).forEach(([x, z, w, d]) => {
        const [rx, rz] = rot(x, z, p.r);
        pad(p.x + rx, p.z + rz, swap ? d : w, swap ? w : d);
      });
      (RINGS[p.m] ?? []).forEach(([x, z]) => {
        const [rx, rz] = rot(x, z, p.r);
        ring(p.x + rx, p.z + rz, 0.85, 0.5);
      });
    });
    TRACES.forEach((t) => {
      const [x, z] = t[t.length - 1];
      ring(x, z, 0.45, 0.2);
    });
    [[-30.5, -21.5], [30.5, -21.5], [-30.5, 21.5], [30.5, 21.5]].forEach(([x, z]) => ring(x, z, 2.4, 1.6));

    // silkscreen
    g.strokeStyle = '#eef2f6';
    g.fillStyle = '#eef2f6';
    g.lineWidth = 0.15 * S;
    const mono = (size: number) => `600 ${size * S}px ui-monospace, Consolas, monospace`;
    parts.forEach(({ m, id, box }) => {
      if (m === 'usb') return;
      const [x1, z1] = PX(box.min.x - 0.35, box.min.z - 0.35);
      const [x2, z2] = PX(box.max.x + 0.35, box.max.z + 0.35);
      if (m !== 'cap' && m !== 'res') g.strokeRect(x1, z1, x2 - x1, z2 - z1);
      g.font = mono(['cap', 'res', 'led', 'ind'].includes(m) ? 0.95 : 1.25);
      g.fillText(id, x1, z1 - 0.25 * S);
    });
    const text = (txt: string, x: number, z: number) => {
      const [px, pz] = PX(x, z);
      g.fillText(txt, px, pz);
    };
    g.font = mono(0.95);
    for (let k = 0; k < 10; k++) text(String(k), -14 + 2.54 * k - 0.3, -23.3);
    for (let k = 0; k < 8; k++) text(k < 6 ? `A${k}` : k === 6 ? '5V' : 'G', -6 + 2.54 * k - 0.6, 24.2);
    g.font = `800 ${2.4 * S}px 'Arial Narrow', 'Roboto Condensed', Arial, sans-serif`;
    text('MB-1', 14, 18.6);
    g.font = mono(1.05);
    text(`${signature.toUpperCase()} · REV A`, 14.1, 20.6);
    text('PWR', -33, -14.6);
    text('STATUS', -21, 20.6);
  };
  draw(maskFromAccent(new THREE.Color('#0a65ff')));

  const tex = (c: HTMLCanvasElement, srgb: boolean) => {
    const t = new THREE.CanvasTexture(c);
    if (srgb) t.colorSpace = THREE.SRGBColorSpace;
    t.anisotropy = renderer.capabilities.getMaxAnisotropy();
    t.repeat.set(1 / BW, 1 / BD);
    t.offset.set(0.5, 0.5);
    return t;
  };
  const textures = { map: tex(cCol, true), bump: tex(cBump, false), orm: tex(cOrm, false) };
  return {
    textures,
    /** Repaint the solder mask and copper in new colours (only the colour layer changes). */
    repaint: (mask: MaskColors) => {
      draw(mask);
      textures.map.needsUpdate = true;
    },
  };
}

type MaskColors = { base: string; pour: string; trace: string };

/**
 * Solder mask colours derived from the palette accent: same hue, with the depth of a real board.
 * The default accent gives the original navy board.
 */
function maskFromAccent(accent: THREE.Color): MaskColors {
  if (accent.getHexString(THREE.SRGBColorSpace) === '0a65ff') return { base: '#0b2642', pour: '#0e2d4d', trace: '#1f5a91' };
  const { h } = accent.getHSL({ h: 0, s: 0, l: 0 }, THREE.SRGBColorSpace);
  const hsl = (s: number, l: number) => `#${new THREE.Color().setHSL(h, s, l, THREE.SRGBColorSpace).getHexString(THREE.SRGBColorSpace)}`;
  return { base: hsl(0.71, 0.15), pour: hsl(0.69, 0.18), trace: hsl(0.65, 0.345) };
}

function makeBoard(t: { map: THREE.Texture; bump: THREE.Texture; orm: THREE.Texture }) {
  const r = 3;
  const w = BW / 2;
  const d = BD / 2;
  const s = new THREE.Shape();
  s.moveTo(-w + r, -d);
  s.lineTo(w - r, -d);
  s.quadraticCurveTo(w, -d, w, -d + r);
  s.lineTo(w, d - r);
  s.quadraticCurveTo(w, d, w - r, d);
  s.lineTo(-w + r, d);
  s.quadraticCurveTo(-w, d, -w, d - r);
  s.lineTo(-w, -d + r);
  s.quadraticCurveTo(-w, -d, -w + r, -d);
  const geo = new THREE.ExtrudeGeometry(s, { depth: 1.6, bevelEnabled: true, bevelThickness: 0.12, bevelSize: 0.12, bevelSegments: 2, curveSegments: 10 });
  geo.rotateX(-Math.PI / 2);
  const top = new THREE.MeshPhysicalMaterial({
    map: t.map,
    bumpMap: t.bump,
    bumpScale: 1.2,
    roughnessMap: t.orm,
    metalnessMap: t.orm,
    roughness: 1,
    metalness: 1,
    clearcoat: 0.55,
    clearcoatRoughness: 0.32,
  });
  const edge = new THREE.MeshStandardMaterial({ color: 0xbfae7c, roughness: 0.75 });
  const mesh = new THREE.Mesh(geo, [top, edge]);
  mesh.castShadow = true;
  mesh.receiveShadow = true;
  return mesh;
}

function glowTexture() {
  const c = document.createElement('canvas');
  c.width = c.height = 128;
  const g = c.getContext('2d')!;
  const gr = g.createRadialGradient(64, 64, 0, 64, 64, 64);
  gr.addColorStop(0, 'rgba(255,255,255,1)');
  gr.addColorStop(0.25, 'rgba(255,255,255,.55)');
  gr.addColorStop(1, 'rgba(255,255,255,0)');
  g.fillStyle = gr;
  g.fillRect(0, 0, 128, 128);
  return new THREE.CanvasTexture(c);
}
