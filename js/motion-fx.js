/* Český Krumlov — scroll-linked motion (Motion).
   Layers three kinds of living motion onto the home page:

   A. SCROLL PARALLAX  — photos drift as you scroll, so nothing is static:
        progress bar · hero fade · collage · category tiles · quote · gallery.
   B. STAGGERED ENTRANCES — cards/tiles/stats/gallery cascade in with a spring
        "rise & scale" the first time they scroll into view (stagger + inView).
   C. HOVER GESTURES — spring lift/zoom on cards, tiles and buttons (hover).

   Everything respects prefers-reduced-motion and degrades quietly if the CDN
   or Motion is unavailable. */

const MOTION_URL = "https://cdn.jsdelivr.net/npm/motion@15.0.1/+esm";
const reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;

// "start end" -> element top enters viewport bottom.
// "end start" -> element bottom leaves viewport top.
// Maps scroll progress 0..1 across the element's full journey (reliable parallax).
const THROUGH = ["start end", "end start"];

const spring = { type: "spring", bounce: 0.25, duration: 0.9 };

function boot({ scroll, animate, stagger, inView, hover }) {
  // "Discover / Explore by interest" — swipeable card stack (vanilla pointers).
  // Computed up front so the entrance stagger below can be skipped in stack mode.
  const cats = document.querySelector(".cats");
  const catTiles = [...document.querySelectorAll(".cat")];
  const stackEnabled = !!cats && catTiles.length > 1;
  if (stackEnabled) cats.classList.add("is-stack");

  /* ===== A. SCROLL PARALLAX ===== */

  // 1. Scroll progress bar — thick, glowing, gradient.
  const bar = document.createElement("div");
  bar.setAttribute("aria-hidden", "true");
  bar.style.cssText =
    "position:fixed;left:0;right:0;bottom:0;height:6px;z-index:90;" +
    "pointer-events:none;transform-origin:left;transform:scaleX(0);" +
    "background:linear-gradient(90deg,var(--accent),#e6b45c);" +
    "box-shadow:0 -1px 12px rgba(230,180,92,.55);";
  document.body.append(bar);
  scroll(animate(bar, { scaleX: [0, 1] }, { ease: "linear" }));

  // 2. Hero copy — fades, floats up and shrinks as it leaves.
  const hero = document.querySelector(".hero");
  const heroIn = document.querySelector(".hero-in");
  if (hero && heroIn) {
    scroll(animate(heroIn, { opacity: [1, 0], y: [0, -170], scale: [1, 0.92] }, { ease: "linear" }), {
      target: hero,
      offset: ["start start", "end start"]
    });
  }

  // 2b. Scroll-zoom hero — the whole photo dives in as you scroll away.
  //     Animate the .hero-slides container (not the 3 opacity-faded figures)
  //     with a big, front-loaded zoom + downward drift so it's unmistakable
  //     while the hero is still on screen.
  if (hero) {
    const slides = hero.querySelector(".hero-slides");
    if (slides) {
      scroll(animate(slides, { scale: [1, 1.65], y: [0, 70] }, { ease: "easeOut" }), {
        target: hero,
        offset: ["start start", "end start"]
      });
    }
  }

  // 3. Collage parallax — opposite drift for depth.
  const collage = document.querySelector(".collage");
  const a = document.querySelector(".collage .ph.a");
  const b = document.querySelector(".collage .ph.b");
  if (collage && a) scroll(animate(a, { y: [56, -56] }, { ease: "linear" }), { target: collage, offset: THROUGH });
  if (collage && b) scroll(animate(b, { y: [-40, 64] }, { ease: "linear" }), { target: collage, offset: THROUGH });

  // 4. Category tiles — each photo slides inside its own zoomed frame.
  document.querySelectorAll(".cat").forEach((cat, i) => {
    const img = cat.querySelector("img");
    if (!img) return;
    const dir = i % 2 ? 1 : -1;
    scroll(animate(img, { y: [dir * 54, -dir * 54], scale: [1.32, 1.32] }, { ease: "linear" }), {
      target: cat,
      offset: THROUGH
    });
  });

  // 5. Quote background — slow, dramatic drift behind the overlay.
  const quote = document.querySelector(".quote");
  const quotePh = document.querySelector(".quote .ph");
  if (quote && quotePh) {
    scroll(animate(quotePh, { y: [100, -100], scale: [1.36, 1.36] }, { ease: "linear" }), {
      target: quote,
      offset: THROUGH
    });
  }

  // 6. Gallery strip — a gentle flow across the thumbnails.
  document.querySelectorAll(".thumb").forEach((thumb, i) => {
    const img = thumb.querySelector("img");
    if (!img) return;
    const dir = i % 2 ? 1 : -1;
    scroll(animate(img, { y: [dir * 24, -dir * 24], scale: [1.3, 1.3] }, { ease: "linear" }), {
      target: thumb,
      offset: THROUGH
    });
  });

  /* ===== B. STAGGERED ENTRANCES (stagger + inView) ===== */

  const staggerIn = (container, els, keyframes, step, from) => {
    if (!container || !els.length) return;
    inView(container, () => {
      animate(els, keyframes, { ...spring, delay: stagger(step, from && { from }) });
    }, { amount: 0.2 });
  };

  // Category tiles ripple out from the centre (skipped in card-stack mode,
  // where the stack layout owns each tile's y/scale).
  if (!stackEnabled) {
    staggerIn(cats, catTiles, { y: [48, 0], scale: [0.9, 1] }, 0.09, "center");
  }
  // Highlights cards cascade top-to-bottom.
  staggerIn(
    document.querySelector(".grid"),
    [...document.querySelectorAll(".story")],
    { y: [56, 0], scale: [0.92, 1] },
    0.1
  );
  // Stats count up blocks pop in sequence.
  staggerIn(
    document.querySelector(".stats"),
    [...document.querySelectorAll(".stats > div")],
    { y: [36, 0], scale: [0.9, 1] },
    0.1
  );
  // Gallery thumbnails flow in left-to-right.
  staggerIn(
    document.querySelector(".strip"),
    [...document.querySelectorAll(".thumb")],
    { y: [36, 0], scale: [0.85, 1] },
    0.06
  );

  // Headings cascade in word-by-word with a spring rise + slight tilt.
  document.querySelectorAll("main h2:not(.sr)").forEach((h2) => {
    const words = h2.textContent.trim().split(/\s+/);
    h2.textContent = "";
    const spans = words.map((word) => {
      const s = document.createElement("span");
      s.textContent = word;
      s.style.display = "inline-block";
      h2.appendChild(s);
      h2.appendChild(document.createTextNode(" "));
      return s;
    });
    inView(h2, () => {
      animate(spans, { y: [34, 0], rotate: [10, 0], opacity: [0, 1] }, { ...spring, delay: stagger(0.055) });
    }, { amount: 0.5 });
  });

  /* ===== C. CARD STACK — "Discover / Explore by interest" ===== */
  // Robust, self-contained swipeable deck: pointer capture, proportional tilt,
  // velocity flick, keyboard arrows and infinite recycling. Depth + spring feel
  // come from CSS custom properties and an overshoot easing (no per-frame lib).
  if (stackEnabled) {
    const config = {
      threshold: 120,         // px to trigger a swipe
      velocityThreshold: 0.5, // px/ms flick speed to trigger a swipe
      maxRotation: 18,        // max tilt while dragging (deg)
      infinite: true,         // recycle dismissed cards to the back
      visibleCount: 3         // how many cards render in depth
    };

    // Circular fan: the active card sits centred and upright while the next
    // two splay left/right and lower, so the deck reads as a circle rather
    // than a flat vertical stack. Values are resting offsets per stack index.
    const FAN = [
      { rot: 0,  x: 0,  y: 0 },
      { rot: -13, x: -15, y: 22 },
      { rot: 13,  x: 15,  y: 42 }
    ];

    const container = cats;
    container.setAttribute("tabindex", "0");
    container.setAttribute("role", "group");
    container.setAttribute("aria-roledescription", "card stack");
    container.setAttribute("aria-label", "Explore by interest: swipe or use arrow keys");

    let dragging = false;
    let captured = false;
    let startX = 0, startY = 0, currentX = 0, currentY = 0, startTime = 0, activeCard = null;

    const cards = () => [...container.querySelectorAll(".cat")];

    // A swipe must not trigger the card's link navigation.
    container.addEventListener("click", (event) => {
      const card = event.target.closest(".cat");
      if (card && card.dataset.dragged === "1") {
        event.preventDefault();
        delete card.dataset.dragged;
      }
    });

    function syncStack(animate) {
      const list = cards();
      list.forEach((card, index) => {
        const f = FAN[Math.min(index, FAN.length - 1)];
        card.style.setProperty("--i", index);
        card.style.setProperty("--rot", f.rot + "deg");
        card.style.setProperty("--tx", f.x + "px");
        card.style.setProperty("--ty", f.y + "px");
        card.style.display = index < config.visibleCount ? "" : "none";
        card.style.zIndex = String(list.length - index);
        card.style.transition = animate
          ? "transform .55s cubic-bezier(.34, 1.56, .64, 1)"
          : "";
        card.style.transform = "";
        card.style.opacity = "";

        const link = card.querySelector("a");
        if (index === 0) {
          card.dataset.active = "true";
          card.setAttribute("aria-hidden", "false");
          card.style.pointerEvents = "auto";
          if (link) link.tabIndex = 0;
          card.addEventListener("pointerdown", onPointerDown);
        } else {
          delete card.dataset.active;
          card.setAttribute("aria-hidden", "true");
          if (link) link.tabIndex = -1;
          card.removeEventListener("pointerdown", onPointerDown);
        }
      });
    }

    function onPointerDown(event) {
      if (event.button !== 0 && event.pointerType === "mouse") return;
      const card = event.currentTarget;
      if (card.dataset.active !== "true") return;
      delete card.dataset.dragged;
      dragging = true;
      captured = false;
      startX = event.clientX;
      startY = event.clientY;
      currentX = 0;
      currentY = 0;
      startTime = performance.now();
      activeCard = card;
      card.style.transition = "none";
      window.addEventListener("pointermove", onPointerMove);
      window.addEventListener("pointerup", onPointerUp);
      window.addEventListener("pointercancel", onPointerUp);
    }

    function onPointerMove(event) {
      if (!dragging || !activeCard) return;
      const deltaX = event.clientX - startX;
      const deltaY = event.clientY - startY;

      // Claim the gesture (capture + transform) only once it's clearly a drag,
      // so a plain tap stays native and still opens the card's link.
      if (!captured) {
        if (Math.hypot(deltaX, deltaY) < 6) return;
        captured = true;
        try { activeCard.setPointerCapture(event.pointerId); } catch (_) {}
      }

      currentX = deltaX;
      currentY = deltaY;
      const progress = Math.max(-1, Math.min(1, deltaX / (container.offsetWidth * 0.5)));
      const rotate = progress * config.maxRotation;
      activeCard.style.transform = `translate3d(${deltaX}px, ${deltaY}px, 0) rotate(${rotate}deg)`;
    }

    function onPointerUp(event) {
      if (!dragging) return;
      const card = activeCard;
      if (captured && card && card.hasPointerCapture(event.pointerId)) {
        try { card.releasePointerCapture(event.pointerId); } catch (_) {}
      }
      window.removeEventListener("pointermove", onPointerMove);
      window.removeEventListener("pointerup", onPointerUp);
      window.removeEventListener("pointercancel", onPointerUp);
      dragging = false;

      // Tap — no capture happened, so let the native click open the link.
      if (!captured) {
        activeCard = null;
        return;
      }
      captured = false;

      // A real drag happened — suppress the follow-up click navigation.
      card.dataset.dragged = "1";

      const elapsed = Math.max(1, performance.now() - startTime);
      const velocityX = Math.abs(currentX) / elapsed;
      const passedDistance = Math.abs(currentX) >= config.threshold;
      const passedVelocity = velocityX >= config.velocityThreshold && Math.abs(currentX) > 30;

      if (passedDistance || passedVelocity) {
        swipe(currentX > 0 ? "right" : "left", card);
      } else {
        resetTopCard(card);
      }
      activeCard = null;
    }

    function resetTopCard(card) {
      card.style.transition = "transform .5s cubic-bezier(.34, 1.56, .64, 1)";
      card.style.transform = "";
    }

    function swipe(direction, card) {
      if (!card || card.dataset.swiping === "1") return;
      card.dataset.swiping = "1";
      card.dataset.dragged = "1";
      const multiplier = direction === "right" ? 1 : -1;
      const flyOutX = multiplier * (window.innerWidth * 0.8 + container.offsetWidth);
      const flyOutRotate = multiplier * (config.maxRotation * 1.5);

      card.style.transition = "transform .45s cubic-bezier(.22, 1, .36, 1), opacity .35s ease";
      card.style.transform = `translate3d(${flyOutX}px, ${currentY + 40}px, 0) rotate(${flyOutRotate}deg)`;
      card.style.opacity = "0";

      const handleTransitionEnd = (event) => {
        if (event.propertyName !== "transform") return;
        card.removeEventListener("transitionend", handleTransitionEnd);
        delete card.dataset.swiping;
        card.style.transition = "";
        card.style.transform = "";
        card.style.opacity = "";
        container.appendChild(card); // recycle to the back (infinite)
        syncStack(true);
      };
      card.addEventListener("transitionend", handleTransitionEnd);
    }

    function onKeyDown(event) {
      if (event.key === "ArrowLeft") {
        event.preventDefault();
        swipe("left", cards()[0]);
      } else if (event.key === "ArrowRight") {
        event.preventDefault();
        swipe("right", cards()[0]);
      }
    }
    container.addEventListener("keydown", onKeyDown);

    // Stop the browser from showing ghost images while dragging.
    catTiles.forEach((tile) => {
      tile.querySelectorAll("img, a").forEach((n) => n.setAttribute("draggable", "false"));
    });

    syncStack(false);
  }

  /* ===== D. HOVER + MAGNETIC (interactive) ===== */

  if (typeof hover !== "function") return;

  // 3D perspective tilt — cards and gallery tiles rotate toward the cursor
  // with a spring snap-back (more vivid than a flat lift).
  const tilt = (sel, { rot, lift, scale: sc, shadow }) => {
    document.querySelectorAll(sel).forEach((el) => {
      el.style.transformStyle = "preserve-3d";
      el.style.willChange = "transform";
      hover(el, () => {
        const onMove = (event) => {
          const r = el.getBoundingClientRect();
          const px = (event.clientX - r.left) / r.width - 0.5;
          const py = (event.clientY - r.top) / r.height - 0.5;
          animate(el, {
            rotateY: px * rot,
            rotateX: -py * rot,
            y: lift,
            scale: sc,
            boxShadow: shadow
          }, { type: "spring", bounce: 0.25, duration: 0.55 });
        };
        el.addEventListener("pointermove", onMove, { passive: true });
        return () => {
          el.removeEventListener("pointermove", onMove);
          animate(el, { rotateY: 0, rotateX: 0, y: 0, scale: 1, boxShadow: "0 0 0 0 rgba(20,14,8,0)" }, { type: "spring", bounce: 0.3, duration: 0.6 });
        };
      });
    });
  };

  tilt(".story", { rot: 9, lift: -10, scale: 1.04, shadow: "0 24px 48px -22px rgba(20,14,8,.45)" });
  tilt(".thumb", { rot: 14, lift: -6, scale: 1.07, shadow: "0 16px 30px -16px rgba(20,14,8,.5)" });


  // Magnetic buttons — pull toward the cursor, then spring back to rest.
  document.querySelectorAll(".btn").forEach((el) => {
    hover(el, () => {
      const onMove = (event) => {
        const r = el.getBoundingClientRect();
        const dx = event.clientX - (r.left + r.width / 2);
        const dy = event.clientY - (r.top + r.height / 2);
        animate(el, { x: dx * 0.3, y: dy * 0.3 }, { type: "spring", bounce: 0.5, duration: 0.4 });
      };
      el.addEventListener("pointermove", onMove, { passive: true });
      return () => {
        el.removeEventListener("pointermove", onMove);
        animate(el, { x: 0, y: 0 }, { type: "spring", bounce: 0.5, duration: 0.5 });
      };
    });
  });

  // Cursor spotlight — a warm glow trails the pointer (fine pointers only).
  if (matchMedia("(pointer: fine)").matches) {
    const glow = document.createElement("div");
    glow.setAttribute("aria-hidden", "true");
    glow.style.cssText =
      "position:fixed;top:0;left:0;width:520px;height:520px;z-index:2;pointer-events:none;" +
      "border-radius:50%;opacity:0;will-change:transform;" +
      "background:radial-gradient(circle, rgba(230,180,92,.18), rgba(230,180,92,.05) 45%, transparent 70%);";
    document.body.append(glow);
    let seen = false;
    addEventListener("pointermove", (event) => {
      if (!seen) { seen = true; glow.style.opacity = "1"; }
      animate(glow, { x: event.clientX - 260, y: event.clientY - 260 }, { type: "spring", bounce: 0, duration: 0.8 });
    }, { passive: true });
  }

  // Button click ripple — a ring expands from the click point.
  document.querySelectorAll(".btn").forEach((btn) => {
    btn.addEventListener("click", (event) => {
      const r = btn.getBoundingClientRect();
      const size = Math.max(r.width, r.height) * 2;
      const ring = document.createElement("span");
      ring.className = "ripple";
      ring.style.width = ring.style.height = size + "px";
      ring.style.left = (event.clientX - r.left - size / 2) + "px";
      ring.style.top = (event.clientY - r.top - size / 2) + "px";
      btn.appendChild(ring);
      ring.addEventListener("animationend", () => ring.remove());
    });
  });
}

if (!reduced) {
  import(MOTION_URL).then(boot).catch(() => {});
}
