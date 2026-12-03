// factory.333.eco's moon (A74, founder 2026-12-03). Built by Vite with the rest of the site (three.js 0.187.0, pinned).
// A mortar crescent. Tonsay's seven stars sit in the field, unjoined, and twinkle with the rest.
// Hearts travel moon to Earth, then Earth to moon, one way at a time. Drag turns the sky.
// The far side still has no workshop on it. Reduced motion, Save-Data and no WebGL2 keep the drawn still. ?stills forces it.
import {
  WebGLRenderer, Scene, PerspectiveCamera, SphereGeometry, Mesh, MeshStandardMaterial,
  Sprite, SpriteMaterial, CanvasTexture, SRGBColorSpace,
  DirectionalLight, AmbientLight, Color, Vector3, AdditiveBlending,
  BufferGeometry, Float32BufferAttribute, Points, ShaderMaterial,
} from "three";
import { OrbitControls } from "three/addons/controls/OrbitControls.js";

const EMBLEM = "M3.9743 20.0257L3.8824 18.0670C3.5430 11.1232 3.3167 6.5411 5.9896 3.8683C8.1675 1.6904 11.5899 1.6904 13.7678 3.8683C14.9981 5.0986 15.6062 6.8523 15.4719 8.5281C17.1477 8.3938 18.9014 9.0019 20.1317 10.2322C22.3096 12.4101 22.3096 15.8325 20.1317 18.0104C17.4589 20.6833 12.8768 20.4570 5.9260 20.1247L3.9743 20.0257Z";

const _css = getComputedStyle(document.documentElement);
const read = (name) => _css.getPropertyValue(name).trim();
const C = {
  night: read("--scene-night"),
  stone: read("--scene-stone"),
  blush: read("--scene-blush"),
  star: read("--scene-star"),
  pond: read("--scene-pond"),
};
const GEMS = ["ruby", "fire-opal", "citrine", "emerald", "sapphire", "amethyst", "diamond"].map((g) => read("--gem-" + g));
const colorsMissing = [...Object.values(C), ...GEMS].some((v) => !v);

const canvas = document.getElementById("scene");
const root = document.documentElement;

function gl2() {
  try { return !!document.createElement("canvas").getContext("webgl2"); } catch (e) { return false; }
}
const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
const saveData = !!(navigator.connection && navigator.connection.saveData);
if (colorsMissing) console.error("scene: a color is missing from site.css");
if (colorsMissing || reduce || saveData || !gl2() || /[?&]stills\b/.test(location.search)) {
  root.classList.add("stills");
} else {
  try { start(); } catch (e) { root.classList.add("stills"); console.error(e); }
}

function hash(n) {
  let s = (n * 374761393) >>> 0;
  s = Math.imul(s ^ (s >>> 13), 1274126177);
  return ((s ^ (s >>> 16)) >>> 0) / 4294967296;
}

function starSpikes() {
  const S = 256, mid = S / 2;
  const c = document.createElement("canvas");
  c.width = c.height = S;
  const g = c.getContext("2d");
  for (let i = 0; i < 4; i++) {
    g.save();
    g.translate(mid, mid);
    g.rotate((i * Math.PI) / 2);
    const ray = g.createLinearGradient(0, 0, mid - 2, 0);
    ray.addColorStop(0, "rgba(255,255,255,1)");
    ray.addColorStop(0.12, "rgba(255,255,255,.75)");
    ray.addColorStop(0.45, "rgba(255,255,255,.18)");
    ray.addColorStop(1, "rgba(255,255,255,0)");
    g.fillStyle = ray;
    g.beginPath();
    g.moveTo(0, -1.6);
    g.lineTo(mid - 2, 0);
    g.lineTo(0, 1.6);
    g.closePath();
    g.fill();
    g.restore();
  }
  const core = g.createRadialGradient(mid, mid, 0, mid, mid, 14);
  core.addColorStop(0, "rgba(255,255,255,1)");
  core.addColorStop(0.35, "rgba(255,255,255,.85)");
  core.addColorStop(1, "rgba(255,255,255,0)");
  g.fillStyle = core;
  g.beginPath();
  g.arc(mid, mid, 14, 0, Math.PI * 2);
  g.fill();
  return new CanvasTexture(c);
}

