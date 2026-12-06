/* Český Krumlov – student project (teaching only)
   Each block is independent and starts with a numbered heading. */
(() => {
  "use strict";
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const root = document.documentElement;
  const calm = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const store = {
    get(k) { try { return localStorage.getItem(k); } catch (e) { return null; } },
    set(k, v) { try { localStorage.setItem(k, v); return true; } catch (e) { return false; } }
  };
  // ===== 1. COLOUR PALETTE (Cream, Rose, Sage, Midnight; remembered) =====
  const pal = $("#palette"), saved = store.get("palette");
  if (saved && $(`option[value="${saved}"]`, pal)) pal.value = saved;
  const setPal = () => { root.dataset.palette = pal.value; store.set("palette", pal.value); };
  setPal(); pal.addEventListener("change", setPal);

  // ===== 2. HEADER (transparent over the hero, solid after scrolling) + MOBILE MENU =====
  const top = $(".top"), nav = $("#nav"), mb = $("#menu");
  if ($(".hero")) top.classList.add("over");
  const onScroll = () => top.classList.toggle("solid", scrollY > 40 || !$(".hero"));
  addEventListener("scroll", onScroll, { passive: true }); onScroll();
  mb.addEventListener("click", () => {
    const open = nav.classList.toggle("open");
    mb.setAttribute("aria-expanded", open); mb.textContent = open ? "Close" : "Menu";
    top.classList.toggle("menu-open", open);
  });
  $$("#nav a").forEach(a => a.addEventListener("click", () => nav.classList.contains("open") && mb.click()));

  // ===== 3. HERO SLIDESHOW =====
  const hero = $(".hero"), slides = $$(".hero .slide"), controls = $$(".hero-control");
  if (hero && slides.length && controls.length === slides.length) {
    let current = 0, timer;
    const showSlide = index => {
      current = (index + slides.length) % slides.length;
      slides.forEach((slide, i) => {
        const active = i === current;
        slide.classList.toggle("is-active", active);
        slide.setAttribute("aria-hidden", active ? "false" : "true");
        controls[i].classList.toggle("is-active", active);
        controls[i].setAttribute("aria-current", active ? "true" : "false");
      });
    };
    const stop = () => clearInterval(timer);
    const play = () => {
      stop();
      if (!calm) {
        controls[current].classList.remove("is-active");
        void controls[current].offsetWidth;
        controls[current].classList.add("is-active");
        timer = setInterval(() => showSlide(current + 1), 6500);
      }
    };
    controls.forEach((button, index) => button.addEventListener("click", () => {
      showSlide(index);
      if (!hero.matches(":hover") && !hero.contains(document.activeElement)) play();
    }));
    hero.addEventListener("mouseenter", stop);
    hero.addEventListener("mouseleave", () => {
      if (!hero.contains(document.activeElement)) play();
    });
    hero.addEventListener("focusin", stop);
    hero.addEventListener("focusout", event => {
      if (!hero.contains(event.relatedTarget) && !hero.matches(":hover")) play();
    });
    document.addEventListener("visibilitychange", () => document.hidden ? stop() : play());
    play();
  }

  // ===== 4. SCROLL REVEAL (fade-in, curtain photos) + ANIMATED COUNTERS =====
  const count = b => {
    const n = +b.dataset.n, t0 = performance.now();
    (function step(now) {
      const p = Math.min((now - t0) / 1400, 1);
      b.textContent = Math.round(n * (1 - Math.pow(1 - p, 3)));
      if (p < 1) requestAnimationFrame(step);
    })(t0);
  };
  const io = new IntersectionObserver(entries => entries.forEach(e => {
    if (!e.isIntersecting) return;
    e.target.classList.add("in");
    const b = $("b[data-n]", e.target); if (b && !calm) count(b);
    io.unobserve(e.target);
  }), { threshold: .12 });
  $$(".reveal, .curtain").forEach(el => io.observe(el));

  // ===== 5. IMAGE FALLBACK (neutral gradient + file name if a picture is missing) =====
  $$(".ph img").forEach(i => {
    const bad = () => i.parentElement.classList.add("noimg");
    i.addEventListener("error", bad); if (i.complete && !i.naturalWidth) bad();
  });

  // ===== 6. ATTRACTION FILTER (also opened from the home page: attractions.html#nature) =====
  const chips = $$(".chip");
  chips.forEach(c => c.addEventListener("click", () => {
    chips.forEach(x => { x.classList.remove("on"); x.setAttribute("aria-pressed", "false"); });
    c.classList.add("on"); c.setAttribute("aria-pressed", "true");
    $$("#list .story").forEach(k => { k.hidden = c.dataset.f !== "all" && k.dataset.cat !== c.dataset.f; });
  }));
  const hashChip = chips.find(c => c.dataset.f === location.hash.slice(1)); if (hashChip) hashChip.click();

  // ===== 7. LIGHTBOX GALLERY =====
  const lb = $("#lb");
  const showImage = source => {
    if (!lb) return;
    const big = $("img", lb);
    big.src = source.currentSrc || source.src;
    big.alt = source.alt;
    lb.showModal();
  };
  if (lb) {
    $$(".thumb").forEach(t => t.addEventListener("click", () => {
      showImage($("img", t));
    }));
    $$(".zoomable").forEach(figure => {
      const image = $("img", figure);
      figure.addEventListener("click", () => showImage(image));
      figure.addEventListener("keydown", event => {
        if (event.key !== "Enter" && event.key !== " ") return;
        event.preventDefault();
        showImage(image);
      });
    });
    $("#lbx").addEventListener("click", () => lb.close());
    lb.addEventListener("click", e => { if (e.target === lb) lb.close(); });
  }

  // ===== 8. INTERACTIVE MAP (Leaflet + OpenStreetMap) =====
  addEventListener("load", () => {
    const m = $("#map"); if (!m || !window.L) return;
    const map = L.map(m).setView([48.8112, 14.3165], 17);
    L.tileLayer("https://tile.openstreetmap.org/{z}/{x}/{y}.png", { attribution: "© OpenStreetMap contributors", maxZoom: 19 }).addTo(map);
    const pin = L.divIcon({ className: "ck-pin", html: '<span class="ck-pin-core"></span>', iconSize: [30, 30], iconAnchor: [15, 15], popupAnchor: [0, -16] });
    [["Krumlov Castle", 48.8109, 14.3156], ["Main square (Náměstí Svornosti)", 48.8117, 14.3177], ["Cloak Bridge", 48.8103, 14.3153]]
      .forEach(([n, a, b]) => {
        const mk = L.marker([a, b], { icon: pin, title: n }).addTo(map).bindPopup(n);
        const el = mk.getElement();
        if (el) el.setAttribute("aria-label", n);
      });
  });

  // ===== 9. CONTACT FORM (prototype, ready for AJAX next semester) =====
  const form = $("#cf");
  if (form) form.addEventListener("submit", async e => {
    e.preventDefault(); const st = $("#st");
    if (!form.checkValidity()) { st.textContent = "Please fill in all fields with a valid email."; return; }
    st.textContent = "Sending…";
    try {
      await new Promise(r => setTimeout(r, 600));
      st.textContent = "Thank you! (prototype, nothing was sent)";
      const toastEl = $("#formToast");
      if (toastEl && typeof bootstrap !== "undefined") bootstrap.Toast.getOrCreateInstance(toastEl).show();
      form.reset();
    }
    catch (x) { st.textContent = "Error, please try again."; }
  });

  // ===== 10. CARD CAROUSEL (browse several photos in a card) =====
  $$(".carousel").forEach(car => {
    const slides = $$(".carousel-slide", car);
    const dots = $$(".carousel-dot", car);
    const prev = $(".carousel-prev", car);
    const next = $(".carousel-next", car);
    let index = 0;
    const show = i => {
      index = (i + slides.length) % slides.length;
      slides.forEach((s, k) => {
        s.classList.toggle("is-active", k === index);
        s.setAttribute("aria-hidden", k === index ? "false" : "true");
        s.tabIndex = k === index ? 0 : -1;
      });
      dots.forEach((d, k) => {
        d.classList.toggle("is-active", k === index);
        if (k === index) d.setAttribute("aria-current", "true");
        else d.removeAttribute("aria-current");
      });
    };
    if (prev) prev.addEventListener("click", () => show(index - 1));
    if (next) next.addEventListener("click", () => show(index + 1));
    dots.forEach((d, k) => d.addEventListener("click", () => show(k)));
    slides.forEach(s => {
      s.addEventListener("click", () => showImage($("img", s)));
      s.addEventListener("keydown", event => {
        if (event.key === "Enter" || event.key === " ") { event.preventDefault(); showImage($("img", s)); }
        else if (event.key === "ArrowLeft") show(index - 1);
        else if (event.key === "ArrowRight") show(index + 1);
      });
    });
    show(0);

    // Auto-advance so the card feels alive; pauses on hover/focus and for
    // users who prefer reduced motion.
    if (!calm && slides.length > 1) {
      let timer = setInterval(() => show(index + 1), 5000);
      const pause = () => clearInterval(timer);
      const resume = () => {
        clearInterval(timer);
        timer = setInterval(() => show(index + 1), 5000);
      };
      car.addEventListener("mouseenter", pause);
      car.addEventListener("mouseleave", resume);
      car.addEventListener("focusin", pause);
      car.addEventListener("focusout", resume);
    }
  });

  // ===== 11. BOOTSTRAP TOOLTIPS (filter chips + product cards) =====
  if (typeof bootstrap !== "undefined") {
    $$('[data-bs-toggle="tooltip"]').forEach(el => new bootstrap.Tooltip(el));
  }

})();
