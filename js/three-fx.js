/* Český Krumlov — ambient WebGL layer (Three.js).
   Hosts are <div class="fx" data-fx="..."> elements placed inside a section.
   Modes (set with data-fx):
   - "hero"   : gentle falling snow over the dark hero
   - "accent" : quiet accent-coloured specks over the light page headers (normal blend)
   - "aurora" : soft flowing colour wash behind a section
   - "cats"   : gentle falling snow over the interest tiles
   - "quote"  : gentle falling snow over the quote background
   The accent-tinted effects are palette-aware; everything fades with scroll,
   respects prefers-reduced-motion, pauses when the page is hidden, and degrades
   gracefully if the CDN or WebGL is unavailable. */

const THREE_URL = "https://cdn.jsdelivr.net/npm/three@0.160.0/build/three.module.js";
const HOSTS = [...document.querySelectorAll("[data-fx]")];
if (HOSTS.length) boot();

const reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;

const effects = [];
let raf = 0;
let running = false;
let lib = null; // the imported THREE module
let accentHex = "#012e2d";

const QUAD_VERT = "varying vec2 vUv; void main(){ vUv = position.xy * 0.5 + 0.5; gl_Position = vec4(position.xy, 0.0, 1.0); }";

function boot() {
  import(THREE_URL)
    .then((THREE) => {
      lib = THREE;
      refreshAccent();
      const sprite = makeSprite(THREE);
      HOSTS.forEach((host) => {
        const type = host.dataset.fx;
        const fx =
          type === "aurora" ? createAurora(THREE, host) :
          type === "cats"   ? createSnow(THREE, host, sprite, false) :
          type === "quote"  ? createSnow(THREE, host, sprite, true) :
          type === "hero"   ? createSnow(THREE, host, sprite, true) :
          createSpecks(THREE, host, sprite);
        if (fx) effects.push(fx);
      });
      broadcastAccent();
      addEventListener("resize", () => effects.forEach((e) => e.resize()), { passive: true });
      addEventListener("visibilitychange", () => {
        if (document.hidden) stop();
        else if (reduced) renderStatic();
        else start();
      });
      const palette = document.querySelector("#palette");
      if (palette) palette.addEventListener("change", () => { refreshAccent(); broadcastAccent(); });
      if (reduced) renderStatic();
      else start();
    })
    .catch((err) => console.warn("Three.js unavailable, ambient effects skipped.", err));
}

function refreshAccent() {
  accentHex = getComputedStyle(document.documentElement).getPropertyValue("--accent").trim() || "#012e2d";
}

function broadcastAccent() {
  const c = parseColor(lib, accentHex);
  effects.forEach((e) => e.setAccent && e.setAccent(c));
}

function start() {
  if (running) return;
  running = true;
  const clock = new lib.Clock();
  const frame = () => {
    if (!running) return;
    raf = requestAnimationFrame(frame);
    const t = clock.getElapsedTime();
    for (const e of effects) e.update(t);
    for (const e of effects) e.renderer.render(e.scene, e.camera);
  };
  frame();
}

function stop() {
  running = false;
  cancelAnimationFrame(raf);
}

function renderStatic() {
  effects.forEach((e) => { e.update(0); e.renderer.render(e.scene, e.camera); });
}

// 0..1: how much of the host is currently inside the viewport.
function inView(host) {
  const r = host.getBoundingClientRect();
  const vh = innerHeight || 1;
  if (r.bottom < 0 || r.top > vh) return 0;
  const overlap = Math.min(r.bottom, vh) - Math.max(r.top, 0);
  return Math.max(0, Math.min(1, overlap / Math.min(r.height || 1, vh)));
}

