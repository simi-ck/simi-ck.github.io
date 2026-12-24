// simi-ck.github.io — World-Famous Scenic Backdrops, Interactive Switcher Dock,
// Global Click Fireworks + Stardust Trail, Magnetic Buttons, Orbital Back-to-Top,
// 3D Card Tilt, Nature Photo Carousel + Filmstrip & Live Software Sandboxes
(() => {
  "use strict";
  const $ = (s, b = document) => b.querySelector(s);
  const $$ = (s, b = document) => [...b.querySelectorAll(s)];
  const reduce = matchMedia("(prefers-reduced-motion: reduce)");

  let fxEnabled = true;
  try {
    if (localStorage.getItem("fx") === "off") fxEnabled = false;
  } catch {}

  // ---------------- 1. World-Famous Scenic Wallpaper Backdrop + Floating Switcher Dock ----------------
  function mountWorldBackdrops() {
    const list = window.SITE?.backdrops || [];
    if (!list.length) return;

    const bgWrap = document.createElement("div");
    bgWrap.className = "world-backdrop";
    bgWrap.setAttribute("aria-hidden", "true");
    bgWrap.innerHTML = `<img class="wb-layer active" alt="" /><img class="wb-layer" alt="" />`;
    document.body.prepend(bgWrap);

    const layers = $$(".wb-layer", bgWrap);
    let activeLayer = 0;
    let curIdx = 0;
    let autoScrollSync = true;
    try {
      const saved = localStorage.getItem("world_bg_idx");
      if (saved !== null && list[Number(saved)]) {
        curIdx = Number(saved);
        autoScrollSync = false;
      }
    } catch {}

    // Floating compact bottom-left switcher dock
    const dock = document.createElement("div");
    dock.className = "world-dock";
    dock.innerHTML = `
      <span class="world-dock-label" id="wd-label">🌍 ${list[curIdx].place}</span>
      <button type="button" class="world-dock-btn" id="wd-prev" title="上一处世界风景" aria-label="上一处世界风景">‹</button>
      <button type="button" class="world-dock-btn" id="wd-next" title="下一处世界风景" aria-label="下一处世界风景">›</button>
      <button type="button" class="world-dock-btn ${autoScrollSync ? "active" : ""}" id="wd-auto" title="随滚动自动切换风景" aria-label="随滚动自动切换风景">⟳</button>`;
    document.body.append(dock);

    const labelEl = $("#wd-label", dock);
    const autoBtn = $("#wd-auto", dock);

    function applyBackdrop(nextIdx, persist = false) {
      nextIdx = (nextIdx + list.length) % list.length;
      if (nextIdx === curIdx && layers[activeLayer].getAttribute("src")) return;
      curIdx = nextIdx;
      const item = list[curIdx];
      const nextLayer = 1 - activeLayer;
      const img = layers[nextLayer];

      const commit = () => {
        layers[activeLayer].classList.remove("active");
        img.classList.add("active");
        activeLayer = nextLayer;
        labelEl.textContent = `🌍 ${item.place}`;
      };
      if (img.getAttribute("src") === item.src) {
        commit();
      } else {
        img.onload = commit;
        img.src = item.src;
      }
      // Preload next landmark silently
      const pre = new Image();
      pre.src = list[(curIdx + 1) % list.length].src;
      if (persist) {
        try { localStorage.setItem("world_bg_idx", String(curIdx)); } catch {}
      }
    }

    // Initialize first layer immediately
    layers[0].src = list[curIdx].src;
    labelEl.textContent = `🌍 ${list[curIdx].place}`;
    const preNext = new Image();
    preNext.src = list[(curIdx + 1) % list.length].src;

    $("#wd-prev", dock).onclick = () => {
      autoScrollSync = false;
      autoBtn.classList.remove("active");
      applyBackdrop(curIdx - 1, true);
    };
    $("#wd-next", dock).onclick = () => {
      autoScrollSync = false;
      autoBtn.classList.remove("active");
      applyBackdrop(curIdx + 1, true);
    };
    autoBtn.onclick = () => {
      autoScrollSync = !autoScrollSync;
      autoBtn.classList.toggle("active", autoScrollSync);
      if (autoScrollSync) {
        try { localStorage.removeItem("world_bg_idx"); } catch {}
        syncByScroll();
      }
    };

    // Gently shift world landmark as user scrolls across major page sections
    function syncByScroll() {
      if (!autoScrollSync) return;
      const max = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
      const frac = Math.min(0.999, Math.max(0, window.scrollY / max));
      const target = Math.floor(frac * list.length);
      if (target !== curIdx) applyBackdrop(target, false);
    }
    window.addEventListener("scroll", syncByScroll, { passive: true });
  }

  // ---------------- 2. Top Reading Progress Ribbon + Orbital Back-to-Top Button ----------------
  const bar = document.createElement("div");
  bar.className = "scroll-progress";
  document.body.prepend(bar);

  const topOrb = document.createElement("button");
  topOrb.type = "button";
  topOrb.className = "top-orb";
  topOrb.setAttribute("aria-label", "回到顶部");
  topOrb.title = "回到顶部";
  topOrb.innerHTML = `
    <svg viewBox="0 0 46 46" aria-hidden="true">
      <circle class="orb-track" cx="23" cy="23" r="20"/>
      <circle class="orb-fill" id="orb-fill" cx="23" cy="23" r="20" stroke-dasharray="125.66" stroke-dashoffset="125.66"/>
    </svg>
    <span>↑</span>`;
  document.body.append(topOrb);
  topOrb.onclick = () => window.scrollTo({ top: 0, behavior: reduce.matches ? "instant" : "smooth" });

  function updateScrollWidgets() {
    const max = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
    const ratio = Math.min(1, Math.max(0, window.scrollY / max));
    bar.style.transform = `scaleX(${ratio})`;
    const fill = $("#orb-fill", topOrb);
    if (fill) fill.style.strokeDashoffset = (125.66 * (1 - ratio)).toFixed(1);
    topOrb.classList.toggle("show", window.scrollY > 280);
  }
  window.addEventListener("scroll", updateScrollWidgets, { passive: true });
  window.addEventListener("resize", updateScrollWidgets, { passive: true });
  updateScrollWidgets();

  // ---------------- 3. Global Click Fireworks + Stardust Pointer Trail Canvas ----------------
  const fxCanvas = document.createElement("canvas");
  fxCanvas.className = "fx-canvas";
  fxCanvas.setAttribute("aria-hidden", "true");
  document.body.append(fxCanvas);
  const fxCtx = fxCanvas.getContext("2d");

  let fxW = 0, fxH = 0;
  function resizeFx() {
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    fxW = window.innerWidth;
    fxH = window.innerHeight;
    fxCanvas.width = Math.round(fxW * dpr);
    fxCanvas.height = Math.round(fxH * dpr);
    fxCtx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }
  resizeFx();
  window.addEventListener("resize", resizeFx, { passive: true });

  const particles = [];
  const ripples = [];
  let fxRunning = false;

  function palette() {
    const isLight = document.documentElement.dataset.theme === "light";
    return isLight
      ? ["#008e81", "#6366f1", "#0284c7", "#d97706", "#ec4899"]
      : ["#69ecdd", "#ac9fff", "#38bdf8", "#ffd49b", "#f472b6"];
  }

  function ensureFxLoop() {
    if (!fxRunning) {
      fxRunning = true;
      requestAnimationFrame(tickFx);
    }
  }

  function drawStar(ctx, x, y, r, rot) {
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(rot);
    ctx.beginPath();
    for (let i = 0; i < 4; i++) {
      const a = (i * Math.PI) / 2;
      ctx.lineTo(Math.cos(a) * r, Math.sin(a) * r);
      const b = a + Math.PI / 4;
      ctx.lineTo(Math.cos(b) * (r * 0.34), Math.sin(b) * (r * 0.34));
    }
    ctx.closePath();
    ctx.fill();
    ctx.restore();
  }

  function spawnClickBurst(x, y) {
    if (!fxEnabled || reduce.matches) return;
    const colors = palette();

    ripples.push({ x, y, r: 4, maxR: 58, alpha: 0.82, width: 2.3, color: colors[0] });
    ripples.push({ x, y, r: 1, maxR: 90, alpha: 0.48, width: 1.4, color: colors[1] });

    const count = 16;
    for (let i = 0; i < count; i++) {
      const ang = (Math.PI * 2 * i) / count + (Math.random() - 0.5) * 0.36;
      const spd = 2.2 + Math.random() * 4.2;
      particles.push({
        x, y,
        vx: Math.cos(ang) * spd,
        vy: Math.sin(ang) * spd - 0.5,
        r: 2.5 + Math.random() * 3.8,
        alpha: 1,
        decay: 0.019 + Math.random() * 0.015,
        rot: Math.random() * Math.PI,
        vrot: (Math.random() - 0.5) * 0.2,
        shape: i % 3 === 0 ? "star" : i % 3 === 1 ? "diamond" : "dot",
        color: colors[i % colors.length],
      });
    }
    ensureFxLoop();
  }

  // Gentle stardust mouse trail on pointer move
  let lastTrailTs = 0;
  function spawnTrailSpark(x, y) {
    if (!fxEnabled || reduce.matches) return;
    const now = performance.now();
    if (now - lastTrailTs < 34) return;
    lastTrailTs = now;
    const colors = palette();
    particles.push({
      x: x + (Math.random() - 0.5) * 6,
      y: y + (Math.random() - 0.5) * 6,
      vx: (Math.random() - 0.5) * 0.55,
      vy: -0.35 - Math.random() * 0.45,
      r: 1.6 + Math.random() * 2.1,
      alpha: 0.72,
      decay: 0.032 + Math.random() * 0.018,
      rot: Math.random() * Math.PI,
      vrot: 0.08,
      shape: Math.random() > 0.55 ? "star" : "dot",
      color: colors[Math.floor(Math.random() * 3)],
    });
    ensureFxLoop();
  }

  function tickFx() {
    fxCtx.clearRect(0, 0, fxW, fxH);

    for (let i = ripples.length - 1; i >= 0; i--) {
      const rp = ripples[i];
      rp.r += (rp.maxR - rp.r) * 0.14 + 0.9;
      rp.alpha *= 0.91;
      if (rp.alpha < 0.02 || rp.r >= rp.maxR) {
        ripples.splice(i, 1);
        continue;
      }
      fxCtx.save();
      fxCtx.globalAlpha = rp.alpha;
      fxCtx.strokeStyle = rp.color;
      fxCtx.lineWidth = rp.width;
      fxCtx.beginPath();
      fxCtx.arc(rp.x, rp.y, rp.r, 0, Math.PI * 2);
      fxCtx.stroke();
      fxCtx.restore();
    }

    for (let i = particles.length - 1; i >= 0; i--) {
      const p = particles[i];
      p.x += p.vx;
      p.y += p.vy;
      p.vx *= 0.94;
      p.vy = p.vy * 0.94 + 0.045;
      p.rot += p.vrot;
      p.alpha -= p.decay;
      if (p.alpha <= 0.02) {
        particles.splice(i, 1);
        continue;
      }
      fxCtx.save();
      fxCtx.globalAlpha = Math.max(0, p.alpha);
      fxCtx.fillStyle = p.color;
      if (p.shape === "star") {
        drawStar(fxCtx, p.x, p.y, p.r * 1.45, p.rot);
      } else if (p.shape === "diamond") {
        fxCtx.translate(p.x, p.y);
        fxCtx.rotate(p.rot);
        fxCtx.fillRect(-p.r * 0.7, -p.r * 0.7, p.r * 1.4, p.r * 1.4);
      } else {
        fxCtx.beginPath();
        fxCtx.arc(p.x, p.y, p.r * 0.68, 0, Math.PI * 2);
        fxCtx.fill();
      }
      fxCtx.restore();
    }

    if (particles.length || ripples.length) {
      requestAnimationFrame(tickFx);
    } else {
      fxRunning = false;
    }
  }

  document.addEventListener("pointerdown", (e) => {
    if (e.button === 2) return;
    spawnClickBurst(e.clientX, e.clientY);
  }, { passive: true });

  // ---------------- 4. Soft Desktop Pointer Halo + Stardust Trail ----------------
  if (!reduce.matches && !matchMedia("(pointer: coarse)").matches) {
    const halo = document.createElement("div");
    halo.className = "cursor-halo";
    halo.setAttribute("aria-hidden", "true");
    document.body.prepend(halo);
    let tx = -999, ty = -999, cx = -999, cy = -999, haloActive = false;
    function moveHalo() {
      cx += (tx - cx) * 0.16;
      cy += (ty - cy) * 0.16;
      halo.style.transform = `translate3d(${(cx - 170).toFixed(1)}px, ${(cy - 170).toFixed(1)}px, 0)`;
      if (Math.abs(tx - cx) > 0.5 || Math.abs(ty - cy) > 0.5) {
        requestAnimationFrame(moveHalo);
      } else {
        haloActive = false;
      }
    }
    document.addEventListener("pointermove", (e) => {
      if (!fxEnabled) { halo.classList.remove("visible"); return; }
      tx = e.clientX;
      ty = e.clientY;
      if (cx < -500) { cx = tx; cy = ty; }
      halo.classList.add("visible");
      spawnTrailSpark(tx, ty);
      if (!haloActive) {
        haloActive = true;
        requestAnimationFrame(moveHalo);
      }
    }, { passive: true });
    document.addEventListener("pointerleave", () => halo.classList.remove("visible"));
  }

  // Magnetic pull on primary buttons
  function bindMagneticButtons() {
    if (reduce.matches || matchMedia("(pointer: coarse)").matches) return;
    $$(".intro .button, .detail-head .button, .top-orb").forEach((el) => {
      if (el.dataset.magBound) return;
      el.dataset.magBound = "1";
      el.addEventListener("pointermove", (e) => {
        if (!fxEnabled) return;
        const r = el.getBoundingClientRect();
        const dx = ((e.clientX - r.left) / r.width - 0.5) * 10;
        const dy = ((e.clientY - r.top) / r.height - 0.5) * 8;
        el.style.transform = `translate3d(${dx.toFixed(1)}px, ${(dy - 2).toFixed(1)}px, 0)`;
      });
      el.addEventListener("pointerleave", () => {
        el.style.transform = "";
      });
    });
  }

  // FX toggle button in top nav bar
  function mountFxToggle() {
    const tools = $(".nav-tools");
    if (!tools || $("#fx-toggle")) return;
    const btn = document.createElement("button");
    btn.id = "fx-toggle";
    btn.type = "button";
    btn.className = "icon-button fx-toggle-btn" + (fxEnabled ? "" : " off");
    btn.textContent = "✦";
    const sync = () => {
      btn.classList.toggle("off", !fxEnabled);
      btn.title = fxEnabled ? "网页动效已开启（点击关闭）" : "网页动效已关闭（点击开启）";
      btn.setAttribute("aria-label", btn.title);
    };
    sync();
    btn.onclick = () => {
      fxEnabled = !fxEnabled;
      try { localStorage.setItem("fx", fxEnabled ? "on" : "off"); } catch {}
      sync();
      if (fxEnabled) {
        const r = btn.getBoundingClientRect();
        spawnClickBurst(r.left + r.width / 2, r.top + r.height / 2);
      }
    };
    tools.prepend(btn);
  }

  // ---------------- 5. Hero Ambient Firefly Canvas & Parallax ----------------
  const hero = $("#hero");
  if (hero && !reduce.matches) {
    const canvas = document.createElement("canvas");
    canvas.className = "hero-particles";
    canvas.setAttribute("aria-hidden", "true");
    hero.append(canvas);
    const ctx = canvas.getContext("2d");
    const scene = $(".scene", hero);
    let W = 0, H = 0;
    const pts = Array.from({ length: 34 }, (_, i) => ({
      x: Math.random(),
      y: Math.random(),
      r: 1.1 + Math.random() * 2.1,
      vx: (Math.random() - 0.5) * 0.00022,
      vy: -0.0001 - Math.random() * 0.00022,
      phase: Math.random() * Math.PI * 2,
      hue: i % 3 === 0 ? "#ac9fff" : "#69ecdd",
    }));

    function resize() {
      const r = hero.getBoundingClientRect();
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      W = r.width; H = r.height;
      canvas.width = Math.round(W * dpr);
      canvas.height = Math.round(H * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    }
    resize();
    window.addEventListener("resize", resize, { passive: true });

    let heroVisible = true;
    new IntersectionObserver((entries) => {
      heroVisible = entries[0]?.isIntersecting ?? true;
    }).observe(hero);

    let tick = 0;
    function frame() {
      if (heroVisible && !document.hidden && fxEnabled) {
        tick += 0.018;
        ctx.clearRect(0, 0, W, H);
        for (const p of pts) {
          p.x = (p.x + p.vx + 1) % 1;
          p.y = (p.y + p.vy + 1) % 1;
          const alpha = 0.22 + 0.58 * (0.5 + 0.5 * Math.sin(tick + p.phase));
          ctx.beginPath();
          ctx.arc(p.x * W, p.y * H, p.r, 0, Math.PI * 2);
          ctx.fillStyle = p.hue;
          ctx.globalAlpha = alpha;
          ctx.fill();
        }
        ctx.globalAlpha = 1;
      }
      requestAnimationFrame(frame);
    }
    requestAnimationFrame(frame);

    if (scene) {
      hero.addEventListener("pointermove", (e) => {
        if (!fxEnabled) return;
        const r = hero.getBoundingClientRect();
        const dx = (e.clientX - r.left) / r.width - 0.5;
        const dy = (e.clientY - r.top) / r.height - 0.5;
        scene.style.transform = `scale(1.04) translate3d(${(-dx * 14).toFixed(1)}px, ${(-dy * 8).toFixed(1)}px, 0)`;
      }, { passive: true });
      hero.addEventListener("pointerleave", () => { scene.style.transform = ""; });
    }
  }

  // ---------------- 6. 3D Magnetic Tilt + Cursor Spotlight on Project Cards ----------------
  function bindCardTilt() {
    if (reduce.matches || matchMedia("(pointer: coarse)").matches) return;
    $$(".card").forEach((card) => {
      if (card.dataset.tiltBound) return;
      card.dataset.tiltBound = "1";
      card.addEventListener("pointermove", (e) => {
        if (!fxEnabled) return;
        const r = card.getBoundingClientRect();
        const x = e.clientX - r.left;
        const y = e.clientY - r.top;
        const maxTilt = card.classList.contains("card-featured") ? 3.2 : 6.2;
        const rx = ((y / r.height) - 0.5) * -maxTilt;
        const ry = ((x / r.width) - 0.5) * maxTilt;
        card.classList.add("tilting");
        card.style.setProperty("--mx", `${x.toFixed(1)}px`);
        card.style.setProperty("--my", `${y.toFixed(1)}px`);
        card.style.transform = `perspective(960px) rotateX(${rx.toFixed(2)}deg) rotateY(${ry.toFixed(2)}deg) translateY(-4px)`;
      });
      card.addEventListener("pointerleave", () => {
        card.classList.remove("tilting");
        card.style.transform = "";
      });
    });
  }

  // ---------------- 7. Scroll-Triggered Reveal Observer ----------------
  function bindReveals() {
    const items = $$(".card, .nature-carousel, .features > div, .live-sandbox, .stats-board");
    if (reduce.matches || !("IntersectionObserver" in window)) {
      items.forEach((el) => el.classList.add("revealed"));
      return;
    }
    const io = new IntersectionObserver(
      (entries) => {
        for (const en of entries) {
          if (en.isIntersecting) {
            en.target.classList.add("revealed");
            io.unobserve(en.target);
          }
        }
      },
      { threshold: 0.08, rootMargin: "0px 0px -30px 0px" },
    );
    items.forEach((el, idx) => {
      if (!el.classList.contains("reveal")) {
        el.classList.add("reveal");
        el.style.setProperty("--reveal-delay", `${(idx % 4) * 65}ms`);
        io.observe(el);
      }
    });
  }

  // ---------------- 8. Nature Photo Carousel + Filmstrip + Lightbox ----------------
  function mountNatureCarousel() {
    const wrap = $("#nature-carousel");
    const filters = $("#nature-filters");
    const allPhotos = window.SITE?.nature || [];
    if (!wrap || !allPhotos.length) return;

    const cats = ["全部", ...new Set(allPhotos.map((p) => p.category))];
    let curCat = "全部";
    let list = allPhotos.slice();
    let idx = 0;
    let playing = !reduce.matches;
    let hovering = false;
    const INTERVAL = 4600;
    let elapsed = 0;
    let lastTs = performance.now();

    filters.innerHTML = cats
      .map((c) => {
        const cnt = c === "全部" ? allPhotos.length : allPhotos.filter((p) => p.category === c).length;
        return `<button type="button" data-ncat="${c}" aria-pressed="${c === "全部"}">${c} (${cnt})</button>`;
      })
      .join("");

    wrap.innerHTML = `
      <div class="car-stage" id="car-stage">
        <img class="car-bg" id="car-bg" alt="" />
        <div class="car-fg-wrap" id="car-fg-wrap" title="点击查看大图">
          <img class="car-fg" id="car-fg" alt="" />
        </div>
        <span class="car-top-badge" id="car-cat-badge"></span>
        <div class="car-top-actions">
          <button type="button" class="car-pill-btn" id="car-play-btn"></button>
          <button type="button" class="car-pill-btn" id="car-zoom-btn">⛶ 全屏大图</button>
        </div>
        <button type="button" class="car-nav car-prev" id="car-prev" aria-label="上一张">‹</button>
        <button type="button" class="car-nav car-next" id="car-next" aria-label="下一张">›</button>
        <div class="car-footer">
          <div class="car-caption">
            <strong id="car-title"></strong>
            <p id="car-desc"></p>
          </div>
          <span class="car-counter" id="car-counter"></span>
        </div>
        <div class="car-progress"><div class="car-progress-bar" id="car-pbar"></div></div>
      </div>
      <div class="car-filmstrip" id="car-filmstrip" role="listbox" aria-label="选择风景照片"></div>`;

    const stage = $("#car-stage", wrap);
    const bgImg = $("#car-bg", wrap);
    const fgImg = $("#car-fg", wrap);
    const pbar = $("#car-pbar", wrap);
    const playBtn = $("#car-play-btn", wrap);
    const filmstrip = $("#car-filmstrip", wrap);

    const dlg = document.createElement("dialog");
    dlg.className = "lightbox";
    dlg.setAttribute("aria-label", "自然风景大图浏览");
    dlg.innerHTML = `
      <div class="lb-stage">
        <img id="lb-img" alt="" />
        <button type="button" class="lb-close" id="lb-close" aria-label="关闭">✕</button>
        <button type="button" class="lb-nav lb-prev" id="lb-prev" aria-label="上一张">‹</button>
        <button type="button" class="lb-nav lb-next" id="lb-next" aria-label="下一张">›</button>
      </div>
      <div class="lb-bar">
        <div class="lb-meta">
          <strong id="lb-title"></strong>
          <span id="lb-desc"></span>
        </div>
        <div class="lb-actions">
          <span id="lb-idx" style="font:500 13px var(--mono);color:#9db2cf;"></span>
        </div>
      </div>`;
    document.body.append(dlg);

    function syncPlayBtn() {
      playBtn.textContent = playing ? "⏸ 暂停轮播" : "▶ 自动轮播";
    }

    function showLightbox(i) {
      idx = (i + list.length) % list.length;
      const p = list[idx];
      const img = $("#lb-img", dlg);
      img.style.opacity = "0.25";
      img.onload = () => { img.style.opacity = "1"; };
      img.src = p.src;
      img.alt = p.title;
      $("#lb-title", dlg).textContent = `${p.title} · ${p.category}`;
      $("#lb-desc", dlg).textContent = p.desc;
      $("#lb-idx", dlg).textContent = `${idx + 1} / ${list.length}`;
      if (!dlg.open) dlg.showModal();
      showSlide(idx, 0, true);
    }

    function showSlide(nextIdx, dir = 1, instant = false) {
      idx = (nextIdx + list.length) % list.length;
      elapsed = 0;
      pbar.style.width = "0%";
      const p = list[idx];

      const nextP = list[(idx + 1) % list.length];
      if (nextP) { const pre = new Image(); pre.src = nextP.src; }

      const apply = () => {
        bgImg.src = p.src;
        fgImg.src = p.src;
        fgImg.alt = p.title;
        $("#car-cat-badge", wrap).textContent = p.category;
        $("#car-title", wrap).textContent = p.title;
        $("#car-desc", wrap).textContent = p.desc;
        $("#car-counter", wrap).textContent = `${String(idx + 1).padStart(2, "0")} / ${String(list.length).padStart(2, "0")}`;
        fgImg.classList.remove("switching-next", "switching-prev");
      };

      if (instant || reduce.matches) {
        apply();
      } else {
        fgImg.classList.add(dir >= 0 ? "switching-next" : "switching-prev");
        setTimeout(apply, 140);
      }

      const thumbs = $$(".car-thumb", filmstrip);
      thumbs.forEach((t, ti) => {
        const active = ti === idx;
        t.classList.toggle("active", active);
        t.setAttribute("aria-selected", String(active));
        if (active) {
          const targetLeft = t.offsetLeft - filmstrip.clientWidth / 2 + t.clientWidth / 2;
          filmstrip.scrollTo({ left: Math.max(0, targetLeft), behavior: instant ? "instant" : "smooth" });
        }
      });
    }

    function renderFilmstrip() {
      filmstrip.innerHTML = list
        .map((p, i) => `
          <button type="button" class="car-thumb ${i === idx ? "active" : ""}" data-ti="${i}" role="option" aria-selected="${i === idx}" title="${p.title}">
            <img src="${p.thumb || p.src}" alt="${p.title}" loading="lazy" />
          </button>`)
        .join("");
      $$(".car-thumb", filmstrip).forEach((btn) => {
        btn.onclick = () => {
          const ti = Number(btn.dataset.ti);
          showSlide(ti, ti >= idx ? 1 : -1);
        };
      });
    }

    $$("button", filters).forEach((btn) => {
      btn.onclick = () => {
        curCat = btn.dataset.ncat;
        $$("button", filters).forEach((b) => b.setAttribute("aria-pressed", String(b === btn)));
        list = curCat === "全部" ? allPhotos.slice() : allPhotos.filter((p) => p.category === curCat);
        idx = 0;
        renderFilmstrip();
        showSlide(0, 1, true);
      };
    });

    $("#car-prev", wrap).onclick = () => showSlide(idx - 1, -1);
    $("#car-next", wrap).onclick = () => showSlide(idx + 1, 1);
    $("#car-zoom-btn", wrap).onclick = () => showLightbox(idx);
    $("#car-fg-wrap", wrap).onclick = () => showLightbox(idx);
    playBtn.onclick = () => { playing = !playing; syncPlayBtn(); };

    stage.addEventListener("pointerenter", () => { hovering = true; });
    stage.addEventListener("pointerleave", () => { hovering = false; });

    let swipeX = null;
    stage.addEventListener("pointerdown", (e) => {
      if (e.target.closest("button")) return;
      swipeX = e.clientX;
    }, { passive: true });
    stage.addEventListener("pointerup", (e) => {
      if (swipeX === null) return;
      const dx = e.clientX - swipeX;
      swipeX = null;
      if (Math.abs(dx) > 48) showSlide(idx + (dx < 0 ? 1 : -1), dx < 0 ? 1 : -1);
    }, { passive: true });

    $("#lb-prev", dlg).onclick = () => showLightbox(idx - 1);
    $("#lb-next", dlg).onclick = () => showLightbox(idx + 1);
    $("#lb-close", dlg).onclick = () => dlg.close();
    dlg.addEventListener("click", (e) => { if (e.target === dlg) dlg.close(); });
    document.addEventListener("keydown", (e) => {
      if (dlg.open) {
        if (e.key === "ArrowLeft") showLightbox(idx - 1);
        else if (e.key === "ArrowRight") showLightbox(idx + 1);
      }
    });

    let stageVisible = false;
    new IntersectionObserver((entries) => {
      stageVisible = entries[0]?.isIntersecting ?? false;
    }, { threshold: 0.2 }).observe(stage);

    function autoLoop(now) {
      const dt = Math.min(120, now - lastTs);
      lastTs = now;
      if (playing && !hovering && !dlg.open && !document.hidden && stageVisible && list.length > 1) {
        elapsed += dt;
        pbar.style.width = `${Math.min(100, (elapsed / INTERVAL) * 100).toFixed(1)}%`;
        if (elapsed >= INTERVAL) {
          showSlide(idx + 1, 1);
        }
      }
      requestAnimationFrame(autoLoop);
    }

    syncPlayBtn();
    renderFilmstrip();
    showSlide(0, 1, true);
    requestAnimationFrame(autoLoop);
  }

  // ---------------- 9. Interactive Live Software Preview Sandboxes (detail page) ----------------
  window.mountInteractivePreview = function mountInteractivePreview(container, app) {
    if (!container || !app) return;

    if (app.id === "cleandesk") {
      container.innerHTML = `<div class="live-sandbox">
        <div class="sb-bar">
          <div class="sb-dots"><i></i><i></i><i></i><span class="sb-title">CleanDesk 1.1.1 · C++20 交互演示</span></div>
          <div class="sb-tabs">
            <button type="button" class="sb-tab active" data-cdtab="monitor">系统总览与实时曲线</button>
            <button type="button" class="sb-tab" data-cdtab="disk">C++20 磁盘扫描</button>
            <button type="button" class="sb-tab" data-cdtab="services">系统服务开关</button>
          </div>
        </div>
        <div class="sb-body" id="cd-sb-body"></div>
      </div>`;

      const body = $("#cd-sb-body", container);
      let waveTimer = null;
      const pts = Array.from({ length: 36 }, (_, i) => 22 + 14 * Math.sin(i * 0.4) + Math.random() * 10);
      const svcs = [
        { name: "docker.service", desc: "Docker Application Container Engine", on: true },
        { name: "bluetooth.service", desc: "Bluetooth service", on: false },
        { name: "avahi-daemon.service", desc: "Avahi mDNS/DNS-SD Stack", on: true },
        { name: "cups.service", desc: "CUPS Scheduler", on: false },
      ];

      function renderTab(tab) {
        clearInterval(waveTimer);
        $$(".sb-tab", container).forEach((b) => b.classList.toggle("active", b.dataset.cdtab === tab));
        if (tab === "monitor") {
          body.innerHTML = `
            <div class="cd-gauges">
              ${[
                ["cpu", "CPU · 24T", "#38bdf8", 18],
                ["mem", "内存 · 128G", "#10b981", 26],
                ["disk", "NVMe 系统盘", "#818cf8", 54],
                ["gpu", "RTX 5090", "#f59e0b", 32],
              ].map(([id, lbl, col, v]) => `
                <div class="cd-gcard">
                  <div class="cd-ring">
                    <svg viewBox="0 0 80 80"><circle class="bg" cx="40" cy="40" r="33"/><circle class="fg" id="cd-g-${id}" cx="40" cy="40" r="33" stroke="${col}" stroke-dasharray="207.3" stroke-dashoffset="${(207.3 * (1 - v / 100)).toFixed(1)}"/></svg>
                    <div class="cd-ring-val" id="cd-v-${id}">${v}%</div>
                  </div>
                  <span>${lbl}</span>
                </div>`).join("")}
            </div>
            <div class="cd-wave-wrap"><canvas id="cd-wave"></canvas></div>`;

          const cvs = $("#cd-wave", body);
          function tick() {
            const c = Math.round(12 + Math.random() * 24);
            const g = Math.round(18 + Math.random() * 35);
            const m = Math.round(24 + Math.random() * 6);
            [["cpu", c], ["mem", m], ["gpu", g]].forEach(([k, v]) => {
              const fg = $(`#cd-g-${k}`, body);
              const tx = $(`#cd-v-${k}`, body);
              if (fg) fg.style.strokeDashoffset = (207.3 * (1 - v / 100)).toFixed(1);
              if (tx) tx.textContent = v + "%";
            });
            pts.push(c * 1.6 + 8);
            if (pts.length > 36) pts.shift();
            const dpr = Math.min(window.devicePixelRatio || 1, 2);
            const rect = cvs.getBoundingClientRect();
            const w = Math.max(rect.width, 200), h = Math.max(rect.height, 70);
            cvs.width = Math.round(w * dpr); cvs.height = Math.round(h * dpr);
            const ctx = cvs.getContext("2d");
            ctx.scale(dpr, dpr);
            ctx.clearRect(0, 0, w, h);
            ctx.beginPath();
            pts.forEach((v, i) => {
              const x = (i / (pts.length - 1)) * w;
              const y = h - 8 - (Math.min(100, v) / 100) * (h - 16);
              if (i === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
            });
            ctx.strokeStyle = "#38bdf8"; ctx.lineWidth = 2.2; ctx.stroke();
            ctx.lineTo(w, h); ctx.lineTo(0, h); ctx.closePath();
            ctx.fillStyle = "rgba(56,189,248,0.16)"; ctx.fill();
          }
          tick();
          waveTimer = setInterval(tick, 1100);
        } else if (tab === "disk") {
          body.innerHTML = `
            <div style="display:flex;justify-content:space-between;align-items:center;gap:12px;flex-wrap:wrap;">
              <div><strong style="font-size:15px;">C++20 16 线程并行扫描引擎</strong><div style="font-size:12.5px;color:var(--soft);" id="cd-scan-msg">点击右侧按钮模拟扫描 134 万个文件</div></div>
              <button type="button" class="button primary" id="cd-scan-go" style="min-height:36px;padding:6px 14px;font-size:13px;">模拟极速扫描</button>
            </div>
            <div class="cd-scan-bars" id="cd-scan-bars"></div>`;
          const rows = [
            ["~/.cache / 浏览器缓存", 78, "#38bdf8", "14.2 GB"],
            ["node_modules / .venv", 62, "#a78bfa", "11.4 GB"],
            ["Docker / Conda 缓存", 48, "#34d399", "8.7 GB"],
            ["APT / Journal 日志", 25, "#f59e0b", "3.1 GB"],
          ];
          const barsEl = $("#cd-scan-bars", body);
          function runSim() {
            $("#cd-scan-msg", body).textContent = "C++20 16 线程并发扫描中…";
            barsEl.innerHTML = rows.map(([n, , c, s]) =>
              `<div class="cd-scan-row"><span>${n}</span><div class="cd-scan-track"><div class="cd-scan-fill" style="width:0%;background:${c};"></div></div><strong style="text-align:right;font-family:var(--mono);">${s}</strong></div>`
            ).join("");
            requestAnimationFrame(() => {
              setTimeout(() => {
                $$(".cd-scan-fill", barsEl).forEach((el, i) => { el.style.width = rows[i][1] + "%"; });
                $("#cd-scan-msg", body).textContent = "扫描完成：耗时 168 ms · 共分析 1,342,180 个文件";
              }, 80);
            });
          }
          $("#cd-scan-go", body).onclick = runSim;
          runSim();
        } else {
          body.innerHTML = `<div class="cd-svc-list">${svcs.map((s, i) => `
            <div class="cd-svc-row">
              <div><strong style="font-size:14px;">${s.name}</strong><div style="font-size:12px;color:var(--soft);">${s.desc}</div></div>
              <button type="button" class="cd-pill ${s.on ? "on" : ""}" data-si="${i}" aria-label="切换 ${s.name}"></button>
            </div>`).join("")}</div>`;
          $$(".cd-pill", body).forEach((btn) => {
            btn.onclick = () => {
              const i = Number(btn.dataset.si);
              svcs[i].on = !svcs[i].on;
              btn.classList.toggle("on", svcs[i].on);
            };
          });
        }
      }
      $$(".sb-tab", container).forEach((b) => { b.onclick = () => renderTab(b.dataset.cdtab); });
      renderTab("monitor");
      return;
    }

    if (app.id === "appimage") {
      const samples = [
        { file: "Blender-5.3.1-linux-x64.tar.xz", exec: "blender", desktop: "blender.desktop", icon: "blender.svg" },
        { file: "Zotero-7.0-linux-x86_64.tar.bz2", exec: "zotero", desktop: "zotero.desktop", icon: "zotero.png" },
        { file: "Obsidian-1.7.7.AppImage", exec: "obsidian --no-sandbox", desktop: "obsidian.desktop", icon: "obsidian.png" },
      ];
      container.innerHTML = `<div class="live-sandbox">
        <div class="sb-bar">
          <div class="sb-dots"><i></i><i></i><i></i><span class="sb-title">AppImage & 压缩包安装器 2.0.0 · 安装流程模拟</span></div>
          <span style="font-size:12px;color:var(--soft);">点击任意示例包体验一键集成</span>
        </div>
        <div class="sb-body">
          <div class="ai-pills">${samples.map((s, i) => `<button type="button" class="ai-pill ${i === 0 ? "active" : ""}" data-ai="${i}">📦 ${s.file}</button>`).join("")}</div>
          <div class="ai-stage">
            <div id="ai-head" style="font:600 14px var(--mono);color:var(--accent);"></div>
            <div class="ai-steps" id="ai-steps"></div>
          </div>
        </div>
      </div>`;
      let timers = [];
      function runSample(idx) {
        timers.forEach(clearTimeout);
        timers = [];
        const s = samples[idx];
        $$(".ai-pill", container).forEach((b, i) => b.classList.toggle("active", i === idx));
        $("#ai-head", container).textContent = `正在处理：${s.file}`;
        const steps = [
          ["1. 智能识别", `发现 ${s.desktop} 与 ${s.icon}`],
          ["2. 安全解压", `部署至 ~/Applications/`],
          ["3. 菜单集成", `写入 ~/.local/share/applications/`],
          ["4. 终端命令", `软链接 ~/.local/bin/${s.exec.split(" ")[0]}`],
        ];
        const wrap = $("#ai-steps", container);
        wrap.innerHTML = steps.map(([t, d]) => `<div class="ai-step"><b>${t}</b><span>${d}</span></div>`).join("");
        const els = $$(".ai-step", wrap);
        els.forEach((el, i) => {
          timers.push(setTimeout(() => {
            el.classList.add("done");
            if (i === els.length - 1) $("#ai-head", container).textContent = `✓ 安装完成：已在系统应用菜单就绪（${s.file}）`;
          }, 160 + i * 260));
        });
      }
      $$(".ai-pill", container).forEach((b) => { b.onclick = () => runSample(Number(b.dataset.ai)); });
      runSample(0);
      return;
    }

    if (app.id === "moye") {
      const themes = [
        ["bamboo", "青竹"],
        ["warm", "暖笺"],
        ["sky", "晴空"],
        ["pine", "松夜"],
        ["slate", "石墨"],
      ];
      let curTheme = "bamboo";
      let sourceMode = false;
      container.innerHTML = `<div class="live-sandbox">
        <div class="sb-bar">
          <div class="sb-dots"><i></i><i></i><i></i><span class="sb-title">墨页 Moye 1.1.1 · 东方主题与即时排版预览</span></div>
          <div class="sb-tabs">
            <button type="button" class="sb-tab active" id="my-mode-btn">即时排版</button>
            <button type="button" class="sb-tab" id="my-pdf-btn">模拟导出 PDF</button>
          </div>
        </div>
        <div class="sb-body">
          <div class="my-themes">
            <span style="font-size:12.5px;color:var(--soft);">切换主题：</span>
            ${themes.map(([k, n]) => `<button type="button" class="my-chip ${k === curTheme ? "active" : ""}" data-mt="${k}">${n}</button>`).join("")}
          </div>
          <div class="my-paper" id="my-paper" data-mtheme="bamboo"></div>
        </div>
      </div>`;
      const paper = $("#my-paper", container);
      function renderPaper() {
        paper.dataset.mtheme = curTheme;
        if (sourceMode) {
          paper.innerHTML = `<pre style="margin:0;font:13px/1.7 var(--mono);white-space:pre-wrap;"># 山间晨雾 · 机器人运动学笔记\n\n> 墨页支持 **即时所见即所得排版**、KaTeX 数学公式与离线 PDF 导出。\n\n$$\n\\tau = M(q)\\ddot{q} + C(q, \\dot{q})\\dot{q} + g(q)\n$$</pre>`;
        } else {
          paper.innerHTML = `
            <h4>山间晨雾 · 机器人运动学笔记</h4>
            <p>墨页将 Markdown 写作回归安静与纯粹——无需账号、全程本地离线，支持五款东方护眼主题与高精度 PDF 排版导出。</p>
            <blockquote>提示：点击上方「青竹 / 暖笺 / 晴空 / 松夜 / 石墨」可即时感受五套阅读与写作配色。</blockquote>
            <div class="my-formula">τ = M(q) q̈ + C(q, q̇) q̇ + g(q)</div>`;
        }
      }
      $$(".my-chip", container).forEach((b) => {
        b.onclick = () => {
          curTheme = b.dataset.mt;
          $$(".my-chip", container).forEach((x) => x.classList.toggle("active", x === b));
          renderPaper();
        };
      });
      $("#my-mode-btn", container).onclick = (e) => {
        sourceMode = !sourceMode;
        e.target.textContent = sourceMode ? "源码模式" : "即时排版";
        renderPaper();
      };
      $("#my-pdf-btn", container).onclick = (e) => {
        const btn = e.target;
        btn.textContent = "正在排版 A4 PDF…";
        setTimeout(() => { btn.textContent = "✓ PDF 已就绪"; }, 650);
        setTimeout(() => { btn.textContent = "模拟导出 PDF"; }, 2200);
      };
      renderPaper();
    }
  };

  requestAnimationFrame(() => {
    mountWorldBackdrops();
    mountFxToggle();
    mountNatureCarousel();
    bindCardTilt();
    bindMagneticButtons();
    bindReveals();
  });
})();
