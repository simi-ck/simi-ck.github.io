// 节日选择器、场景载入与插画中发光的细节。两个页面共用同一份选择。
(() => {
  "use strict";
  const $ = (selector) => document.querySelector(selector);
  const { scenes, image, schedule, dateLabel, festivalDate, radius } = window.Festivals;
  const appearance = window.Appearance;
  const picker = $("#season-toggle");
  const hero = $("#hero");
  const panel = document.createElement("dialog");
  panel.id = "season-panel";
  panel.className = "season-dialog";
  panel.setAttribute("aria-labelledby", "season-title");
  panel.innerHTML = `
    <div class="season-layout">
      <div class="season-poster" aria-hidden="true">
        <img alt="" decoding="async">
        <span class="poster-state"></span>
        <div class="poster-caption">
          <span lang="en"></span>
          <strong></strong>
          <p></p>
          <div>${icon("calendar")}<span></span></div>
        </div>
      </div>
      <div class="season-options">
        <div class="season-head">
          <h2 id="season-title">节日主题</h2>
          <button type="button" class="icon-button" aria-label="关闭主题面板" autofocus>${icon("close")}</button>
        </div>
        <button type="button" class="automatic" data-season-choice="auto" aria-describedby="season-rule">
          ${icon("calendar")}<strong>跟随节日</strong><span id="today-scene"></span>${icon("check")}
        </button>
        <p id="season-rule">节日前后各 ${radius} 天，重叠时选择最近的节日。</p>
        <div class="season-subhead"><strong>固定场景</strong><span id="preference-note"></span></div>
        <div class="season-grid" role="group" aria-label="选择固定主题">
          ${Object.entries(scenes).map(([key, scene]) => `
            <button type="button" data-season-choice="${key}">
              <img data-src="assets/img/festivals/thumbs/${key}.webp" alt="" width="495" height="180">
              <span>${scene.name}<small></small></span>${icon("check")}
            </button>`).join("")}
        </div>
        <div class="season-row">
          <div class="setting-label">${icon("magic")}页面动效</div>
          <button id="fx-toggle" role="switch" type="button" aria-label="页面动效"><span></span><i></i></button>
        </div>
        <div class="season-row" id="scenery">
          <div class="setting-label">${icon("photo")}风景背景</div>
        </div>
      </div>
    </div>`;
  document.body.append(panel);

  const poster = panel.querySelector(".season-poster");
  const grid = panel.querySelector(".season-grid");
  let calendar;
  function previewScene(id) {
    if (!panel.open) return;
    const scene = scenes[id];
    const range = calendar.windows[id];
    poster.style.setProperty("--poster-ink", scene.accent);
    poster.querySelector(".poster-state").textContent = id === appearance.id ? "当前主题" : "场景预览";
    poster.querySelector("[lang]").textContent = scene.english;
    poster.querySelector("strong").textContent = scene.place || scene.title;
    poster.querySelector("p").textContent = scene.description;
    poster.querySelector(".poster-caption div span").textContent = range
      ? `${festivalDate(range.center)} · ${scene.name}`
      : id === "classic" ? "日常 · 非节日期间" : scene.name;
    const art = poster.querySelector("img");
    if (art.getAttribute("src") !== image(id)) {
      poster.style.backgroundImage = `url("assets/img/festivals/thumbs/${id}.webp")`;
      art.hidden = true;
      art.onload = () => { art.hidden = false; };
      art.src = image(id);
    }
  }

  // 面板打开后才请求插图。悬停与键盘焦点只影响预览，不写入主题偏好。
  for (const option of grid.querySelectorAll("button")) {
    const show = () => previewScene(option.dataset.seasonChoice);
    option.addEventListener("pointerenter", (event) => {
      if (event.pointerType !== "touch") show();
    });
    option.addEventListener("focus", show);
  }
  const resetPreview = () => previewScene(appearance.id);
  grid.addEventListener("pointerleave", resetPreview);
  grid.addEventListener("focusout", (event) => {
    if (!grid.contains(event.relatedTarget)) resetPreview();
  });

  picker.addEventListener("click", () => {
    panel.querySelectorAll("img[data-src]").forEach((img) => {
      img.src = img.dataset.src;
      img.removeAttribute("data-src");
    });
    panel.showModal();
    resetPreview();
    panel.scrollTop = 0;
  });
  panel.querySelector(".season-head button").onclick = () => panel.close();
  panel.addEventListener("click", (event) => {
    if (event.target === panel) {
      const rect = panel.getBoundingClientRect();
      if (event.clientX < rect.left || event.clientX > rect.right ||
          event.clientY < rect.top || event.clientY > rect.bottom) panel.close();
    }
    const choice = event.target.closest("[data-season-choice]");
    if (!choice) return;
    panel.close();
    appearance.choose(choice.dataset.seasonChoice);
  });
  $("#fx-toggle").onclick = () => appearance.toggleMotion();

  // 位置按原图宽高的百分比记录。灯光、天线与原画在窄屏裁剪时仍然对齐。
  const lights = {
    classic: [[76.8, 32, "blue"], [61.7, 30]],
    christmas: [
      [93.8, 7.4, "star"], [77.9, 32.6, "blue"], [78.7, 63.5, "star"],
      [51.8, 7.6], [55.6, 9], [58.4, 6.6], [63.3, 5.7], [72.3, 2.8], [81, 7.7], [85.2, 5],
      [93.5, 15.8], [96.4, 20.6], [92.6, 26.7], [89.6, 33.1], [96.7, 36.8],
      [92, 41.6], [88, 48.6], [96.2, 56.3], [93.7, 59.9], [88.8, 68.2],
    ],
    "new-year": [[62.6, 41.8, "star"], [79.5, 34.1, "blue"], [48.4, 19.9, "halo"], [39, 27.3, "blue"]],
    spring: [[74.2, 31.8, "blue"], [75.8, 17, "halo"], [82, 12.6, "halo"], [79.4, 57, "star"]],
    lantern: [[75, 32, "blue"], [86.5, 27, "halo"], [54.3, 5, "halo"], [62.6, 12, "halo"], [69, 15, "halo"]],
    "dragon-boat": [[75.6, 30.8, "blue"], [77.4, 59.8, "star"], [54.8, 52], [68.6, 83.1, "blue"]],
    "mid-autumn": [[52.2, 27.3, "moon"], [77, 29.3, "blue"], [90.7, 78, "halo"], [89, 32, "halo"]],
    national: [[49.6, 46.2, "moon"], [78, 30.2, "blue"], [70.7, 74.2, "blue"], [88.5, 36]],
    halloween: [[77.6, 33, "blue"], [78.2, 71, "halo"], [62.7, 48.1, "star"], [84.4, 80]],
  };

  function twinkles(key) {
    return lights[key].map(([left, top, kind], index) =>
      `<i class="${kind || "bulb"}" style="left:${left}%;top:${top}%;--phase:-${(index * 0.73).toFixed(2)}s"></i>`
    ).join("");
  }

  // 彩灯只沿着圣诞插画左侧的屋檐下垂，不跟随导航遮住正文。
  function garland() {
    const colors = ["#ffe18b", "#ff786f", "#ffd27a", "#6de4bb", "#ffe99e"];
    const cable = (x) => {
      const t = (x % 340) / 340;
      return 4 * t * (1 - t) * 31;
    };
    const lamps = Array.from({ length: 17 }, (_, i) => {
      const x = (i + 0.5) * 40;
      const y = cable(x);
      return `<g transform="translate(${x} ${y})">
        <path d="M-2 0h4v5h-4z" fill="#846348"/>
        <path class="lamp-light" style="color:${colors[i % colors.length]};animation-delay:-${(i * 0.67).toFixed(2)}s"
          d="M-3 5h6v2h1v6h-2v2h-4v-2h-2V7h1z" fill="currentColor"/>
      </g>`;
    });
    const ornaments = [80, 240, 405, 570].map((x, i) => {
      const drop = [28, 18, 35, 20][i];
      const bauble = i % 2 === 0 ? `
        <path d="M-3 -10h6v5h-6z" fill="#f2bd58"/>
        <circle r="9.4" fill="url(#berry)" stroke="#ffcf6f" stroke-width="0.7"/>
        <path d="M-9 0l3 2 3-3 3 3 3-3 3 3 3-2M0 4v2m-5-9v1m10-1v1" stroke="#ffde8a" stroke-width="1.6"/>
        <circle r="1.6" cx="-3" cy="-5" fill="#fff5df"/>` : `
        <path d="M0-11 3-4 11-3 5 2 7 10 0 6-7 10-5 2-11-3-3-4Z" fill="#ffb737" stroke="#ffd783"/>
        <path d="M0-10V0l-10-3 7-1ZM0 0l10-3-5 5 1 6z" fill="#fff9ae"/>
        <path d="M0 0l-6 9L0 6z" fill="#ffdf70"/>`;
      return `<g transform="translate(${x} ${cable(x)})">
        <g class="pendant" style="animation-delay:-${i * 1.9}s">
          <path d="M0 0V${drop - 9}" stroke="#e8bc73" stroke-width="1.2"/>
          <g transform="translate(0 ${drop})">${bauble}</g>
        </g>
      </g>`;
    });
    return `<svg viewBox="0 0 680 88" class="garland" aria-hidden="true" fill="none">
      <defs><radialGradient id="berry" cx=".34" cy=".3">
        <stop stop-color="#ff9274"/><stop offset=".55" stop-color="#ed362f"/><stop offset="1" stop-color="#8d192f"/>
      </radialGradient></defs>
      <path d="M0 0 Q170 62 340 0 Q510 62 680 0" stroke="#53718b" stroke-width="1.6"/>
      ${lamps.join("")}${ornaments.join("")}</svg>`;
  }

  function setArt(element, src, fallback) {
    if (element.getAttribute("src") === src) return;
    element.onload = () => {
      if (element.closest("#workshop") && appearance.motion) {
        element.animate?.([{ opacity: 0.6 }, { opacity: 1 }], { duration: 350, easing: "ease-out" });
      }
    };
    element.onerror = () => {
      element.onerror = null;
      element.src = fallback;
      if (element.closest("#workshop")) {
        $(".art-lights").replaceChildren();
        element.alt = scenes.classic.description;
      }
    };
    element.src = src;
  }

  function decorate(id) {
    const scene = scenes[id];
    const symbol = {
      classic: "bot", christmas: "tree", spring: "lamp", lantern: "lamp",
      "dragon-boat": "bot", "mid-autumn": "star", halloween: "star", national: "heart",
    }[id] || "star";
    picker.innerHTML = `${pixel(symbol)}<span>${id === "classic" ? "节日主题" : scene.name}</span>${icon("chevron")}`;
    picker.title = "切换节日主题、动效与风景";
    picker.setAttribute("aria-label", `节日主题，当前为${scene.name}，打开外观设置`);
    setArt($(".support .scene"), appearance.rooftop, "assets/img/rooftop.webp");
    if (!hero) return;
    $("#projects-title .pixel").innerHTML = pixel(id === "christmas" ? "gift" : "box");

    const art = $("#workshop .scene");
    art.alt = scene.description;
    setArt(art, image(id), image("classic"));
    $(".art-lights").innerHTML = twinkles(id);
    $(".garland")?.remove();
    if (id === "christmas") hero.insertAdjacentHTML("beforeend", garland());
    const greeting = $("#season-greeting");
    greeting.hidden = id === "classic";
    greeting.innerHTML = `${pixel(id === "christmas" ? "snow" : symbol)}
      <span lang="en">${scene.english}</span><i aria-hidden="true"></i>${scene.title}`;
    const presence = $(".intro .presence");
    if (id === "classic") $("#name").before(presence);
    else $(".intro").append(presence);
    if (appearance.motion) {
      greeting.animate?.([{ opacity: 0, transform: "translateY(5px)" }, { opacity: 1 }], { duration: 420 });
    }
  }

  // 预览模式跳到软件详情后，返回首页仍是同一个主题。其他查询参数及锚点保持原样。
  function updateLinks() {
    document.querySelectorAll('a[href^="project.html?"], a[href^="./"], a[data-preview-link]').forEach((link) => {
      const original = link.dataset.previewLink || link.getAttribute("href");
      if (!appearance.preview) {
        link.setAttribute("href", original);
        return;
      }
      link.dataset.previewLink = original;
      const url = new URL(original, location.href);
      url.searchParams.set("festival", appearance.preview);
      link.href = url.href;
    });
  }

  let current;
  function sync() {
    const { id, mode, motion, preview, reduced } = appearance;
    calendar = schedule();
    $("#today-scene").textContent = `北京时间 ${dateLabel(calendar.today)} · ${scenes[calendar.active].name}主题`;
    $("#preference-note").textContent = preview ? "临时预览，不影响已保存的主题" :
      mode === "auto" ? "选择一个场景即可固定" : "已固定 · 选择「跟随节日」恢复自动";
    panel.querySelectorAll("[data-season-choice]").forEach((el) => {
      const key = el.dataset.seasonChoice;
      el.setAttribute("aria-pressed", String(key === mode));
      if (key === "auto") return;
      const range = calendar.windows[key];
      const label = el.querySelector("small");
      if (range) {
        label.textContent = `${dateLabel(range.start)} – ${dateLabel(range.end)}`;
        el.setAttribute("aria-label", `${scenes[key].name}，${festivalDate(range.center)}，展示期 ${label.textContent}`);
      } else {
        label.textContent = key === "classic" ? "平日工作台" : "手动选择";
        el.removeAttribute("aria-label");
      }
    });
    resetPreview();
    const toggle = $("#fx-toggle");
    toggle.setAttribute("aria-checked", String(motion));
    toggle.disabled = reduced;
    toggle.querySelector("span").textContent = reduced ? "系统已减少动效" : motion ? "已开启" : "已关闭";
    if (current !== id) {
      decorate(id);
      current = id;
    }
    updateLinks();
  }
  window.addEventListener("appearancechange", sync);
  sync();
})();
