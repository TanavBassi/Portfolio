import {
  ACESFilmicToneMapping, AdditiveBlending, BoxGeometry, BufferAttribute, BufferGeometry, CanvasTexture, Color,
  CylinderGeometry, EdgesGeometry, Group, IcosahedronGeometry, InstancedMesh, LatheGeometry, LineBasicMaterial,
  LineSegments, Mesh, MeshBasicMaterial, MeshStandardMaterial, NormalBlending, Object3D, PerspectiveCamera,
  PlaneGeometry, PMREMGenerator, PointLight, Points, PointsMaterial, Scene, Sprite, SpriteMaterial, Vector2,
  Vector3, WebGLRenderer, type Material, type WebGLRenderTarget,
} from "three";

export type Quality = "high" | "low";
type Anchors = { hero: HTMLElement | null; about: HTMLElement | null; contact: HTMLElement | null };

const DISTANCE = 10;
const FOV = 30;
/** Height of the world that fits the screen where the gyroscope floats */
const WORLD = 2 * DISTANCE * Math.tan((FOV * Math.PI) / 360);

const clamp = (v: number, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const smooth = (t: number) => t * t * (3 - 2 * t);
const mix = (a: number, b: number, t: number) => a + (b - a) * t;

/** A flat metal hoop with chamfered edges, lying on its side like a gimbal ring */
function hoop(radius: number, width: number, height: number, segments: number) {
  const inner = radius - width;
  const c = Math.min(width, height) * 0.28;
  const outline: [number, number][] = [
    [inner + c, -height], [radius - c, -height], [radius, -height + c], [radius, height - c],
    [radius - c, height], [inner + c, height], [inner, height - c], [inner, -height + c], [inner + c, -height],
  ];
  return new LatheGeometry(outline.map(([x, y]) => new Vector2(x, y)), segments);
}

function glowTexture() {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 64;
  const ctx = canvas.getContext("2d")!;
  const g = ctx.createRadialGradient(32, 32, 0, 32, 32, 32);
  g.addColorStop(0, "rgba(255,255,255,1)");
  g.addColorStop(0.35, "rgba(255,255,255,.35)");
  g.addColorStop(1, "rgba(255,255,255,0)");
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, 64, 64);
  return new CanvasTexture(canvas);
}

/**
 * The gyroscope. Its place and size come from three empty boxes on the page (data-stage),
 * so the CSS decides the layout on every screen. It floats in the opening screen, comes
 * apart around the portrait, and assembles again at the end of the page.
 */
