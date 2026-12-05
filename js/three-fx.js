/* Ambient WebGL particles (Three.js) — subtle depth for the hero and page headers.
   Modes (set with data-fx on a <div class="fx"> host):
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
      HOSTS.forEach((host) => {
        if (host.dataset.fx === "aurora") createAurora(THREE, host, reduced);
        else createEffect(THREE, host, sprite, reduced);
      });
    })
    .catch((err) => console.warn("Three.js unavailable, ambient effects skipped.", err));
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

  const w = host.clientWidth || innerWidth;
  const h = host.clientHeight || innerHeight;
  renderer.setSize(w, h, false);

  const camera = new THREE.OrthographicCamera(-w / 2, w / 2, h / 2, -h / 2, -1000, 1000);
  camera.position.z = 100;

  return { renderer, camera, w, h };
}

// ===== "hero" / "accent" : drifting, gently swaying specks =====
function createEffect(THREE, host, sprite, reduced) {
  const light = host.dataset.fx === "hero"; // light particles on a dark background

  let fx;
  try {
    fx = makeRenderer(THREE, host);
  } catch (err) {
    console.warn("WebGL not available, ambient particles skipped.", err);
    return;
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

  setColors(light ? parseColor(THREE, "#ffd9a6") : accent(THREE));

  const palette = document.querySelector("#palette");
  if (palette && !light) palette.addEventListener("change", () => setColors(accent(THREE)));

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

// ===== "aurora" : soft flowing colour wash behind a section =====
function createAurora(THREE, host, reduced) {
  let fx;
  try {
    fx = makeRenderer(THREE, host);
  } catch (err) {
    console.warn("WebGL not available, aurora skipped.", err);
    return;
  }
  const { renderer, camera } = fx;

  const scene = new THREE.Scene();
  const geometry = new THREE.PlaneGeometry(2, 2);
  const colors = auroraColors(THREE);
  const material = new THREE.ShaderMaterial({
    vertexShader: `varying vec2 vUv; void main(){ vUv = position.xy * 0.5 + 0.5; gl_Position = vec4(position.xy, 0.0, 1.0); }`,
    fragmentShader: `
      varying vec2 vUv;
      uniform float uTime;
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
        gl_FragColor = vec4(col, 0.45);
      }
    `,
    uniforms: {
      uTime: { value: 0 },
      uA: { value: colors.a },
      uB: { value: colors.b },
      uC: { value: colors.c },
    },
    transparent: true,
    depthTest: false,
    depthWrite: false,
  });

  const mesh = new THREE.Mesh(geometry, material);
  mesh.frustumCulled = false;
  scene.add(mesh);

  const palette = document.querySelector("#palette");
  if (palette) palette.addEventListener("change", () => {
    const next = auroraColors(THREE);
    material.uniforms.uA.value = next.a;
    material.uniforms.uB.value = next.b;
    material.uniforms.uC.value = next.c;
  });

  const clock = new THREE.Clock();
  let raf = 0;

  const render = () => {
    raf = requestAnimationFrame(render);
    material.uniforms.uTime.value = clock.getElapsedTime();
    renderer.render(scene, camera);
  };

  const onResize = () => {
    renderer.setSize(host.clientWidth || innerWidth, host.clientHeight || innerHeight, false);
  };
  addEventListener("resize", onResize, { passive: true });

  const onVisibility = () => {
    if (document.hidden) cancelAnimationFrame(raf);
    else if (!reduced) raf = requestAnimationFrame(render);
  };
  addEventListener("visibilitychange", onVisibility);

  if (reduced) renderer.render(scene, camera);
  else render();
}

function auroraColors(THREE) {
  return {
    a: accent(THREE),
    b: parseColor(THREE, "#e6b45c"),
    c: parseColor(THREE, "#3aa0a0"),
  };
}
