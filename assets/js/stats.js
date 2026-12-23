// 站点只在浏览器完成一个安装包的校验并请求保存后，才发送一次增量。
// 读取失败不补零，写入超时不重试，避免响应丢失时把一次下载重复计数。
(() => {
  "use strict";
  const $ = (selector, root = document) => root.querySelector(selector);
  const overview = $("#downloads");
  const foot = $(".stats-foot");
  if (!foot) return;

  const service = "https://abacus.jasoncameron.dev";
  const namespace = "simickpublica64f9cf81d25";
  const live = location.origin === "https://simi-ck.github.io";
  const freshFor = 60_000;
  const nf = new Intl.NumberFormat("zh-CN");
  const valid = (n) => Number.isSafeInteger(n) && n >= 0;
  const format = (n) => (valid(n) ? nf.format(n) : "—");
  const time = (ms) =>
    new Date(ms).toLocaleTimeString("zh-CN", { hour: "2-digit", minute: "2-digit", hour12: false });
  const readCache = (key) => {
    try {
      const data = JSON.parse(localStorage.getItem(key));
      if (!data) return {};
      const age = Date.now() - data.time;
      if (valid(data.value) && valid(data.time) && age >= 0 && age < 7 * 86400000)
        return { value: data.value, time: data.time };
    } catch {}
    return {};
  };

  // 使用文件散列区分版本与架构。项目页只查询当前软件。
  const apps = window.SITE.software.filter(
    (app) => overview || document.getElementById("pkg-" + app.files[0][3].slice(0, 12)),
  );
  const files = apps.flatMap((app) =>
    app.files.map(([name, arch, , hash]) => {
      const key = hash.slice(0, 24);
      const cacheKey = namespace + ":" + key;
      return {
        app,
        arch,
        hash,
        key,
        cacheKey,
        os: name.endsWith(".dmg") ? "macOS" : "Ubuntu",
        ...readCache(cacheKey),
      };
    }),
  );
  if (!files.length) return;
  const byApp = (app) => files.filter((f) => f.app === app);
  const byOS = (list, os) => list.filter((f) => f.os === os);
  const total = (list) => list.reduce((sum, f) => sum + f.value, 0);
  const platforms = ["Ubuntu", "macOS"];
  const track = '<span class="stat-track" aria-hidden="true"><i></i><i></i></span>';
  const labels = [];
  const rows = [];

  function mountOverview() {
    overview.hidden = false;
    const board = $(".stats-board", overview);
    board.innerHTML = `<div class="stats-summary">
      <div class="stats-ring">
        <svg viewBox="0 0 124 124" aria-hidden="true">
          <circle cx="62" cy="62" r="54" pathLength="100"/>
          <circle cx="62" cy="62" r="54" pathLength="100" stroke-dasharray="0 100"/>
          <circle cx="62" cy="62" r="54" pathLength="100" stroke-dasharray="0 100"/>
        </svg>
        <div><span class="stat-buddy">${pixel("bot")}</span><span>累计下载</span><strong>—</strong></div>
      </div>
      <div class="stats-legend">${platforms
        .map((os) => `<div data-system="${os}"><span>${os}</span><b>—</b><small>—</small></div>`)
        .join("")}</div>
      </div>
      <div class="stats-charts">
        <div class="stats-apps"></div>
        <div class="stats-files" hidden></div>
      </div>`;
    for (const app of apps) {
      const list = byApp(app);
      const url = `project.html?id=${app.id}#`;
      const card = $(`.card[data-app="${app.id}"] .cover-wrap`);
      const badge = document.createElement("a");
      badge.href = "#downloads";
      badge.className = "card-count";
      badge.innerHTML = `${icon("download")}<span></span>`;
      card.append(badge);
      labels.push({ el: $("span", badge), list, app });
      const title = `<a class="stat-name" href="${url}download">
        <img width="32" height="32" alt="" src="assets/img/projects/${app.id}.${app.id === "r1" ? "png" : "svg"}">
        <span>${app.name}</span><small class="version">v${app.version}</small></a>`;
      const group = document.createElement("div");
      group.className = "stat-app";
      group.innerHTML = `${title}<b></b>${track}<span class="sr"></span>`;
      $(".stats-apps", board).append(group);
      rows.push({ el: group, list, view: "apps" });
      const bundle = document.createElement("div");
      bundle.className = "stat-bundle";
      bundle.innerHTML = title;
      for (const file of list) {
        const row = document.createElement("a");
        row.href = url + "pkg-" + file.hash.slice(0, 12);
        row.className = "stat-file";
        row.dataset.system = file.os;
        row.innerHTML = `<span><span class="sr">${app.name} </span>${file.os} · ${file.arch}</span>${track}<b></b>`;
        bundle.append(row);
        rows.push({ el: row, list: [file], view: "files" });
      }
      $(".stats-files", board).append(bundle);
    }
    const tabs = overview.querySelectorAll("[data-view]");
    for (const tab of tabs) {
      tab.onclick = () => {
        for (const t of tabs) t.setAttribute("aria-pressed", String(t === tab));
        $(".stats-apps", board).hidden = tab.dataset.view !== "apps";
        $(".stats-files", board).hidden = tab.dataset.view !== "files";
      };
    }
  }

  function mountDetail() {
    for (const file of files) {
      const pkg = $(`[data-file="${file.hash}"]`);
      const line = document.createElement("div");
      line.className = "file-count";
      line.innerHTML = `${icon("download")}<b></b>${track}`;
      $(".package-top", pkg).after(line);
      rows.push({ el: line, list: [file], view: "files" });
    }
  }

  if (overview) mountOverview();
  else mountDetail();
  foot.hidden = false;
  foot.innerHTML =
    (overview
      ? `<details class="stats-info"><summary>统计说明</summary>
      <p>自 2026 年 12 月 23 日起，统计本站当前版本通过校验并请求浏览器保存的次数。分卷合并计一次，再次保存同一份文件不重复计数。直接从 GitHub 下载、离线或被拦截的请求不计入。公开计数由 <a href="https://v2.jasoncameron.dev/abacus/" target="_blank" rel="noopener noreferrer">Abacus</a> 提供，仅供参考。统计请求使用安装包代号，服务端可见网络 IP。</p></details>`
      : `<a href="./#downloads" class="all-counts">${pixel("chart")}<span></span> ${icon("next")}</a>`) +
    `<div class="stat-sync"><span role="status"></span>
      <button type="button" aria-label="刷新下载统计" title="刷新下载统计">${icon("refresh")}</button></div>`;
  const state = $(".stat-sync span", foot);
  const button = $(".stat-sync button", foot);
  let loading = false;
  let cooldown = 0;
  const textCount = (n) => (valid(n) ? format(n) + " 次下载" : loading ? "统计中…" : "统计暂缺");

  function drawRing(sum) {
    const strong = $(".stats-ring strong");
    strong.textContent = format(sum);
    $(".stat-buddy").hidden = sum !== 0;
    strong.style.fontSize = `${Math.max(13, Math.min(40, 163 / strong.textContent.length))}px`;
    const [, ubuntu, mac] = document.querySelectorAll(".stats-ring circle");
    const a = total(byOS(files, "Ubuntu"));
    const share = valid(sum) && sum ? (100 * a) / sum : 0;
    ubuntu.setAttribute("stroke-dasharray", `${share} 100`);
    mac.setAttribute("stroke-dasharray", `${valid(sum) && sum ? 100 - share : 0} 100`);
    mac.setAttribute("stroke-dashoffset", String(-share));
    const rounded = Math.round(share);
    for (const os of platforms) {
      const count = total(byOS(files, os));
      const legend = $(`.stats-legend [data-system="${os}"]`);
      $("b", legend).textContent = format(count);
      let part = "—";
      if (valid(sum) && sum) {
        const percent = os === "Ubuntu" ? rounded : 100 - rounded;
        part = percent + "%";
        if (percent === 0 && count > 0) part = "<1%";
        if (percent === 100 && count < sum) part = ">99%";
      }
      $("small", legend).textContent = part;
    }
  }

  function draw() {
    const sum = total(files);
    if (overview) drawRing(sum);
    else $(".all-counts span", foot).textContent = "本版本 · " + textCount(sum);
    for (const { el, list, app } of labels) {
      const label = textCount(total(list));
      el.textContent = label;
      el.parentElement.setAttribute("aria-label", `${app.name} · ${label}，查看下载统计`);
    }
    const max = { apps: 0, files: 0 };
    for (const { list, view } of rows) {
      const n = total(list);
      if (valid(n)) max[view] = Math.max(max[view], n);
    }
    for (const { el, list, view } of rows) {
      const count = total(list);
      $("b", el).textContent = overview ? format(count) + " 次" : textCount(count);
      const bars = el.querySelectorAll(".stat-track i");
      const parts = platforms.map((os, i) => {
        const part = total(byOS(list, os));
        const ratio = valid(count) && count ? (100 * part) / max[view] : 0;
        bars[i].style.width = ratio + "%";
        return `${os} ${format(part)} 次`;
      });
      if (view === "apps") {
        el.title = $(".sr", el).textContent = parts.join("，");
      }
    }

    const missing = files.filter((f) => !valid(f.value)).length;
    const stale = files.some((f) => f.failed);
    const first = Math.min(...files.map((f) => f.time));
    if (loading) state.textContent = "正在更新…";
    else if (missing) state.textContent = missing === files.length ? "统计暂不可用" : "部分统计暂缺";
    else if (stale) state.textContent = "更新失败，显示缓存";
    else state.textContent = `${time(first)} 更新`;
    button.classList.toggle("refreshing", loading);
    button.disabled = loading || Date.now() < cooldown;
  }

  function syncCache(file) {
    const cached = readCache(file.cacheKey);
    if (cached.time > (file.time || 0) && !(cached.value < file.value)) {
      Object.assign(file, cached, { failed: false });
    }
  }

  async function request(file, action) {
    const write = action === "hit";
    const start = Date.now();
    let timeout;
    try {
      const controller = new AbortController();
      timeout = setTimeout(() => controller.abort(), 12000);
      const response = await fetch(`${service}/${action}/${namespace}/${file.key}`, {
        cache: "no-store",
        credentials: "omit",
        referrerPolicy: "no-referrer",
        keepalive: write,
        signal: controller.signal,
      });
      const body = await response.json();
      // 新上传的安装包首次被下载前还没有记录。
      const fresh = !write && response.status === 404 && body.error === "Key not found";
      const value = fresh ? 0 : body.value;
      if ((!response.ok && !fresh) || !valid(value) || (write && !value)) throw Error("counter");
      syncCache(file);
      // 较早发出的读请求可能在下载完成后才返回，不能覆盖刚刚更新的值。
      if (file.time >= start && value < file.value) return;
      const data = { value, time: Date.now() };
      Object.assign(file, data, { failed: false });
      try {
        localStorage.setItem(file.cacheKey, JSON.stringify(data));
      } catch {}
    } catch {
      if (write || !(file.time >= start)) file.failed = true;
    } finally {
      clearTimeout(timeout);
      draw();
    }
  }

  async function refresh(force = false) {
    if (loading || Date.now() < cooldown || location.hash === "#thank-you") return;
    files.forEach(syncCache);
    const pending = files.filter((f) => force || f.failed || !f.time || Date.now() - f.time > freshFor);
    loading = pending.length > 0;
    draw();
    if (!pending.length) return;
    await Promise.all(pending.map((f) => request(f, "get")));
    loading = false;
    if (force) {
      cooldown = Date.now() + 5000;
      setTimeout(() => {
        button.disabled = loading;
      }, 5000);
    }
    draw();
  }

  if (live && !overview) {
    document.addEventListener("installer:verified", (event) => {
      const file = files.find((f) => f.hash === event.detail?.hash);
      if (file) request(file, "hit");
    });
  }
  button.onclick = () => refresh(true);
  window.addEventListener("storage", (event) => {
    const file = files.find((f) => f.cacheKey === event.key);
    if (file) {
      syncCache(file);
      draw();
    }
  });
  window.addEventListener("pageshow", (event) => {
    if (event.persisted) refresh();
  });
  document.addEventListener("visibilitychange", () => {
    if (!document.hidden) refresh();
  });
  if (location.hash === "#thank-you") {
    document
      .querySelector(".donate")
      .addEventListener("close", () => requestAnimationFrame(() => refresh()), { once: true });
  } else refresh();
})();