// Soft round glow used as the particle sprite.
function makeSprite(THREE) {
  const c = document.createElement("canvas");
  c.width = c.height = 64;
  const ctx = c.getContext("2d");
  const g = ctx.createRadialGradient(32, 32, 0, 32, 32, 32);
  g.addColorStop(0, "rgba(255,255,255,1)");
  g.addColorStop(0.35, "rgba(255,255,255,0.6)");
  g.addColorStop(1, "rgba(255,255,255,0)");
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, 64, 64);
  const tex = new THREE.CanvasTexture(c);
  // The shared sprite is drawn at ~1:1, so skip mipmaps and use linear
  // filtering. This avoids the ANGLE (Chrome/Windows) "Offset overflows
  // texture dimensions" warnings from texSubImage2D on point sprites.
  tex.generateMipmaps = false;
  tex.minFilter = THREE.LinearFilter;
  tex.magFilter = THREE.LinearFilter;
  tex.needsUpdate = true;
  return tex;
}

function parseColor(THREE, hex) {
  hex = (hex || "#a08825").replace("#", "");
  if (hex.length === 3) hex = [...hex].map((ch) => ch + ch).join("");
  const n = parseInt(hex, 16);
  return new THREE.Color((n >> 16) / 255, ((n >> 8) & 255) / 255, (n & 255) / 255);
}

// Shared renderer + orthographic camera setup, appended to the host element.
function makeRenderer(THREE, host) {
  const renderer = new THREE.WebGLRenderer({ alpha: true, antialias: false, powerPreference: "low-power" });
  const canvas = renderer.domElement;
  renderer.setClearColor(0x000000, 0);
  renderer.setPixelRatio(1); // soft sprites: sizes stay in CSS pixels for a light footprint
  canvas.style.position = "absolute";
  canvas.style.inset = "0";
  canvas.style.width = "100%";
  canvas.style.height = "100%";
  canvas.style.pointerEvents = "none";
  canvas.setAttribute("aria-hidden", "true");
  host.appendChild(canvas);

  const w = Math.max(1, Math.round(host.clientWidth || innerWidth));
  const h = Math.max(1, Math.round(host.clientHeight || innerHeight));
  renderer.setSize(w, h, false);

  const camera = new THREE.OrthographicCamera(-w / 2, w / 2, h / 2, -h / 2, -1000, 1000);
  camera.position.z = 100;

  return { renderer, camera, w, h };
}

