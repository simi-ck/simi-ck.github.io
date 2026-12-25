// 在首屏样式生效前选定场景。分享链接只影响当前预览，访客主动选择才记住偏好。
(() => {
  "use strict";
  const root = document.documentElement;
  const calendar = window.Festivals;
  const system = matchMedia("(prefers-reduced-motion: reduce)");
  function read(key) {
    try { return localStorage.getItem(key); } catch { return null; }
  }
  function write(key, value) {
    try {
      localStorage.setItem(key, value);
      return true;
    } catch { return false; }
  }
  function savedScene() {
    const choice = read("festival");
    return calendar.valid(choice) ? choice : "auto";
  }

  let preview = new URLSearchParams(location.search).get("festival");
  if (!calendar.valid(preview)) preview = null;
  let mode = preview || savedScene();
  let effects = read("fx") !== "off";
  let timer;
  root.dataset.theme = read("theme") === "light" ? "light" : "dark";

  function refresh() {
    const id = calendar.resolve(mode);
    const scene = calendar.scenes[id];
    root.dataset.season = id;
    root.dataset.motion = effects && !system.matches ? "on" : "off";
    root.style.setProperty("--season-accent", scene.accent);
    root.style.setProperty("--season-light", scene.light);
    root.style.setProperty("--season-glow", scene.glow);
    const view = calendar.landscape(id);
    if (view) root.style.setProperty("--season-view", `url("${new URL(view, document.baseURI).href}")`);
    else root.style.removeProperty("--season-view");
    window.dispatchEvent(new Event("appearancechange"));
    clearTimeout(timer);
    if (!document.hidden) timer = setTimeout(refresh, calendar.untilMidnight() + 50);
  }

  window.Appearance = {
    get mode() { return mode; },
    get preview() { return preview; },
    get id() { return root.dataset.season; },
    get motion() { return root.dataset.motion === "on"; },
    get reduced() { return system.matches; },
    get rooftop() {
      return this.id === "christmas" ? "assets/img/festivals/rooftop.webp" : "assets/img/rooftop.webp";
    },
    choose(value) {
      if (!calendar.valid(value)) return;
      mode = value;
      // 浏览器禁止存储时，通过地址和站内链接延续本次选择。
      preview = write("festival", value) ? null : value;
      const url = new URL(location.href);
      if (preview) url.searchParams.set("festival", value);
      else url.searchParams.delete("festival");
      if (url.href !== location.href) {
        try { history.replaceState(history.state, "", url); } catch { /* file:// */ }
      }
      refresh();
    },
    toggleMotion() {
      if (system.matches) return;
      effects = !effects;
      write("fx", effects ? "on" : "off");
      refresh();
    },
  };
  refresh();

  if (document.currentScript.hasAttribute("data-hero")) {
    const preload = document.createElement("link");
    preload.rel = "preload";
    preload.as = "image";
    preload.fetchPriority = "high";
    preload.href = calendar.image(root.dataset.season);
    document.head.append(preload);
  }

  system.addEventListener("change", refresh);
  window.addEventListener("storage", (event) => {
    if (event.key && event.key !== "fx" && event.key !== "festival") return;
    if (event.key === "fx" || !event.key) effects = read("fx") !== "off";
    if (!preview && (event.key === "festival" || !event.key)) mode = savedScene();
    refresh();
  });
  window.addEventListener("pageshow", (event) => {
    if (!event.persisted) return;
    if (!preview) mode = savedScene();
    effects = read("fx") !== "off";
    refresh();
  });
  document.addEventListener("visibilitychange", () => {
    if (document.hidden) clearTimeout(timer);
    else refresh();
  });
})();
