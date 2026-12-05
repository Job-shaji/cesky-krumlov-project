/* Ambient WebGL particles (Three.js) — subtle depth for the hero and page headers.
   - "hero"   : warm, glowing specks drifting up over the dark hero photo (additive blend)
   - "accent" : quiet accent-coloured specks over the light page headers (normal blend)
   Graceful degradation: if the CDN or WebGL is unavailable, the site renders normally.
   Respects prefers-reduced-motion (renders a single static frame) and pauses when hidden. */

const HOSTS = [...document.querySelectorAll("[data-fx]")];
if (HOSTS.length) boot();

function boot() {
  const reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;

  import("https://cdn.jsdelivr.net/npm/three@0.160.0/build/three.module.js")
    .then((THREE) => {
      const sprite = makeSprite(THREE);
      HOSTS.forEach((host) => createEffect(THREE, host, sprite, reduced));
    })
    .catch((err) => console.warn("Three.js unavailable, ambient particles skipped.", err));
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
  return new THREE.CanvasTexture(c);
}

function parseColor(THREE, hex) {
  hex = (hex || "#a08825").replace("#", "");
  if (hex.length === 3) hex = [...hex].map((ch) => ch + ch).join("");
  const n = parseInt(hex, 16);
  return new THREE.Color((n >> 16) / 255, ((n >> 8) & 255) / 255, (n & 255) / 255);
}

function accent(THREE) {
  return parseColor(THREE, getComputedStyle(document.documentElement).getPropertyValue("--accent").trim());
}

function createEffect(THREE, host, sprite, reduced) {
  const light = host.dataset.fx === "hero"; // light particles on a dark background

  let renderer;
  try {
    renderer = new THREE.WebGLRenderer({ alpha: true, antialias: false, powerPreference: "low-power" });
  } catch (err) {
    console.warn("WebGL not available, ambient particles skipped.", err);
    return;
  }

  const canvas = renderer.domElement;
  renderer.setClearColor(0x000000, 0);
  renderer.setPixelRatio(1); // soft sprites: keep sizes in CSS pixels for a light footprint
  canvas.style.position = "absolute";
  canvas.style.inset = "0";
  canvas.style.width = "100%";
  canvas.style.height = "100%";
  canvas.style.pointerEvents = "none";
  canvas.setAttribute("aria-hidden", "true");
  host.appendChild(canvas);

  let w = host.clientWidth || innerWidth;
  let h = host.clientHeight || innerHeight;
  renderer.setSize(w, h, false);

  const camera = new THREE.OrthographicCamera(-w / 2, w / 2, h / 2, -h / 2, -1000, 1000);
  camera.position.z = 100;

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

  const points = new THREE.Points(geometry, material);
  group.add(points);

  const setColors = (base) => {
    for (let i = 0; i < count; i++) {
      const b = parts[i].bright;
      colors[i * 3] = base.r * b;
      colors[i * 3 + 1] = base.g * b;
      colors[i * 3 + 2] = base.b * b;
    }
    geometry.attributes.color.needsUpdate = true;
  };

  setColors(light ? parseColor(THREE, "#ffd9a6") : accent(THREE));

  // Keep the accent particles in step with the palette switcher.
  const palette = document.querySelector("#palette");
  if (palette && !light) palette.addEventListener("change", () => setColors(accent(THREE)));

  // Gentle mouse parallax (smoothed each frame).
  let mx = 0, my = 0, tx = 0, ty = 0;
  const onMove = (e) => {
    const r = host.getBoundingClientRect();
    if (!r.width || !r.height) return;
    tx = ((e.clientX - r.left) / r.width - 0.5) * 2;
    ty = ((e.clientY - r.top) / r.height - 0.5) * 2;
  };
  if (!reduced) addEventListener("pointermove", onMove, { passive: true });

  const clock = new THREE.Clock();
  let raf = 0;

  const render = () => {
    raf = requestAnimationFrame(render);
    const t = clock.getElapsedTime();
    const up = h / 2 + 20;

    for (let i = 0; i < count; i++) {
      const p = parts[i];
      p.y += p.vy;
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

    renderer.render(scene, camera);
  };

  const onResize = () => {
    w = host.clientWidth || innerWidth;
    h = host.clientHeight || innerHeight;
    camera.left = -w / 2;
    camera.right = w / 2;
    camera.top = h / 2;
    camera.bottom = -h / 2;
    camera.updateProjectionMatrix();
    renderer.setSize(w, h, false);
  };
  addEventListener("resize", onResize, { passive: true });

  const onVisibility = () => {
    if (document.hidden) cancelAnimationFrame(raf);
    else if (!reduced) raf = requestAnimationFrame(render);
  };
  addEventListener("visibilitychange", onVisibility);

  if (reduced) {
    for (let i = 0; i < count; i++) {
      positions[i * 3] = parts[i].x;
      positions[i * 3 + 1] = parts[i].y;
    }
    geometry.attributes.position.needsUpdate = true;
    renderer.render(scene, camera);
  } else {
    render();
  }
}