function starfield() {
  const n = 260;
  const positions = new Float32Array(n * 3);
  const phases = new Float32Array(n);
  const sizes = new Float32Array(n);
  for (let i = 0; i < n; i++) {
    const u = hash(i + 7) * 2 - 1;
    const th = hash(i + 90) * Math.PI * 2;
    const ring = Math.sqrt(Math.max(0, 1 - u * u));
    const rad = 16 + hash(i + 200) * 8;
    positions[i * 3] = Math.cos(th) * ring * rad;
    positions[i * 3 + 1] = u * rad * 0.72;
    positions[i * 3 + 2] = Math.sin(th) * ring * rad;
    phases[i] = hash(i + 400) * Math.PI * 2;
    sizes[i] = 0.45 + hash(i + 600) * 1.35;
  }
  const geo = new BufferGeometry();
  geo.setAttribute("position", new Float32BufferAttribute(positions, 3));
  geo.setAttribute("aPhase", new Float32BufferAttribute(phases, 1));
  geo.setAttribute("aSize", new Float32BufferAttribute(sizes, 1));
  return new Points(geo, new ShaderMaterial({
    transparent: true,
    depthWrite: false,
    uniforms: { uTime: { value: 0 } },
    vertexShader: `
      attribute float aPhase; attribute float aSize; uniform float uTime; varying float vTw;
      void main() {
        vTw = 0.3 + 0.7 * (0.5 + 0.5 * sin(uTime * 1.6 + aPhase));
        vec4 mv = modelViewMatrix * vec4(position, 1.0);
        gl_PointSize = aSize * (200.0 / max(1.0, -mv.z));
        gl_Position = projectionMatrix * mv;
      }`,
    fragmentShader: `
      varying float vTw;
      void main() {
        float d = length(gl_PointCoord - 0.5);
        if (d > 0.5) discard;
        gl_FragColor = vec4(0.96, 0.94, 0.9, smoothstep(0.5, 0.08, d) * vTw);
      }`,
  }));
}

function earthTexture() {
  const w = 1024, h = 512;
  const c = document.createElement("canvas");
  c.width = w; c.height = h;
  const g = c.getContext("2d");
  g.fillStyle = "#0c446c";
  g.fillRect(0, 0, w, h);
  g.fillStyle = "#145888";
  g.fillRect(0, h * 0.18, w, h * 0.58);
  const xy = (lon, lat) => [(lon + 180) / 360 * w, (90 - lat) / 180 * h];
  const land = (pts, color) => {
    g.beginPath();
    pts.forEach((p, i) => { const [x, y] = xy(p[0], p[1]); if (i) g.lineTo(x, y); else g.moveTo(x, y); });
    g.closePath();
    g.fillStyle = color;
    g.fill();
  };
  const green = "#7d9a62";
  const lands = [
    [[-168, 66], [-141, 70], [-105, 73], [-88, 72], [-82, 62], [-70, 47], [-66, 44], [-74, 35], [-81, 25], [-97, 26], [-110, 23], [-117, 32], [-124, 40], [-125, 49], [-140, 60], [-166, 64]],
    [[-92, 16], [-87, 21], [-83, 15], [-87, 13], [-92, 14]],
    [[-78, 8], [-68, 12], [-55, 8], [-40, 0], [-36, -8], [-40, -22], [-52, -32], [-68, -55], [-75, -50], [-77, -15], [-80, -2]],
    [[-17, 15], [-8, 35], [10, 37], [25, 32], [32, 31], [43, 12], [51, 12], [42, -2], [35, -25], [19, -35], [12, -18], [8, 4], [-8, 5], [-16, 12]],
    [[-9, 37], [-8, 44], [-2, 51], [5, 58], [12, 66], [25, 71], [28, 60], [24, 45], [12, 42], [0, 43], [-5, 36]],
    [[40, 41], [55, 45], [70, 60], [90, 72], [130, 74], [160, 66], [145, 52], [135, 45], [128, 34], [121, 24], [108, 12], [98, 8], [88, 22], [72, 22], [60, 26], [48, 30], [44, 40]],
    [[68, 24], [72, 19], [77, 8], [80, 13], [85, 21], [78, 26]],
    [[114, -22], [124, -16], [136, -12], [146, -16], [153, -28], [146, -38], [130, -34], [115, -32]],
    [[43, -12], [50, -16], [47, -25], [43, -25]],
  ];
  for (const pts of lands) land(pts, green);
  land([[-62, 60], [-45, 68], [-22, 82], [-40, 83], [-55, 72], [-68, 64]], "#e4eef4");
  g.fillStyle = "#e4eef4";
  g.fillRect(0, h * 0.925, w, h * 0.075);
  const t = new CanvasTexture(c);
  t.colorSpace = SRGBColorSpace;
  t.anisotropy = 8;
  return t;
}

