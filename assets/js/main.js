(() => {
  "use strict";
  const $ = (selector, base = document) => base.querySelector(selector);
  const $$ = (selector, base = document) => [...base.querySelectorAll(selector)];
  const site = window.SITE;
  const { profile, software, repo } = site;
  const home = !!$("#hero");
  const page = home ? "" : "./";
  const appearance = window.Appearance;
  const external = 'target="_blank" rel="noopener noreferrer"';
  const appIcon = (app) =>
    `<img class="app-icon" width="40" height="40" src="assets/img/projects/${app.id}.${app.id === "r1" ? "png" : "svg"}" alt="">`;
  const clock = (seconds) =>
    `${String(Math.floor(seconds / 60)).padStart(2, "0")}:${String(Math.floor(seconds % 60)).padStart(2, "0")}`;
  const detailUrl = (app) => `project.html?id=${app.id}`;

  const issueUrl = (app) =>
    app
      ? `${repo}/issues/new?title=${encodeURIComponent("[" + app.name + " " + app.version + "] ")}`
      : repo + "/issues";
  let toastTimer;
  function message(text) {
    const toast = $("#toast");
    toast.textContent = text;
    toast.classList.add("on");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => toast.classList.remove("on"), 2500);
  }

  function navigation() {
    const nav = [
      ["hero", "首页"],
      ["about", "关于我"],
      ["projects", "软件项目"],
      ["demos", "使用演示"],
      ["news", "前沿成果"],
      ["gallery", "自然视界"],
      ["downloads", "下载统计"],
    ];
    $("#header").innerHTML = `<nav class="wrap nav" aria-label="主导航">
      <a class="brand" href="${page}#top" aria-label="simi-ck 首页"><img src="assets/img/favicon.svg?v=20261223" width="36" height="34" alt="">${profile.handle}</a>
      <div class="links" id="links">${nav.map(([id, title]) => `<a data-section="${id}" href="${page}#${id}">${title}</a>`).join("")}</div>
      <div class="nav-tools">
        <button id="season-toggle" type="button" aria-haspopup="dialog" aria-controls="season-panel" aria-label="节日主题"></button>
        <button id="theme-toggle" class="icon-button" type="button"></button>
        <a href="#contact" class="coffee-link" data-section="contact" aria-label="请我喝咖啡">${icon("coffee")}<span>请我喝咖啡</span></a>
        <button class="icon-button hamburger" type="button" id="menu-toggle" aria-controls="links" aria-expanded="false" aria-label="展开导航">${icon("menu")}</button>
      </div></nav>`;
    const root = document.documentElement;
    const themeButton = $("#theme-toggle");
    function showTheme() {
      const dark = root.dataset.theme === "dark";
      themeButton.innerHTML = icon(dark ? "sun" : "moon");
      themeButton.title = dark ? "切换到浅色模式" : "切换到深色模式";
      themeButton.setAttribute("aria-label", themeButton.title);
    }
    showTheme();
    themeButton.onclick = () => {
      root.dataset.theme = root.dataset.theme === "dark" ? "light" : "dark";
      try {
        localStorage.setItem("theme", root.dataset.theme);
      } catch {}
      showTheme();
    };
    const menu = $("#menu-toggle");
    function openMenu(open) {
      $("#links").classList.toggle("open", open);
      menu.setAttribute("aria-expanded", String(open));
      menu.setAttribute("aria-label", open ? "收起导航" : "展开导航");
      menu.innerHTML = icon(open ? "close" : "menu");
    }
    menu.onclick = () => openMenu(menu.getAttribute("aria-expanded") !== "true");
    document.addEventListener("click", (e) => {
      if (!e.composedPath().includes(menu) && menu.getAttribute("aria-expanded") === "true") openMenu(false);
    });
    document.addEventListener("keydown", (e) => {
      if (e.key === "Escape" && menu.getAttribute("aria-expanded") === "true") {
        openMenu(false);
        menu.focus();
      }
    });
    $("#header").addEventListener("focusout", (e) => {
      if (
        e.relatedTarget &&
        !$("#header").contains(e.relatedTarget) &&
        menu.getAttribute("aria-expanded") === "true"
      )
        openMenu(false);
    });
    const anchors = $$("[data-section]");
    let current;
    function update() {
      const atEnd = window.scrollY + innerHeight >= document.documentElement.scrollHeight - 4;
      const visible = anchors.filter((a) => {
        const target = document.getElementById(a.dataset.section);
        return (
          (home || a.dataset.section === "contact") &&
          target && !target.hidden && target.getBoundingClientRect().top <= 120
        );
      });
      let active = visible.at(-1)?.dataset.section || (home ? "hero" : "projects");
      if (atEnd) active = "contact";
      if (active === current) return;
      anchors.forEach((a) => {
        if (a.dataset.section === active) a.setAttribute("aria-current", "location");
        else a.removeAttribute("aria-current");
      });
      current = active;
    }
    window.addEventListener("scroll", update, { passive: true });
    window.addEventListener("resize", update);
    update();
  }

  function support(app) {
    const methods = { wechat: "微信", alipay: "支付宝" };
    $("#contact").innerHTML = `<div class="support">
      <img class="scene" loading="lazy" fetchpriority="low" src="${appearance.rooftop}" width="2134" height="737" alt="">
      <div class="wrap support-inner">
        <h2 id="contact-title">交流与支持<span class="pixel">${pixel("heart")}</span></h2>
        <p>如果这些工具帮你省下了时间，欢迎请我喝杯咖啡。</p>
        <div class="actions">
          ${Object.entries(methods)
            .map(
              ([id, label]) =>
                `<button class="button pay-${id}" data-pay="${id}" aria-haspopup="dialog">${icon(id)}${label}打赏</button>`,
            )
            .join("")}
        </div>
        <a class="feedback" href="${issueUrl(app)}" ${external}>${icon("github")}${app ? "在 GitHub 反馈这个项目" : "有问题或建议？来 GitHub 交流"} ${icon("out")}</a>
      </div>
    </div>
    <div class="bottom"><div class="wrap footer-line"><span>© ${new Date().getFullYear()} ${profile.name}</span><span>${profile.footerNote}</span><a href="#top">回到顶部 ${icon("up")}</a></div></div>`;

    const dialog = document.createElement("dialog");
    dialog.className = "donate";
    dialog.setAttribute("aria-labelledby", "thanks");
    dialog.innerHTML = `<button class="icon-button dismiss" aria-label="关闭收款码" autofocus>${icon("close")}</button>
      <h2 id="thanks">谢谢你请我喝咖啡</h2>
      <div class="methods" role="group" aria-label="选择支付方式">
        ${Object.entries(methods)
          .map(
            ([id, label]) =>
              `<button data-method="${id}" aria-pressed="false">${icon(id)}${label}${id === "wechat" ? "支付" : ""}</button>`,
          )
          .join("")}
      </div>
      <div class="qr"><img alt="" id="code" decoding="sync"></div>
      <p id="pay-hint" aria-live="polite"></p>
      <div class="receipt-actions"><a class="text-link" id="original" ${external}>${icon("expand")}查看原图</a>
      <a class="text-link" id="save-code">${icon("download")}保存收款码</a></div>`;
    document.body.append(dialog);
    const img = $("#code");
    const switchTo = (id) => {
      const label = methods[id];
      const source = `assets/img/support/${id}.png`;
      $$("[data-method]").forEach((button) =>
        button.setAttribute("aria-pressed", String(button.dataset.method === id)),
      );
      dialog.dataset.active = id;
      img.style.visibility = "hidden";
      img.onload = () => {
        img.style.visibility = "visible";
      };
      img.onerror = () => {
        $("#pay-hint").textContent = "图片加载失败，请重试或查看原图。";
      };
      img.alt = label + "收款码";
      img.src = source;
      const payee = id === "wechat" ? "simi" : "Simi";
      $("#pay-hint").textContent = `打开${label}扫一扫，确认收款人为 ${payee}（*坤）`;
      $("#original").href = source;
      $("#save-code").href = source;
      $("#save-code").download = `simi-ck-${id}.png`;
    };
    $$("[data-pay]").forEach(
      (button) =>
        (button.onclick = () => {
          $("video")?.pause();
          switchTo(button.dataset.pay);
          dialog.showModal();
        }),
    );
    $$("[data-method]").forEach(
      (button) =>
        (button.onclick = () => {
          if (dialog.dataset.active !== button.dataset.method) switchTo(button.dataset.method);
        }),
    );
    $(".dismiss", dialog).onclick = () => dialog.close();
    dialog.addEventListener("click", (e) => {
      const r = dialog.getBoundingClientRect();
      if (
        e.target === dialog &&
        (e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom)
      )
        dialog.close();
    });
  }

  // 插画随读者翻页，不自动切换，便于阅读。键盘、触屏均可操作。
  function bindStories(stories) {
    const frame = $(".stories");
    if (!stories.length) {
      frame.hidden = true;
      return;
    }
    const [prev, next] = $$("button", frame);
    const count = $(".story-count", frame);
    const caption = $(".story-caption", frame);
    const images = stories.map((story) => {
      const img = new Image();
      img.alt = story.alt;
      img.loading = "lazy";
      if (story.position) img.style.objectPosition = story.position;
      img.src = story.image;
      $(".story-art", frame).append(img);
      return img;
    });
    let current = 0;
    function show(index) {
      current = (index + stories.length) % stories.length;
      const story = stories[current];
      images.forEach((img, i) => {
        img.classList.toggle("current", i === current);
        img.setAttribute("aria-hidden", i !== current);
      });
      const number = (n) => String(n).padStart(2, "0");
      count.textContent = `${number(current + 1)} / ${number(stories.length)}`;
      caption.innerHTML = `<h3>${story.title}</h3><p>${story.caption}</p>`;
    }
    show(0);
    if (stories.length < 2) {
      $(".story-controls", frame).hidden = count.hidden = true;
      return;
    }
    prev.onclick = () => show(current - 1);
    next.onclick = () => show(current + 1);
    frame.addEventListener("keydown", (event) => {
      if (event.key !== "ArrowLeft" && event.key !== "ArrowRight") return;
      event.preventDefault();
      show(current + (event.key === "ArrowLeft" ? -1 : 1));
    });
    let start;
    frame.addEventListener("touchstart", (event) => {
      start = event.touches.length === 1 ? event.touches[0] : null;
    }, { passive: true });
    frame.addEventListener("touchend", (event) => {
      if (!start || event.touches.length) return;
      const end = event.changedTouches[0];
      const dx = end.clientX - start.clientX;
      const dy = end.clientY - start.clientY;
      if (Math.abs(dx) > Math.max(42, Math.abs(dy) * 1.4)) show(current + (dx < 0 ? 1 : -1));
      start = null;
    });
  }

  function about() {
    $("#profile-link").href = site.github;
    $("#status").textContent = profile.status;
    $("#tagline").textContent = profile.tagline;
    const github = $("#bio-github");
    github.href = site.github;
    github.innerHTML = `${icon("github")} @${profile.handle} ${icon("out")}`;
    $("#bio").innerHTML =
      `<p class="bio-hello">你好，我是 <strong>${profile.name}</strong><span class="cursor" aria-hidden="true"></span></p>` +
      profile.about.map((p) => `<p>${p}</p>`).join("");
    $(".skills").innerHTML = profile.skills
      .map(({ name, icon: symbol, items }) =>
        `<div><dt>${icon(symbol)}${name}</dt><dd>${items.map((item) => `<span>${item}</span>`).join("")}</dd></div>`)
      .join("");
    $("#all-apps").innerHTML = `全部 ${software.length} 款 ${icon("next")}`;
    $(".featured-links").innerHTML = profile.featured
      .map(([id, caption]) => {
        const app = software.find((item) => item.id === id);
        return app ? `<a href="${detailUrl(app)}">${appIcon(app)}<span>${app.name}<small>${caption}</small></span>${icon("next")}</a>` : "";
      })
      .join("");
    $(".principles").innerHTML = profile.principles
      .map(([art, title, text]) =>
        `<li><span class="pixel">${pixel(art)}</span><div><h3>${title}</h3><p>${text}</p></div></li>`)
      .join("");
    bindStories(profile.stories);

    const role = $("#role");
    let i = 0;
    role.textContent = profile.roles[i];
    const nextRole = () => {
      if (
        !appearance.motion ||
        document.hidden ||
        $("dialog[open]") ||
        !role.getBoundingClientRect().width ||
        role.getBoundingClientRect().bottom < 0
      )
        return;
      i = (i + 1) % profile.roles.length;
      role.textContent = profile.roles[i];
      role.animate?.(
        [
          { opacity: 0, transform: "translateY(3px)" },
          { opacity: 1, transform: "none" },
        ],
        { duration: 270 },
      );
    };
    setInterval(nextRole, 5500);
  }

  // 每页只创建一个播放器，点击封面、播放键或章节后才请求 MP4。
  function player(container, list) {
    container.innerHTML = `<div class="screen">
        <video playsinline preload="none" width="1440" height="984" controls></video>
        <button type="button" class="start-video">${icon("play")}</button>
        <div class="media-error" hidden>视频未加载。<button type="button" class="text-link">重试</button><a class="text-link" download>下载演示视频</a></div>
      </div>
      <div class="caption" aria-live="polite" aria-atomic="true"><span></span><p></p></div>
      <div class="playlist" role="group" aria-label="视频与章节">
        ${list
          .map(
            (app, i) => `<div class="episode">
          <button type="button" class="episode-title" data-index="${i}" aria-controls="chapters-${app.id}" aria-expanded="false">
            ${appIcon(app)}<span><strong>${app.name}</strong><small>${app.demo.label}</small></span>
            <time>${clock(Math.round(app.demo.duration))}</time>${icon("play")}
          </button>
          <div class="chapters" id="chapters-${app.id}" hidden>
            ${app.demo.steps.map(([time, title]) => `<button class="chapter" data-time="${time}"><time>${clock(time)}</time>${title}</button>`).join("")}
            <p>${app.demo.detail}</p>
          </div>
        </div>`,
          )
          .join("")}
      </div>`;
    const screen = $(".screen", container);
    const video = $("video", screen);
    const start = $(".start-video", screen);
    const error = $(".media-error", screen);
    const episodes = $$(".episode", container);
    let current;
    let chapters = [];
    let highlighted = -1;
    const captions = video.addTextTrack("captions", "中文操作说明", "zh-CN");
    captions.mode = "hidden";
    let file;
    function highlight(t) {
      const target = chapters.filter((b) => Number(b.dataset.time) <= t + 0.01).length - 1;
      if (target === highlighted) return;
      chapters[highlighted]?.removeAttribute("aria-current");
      chapters[target]?.setAttribute("aria-current", "step");
      highlighted = target;
      if (target >= 0 && current) {
        $(".caption span", container).textContent =
          `${String(target + 1).padStart(2, "0")} / ${String(chapters.length).padStart(2, "0")}`;
        $(".caption p", container).textContent = current.demo.steps[target][2];
      }
    }
    function select(app) {
      if (current === app) return;
      if (current) {
        video.pause();
        video.removeAttribute("src");
        video.load();
      }
      current = app;
      chapters[highlighted]?.removeAttribute("aria-current");
      highlighted = -1;
      episodes.forEach((row, index) => {
        const active = list[index] === app;
        row.classList.toggle("selected", active);
        $(".episode-title", row).setAttribute("aria-expanded", String(active));
        $(".chapters", row).hidden = !active;
        if (active) chapters = $$(".chapter", row);
      });
      const revision = app.demo.version ? `?v=${app.demo.version}` : "";
      file = `assets/demos/${app.id}.mp4${revision}`;
      if (window.VTTCue) {
        for (const cue of [...(captions.cues || [])]) captions.removeCue(cue);
        app.demo.steps.forEach(([time, , description], index, steps) => {
          const end = steps[index + 1]?.[0] ?? app.demo.duration;
          captions.addCue(new VTTCue(time, end, description));
        });
      }
      video.poster = `assets/demos/${app.id}.webp${revision}`;
      video.setAttribute("aria-label", app.name + " · " + app.demo.label);
      video.setAttribute("aria-describedby", "chapters-" + app.id);
      start.setAttribute("aria-label", "播放 " + app.name + " 演示");
      $("a", error).href = file;
      video.controls = false;
      error.hidden = true;
      start.hidden = false;
      highlight(0);
    }
    function play(time) {
      if (!video.getAttribute("src")) video.src = file;
      video.controls = true;
      start.hidden = true;
      error.hidden = true;
      if (time != null) {
        video.currentTime = time;
        highlight(time);
      }
      video.play().catch((e) => {
        if (e.name === "AbortError") return;
        if (!video.error) {
          start.hidden = false;
          video.controls = false;
        }
      });
    }
    const reveal = () =>
      screen.scrollIntoView({
        block: matchMedia("(max-width:850px)").matches ? "start" : "center",
        behavior: !appearance.motion ? "instant" : "smooth",
      });
    start.onclick = () => {
      play();
      video.focus({ preventScroll: true });
    };
    $("button", error).onclick = () => {
      video.src = file;
      play();
    };
    video.addEventListener("error", () => {
      if (!video.getAttribute("src")) return;
      video.controls = false;
      start.hidden = true;
      error.hidden = false;
    });
    video.addEventListener("timeupdate", () => highlight(video.currentTime));
    video.addEventListener("ended", () => {
      start.hidden = false;
      video.controls = false;
    });
    video.addEventListener("play", () => {
      start.hidden = true;
      video.controls = true;
    });
    $$(".episode-title", container).forEach(
      (button) =>
        (button.onclick = () => {
          const app = list[Number(button.dataset.index)];
          if (current !== app) select(app);
          play(0);
          if (matchMedia("(max-width: 850px)").matches) reveal();
        }),
    );
    $$(".chapter", container).forEach(
      (button) =>
        (button.onclick = () => {
          play(Number(button.dataset.time));
          if (screen.getBoundingClientRect().top < 0) reveal();
        }),
    );
    select(list[0]);
    return (app) => {
      select(app);
      play(0);
      video.focus({ preventScroll: true });
      reveal();
    };
  }

  function projects(watch) {
    const grid = $("#project-grid");
    const filters = $("#filters");
    const search = $("#project-search");
    const all = "全部";
    const labels = [all, ...new Set(software.map((app) => app.category))];
    let category = all;
    filters.innerHTML = labels
      .map((x) => `<button type="button" aria-pressed="false">${x}</button>`)
      .join("");
    grid.innerHTML = software
      .map(
        (app) => `<article class="card" data-app="${app.id}">
      <div class="cover-wrap">
        ${
          app.demo
            ? `<button class="cover" data-video="${app.id}" aria-label="播放 ${app.name} 演示 ${clock(Math.round(app.demo.duration))}">
                <img src="assets/img/projects/${app.id}.webp${app.demo.version ? `?v=${app.demo.version}` : ""}" alt="" width="1100" height="500">
                <span class="duration">${icon("play")} ${clock(Math.round(app.demo.duration))}</span>
                <span class="hover-play">${icon("play")}</span>
              </button>`
            : `<a class="cover" href="${detailUrl(app)}#demos" aria-label="体验 ${app.name} 交互预览">
                <img src="assets/img/projects/${app.id}.webp" alt="" width="1100" height="500">
                <span class="duration card-badge-live">✦ 交互预览</span>
                <span class="hover-play">${icon("expand")}</span>
              </a>`
        }
      </div>
      <div class="card-body">
        <div class="card-heading">
          <h3><a href="${detailUrl(app)}">${appIcon(app)}${app.name}</a></h3>
          <span class="version">v${app.version}</span>
        </div>
        <p>${app.summary}</p>
        <div class="card-tags">${app.tags.slice(0, 4).map((t) => `<button type="button" class="card-tag" data-tag="${t}">#${t}</button>`).join("")}</div>
        <div class="card-bottom">
          ${
            app.demo
              ? `<button type="button" data-video="${app.id}" aria-label="观看演示 · ${app.name}">${icon("play")}观看演示</button>`
              : `<a href="${detailUrl(app)}#demos" aria-label="交互体验 · ${app.name}" style="color:var(--copy);"><span aria-hidden="true">✦</span> 交互体验</a>`
          }
          <a href="${detailUrl(app)}" aria-label="${app.name} 详情与下载">详情与下载 ${icon("next")}</a>
        </div>
      </div>
    </article>`,
      )
      .join("");
    $$("[data-video]").forEach(
      (b) => (b.onclick = () => watch(software.find((app) => app.id === b.dataset.video))),
    );
    $$(".card-tag", grid).forEach((b) => {
      b.onclick = () => {
        category = all;
        search.value = b.dataset.tag;
        render();
        search.focus();
      };
    });
    const cards = $$(".card", grid);
    const buttons = $$("button", filters);
    function render() {
      const query = search.value.trim().toLowerCase().split(/\s+/);
      buttons.forEach((b) => b.setAttribute("aria-pressed", String(category === b.textContent)));
      const visible = [];
      software.forEach((app, i) => {
        const text = [
          app.name,
          app.title,
          app.version,
          app.summary,
          app.category,
          ...app.tags,
          "ubuntu macos linux",
          ...app.files.map((f) => f[1]),
        ]
          .join(" ")
          .toLowerCase();
        const show = (category === all || app.category === category) && query.every((q) => text.includes(q));
        cards[i].hidden = !show;
        cards[i].classList.remove("card-featured");
        if (show) visible.push(cards[i]);
      });
      const count = visible.length;
      const filtering = !!grid.dataset.count;
      grid.dataset.count = String(count);
      if (count === 7 || count === 5 || count === 1) {
        // 奇数项首张横向展示。
        visible[0].classList.add("card-featured");
      }
      if (filtering && appearance.motion) {
        visible.forEach((card, index) => {
          card.animate?.([{ opacity: 0.38, translate: "0 8px" }, { opacity: 1, translate: "0 0" }],
            { duration: 230, delay: Math.min(index, 3) * 32, easing: "ease-out" });
        });
      }
      $("#empty").hidden = count > 0;
      $("#count").textContent = `找到 ${count} 个软件项目`;
      $("#project-count").textContent = String(count).padStart(2, "0");
    }
    buttons.forEach(
      (button) =>
        (button.onclick = () => {
          category = button.textContent;
          render();
        }),
    );
    search.addEventListener("input", render);
    function clearFilters() {
      category = all;
      search.value = "";
      render();
    }
    $("#all-apps").onclick = () => {
      if (category !== all || search.value) clearFilters();
    };
    $("#clear").onclick = () => {
      clearFilters();
      search.focus();
    };
    render();
  }

  function packages(app) {
    return app.files
      .map(([filename, arch, bytes, hash, volumes]) => {
        const mac = filename.endsWith(".dmg");
        const targz = filename.endsWith(".tar.gz");
        const os = mac ? "macOS" : "Ubuntu";
        const size = bytes < 1e6 ? (bytes / 1024).toFixed(1) + " KiB" : (bytes / 1048576).toFixed(1) + " MiB";
        const url = volumes ? installers.filesPage(app) + "#" + filename : installers.asset(app, filename);
        const dirName = filename.replace(/-ubuntu\.tar\.gz$/i, "").replace(/\.tar\.gz$/i, "");
        const command = targz
          ? `tar -xzf ${filename} && cd ${dirName} && ./install.sh`
          : `sudo apt install ./${filename}`;
        return `<article class="package" id="pkg-${hash.slice(0, 12)}" data-file="${hash}">
        <div class="package-top">
          <div><h3>${os} <span>${arch}</span></h3><p class="filename">${filename}</p></div>
          <a class="button primary package-download" href="${url}" aria-label="下载 ${size} · ${filename}">${icon("download")}下载 <span>${size}</span></a>
        </div>
        <div class="transfer" hidden>
          <progress aria-label="下载进度" value="0"></progress>
          <span class="transfer-status" role="status"></span>
          <button type="button" class="text-link">取消下载</button>
          <a class="text-link" hidden>再次保存</a>
        </div>
        <p class="requirement">${mac ? "macOS " + app.mac + "。打开 DMG，将应用拖入“应用程序”。应用使用本地签名，未经 Apple 公证。" : targz ? "Ubuntu " + app.ubuntu + "。下载压缩包后解压并运行安装脚本即可完成用户级安装。" : "Ubuntu " + app.ubuntu + "。下载后在安装包所在目录执行以下命令。"}</p>
        ${mac ? "" : `<div class="command"><code>${command}</code><button class="icon-button" data-copy="${command}" aria-label="复制 Ubuntu 安装命令" title="复制命令">${icon("copy")}</button></div>`}
        <details class="hash">
          <summary>查看 SHA-256 校验值</summary>
          <div class="command"><code>${hash}</code><button class="icon-button" data-copy="${hash}" aria-label="复制校验值">${icon("copy")}</button></div>
        </details>
      </article>`;
      })
      .join("");
  }

  function detail(app) {
    if (!app) {
      document.title = "项目未找到 · Kun Chen";
      $("#project").innerHTML =
        `<div class="missing"><h1>这个项目已下架或链接有误</h1><a class="button primary" href="./#projects">浏览最新软件 ${icon("next")}</a></div>`;
      return;
    }
    document.title = app.name + " · " + app.title + " | Kun Chen";
    $('meta[name="description"]').content = app.summary;
    $("#project").innerHTML = `<a href="./#projects" class="return">${icon("back")}全部软件项目</a>
      <div class="detail-head">
        ${appIcon(app)}<div><h1>${app.name}<span class="version">v${app.version}</span></h1><p>${app.title}</p></div>
        <a class="button primary" href="#download">${icon("download")}下载安装包</a>
      </div>
      <p class="detail-desc">${app.description}</p>
      <section id="demos" aria-label="${app.name} 使用演示"><div class="theater"></div></section>
      <section class="section features" aria-labelledby="features-title"><h2 id="features-title" class="sr">软件功能</h2>
        ${app.features.map(([title, copy], i) => `<div><span class="index">0${i + 1}</span><h3>${title}</h3><p>${copy}</p></div>`).join("")}
      </section>
      <section class="section ruled" id="download" aria-labelledby="download-title">
        <div class="section-top">
          <h2 id="download-title"><span class="pixel">${pixel("box")}</span>下载与安装</h2>
          <a class="text-link" href="${installers.filesPage(app)}" ${external}>GitHub 文件目录 ${icon("out")}</a>
        </div>
        <p class="notice">${app.note}</p>
        ${app.id === "r1" ? `<a class="sample text-link" href="assets/demos/G1-Demo.mcap" download>${icon("download")}下载演示中的 G1 录制（39 KiB）</a> <a class="sample text-link" href="assets/demos/R1-Demo.mcap" download>${icon("download")}下载 R1 1.7.0 模拟录制（288 KiB）</a>` : ""}
        <div class="stats-foot" hidden></div>
        <div class="packages">${packages(app)}</div>
        <p class="muted after-download">Ubuntu 可运行 <code>dpkg --print-architecture</code> 查看架构。安装完成后，从应用菜单或终端运行 <code>${app.command}</code>。</p>
      </section>
      <nav class="others" aria-label="其他软件">${software
        .filter((x) => x !== app)
        .map((x) => `<a href="${detailUrl(x)}">${appIcon(x)}${x.name} ${icon("next")}</a>`)
        .join("")}</nav>`;
    if (app.demo) {
      player($(".theater"), [app]);
    } else {
      const mount = () => window.mountInteractivePreview?.($(".theater"), app);
      if (window.mountInteractivePreview) mount();
      else window.addEventListener("load", mount, { once: true });
    }
    $$(".package").forEach((el, i) => installers.bind(el, app, app.files[i]));
    $$("[data-copy]").forEach(
      (button) =>
        (button.onclick = async () => {
          try {
            await navigator.clipboard.writeText(button.dataset.copy);
            message("已复制到剪贴板");
          } catch {
            const range = document.createRange();
            range.selectNodeContents(button.previousElementSibling);
            const selection = window.getSelection();
            selection.removeAllRanges();
            selection.addRange(range);
            message("已选中文本，可以手动复制");
          }
        }),
    );
  }

  const app = home ? null : software.find((x) => x.id === new URLSearchParams(location.search).get("id"));
  support(app);

  $$("[data-icon]").forEach((el) => (el.innerHTML = icon(el.dataset.icon)));
  $$("[data-pixel]").forEach((el) => (el.innerHTML = pixel(el.dataset.pixel)));
  if (home) {
    about();
    projects(player($("#demo-grid"), software.filter((x) => x.demo)));
  } else detail(app);
  navigation();
  if (location.hash) {
    const target = document.getElementById(location.hash.slice(1));
    if (target) requestAnimationFrame(() => target.scrollIntoView({ behavior: "instant" }));
  }
})();
