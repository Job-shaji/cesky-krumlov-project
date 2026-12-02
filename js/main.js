/* Český Krumlov – student project (teaching only)
   Each block below is independent and starts with a numbered heading. */
(() => {
  "use strict";
  const $ = (s, r = document) => r.querySelector(s),
    $$ = (s, r = document) => [...r.querySelectorAll(s)];
  // ===== 1. THEME TOGGLE (light/dark, saved in the browser) =====
  const root = document.documentElement,
    tb = $("#theme");
  let saved = null;
  try {
    saved = localStorage.getItem("theme")
  } catch (e) {}
  const setT = t => {
    root.dataset.theme = t;
    tb.setAttribute("aria-pressed", t === "dark");
    tb.textContent = t === "dark" ? "Light mode" : "Dark mode";
    try {
      localStorage.setItem("theme", t)
    } catch (e) {}
  };
  setT(saved || (matchMedia("(prefers-color-scheme:dark)").matches ? "dark" : "light"));
  tb.addEventListener("click", () => setT(root.dataset.theme === "dark" ? "light" : "dark"));
  // ===== 2. MOBILE MENU =====
  const mb = $("#menu"),
    nav = $("#nav");
  mb.addEventListener("click", () => {
    const o = nav.classList.toggle("open");
    mb.setAttribute("aria-expanded", o)
  });

  // ===== 3. ANIMATED COUNTERS =====
  function count(b) {
    const n = +b.dataset.n,
      t = performance.now();
    (function f(now) {
      const p = Math.min((now - t) / 1200, 1);
      b.textContent = Math.round(n * p);
      if (p < 1) requestAnimationFrame(f)
    })(t)
  }
  // ===== 4. SCROLL REVEAL =====
  const io = new IntersectionObserver(es => es.forEach(e => {
    if (!e.isIntersecting) return;
    e.target.classList.add("in");
    const b = $("b[data-n]", e.target);
    if (b) count(b);
    io.unobserve(e.target)
  }), {
    threshold: .15
  });
  $$(".reveal").forEach(el => io.observe(el));
  // ===== 5. IMAGE FALLBACK (gradient if a picture is missing) =====
  $$(".ph img").forEach(i => {
    const bad = () => i.parentElement.classList.add("noimg");
    i.addEventListener("error", bad);
    if (i.complete && !i.naturalWidth) bad()
  });
  // ===== 6. ATTRACTION FILTER =====
  $$(".chip").forEach(c => c.addEventListener("click", () => {
    $$(".chip").forEach(x => {
      x.classList.remove("on");
      x.setAttribute("aria-pressed", "false")
    });
    c.classList.add("on");
    c.setAttribute("aria-pressed", "true");
    $$("#list .card").forEach(k => k.hidden = c.dataset.f !== "all" && k.dataset.cat !== c.dataset.f)
  }));
  // ===== 7. LIGHTBOX GALLERY =====
  const lb = $("#lb");
  if (lb) {
    $$(".thumb").forEach(t => t.addEventListener("click", () => {
      const i = $("img", lb);
      i.src = t.dataset.src;
      i.alt = t.dataset.alt;
      lb.showModal()
    }));
    $("#lbx").addEventListener("click", () => lb.close())
  }
  // ===== 8. INTERACTIVE MAP (Leaflet + OpenStreetMap) =====
  addEventListener("load", () => {
    const m = $("#map");
    if (!m || !window.L) return;
    const map = L.map(m).setView([48.8112, 14.3165], 15);
    L.tileLayer("https://tile.openstreetmap.org/{z}/{x}/{y}.png", {
      attribution: "© OpenStreetMap contributors",
      maxZoom: 19
    }).addTo(map);
    [
      ["Krumlov Castle", 48.8109, 14.3156],
      ["Main square (Náměstí Svornosti)", 48.8117, 14.3177],
      ["Cloak Bridge", 48.8103, 14.3153]
    ].forEach(([n, a, b]) => L.marker([a, b]).addTo(map).bindPopup(n))
  });
  // ===== 9. CONTACT FORM (prototype, ready for AJAX) =====
  const f = $("#cf");
  if (f) f.addEventListener("submit", async e => {
    e.preventDefault();
    const st = $("#st");
    if (!f.checkValidity()) {
      st.textContent = "Please fill in all fields with a valid email.";
      return
    }
    st.textContent = "Sending…";
    try {
      await new Promise(r => setTimeout(r, 600));
      st.textContent = "Thank you! (prototype, nothing was sent)";
      f.reset()
    } catch (x) {
      st.textContent = "Error, please try again."
    }
  });
})();