function heartTexture(color) {
  const c = document.createElement("canvas");
  c.width = c.height = 128;
  const g = c.getContext("2d");
  // The path is already the B-Emblem: point bottom-left, one lobe on top, one on the right.
  // Centre the painted ink, not the viewBox. No mirror and no extra turn.
  const s = 5.4;
  const cx = 3.6824 + 18.0828 / 2;
  const cy = 2.2349 + 18.0851 / 2;
  g.translate(64, 64);
  g.scale(s, s);
  g.translate(-cx, -cy);
  g.fillStyle = color;
  g.fill(new Path2D(EMBLEM));
  const t = new CanvasTexture(c);
  t.anisotropy = 4;
  return t;
}

function start() {
  root.classList.add("live");
  const renderer = new WebGLRenderer({ canvas, antialias: true, alpha: false });
  renderer.setClearColor(new Color(C.night), 1);
  renderer.autoClear = false;
  const scene = new Scene();
  scene.background = new Color(C.night);
  const camera = new PerspectiveCamera(38, 1, 0.1, 30);
  camera.position.set(0.15, -0.2, 8.2);

  const ambient = new AmbientLight(0x14151c, 0.045);
  scene.add(ambient);
  const sun = new DirectionalLight(0xfff6e8, 3.1);
  sun.position.set(-2.4, 0.35, -4.6);
  scene.add(sun);

  const geo = new SphereGeometry(1, 80, 60);
  const pos = geo.attributes.position;
  const normal = new Vector3();
  const craters = Array.from({ length: 22 }, (_, i) => {
    const z = hash(i + 3) * 2 - 1;
    const a = hash(i + 9) * Math.PI * 2;
    const r = Math.sqrt(Math.max(0, 1 - z * z));
    return { dir: new Vector3(Math.cos(a) * r, z, Math.sin(a) * r).normalize(), radius: 0.08 + hash(i + 21) * 0.22, depth: 0.012 + hash(i + 40) * 0.03 };
  });
  for (let i = 0; i < pos.count; i++) {
    normal.fromBufferAttribute(pos, i).normalize();
    let d = 0;
    for (const crater of craters) {
      const ang = normal.angleTo(crater.dir);
      if (ang < crater.radius) {
        const t = ang / crater.radius;
        d -= crater.depth * Math.cos(t * Math.PI * 0.5);
        if (t > 0.72) d += crater.depth * 0.45 * (t - 0.72) / 0.28;
      }
    }
    normal.multiplyScalar(1 + d);
    pos.setXYZ(i, normal.x, normal.y, normal.z);
  }
  geo.computeVertexNormals();
  const stone = new Mesh(geo, new MeshStandardMaterial({ color: new Color(C.stone), roughness: 0.96, metalness: 0.02 }));
  scene.add(stone);

  const earthScene = new Scene();
  const earth = new Mesh(
    new SphereGeometry(0.52, 64, 48),
    new MeshStandardMaterial({ map: earthTexture(), roughness: 0.82, metalness: 0.04 }),
  );
  earth.position.set(0.12, -3.45, 0.05);
  earth.rotation.y = 0.9;
  earthScene.add(earth);
  earthScene.add(new AmbientLight(0x8ea4b8, 0.35));
  const day = new DirectionalLight(0xd7e7f6, 1.6);
  day.position.set(2.4, 0.2, 4);
  earthScene.add(day);

  const field = starfield();
  scene.add(field);

  const starMap = starSpikes();
  // The rabbit, at the same depth as the field: ears, head, paws, chest, haunch. Each one a point with diffraction spikes.
  const TONSAY = [
    [-5.6, 2.8, -14], [4.8, 3.2, -15], [-0.6, 3.6, -13],
    [-7.2, 0.1, -14.5], [6.8, -0.3, -15], [-1.4, 1.2, -12.5], [1.6, -2.6, -14],
  ];
  const tonsay = TONSAY.map((p, i) => {
    const s = new Sprite(new SpriteMaterial({
      map: starMap, color: new Color(GEMS[i]), transparent: true, depthWrite: false, blending: AdditiveBlending,
    }));
    s.position.set(p[0], p[1], p[2]);
    s.scale.setScalar(4.05);
    scene.add(s);
    return s;
  });

  const flow = new Scene();
  const falling = GEMS.map((color) => {
    const s = new Sprite(new SpriteMaterial({ map: heartTexture(color), transparent: true, depthWrite: false }));
    s.scale.setScalar(0.22);
    flow.add(s);
    return s;
  });
  const controls = new OrbitControls(camera, canvas);
  canvas.style.cursor = "grab";
  controls.addEventListener("start", () => { canvas.style.cursor = "grabbing"; });
  controls.addEventListener("end", () => { canvas.style.cursor = "grab"; });
  controls.enableDamping = true;
  controls.dampingFactor = 0.07;
  controls.minDistance = 3.4;
  controls.maxDistance = 18;
  controls.target.set(0, -1.6, 0);
  controls.zoomSpeed = 0.65;
  controls.rotateSpeed = 0.55;
  controls.panSpeed = 0.45;
  camera.lookAt(controls.target);

  let running = true;
  const clock0 = performance.now();

  function frame(now) {
    if (!running) return;
    const t = (now - clock0) / 1000;
    field.material.uniforms.uTime.value = t;
    tonsay.forEach((s, i) => { s.material.opacity = 0.35 + 0.65 * (0.5 + 0.5 * Math.sin(t * 1.7 + i * 1.3)); });
    const LEG = 8;
    const phase = Math.floor(t / LEG) % 2;
    const local = (t % LEG) / LEG;
    falling.forEach((s, i) => {
      const p = (local - i * 0.09) / 0.42;
      if (p <= 0 || p >= 1) { s.material.opacity = 0; return; }
      const u = phase === 0 ? p : 1 - p;
      const k = 1 - u;
      s.position.set(
        k * k * 0.04 + 2 * k * u * 0.1 + u * u * 0.14,
        k * k * -0.95 + 2 * k * u * -1.9 + u * u * -2.92,
        k * k * 1.1 + 2 * k * u * 1.3 + u * u * 0.78,
      );
      s.scale.setScalar(0.28 - u * 0.08);
      s.material.opacity = p < 0.08 ? p / 0.08 : p > 0.92 ? (1 - p) / 0.08 : 1;
    });
    earth.rotation.y = 0.9 + t * 0.04;
    controls.update();
    renderer.clear();
    renderer.render(scene, camera);
    renderer.render(earthScene, camera);
    renderer.render(flow, camera);
    requestAnimationFrame(frame);
  }

  function size() {
    const w = canvas.clientWidth || window.innerWidth;
    const h = canvas.clientHeight || window.innerHeight;
    renderer.setPixelRatio(Math.min(2, devicePixelRatio || 1));
    renderer.setSize(w, h, false);
    camera.aspect = w / Math.max(1, h);
    camera.updateProjectionMatrix();
  }
  size();
  addEventListener("resize", size);
  document.addEventListener("visibilitychange", () => {
    running = document.visibilityState !== "hidden";
    if (running) requestAnimationFrame(frame);
  });
  requestAnimationFrame(frame);
}
