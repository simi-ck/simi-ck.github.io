// CleanDesk / simi-ck.github.io — Interactive Software Animations, Card 3D Tilt,
// Hero Ambient Particles, Live UI Preview Sandboxes & Nature Photography Gallery
(() => {
  "use strict";
  const $ = (s, b = document) => b.querySelector(s);
  const $$ = (s, b = document) => [...b.querySelectorAll(s)];
  const reduce = matchMedia("(prefers-reduced-motion: reduce)");

  // ---------------- 1. Reading Progress Ribbon ----------------
  const bar = document.createElement("div");
  bar.className = "scroll-progress";
  document.body.prepend(bar);
  function updateScrollBar() {
    const max = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
    bar.style.transform = `scaleX(${Math.min(1, Math.max(0, window.scrollY / max))})`;
  }
  window.addEventListener("scroll", updateScrollBar, { passive: true });
  window.addEventListener("resize", updateScrollBar, { passive: true });
  updateScrollBar();

  // ---------------- 2. Hero Ambient Firefly Canvas & Subtle Parallax ----------------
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
    const obs = new IntersectionObserver((entries) => {
      heroVisible = entries[0]?.isIntersecting ?? true;
    });
    obs.observe(hero);

    let tick = 0;
    function frame() {
      if (heroVisible && !document.hidden) {
        tick += 0.018;
        ctx.clearRect(0, 0, W, H);
        for (const p of pts) {
          p.x = (p.x + p.vx + 1) % 1;
          p.y = (p.y + p.vy + 1) % 1;
          const alpha = 0.22 + 0.58 * (0.5 + 0.5 * Math.sin(tick + p.phase));
          const px = p.x * W, py = p.y * H;
          ctx.beginPath();
          ctx.arc(px, py, p.r, 0, Math.PI * 2);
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
        const r = hero.getBoundingClientRect();
        const dx = (e.clientX - r.left) / r.width - 0.5;
        const dy = (e.clientY - r.top) / r.height - 0.5;
        scene.style.transform = `scale(1.04) translate3d(${(-dx * 14).toFixed(1)}px, ${(-dy * 8).toFixed(1)}px, 0)`;
      }, { passive: true });
      hero.addEventListener("pointerleave", () => {
        scene.style.transform = "";
      });
    }
  }

  // ---------------- 3. 3D Magnetic Tilt + Cursor Spotlight on Project Cards ----------------
  function bindCardTilt() {
    if (reduce.matches || matchMedia("(pointer: coarse)").matches) return;
    $$(".card").forEach((card) => {
      if (card.dataset.tiltBound) return;
      card.dataset.tiltBound = "1";
      card.addEventListener("pointermove", (e) => {
        const r = card.getBoundingClientRect();
        const x = e.clientX - r.left;
        const y = e.clientY - r.top;
        const rx = ((y / r.height) - 0.5) * -6.5;
        const ry = ((x / r.width) - 0.5) * 6.5;
        card.classList.add("tilting");
        card.style.setProperty("--mx", `${x.toFixed(1)}px`);
        card.style.setProperty("--my", `${y.toFixed(1)}px`);
        card.style.transform = `perspective(920px) rotateX(${rx.toFixed(2)}deg) rotateY(${ry.toFixed(2)}deg) translateY(-4px)`;
      });
      card.addEventListener("pointerleave", () => {
        card.classList.remove("tilting");
        card.style.transform = "";
      });
    });
  }

  // ---------------- 4. Scroll-Triggered Reveal Observer ----------------
  function bindReveals() {
    const items = $$(".card, .nature-card, .features > div, .scenic-interlude, .live-sandbox");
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

  // ---------------- 5. Interactive Nature Photography Gallery + Lightbox ----------------
  function mountNatureGallery() {
    const gallerySec = $("#gallery");
    const photos = window.SITE?.nature || [];
    if (!gallerySec || !photos.length) return;

    const interlude = $("#scenic-interlude");
    let heroIdx = 0;
    function renderInterlude() {
      if (!interlude) return;
      const p = photos[heroIdx % photos.length];
      interlude.innerHTML = `
        <img src="${p.src}" alt="${p.title}" loading="lazy" />
        <div class="scenic-caption">
          <div>
            <h3>${p.quote || p.title}</h3>
            <p>${p.title} · ${p.desc}</p>
          </div>
          <button type="button" class="button glass" id="btn-next-vista">换一处风景</button>
        </div>`;
      $("#btn-next-vista", interlude).onclick = () => {
        heroIdx = (heroIdx + 1) % photos.length;
        renderInterlude();
      };
    }
    renderInterlude();

    const filters = $("#nature-filters");
    const grid = $("#nature-grid");
    const cats = ["全部", ...new Set(photos.map((p) => p.category))];
    let curCat = "全部";

    filters.innerHTML = cats
      .map((c) => `<button type="button" aria-pressed="${c === "全部"}">${c}</button>`)
      .join("");

    // Lightbox dialog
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
          <button type="button" class="button glass" id="lb-auto" style="min-height:36px;padding:6px 14px;font-size:13px;">幻灯片播放</button>
          <span id="lb-idx" style="font:500 13px var(--mono);color:#9db2cf;"></span>
        </div>
      </div>`;
    document.body.append(dlg);

    let visibleList = photos.slice();
    let lbIndex = 0;
    let autoTimer = null;

    function showLightbox(i) {
      lbIndex = (i + visibleList.length) % visibleList.length;
      const p = visibleList[lbIndex];
      const img = $("#lb-img", dlg);
      img.style.opacity = "0.25";
      img.onload = () => { img.style.opacity = "1"; };
      img.src = p.src;
      img.alt = p.title;
      $("#lb-title", dlg).textContent = `${p.title} · ${p.category}`;
      $("#lb-desc", dlg).textContent = p.desc;
      $("#lb-idx", dlg).textContent = `${lbIndex + 1} / ${visibleList.length}`;
      if (!dlg.open) dlg.showModal();
    }
    function stopAuto() {
      clearInterval(autoTimer);
      autoTimer = null;
      $("#lb-auto", dlg).textContent = "幻灯片播放";
    }
    $("#lb-prev", dlg).onclick = () => showLightbox(lbIndex - 1);
    $("#lb-next", dlg).onclick = () => showLightbox(lbIndex + 1);
    $("#lb-close", dlg).onclick = () => { stopAuto(); dlg.close(); };
    $("#lb-auto", dlg).onclick = () => {
      if (autoTimer) { stopAuto(); return; }
      $("#lb-auto", dlg).textContent = "停止轮播";
      autoTimer = setInterval(() => showLightbox(lbIndex + 1), 3600);
    };
    dlg.addEventListener("close", stopAuto);
    dlg.addEventListener("click", (e) => {
      if (e.target === dlg) { stopAuto(); dlg.close(); }
    });
    document.addEventListener("keydown", (e) => {
      if (!dlg.open) return;
      if (e.key === "ArrowLeft") showLightbox(lbIndex - 1);
      else if (e.key === "ArrowRight") showLightbox(lbIndex + 1);
    });

    function renderGrid() {
      visibleList = curCat === "全部" ? photos : photos.filter((p) => p.category === curCat);
      $$("button", filters).forEach((b) => b.setAttribute("aria-pressed", String(b.textContent === curCat)));
      grid.innerHTML = visibleList
        .map((p, idx) => {
          const isWide = visibleList.length >= 5 && (idx === 0 || idx === 1);
          return `<figure class="nature-card ${isWide ? "wide" : ""}" data-nidx="${idx}" tabindex="0" role="button" aria-label="查看大图：${p.title}">
            <img src="${p.src}" alt="${p.title}" loading="lazy" />
            <span class="nature-tag">${p.category}</span>
            <figcaption class="nature-overlay">
              <div class="nature-title">${p.title}</div>
              <div class="nature-desc">${p.desc}</div>
            </figcaption>
          </figure>`;
        })
        .join("");
      $$(".nature-card", grid).forEach((el) => {
        const open = () => showLightbox(Number(el.dataset.nidx));
        el.onclick = open;
        el.onkeydown = (e) => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); open(); } };
      });
      bindReveals();
    }

    $$("button", filters).forEach((b) => {
      b.onclick = () => { curCat = b.textContent; renderGrid(); };
    });
    renderGrid();
  }

  // ---------------- 6. Interactive Live Software Preview Sandboxes (for detail page) ----------------
  window.mountInteractivePreview = function mountInteractivePreview(container, app) {
    if (!container || !app) return;

    if (app.id === "cleandesk") {
      container.innerHTML = `<div class="live-sandbox">
        <div class="sb-bar">
          <div class="sb-dots"><i></i><i></i><i></i><span class="sb-title">CleanDesk 1.1.0 · C++20 交互演示</span></div>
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

  // Run after main.js populates the DOM
  requestAnimationFrame(() => {
    mountNatureGallery();
    bindCardTilt();
    bindReveals();
  });
})();