// ===== "hero" / "accent" : drifting, gently swaying specks =====
function createSpecks(THREE, host, sprite) {
  const light = host.dataset.fx === "hero"; // light particles on a dark background

  let fx;
  try {
    fx = makeRenderer(THREE, host);
  } catch (err) {
    console.warn("WebGL not available, ambient specks skipped.", err);
    return null;
  }
  const { renderer, camera } = fx;
  let w = fx.w;
  let h = fx.h;

  const scene = new THREE.Scene();
  const group = new THREE.Group();
  scene.add(group);

  const count = Math.max(50, Math.min(light ? 150 : 90, Math.round((w * h) / 12000)));
  const positions = new Float32Array(count * 3);
  const colors = new Float32Array(count * 3);
  const parts = [];

  for (let i = 0; i < count; i++) {
    parts.push({
      x: (Math.random() - 0.5) * w,
      y: (Math.random() - 0.5) * h,
      vy: (0.18 + Math.random() * 0.5) * (h / 800),
      amp: 0.4 + Math.random() * 1.3,
      freq: 0.2 + Math.random() * 0.5,
      phase: Math.random() * Math.PI * 2,
      bright: 0.35 + Math.random() * 0.65,
    });
  }

  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute("position", new THREE.BufferAttribute(positions, 3));
  geometry.setAttribute("color", new THREE.BufferAttribute(colors, 3));

  const material = new THREE.PointsMaterial({
    size: light ? 3.6 : 2.6,
    map: sprite,
    vertexColors: true,
    transparent: true,
    opacity: light ? 0.9 : 0.55,
    depthWrite: false,
    depthTest: false,
    sizeAttenuation: false,
    blending: light ? THREE.AdditiveBlending : THREE.NormalBlending,
  });

  group.add(new THREE.Points(geometry, material));

  const setColors = (base) => {
    for (let i = 0; i < count; i++) {
      const b = parts[i].bright;
      colors[i * 3] = base.r * b;
      colors[i * 3 + 1] = base.g * b;
      colors[i * 3 + 2] = base.b * b;
    }
    geometry.attributes.color.needsUpdate = true;
  };

  setColors(light ? parseColor(THREE, "#ffd9a6") : parseColor(THREE, accentHex));

  const slides = light ? host.parentElement.querySelector(".hero-slides") : null;

  let mx = 0, my = 0, tx = 0, ty = 0;
  const onMove = (e) => {
    const r = host.getBoundingClientRect();
    if (!r.width || !r.height) return;
    tx = ((e.clientX - r.left) / r.width - 0.5) * 2;
    ty = ((e.clientY - r.top) / r.height - 0.5) * 2;
  };
  if (!reduced) addEventListener("pointermove", onMove, { passive: true });

  const update = (t) => {
    const vis = inView(host);
    material.opacity = (light ? 0.9 : 0.55) * vis;

    const up = h / 2 + 20;
    for (let i = 0; i < count; i++) {
      const p = parts[i];
      p.y += p.vy * (0.3 + 0.7 * vis);
      if (p.y > up) {
        p.y = -up;
        p.x = (Math.random() - 0.5) * w;
      }
      positions[i * 3] = p.x + Math.sin(t * p.freq + p.phase) * p.amp;
      positions[i * 3 + 1] = p.y;
      positions[i * 3 + 2] = 0;
    }
    geometry.attributes.position.needsUpdate = true;

    mx += (tx - mx) * 0.04;
    my += (ty - my) * 0.04;
    group.position.x = mx * (light ? 16 : 8);
    group.position.y = -my * (light ? 12 : 6);

    // subtle parallax on the hero photos (no rotation / tilt)
    if (slides) slides.style.transform = "translate(" + (mx * 10).toFixed(2) + "px," + (-my * 7).toFixed(2) + "px)";
  };

  const resize = () => {
    w = host.clientWidth || innerWidth;
    h = host.clientHeight || innerHeight;
    camera.left = -w / 2;
    camera.right = w / 2;
    camera.top = h / 2;
    camera.bottom = -h / 2;
    camera.updateProjectionMatrix();
    renderer.setSize(w, h, false);
  };

  return { renderer, scene, camera, update, resize, setAccent: light ? null : setColors };
}

// ===== "aurora" : soft flowing colour wash behind a section =====
function createAurora(THREE, host) {
  let fx;
  try {
    fx = makeRenderer(THREE, host);
  } catch (err) {
    console.warn("WebGL not available, aurora skipped.", err);
    return null;
  }
  const { renderer, camera } = fx;

  const scene = new THREE.Scene();
  const geometry = new THREE.PlaneGeometry(2, 2);
  const material = new THREE.ShaderMaterial({
    vertexShader: QUAD_VERT,
    fragmentShader: `
      varying vec2 vUv;
      uniform float uTime;
      uniform float uFade;
      uniform vec3 uA;
      uniform vec3 uB;
      uniform vec3 uC;
      void main() {
        vec2 p = vUv;
        float t = uTime * 0.12;
        vec2 c1 = vec2(0.5 + 0.30 * sin(t), 0.5 + 0.26 * cos(t * 0.8));
        vec2 c2 = vec2(0.5 + 0.34 * cos(t * 0.7 + 2.0), 0.5 + 0.32 * sin(t * 0.9 + 1.0));
        vec2 c3 = vec2(0.5 + 0.28 * sin(t * 0.6 + 4.0), 0.5 + 0.28 * cos(t * 1.1 + 3.0));
        float d1 = 1.0 - smoothstep(0.0, 0.85, length(p - c1));
        float d2 = 1.0 - smoothstep(0.0, 0.85, length(p - c2));
        float d3 = 1.0 - smoothstep(0.0, 0.85, length(p - c3));
        vec3 col = uA * d1 + uB * d2 + uC * d3;
        col = mix(col, vec3(1.0), 0.3);
        gl_FragColor = vec4(col, 0.45 * uFade);
      }
    `,
    uniforms: {
      uTime: { value: 0 },
      uFade: { value: 1 },
      uA: { value: parseColor(THREE, accentHex) },
      uB: { value: parseColor(THREE, "#e6b45c") },
      uC: { value: parseColor(THREE, "#3aa0a0") },
    },
    transparent: true,
    depthTest: false,
    depthWrite: false,
  });

  const mesh = new THREE.Mesh(geometry, material);
  mesh.frustumCulled = false;
  scene.add(mesh);

  const update = (t) => {
    material.uniforms.uTime.value = t;
    material.uniforms.uFade.value = inView(host);
  };

  const resize = () => renderer.setSize(host.clientWidth || innerWidth, host.clientHeight || innerHeight, false);

  return { renderer, scene, camera, update, resize, setAccent: (c) => material.uniforms.uA.value.copy(c) };
}