export async function createScene(canvas: HTMLCanvasElement, anchors: Anchors, quality: Quality, onFail: () => void) {
  const high = quality === "high";
  const renderer = new WebGLRenderer({ canvas, alpha: true, antialias: true, powerPreference: "high-performance" });
  renderer.toneMapping = ACESFilmicToneMapping;
  renderer.setClearAlpha(0);

  const scene = new Scene();
  const camera = new PerspectiveCamera(FOV, 1, 0.1, 40);
  camera.position.z = DISTANCE;

  // ---- the machine
  const steel = new MeshStandardMaterial({ metalness: 1, roughness: 0.2 });
  const dark = new MeshStandardMaterial({ metalness: 1, roughness: 0.34 });
  const crystal = new MeshStandardMaterial({ metalness: 0.9, roughness: 0.16, flatShading: true });
  const lit = new MeshBasicMaterial();
  const edges = new LineBasicMaterial({ transparent: true, opacity: 0.9 });
  const round = high ? 160 : 84;

  const gyro = new Group();
  const outer = new Group();
  const middle = new Group();
  const inner = new Group();
  const core = new Group();
  outer.add(new Mesh(hoop(1, 0.075, 0.055, round), steel));
  middle.add(new Mesh(hoop(0.84, 0.05, 0.1, round), dark));
  inner.add(new Mesh(hoop(0.66, 0.05, 0.05, round), steel));

  // Degree marks on the outer ring; every sixth one is long and lit
  const marks = 72;
  const at = new Object3D();
  const mark = new BoxGeometry(1, 1, 1);
  const shortMarks = new InstancedMesh(mark, dark, (marks * 5) / 6);
  const longMarks = new InstancedMesh(mark, lit, marks / 6);
  for (let i = 0, s = 0, l = 0; i < marks; i++) {
    const long = i % 6 === 0;
    const a = (i / marks) * Math.PI * 2;
    at.position.set(Math.cos(a) * 0.9625, 0.058, Math.sin(a) * 0.9625);
    at.rotation.y = -a;
    at.scale.set(long ? 0.052 : 0.028, 0.012, long ? 0.011 : 0.007);
    at.updateMatrix();
    if (long) longMarks.setMatrixAt(l++, at.matrix);
    else shortMarks.setMatrixAt(s++, at.matrix);
  }
  outer.add(shortMarks, longMarks);

  // The pins each ring turns on
  const pin = new CylinderGeometry(0.022, 0.022, 0.15, 14);
  for (const side of [-1, 1]) {
    const x = new Mesh(pin, steel);
    x.rotation.z = Math.PI / 2;
    x.position.x = side * 0.88;
    outer.add(x);
    const z = new Mesh(pin, steel);
    z.rotation.x = Math.PI / 2;
    z.position.z = side * 0.72;
    middle.add(z);
  }

  const stone = new IcosahedronGeometry(0.3, 0);
  core.add(new Mesh(stone, crystal), new LineSegments(new EdgesGeometry(stone), edges));
  const soft = glowTexture();
  const halo = new SpriteMaterial({ map: soft, transparent: true, depthWrite: false });
  const haloSprite = new Sprite(halo);
  haloSprite.scale.setScalar(2.1);
  gyro.add(haloSprite, outer, middle, inner, core);
  scene.add(gyro);

  // ---- dust in the air
  const count = high ? 700 : 180;
  const spots = new Float32Array(count * 3);
  for (let i = 0; i < count; i++) {
    spots[i * 3] = (Math.random() - 0.5) * 15;
    spots[i * 3 + 1] = (Math.random() - 0.5) * 9;
    spots[i * 3 + 2] = Math.random() * -7 + 3;
  }
  const dustShape = new BufferGeometry();
  dustShape.setAttribute("position", new BufferAttribute(spots, 3));
  const dustLook = new PointsMaterial({ map: soft, size: 0.055, transparent: true, depthWrite: false });
  const dust = new Points(dustShape, dustLook);
  scene.add(dust);

  // ---- light
  const key = new PointLight(0xffffff, 60, 0, 2);
  const rim = new PointLight(0xffffff, 40, 0, 2);
  rim.position.set(-4, -2, 2);
  scene.add(key, rim);

  const pmrem = new PMREMGenerator(renderer);
  let studio: WebGLRenderTarget | null = null;
  const paint = () => {
    const css = getComputedStyle(document.documentElement);
    const light = document.documentElement.dataset.theme === "light";
    const read = (name: string) => new Color(css.getPropertyValue(name).trim() || "#ffffff");
    const accent = read("--accent");
    const second = read("--accent-2");
    const cool = read("--cool");

    // Metal only looks like metal when it has something to reflect: a dark room with strip lights
    const room = new Scene();
    room.background = new Color(light ? 0x8f8c9c : 0x0b0913);
    const strips: [Color, number, number, number, number, number, number][] = [
      [new Color(0xffffff), 7, 0, 6, 1.5, 7, 0.9], [accent, 9, 6, 0.5, 2, 1.6, 7],
      [cool, 7, -6, 1, 1, 1.2, 7], [second, 4, 0, -6, 2, 8, 1.4], [new Color(0xffffff), 3, 2, 2, 7, 0.5, 5],
    ];
    const plane = new PlaneGeometry();
    const made: Material[] = [];
    for (const [color, power, x, y, z, w, h] of strips) {
      const m = new MeshBasicMaterial({ color: color.clone().multiplyScalar(power), side: 2 });
      made.push(m);
      const strip = new Mesh(plane, m);
      strip.position.set(x, y, z);
      strip.scale.set(w, h, 1);
      strip.lookAt(0, 0, 0);
      room.add(strip);
    }
    studio?.dispose();
    studio = pmrem.fromScene(room, 0.035);
    scene.environment = studio.texture;
    plane.dispose();
    made.forEach((m) => m.dispose());

    steel.color.set(light ? 0xb9b5c6 : 0xd6d2e4);
    dark.color.set(light ? 0x6e6a7d : 0x6f6a82);
    crystal.color.copy(second).lerp(new Color(0xffffff), 0.35);
    crystal.emissive.copy(accent);
    crystal.emissiveIntensity = light ? 0.15 : 0.34;
    lit.color.copy(light ? accent : second);
    edges.color.copy(light ? accent : second);
    halo.color.copy(accent);
    halo.opacity = light ? 0.22 : 0.5;
    halo.blending = dustLook.blending = light ? NormalBlending : AdditiveBlending;
    dustLook.color.copy(light ? accent : second);
    halo.needsUpdate = dustLook.needsUpdate = true;
    key.color.copy(accent).lerp(new Color(0xffffff), 0.4);
    rim.color.copy(cool);
  };
  paint();
  const theme = new MutationObserver(paint);
  theme.observe(document.documentElement, { attributeFilter: ["data-theme", "data-palette"] });

  // ---- size, and a sharpness that drops when the device can't keep up
  let sharp = Math.min(devicePixelRatio, high ? 1.75 : 1.5);
  const fit = () => {
    const w = canvas.clientWidth;
    const h = canvas.clientHeight;
    renderer.setPixelRatio(sharp);
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
  };
  fit();
  const resize = new ResizeObserver(fit);
  resize.observe(canvas);

  const mouse = { x: 0, y: 0, toX: 0, toY: 0 };
  const point = (e: PointerEvent) => {
    if (e.pointerType !== "mouse") return;
    mouse.toX = (e.clientX / innerWidth) * 2 - 1;
    mouse.toY = (e.clientY / innerHeight) * 2 - 1;
  };
  addEventListener("pointermove", point, { passive: true });

  const box = (el: HTMLElement | null) => {
    if (!el) return null;
    const r = el.getBoundingClientRect();
    return { x: r.left + r.width / 2, y: r.top + r.height / 2, size: Math.min(r.width, r.height) / 2 };
  };
  const home = { middle: new Vector3(0.5, 1.0, -0.7), inner: new Vector3(-0.98, -0.72, 0.3), core: new Vector3(-0.86, 0.78, 0.5) };

  let frame = 0;
  let last = 0;
  let clock = 0;
  let born = 0;
  let slow = 0;
  let counted = 0;
  let stopped = false;
  let poor = 0; // slow readings in a row, at the lowest sharpness

  const tick = (now: number) => {
    frame = requestAnimationFrame(tick);
    const dt = Math.min(now - last, 100);
    const gap = now - last;
    last = now;

    const h = canvas.clientHeight;
    const w = canvas.clientWidth;
    const hero = box(anchors.hero);
    const about = box(anchors.about);
    const contact = box(anchors.contact);

    // Where it is: between the opening screen and the portrait, or at the end of the page
    let place: { x: number; y: number; size: number } | null = null;
    let apart = 0;
    if (contact && contact.y - contact.size < h * 1.1) {
      place = contact;
      apart = 0.9 * (1 - smooth(clamp((h * 1.15 - contact.y) / (h * 0.65))));
    } else if (hero && about) {
      const t = smooth(clamp(((h / 2 - hero.y) / (about.y - hero.y)) * 1.1));
      place = { x: mix(hero.x, about.x, t), y: mix(hero.y, about.y, t), size: mix(hero.size, about.size, t) };
      apart = t;
    } else place = hero;
    const seen = !!place && place.y > -h * 0.75 && place.y < h * 1.75;
    canvas.style.visibility = seen ? "visible" : "hidden";
    if (!place || !seen) { slow = counted = 0; return; }

    clock += dt / 1000;
    born = Math.min(1, born + dt / 1600);
    mouse.x += (mouse.toX - mouse.x) * 0.06;
    mouse.y += (mouse.toY - mouse.y) * 0.06;

    const unit = WORLD / h;
    const grow = mix(0.72, 1, 1 - (1 - born) ** 3);
    gyro.position.set((place.x - w / 2) * unit + mouse.x * 0.12, -(place.y - h / 2) * unit - mouse.y * 0.1, 0);
    gyro.scale.setScalar(place.size * unit * grow);
    gyro.rotation.set(0.42 + mouse.y * 0.35, clock * 0.07 + mouse.x * 0.55, -0.24);

    const turn = clock * 0.42 + (1 - born) * -2.5;
    outer.rotation.set(0.15, 0, 0.1 * Math.sin(clock * 0.5));
    middle.rotation.set(turn, 0, 0);
    inner.rotation.set(turn, 0, turn * 1.35);
    core.rotation.set(clock * 0.3, clock * 0.5, 0);
    for (const [part, name] of [[middle, "middle"], [inner, "inner"], [core, "core"]] as const) {
      part.position.copy(home[name]).multiplyScalar(apart);
      part.position.y += Math.sin(clock * 0.8 + part.id) * 0.04 * apart;
    }
    haloSprite.position.copy(core.position);

    dust.rotation.y = mouse.x * 0.05;
    dust.position.set(0, ((place.y - h / 2) * -unit) * 0.12 + Math.sin(clock * 0.2) * 0.1, 0);
    key.position.set(mouse.x * 5 + 1.5, -mouse.y * 3 + 2.5, 4);

    renderer.render(scene, camera);

    // Judge the speed every 50 frames; long gaps are a hidden tab, not a slow device
    // The first seconds don't count either: the page is still busy starting up
    if (gap < 200 && clock > 3) { slow += gap; counted++; }
    if (counted === 50) {
      const average = slow / counted;
      slow = counted = 0;
      if (average > 24 && sharp > 0.55) { sharp = Math.max(0.5, sharp * 0.75); fit(); }
      else if (average > 70) { if (++poor === 4) { stop(); onFail(); } }
      else poor = 0;
    }
  };

  const lost = (e: Event) => { e.preventDefault(); stop(); onFail(); };
  canvas.addEventListener("webglcontextlost", lost);
  // Shaders are prepared off to the side where the browser can, instead of freezing the page
  await renderer.compileAsync(scene, camera);
  last = performance.now();
  if (!stopped) frame = requestAnimationFrame(tick);

  function stop() {
    if (stopped) return;
    stopped = true;
    cancelAnimationFrame(frame);
    theme.disconnect();
    resize.disconnect();
    removeEventListener("pointermove", point);
    canvas.removeEventListener("webglcontextlost", lost);
    scene.traverse((o) => {
      const thing = o as Partial<Mesh>;
      thing.geometry?.dispose();
    });
    shortMarks.dispose();
    longMarks.dispose();
    [steel, dark, crystal, lit, edges, halo, dustLook].forEach((m) => m.dispose());
    soft.dispose();
    studio?.dispose();
    pmrem.dispose();
    renderer.dispose();
  }
  return stop;
}
