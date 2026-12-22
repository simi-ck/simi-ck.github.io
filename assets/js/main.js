(function () {
  "use strict";

  const SITE = window.SITE || { profile: {}, projects: [] };
  const P = SITE.profile || {};
  const PROJECTS = (SITE.projects || []).slice().sort((a, b) => {
    if (!!b.featured !== !!a.featured) return b.featured ? 1 : -1;
    return String(b.updated || "").localeCompare(String(a.updated || ""));
  });

  /* ---------------- 工具函数 ---------------- */
  const $ = (sel, root = document) => root.querySelector(sel);
  const esc = (s) =>
    String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&apos;" }[c]));

  const ICONS = {
    github:
      '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M12 .5a11.5 11.5 0 0 0-3.64 22.41c.58.1.79-.25.79-.56v-2c-3.2.7-3.88-1.37-3.88-1.37-.53-1.33-1.28-1.69-1.28-1.69-1.05-.72.08-.7.08-.7 1.16.08 1.77 1.19 1.77 1.19 1.03 1.77 2.7 1.26 3.36.96.1-.75.4-1.26.73-1.55-2.55-.29-5.24-1.28-5.24-5.68 0-1.26.45-2.28 1.19-3.09-.12-.29-.52-1.46.11-3.04 0 0 .97-.31 3.17 1.18a11 11 0 0 1 5.77 0c2.2-1.49 3.17-1.18 3.17-1.18.63 1.58.23 2.75.11 3.04.74.81 1.19 1.83 1.19 3.09 0 4.41-2.69 5.38-5.26 5.67.41.36.78 1.06.78 2.14v3.17c0 .31.21.67.8.56A11.5 11.5 0 0 0 12 .5Z"/></svg>',
    mail: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="2" y="4" width="20" height="16" rx="2"/><path d="m22 7-10 6L2 7"/></svg>',
    link: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M10 13a5 5 0 0 0 7.54.54l3-3a5 5 0 0 0-7.07-7.07l-1.72 1.71"/><path d="M14 11a5 5 0 0 0-7.54-.54l-3 3a5 5 0 0 0 7.07 7.07l1.71-1.71"/></svg>',
    download:
      '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><path d="m7 10 5 5 5-5"/><path d="M12 15V3"/></svg>',
    play: '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M8 5.14v13.72a1 1 0 0 0 1.5.86l11-6.86a1 1 0 0 0 0-1.72l-11-6.86A1 1 0 0 0 8 5.14Z"/></svg>',
    arrow: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12h14"/><path d="m12 5 7 7-7 7"/></svg>',
    back: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M19 12H5"/><path d="m12 19-7-7 7-7"/></svg>',
    external:
      '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M15 3h6v6"/><path d="M10 14 21 3"/><path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6"/></svg>',
    copy: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="9" y="9" width="13" height="13" rx="2"/><path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"/></svg>',
    chat: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"/></svg>',
    pin: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M20 10c0 6-8 12-8 12s-8-6-8-12a8 8 0 0 1 16 0Z"/><circle cx="12" cy="10" r="3"/></svg>',
    search:
      '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="11" cy="11" r="8"/><path d="m21 21-4.3-4.3"/></svg>'
  };
  const icon = (name) => ICONS[name] || ICONS.link;

  const STATUS = {
    active: { label: "活跃开发", cls: "s-active" },
    beta: { label: "Beta", cls: "s-beta" },
    stable: { label: "稳定版", cls: "s-stable" },
    archived: { label: "已归档", cls: "s-archived" }
  };
  const statusBadge = (s) => {
    const st = STATUS[s];
    return st ? `<span class="badge ${st.cls}">${st.label}</span>` : "";
  };

  const cover = (p, extra = "") => {
    const [c1, c2] = p.color || ["#6366f1", "#8b5cf6"];
    return `<div class="cover ${extra}" style="--c1:${esc(c1)};--c2:${esc(c2)}"><span class="cover-emoji">${esc(p.emoji || "📦")}</span></div>`;
  };

  const isExternal = (url) => /^https?:\/\//.test(url || "");
  const target = (url) => (isExternal(url) ? ' target="_blank" rel="noopener"' : "");

  /* ---------------- 主题切换 ---------------- */
  function currentTheme() {
    return document.documentElement.getAttribute("data-theme") || "light";
  }
  function setTheme(t) {
    document.documentElement.setAttribute("data-theme", t);
    localStorage.setItem("theme", t);
    const frame = document.querySelector("iframe.giscus-frame");
    if (frame) {
      frame.contentWindow.postMessage({ giscus: { setConfig: { theme: t === "dark" ? "dark" : "light" } } }, "https://giscus.app");
    }
  }
  function initTheme() {
    const btn = $("#theme-toggle");
    if (btn) btn.addEventListener("click", () => setTheme(currentTheme() === "dark" ? "light" : "dark"));
  }

  /* ---------------- 公共部分：导航 / 页脚 ---------------- */
  function initCommon() {
    document.querySelectorAll("[data-name]").forEach((el) => (el.textContent = P.name || ""));
    document.querySelectorAll("[data-footer-note]").forEach((el) => (el.textContent = P.footerNote || "Built with vibe coding ✨"));
    const year = $("#year");
    if (year) year.textContent = new Date().getFullYear();

    const menuBtn = $("#menu-toggle");
    const nav = $("#nav-links");
    if (menuBtn && nav) {
      menuBtn.addEventListener("click", () => nav.classList.toggle("open"));
      nav.addEventListener("click", (e) => {
        if (e.target.closest("a")) nav.classList.remove("open");
      });
    }

    const header = $(".site-header");
    const onScroll = () => header && header.classList.toggle("scrolled", window.scrollY > 8);
    window.addEventListener("scroll", onScroll, { passive: true });
    onScroll();
  }

  /* ---------------- Giscus 评论 ---------------- */
  function mountGiscus(container, term) {
    if (!container) return;
    const g = SITE.giscus || {};
    if (!g.enabled || !g.repo || !g.repoId || !g.categoryId) {
      container.innerHTML = `
        <div class="empty-comments">
          <div class="empty-icon">${icon("chat")}</div>
          <p>评论区尚未启用。站长在 <code>assets/js/data.js</code> 中配置 Giscus 后即可在这里留言。</p>
          ${P.discussions ? `<a class="btn btn-ghost" href="${esc(P.discussions)}" target="_blank" rel="noopener">${icon("github")} 前往 GitHub Discussions 交流</a>` : ""}
        </div>`;
      return;
    }
    const s = document.createElement("script");
    s.src = "https://giscus.app/client.js";
    const attrs = {
      "data-repo": g.repo,
      "data-repo-id": g.repoId,
      "data-category": g.category,
      "data-category-id": g.categoryId,
      "data-mapping": "specific",
      "data-term": term,
      "data-strict": "1",
      "data-reactions-enabled": "1",
      "data-emit-metadata": "0",
      "data-input-position": "top",
      "data-theme": currentTheme() === "dark" ? "dark" : "light",
      "data-lang": g.lang || "zh-CN",
      "data-loading": "lazy"
    };
    Object.entries(attrs).forEach(([k, v]) => s.setAttribute(k, v));
    s.crossOrigin = "anonymous";
    s.async = true;
    container.appendChild(s);
  }

  /* ---------------- 首页 ---------------- */
  function projectCard(p, i) {
    const actions = [
      `<a class="btn btn-sm btn-primary" href="project.html?id=${encodeURIComponent(p.id)}">详情 ${icon("arrow")}</a>`,
      p.demo ? `<a class="btn btn-sm btn-ghost" href="${esc(p.demo)}"${target(p.demo)}>${icon("play")} Demo</a>` : "",
      p.download ? `<a class="btn btn-sm btn-ghost" href="${esc(p.download)}"${target(p.download)}>${icon("download")} 下载</a>` : ""
    ].join("");
    return `
      <article class="card project-card" style="--i:${i}">
        <a class="card-cover-link" href="project.html?id=${encodeURIComponent(p.id)}" aria-label="${esc(p.name)}">${cover(p)}</a>
        <div class="card-body">
          <div class="card-meta">
            ${statusBadge(p.status)}
            ${p.featured ? '<span class="badge s-featured">★ 推荐</span>' : ""}
            ${p.version ? `<span class="muted mono">${esc(p.version)}</span>` : ""}
          </div>
          <h3 class="card-title"><a href="project.html?id=${encodeURIComponent(p.id)}">${esc(p.name)}</a></h3>
          <p class="card-desc">${esc(p.summary)}</p>
          <div class="tags">${(p.tags || []).map((t) => `<span class="tag">${esc(t)}</span>`).join("")}</div>
        </div>
        <div class="card-actions">${actions}</div>
      </article>`;
  }

  function renderIndex() {
    if (!$("#hero")) return;
    document.title = `${P.name} · ${P.title || "Projects"}`;

    // Hero
    const demos = PROJECTS.filter((p) => p.demo);
    const techSet = new Set(PROJECTS.flatMap((p) => p.tech || []));
    const gh = (P.links || []).find((l) => l.icon === "github");
    $("#hero").innerHTML = `
      <div class="container hero-grid">
        <div class="hero-text">
          <div class="hero-id">
            <div class="avatar-wrap"><img class="avatar" src="${esc(P.avatar)}" alt="${esc(P.name)}" width="72" height="72" /></div>
            ${P.status ? `<span class="status-pill"><i class="pulse"></i>${esc(P.status)}</span>` : ""}
          </div>
          <p class="eyebrow">Hello, I'm</p>
          <h1 class="hero-title"><span class="gradient-text">${esc(P.name)}</span></h1>
          <p class="hero-role"><span class="role-prefix">&gt;</span> <span id="typed" class="typed"></span><span class="caret"></span></p>
          <p class="hero-tagline">${esc(P.tagline)}</p>
          <div class="hero-actions">
            <a class="btn btn-primary btn-lg" href="#projects">浏览项目 ${icon("arrow")}</a>
            ${gh ? `<a class="btn btn-ghost btn-lg" href="${esc(gh.url)}" target="_blank" rel="noopener">${icon("github")} ${esc(P.handle || "GitHub")}</a>` : ""}
          </div>
          <dl class="stats">
            <div><dd data-count="${PROJECTS.length}">0</dd><dt>软件项目</dt></div>
            <div><dd data-count="${demos.length}">0</dd><dt>在线 Demo</dt></div>
            <div><dd data-count="${techSet.size}">0</dd><dt>技术栈</dt></div>
          </dl>
        </div>
        ${(P.terminal || []).length ? `
        <div class="terminal" aria-label="terminal">
          <div class="term-bar"><i></i><i></i><i></i><span>${esc(P.handle || "me")}@earth: ~</span></div>
          <div class="term-body">${renderTerminal(P.terminal)}</div>
        </div>` : ""}
      </div>
      <a class="scroll-hint" href="#about" aria-label="向下滚动"><span></span></a>`;
    typewriter($("#typed"), P.roles && P.roles.length ? P.roles : [P.title || ""]);
    countUp();

    // About
    $("#about-content").innerHTML = `
      <div class="about-text reveal">
        ${(P.about || []).map((t) => `<p>${esc(t)}</p>`).join("")}
        ${P.location ? `<p class="muted inline-icon">${icon("pin")} ${esc(P.location)}</p>` : ""}
        <h3 class="sub-title">技能 & 工具</h3>
        <div class="tags">${(P.skills || []).map((s) => `<span class="tag tag-lg">${esc(s)}</span>`).join("")}</div>
      </div>
      ${(P.meters || []).length ? `
      <div class="about-side card reveal">
        <h3>🤖 人类状态监测</h3>
        ${P.meters.map((m, i) => `
          <div class="meter" style="--i:${i}">
            <div class="meter-head"><span>${esc(m.label)}</span><b class="mono">${Number(m.value) || 0}%</b></div>
            <div class="meter-bar"><i style="--w:${Math.max(0, Math.min(100, Number(m.value) || 0))}%"></i></div>
            ${m.note ? `<p class="meter-note">${esc(m.note)}</p>` : ""}
          </div>`).join("")}
      </div>` : ""}`;

    // Projects with search & tag filter
    const allTags = ["全部", ...new Set(PROJECTS.flatMap((p) => p.tags || []))];
    const state = { tag: "全部", q: "" };
    $("#project-tags").innerHTML = allTags
      .map((t) => `<button class="chip${t === state.tag ? " active" : ""}" data-tag="${esc(t)}">${esc(t)}</button>`)
      .join("");

    const grid = $("#project-grid");
    const draw = () => {
      const q = state.q.trim().toLowerCase();
      const list = PROJECTS.filter((p) => {
        const okTag = state.tag === "全部" || (p.tags || []).includes(state.tag);
        const hay = [p.name, p.summary, ...(p.tags || []), ...(p.tech || [])].join(" ").toLowerCase();
        return okTag && (!q || hay.includes(q));
      });
      grid.innerHTML = list.length
        ? list.map(projectCard).join("")
        : `<p class="empty">没有找到匹配的项目 🤔</p>`;
    };
    $("#project-tags").addEventListener("click", (e) => {
      const b = e.target.closest(".chip");
      if (!b) return;
      state.tag = b.dataset.tag;
      document.querySelectorAll("#project-tags .chip").forEach((c) => c.classList.toggle("active", c === b));
      draw();
    });
    $("#project-search").addEventListener("input", (e) => {
      state.q = e.target.value;
      draw();
    });
    draw();

    // Demos
    $("#demo-grid").innerHTML = demos.length
      ? demos
          .map(
            (p, i) => `
        <a class="card demo-card" href="${esc(p.demo)}"${target(p.demo)} style="--i:${i}">
          ${cover(p, "cover-demo")}
          <div class="demo-overlay"><span class="play-btn">${icon("play")}</span></div>
          <div class="card-body">
            <h3 class="card-title">${esc(p.name)}</h3>
            <p class="card-desc">${esc(p.summary)}</p>
            <span class="link-more">在线体验 ${icon("arrow")}</span>
          </div>
        </a>`
          )
          .join("")
      : `<p class="empty">暂无在线 Demo</p>`;

    // Contact
    $("#contact-links").innerHTML = (P.links || [])
      .map((l) => `<a class="btn btn-ghost" href="${esc(l.url)}"${target(l.url)}>${icon(l.icon)} ${esc(l.label)}</a>`)
      .join("") +
      (P.discussions ? `<a class="btn btn-primary" href="${esc(P.discussions)}" target="_blank" rel="noopener">${icon("chat")} 讨论区</a>` : "");

    mountGiscus($("#guestbook"), "guestbook");
  }

  /* ---------------- 项目详情页 ---------------- */
  function renderProject() {
    const root = $("#project");
    if (!root) return;
    const id = new URLSearchParams(location.search).get("id");
    const p = PROJECTS.find((x) => x.id === id);

    if (!p) {
      document.title = `项目不存在 · ${P.name}`;
      root.innerHTML = `
        <div class="container narrow notfound">
          <div class="big-emoji">🔍</div>
          <h1>没有找到这个项目</h1>
          <p class="muted">可能已被移除，或者链接有误。</p>
          <a class="btn btn-primary" href="index.html#projects">${icon("back")} 返回项目列表</a>
        </div>`;
      return;
    }

    document.title = `${p.name} · ${P.name}`;
    const meta = document.querySelector('meta[name="description"]');
    if (meta) meta.setAttribute("content", p.summary || "");

    const actions = [
      p.demo ? `<a class="btn btn-primary" href="${esc(p.demo)}"${target(p.demo)}>${icon("play")} 在线 Demo</a>` : "",
      p.download ? `<a class="btn btn-primary" href="${esc(p.download)}"${target(p.download)}>${icon("download")} 下载</a>` : "",
      p.repo ? `<a class="btn btn-ghost" href="${esc(p.repo)}" target="_blank" rel="noopener">${icon("github")} 源码</a>` : "",
      p.repo ? `<a class="btn btn-ghost" href="${esc(p.repo.replace(/\/$/, ""))}/issues" target="_blank" rel="noopener">${icon("chat")} 反馈问题</a>` : ""
    ].join("");

    root.innerHTML = `
      <div class="container narrow">
        <a class="back-link" href="index.html#projects">${icon("back")} 所有项目</a>
        <header class="project-header">
          ${cover(p, "cover-lg")}
          <div class="project-head-text">
            <div class="card-meta">
              ${statusBadge(p.status)}
              ${p.version ? `<span class="badge s-version mono">${esc(p.version)}</span>` : ""}
              ${p.updated ? `<span class="muted">更新于 ${esc(p.updated)}</span>` : ""}
            </div>
            <h1>${esc(p.name)}</h1>
            <p class="lead">${esc(p.summary)}</p>
            <div class="tags">${(p.tags || []).map((t) => `<span class="tag">${esc(t)}</span>`).join("")}</div>
          </div>
        </header>
        <div class="project-actions">${actions}</div>

        ${p.install ? `
        <section class="block">
          <h2>安装</h2>
          <div class="codebox">
            <code>${esc(p.install)}</code>
            <button class="copy-btn" data-copy="${esc(p.install)}" title="复制">${icon("copy")}<span>复制</span></button>
          </div>
        </section>` : ""}

        ${(p.description || []).length ? `
        <section class="block">
          <h2>介绍</h2>
          ${p.description.map((t) => `<p>${esc(t)}</p>`).join("")}
        </section>` : ""}

        ${(p.features || []).length ? `
        <section class="block">
          <h2>功能特性</h2>
          <ul class="feature-list">${p.features.map((f) => `<li>${esc(f)}</li>`).join("")}</ul>
        </section>` : ""}

        ${(p.tech || []).length ? `
        <section class="block">
          <h2>技术栈</h2>
          <div class="tags">${p.tech.map((t) => `<span class="tag tag-lg">${esc(t)}</span>`).join("")}</div>
        </section>` : ""}

        ${p.demo ? `
        <section class="block">
          <div class="block-head">
            <h2>Demo 预览</h2>
            <a class="btn btn-sm btn-ghost" href="${esc(p.demo)}"${target(p.demo)}>${icon("external")} 全屏打开</a>
          </div>
          <div class="demo-frame"><iframe src="${esc(p.demo)}" title="${esc(p.name)} demo" loading="lazy"></iframe></div>
        </section>` : ""}

        ${(p.changelog || []).length ? `
        <section class="block">
          <h2>更新日志</h2>
          <ol class="timeline">
            ${p.changelog.map((c) => `
              <li><div class="tl-head"><span class="mono">${esc(c.version)}</span><span class="muted">${esc(c.date)}</span></div><p>${esc(c.notes)}</p></li>`).join("")}
          </ol>
        </section>` : ""}

        <section class="block">
          <h2>交流讨论</h2>
          <div id="comments" class="comments"></div>
        </section>
      </div>`;

    root.addEventListener("click", async (e) => {
      const b = e.target.closest(".copy-btn");
      if (!b) return;
      try {
        await navigator.clipboard.writeText(b.dataset.copy);
        b.querySelector("span").textContent = "已复制";
      } catch {
        b.querySelector("span").textContent = "复制失败";
      }
      setTimeout(() => (b.querySelector("span").textContent = "复制"), 1500);
    });

    mountGiscus($("#comments"), `project:${p.id}`);
  }

  /* ---------------- 视觉效果 ---------------- */
  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  function renderTerminal(lines) {
    const prompt = '<span class="t-prompt">➜</span> <span class="t-path">~</span> ';
    const out = lines.map((raw, i) => {
      let html;
      if (raw.startsWith("$ ")) {
        html = prompt + `<span class="t-cmd">${esc(raw.slice(2))}</span>`;
      } else if (raw.trim().startsWith("#")) {
        html = `<span class="t-comment">${esc(raw)}</span>`;
      } else {
        const hashAt = raw.indexOf("#");
        const body = hashAt >= 0 ? raw.slice(0, hashAt) : raw;
        const comment = hashAt >= 0 ? `<span class="t-comment">${esc(raw.slice(hashAt))}</span>` : "";
        const m = body.match(/^([\w.-]+):(\s*)(.*)$/);
        html = (m ? `<span class="t-key">${esc(m[1])}</span>:${m[2]}<span class="t-val">${esc(m[3])}</span>` : esc(body)) + comment;
      }
      return `<div class="t-line" style="--d:${i}">${html || "&nbsp;"}</div>`;
    });
    out.push(`<div class="t-line" style="--d:${lines.length}">${prompt}<span class="t-cursor"></span></div>`);
    return out.join("");
  }

  function typewriter(el, words) {
    if (!el || !words.length) return;
    if (reduceMotion) { el.textContent = words[0]; return; }
    let w = 0, i = 0, deleting = false;
    (function tick() {
      const word = words[w];
      i += deleting ? -1 : 1;
      el.textContent = word.slice(0, i);
      let delay = deleting ? 45 : 110;
      if (!deleting && i >= word.length) { delay = 1800; deleting = true; }
      else if (deleting && i <= 0) { deleting = false; w = (w + 1) % words.length; delay = 350; }
      setTimeout(tick, delay);
    })();
  }

  function countUp() {
    document.querySelectorAll("[data-count]").forEach((el) => {
      const target = +el.dataset.count;
      if (reduceMotion || !target) { el.textContent = target; return; }
      const start = performance.now(), dur = 1200;
      const step = (now) => {
        const t = Math.min(1, (now - start) / dur);
        el.textContent = Math.round(target * (1 - Math.pow(1 - t, 3)));
        if (t < 1) requestAnimationFrame(step);
      };
      requestAnimationFrame(step);
    });
  }

  function initReveal() {
    const els = document.querySelectorAll(".reveal");
    if (!("IntersectionObserver" in window) || reduceMotion) {
      els.forEach((el) => el.classList.add("visible"));
      return;
    }
    const io = new IntersectionObserver((entries) => {
      entries.forEach((e) => {
        if (e.isIntersecting) { e.target.classList.add("visible"); io.unobserve(e.target); }
      });
    }, { threshold: 0.12, rootMargin: "0px 0px -40px 0px" });
    els.forEach((el) => io.observe(el));
  }

  function initSpotlight() {
    document.addEventListener("pointermove", (e) => {
      const card = e.target.closest && e.target.closest(".card, .terminal");
      if (!card) return;
      const r = card.getBoundingClientRect();
      card.style.setProperty("--mx", `${e.clientX - r.left}px`);
      card.style.setProperty("--my", `${e.clientY - r.top}px`);
    }, { passive: true });
  }

  function initActiveNav() {
    const links = [...document.querySelectorAll('#nav-links a[href^="#"]')];
    if (!links.length || !("IntersectionObserver" in window)) return;
    const map = new Map(links.map((a) => [a.getAttribute("href").slice(1), a]));
    const io = new IntersectionObserver((entries) => {
      entries.forEach((e) => {
        if (e.isIntersecting) {
          links.forEach((a) => a.classList.remove("active"));
          const a = map.get(e.target.id);
          if (a) a.classList.add("active");
        }
      });
    }, { rootMargin: "-45% 0px -50% 0px" });
    map.forEach((_, id) => { const s = document.getElementById(id); if (s) io.observe(s); });
  }

  /* ---------------- 启动 ---------------- */
  document.addEventListener("DOMContentLoaded", () => {
    initTheme();
    initCommon();
    renderIndex();
    renderProject();
    initReveal();
    initSpotlight();
    initActiveNav();
  });
})();