// ===== "snow" : gentle falling snow over the home page =====
function createSnow(THREE, host, sprite, dark) {
  let fx;
  try {
    fx = makeRenderer(THREE, host);
  } catch (err) {
    console.warn("WebGL not available, snow skipped.", err);
    return null;
  }
  const { renderer, camera } = fx;
  let w = fx.w;
  let h = fx.h;

  const scene = new THREE.Scene();
  const group = new THREE.Group();
  scene.add(group);

  // Two depth layers: small, slow flakes behind and larger, faster flakes in front.
  const layerDefs = [
    { ratio: 1 / 9000, size: 2.0, speed: 0.55, alpha: dark ? 0.55 : 0.5 },
    { ratio: 1 / 20000, size: 4.0, speed: 1.0, alpha: dark ? 0.95 : 0.85 },
  ];

  const systems = layerDefs.map((def) => {
    const count = Math.max(24, Math.min(130, Math.round((w * h) * def.ratio)));
    const positions = new Float32Array(count * 3);
    const flakes = [];
    for (let i = 0; i < count; i++) {
      flakes.push({
        x: (Math.random() - 0.5) * w,
        y: (Math.random() - 0.5) * h,
        vy: (0.45 + Math.random() * 0.9) * def.speed * (h / 800),
        sway: 0.35 + Math.random() * 1.5,
        freq: 0.15 + Math.random() * 0.4,
        phase: Math.random() * Math.PI * 2,
      });
    }
    const geometry = new THREE.BufferGeometry();
    geometry.setAttribute("position", new THREE.BufferAttribute(positions, 3));
    const material = new THREE.PointsMaterial({
      size: def.size,
      map: sprite,
      color: 0xffffff,
      transparent: true,
      opacity: def.alpha,
      depthWrite: false,
      depthTest: false,
      sizeAttenuation: false,
      blending: dark ? THREE.AdditiveBlending : THREE.NormalBlending,
    });
    group.add(new THREE.Points(geometry, material));
    return { count, positions, flakes, geometry, material, baseAlpha: def.alpha };
  });

  const update = (t) => {
    const vis = inView(host);
    const bottom = h / 2 + 20;
    for (const s of systems) {
      s.material.opacity = s.baseAlpha * vis;
      for (let i = 0; i < s.count; i++) {
        const f = s.flakes[i];
        f.y -= f.vy * (0.3 + 0.7 * vis);
        if (f.y < -bottom) {
          f.y = bottom;
          f.x = (Math.random() - 0.5) * w;
        }
        s.positions[i * 3] = f.x + Math.sin(t * f.freq + f.phase) * f.sway;
        s.positions[i * 3 + 1] = f.y;
        s.positions[i * 3 + 2] = 0;
      }
      s.geometry.attributes.position.needsUpdate = true;
    }
  };

  const resize = () => {
    w = host.clientWidth || innerWidth;
    h = host.clientHeight || innerHeight;
    camera.left = -w / 2;
    camera.right = w / 2;
    camera.top = h / 2;
    camera.bottom = -h / 2;
    camera.updateProjectionMatrix();
    renderer.setSize(w, h, false);
  };

  return { renderer, scene, camera, update, resize };
}
