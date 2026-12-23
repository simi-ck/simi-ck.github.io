// 将每个版本固定到公开的安装包快照，避免分支更新后页面读到其他版本。
const installers = (() => {
  const repo = window.SITE.repo;
  const revision = "349cbac7359d5ae7f6df8c3ed1aac5ec8b1481a7";
  const raw = repo.replace("https://github.com/", "https://raw.githubusercontent.com/");
  const folder = (app) => app.id + "-v" + app.version;
  const filesPage = (app) => `${repo}/tree/${revision}/${folder(app)}`;
  const asset = (app, name) => `${raw}/${revision}/${folder(app)}/${name}`;

  // 流式读取到同一个缓冲区，保证内存和文件大小不会随响应无限增加。
  async function read(url, dest, signal, update) {
    const res = await fetch(url, { credentials: "omit", referrerPolicy: "no-referrer", signal });
    if (!res.ok) throw Error("network");
    let offset = 0;
    const append = (chunk) => {
      if (offset + chunk.byteLength > dest.byteLength) throw Error("size");
      dest.set(chunk, offset);
      offset += chunk.byteLength;
      update(offset);
    };
    if (res.body?.getReader) {
      const reader = res.body.getReader();
      while (true) {
        const { value, done } = await reader.read();
        if (done) break;
        append(value);
      }
    } else append(new Uint8Array(await res.arrayBuffer()));
    if (offset !== dest.byteLength) throw Error("size");
  }

  function bind(el, app, [name, , bytes, hash, volumes]) {
    const trigger = el.querySelector(".package-download");
    const panel = el.querySelector(".transfer");
    const status = panel.querySelector(".transfer-status");
    const progress = panel.querySelector("progress");
    const stop = panel.querySelector("button");
    const saved = panel.querySelector("a");
    let active;
    let objectURL;
    let expiry;
    const clearObject = () => {
      if (!objectURL) return;
      URL.revokeObjectURL(objectURL);
      objectURL = null;
      saved.hidden = true;
      saved.removeAttribute("href");
      clearTimeout(expiry);
    };
    const label = trigger.innerHTML;
    stop.onclick = () => active?.abort();
    trigger.onclick = async (event) => {
      // 单一文件支持在新标签中直接打开原始链接。分卷文件以 GitHub 目录作为后备入口。
      if (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
      if (!window.crypto?.subtle || !window.AbortController) return;
      event.preventDefault();
      if (active) return;
      clearObject();
      active = new AbortController();
      const signal = active.signal;
      let timeout;
      const touch = () => {
        clearTimeout(timeout);
        timeout = setTimeout(() => active?.abort(), 60000);
      };
      trigger.setAttribute("aria-busy", "true");
      trigger.setAttribute("aria-disabled", "true");
      panel.hidden = false;
      stop.hidden = false;
      progress.hidden = false;
      progress.max = bytes;
      progress.value = 0;
      status.textContent = volumes ? "正在下载，将自动合并并校验文件…" : "正在下载安装包…";
      let percent = -1;
      function update(received) {
        touch();
        const next = Math.floor((received / bytes) * 100);
        if (next === percent) return;
        percent = next;
        progress.value = received;
        trigger.textContent = `下载中 ${percent}%`;
      }
      try {
        const data = new Uint8Array(bytes);
        const partSize = volumes ? volumes.size : bytes;
        const total = Math.ceil(bytes / partSize);
        for (let i = 0; i < total; i++) {
          const filename = volumes ? name + "." + String(i + 1).padStart(3, "0") : name;
          const offset = i * partSize;
          const part = data.subarray(offset, Math.min(bytes, offset + partSize));
          const partURL = asset(app, filename);
          update(offset);
          for (let attempt = 1; attempt <= 2; attempt++) {
            try {
              await read(partURL, part, signal, (n) => update(offset + n));
              if (attempt > 1) status.textContent = "已恢复连接，继续下载…";
              break;
            } catch (err) {
              if (attempt === 2 || signal.aborted) throw err;
              status.textContent = "连接中断，正在重试…";
            }
          }
        }
        clearTimeout(timeout);
        status.textContent = "正在核对 SHA-256…";
        const result = await crypto.subtle.digest("SHA-256", data);
        const actual = Array.from(new Uint8Array(result), (n) => n.toString(16).padStart(2, "0")).join("");
        if (signal.aborted) return;
        if (actual !== hash) throw Error("integrity");

        objectURL = URL.createObjectURL(new Blob([data], { type: "application/octet-stream" }));
        saved.href = objectURL;
        saved.download = name;
        saved.hidden = false;
        saved.click();
        // 一个完整、校验通过的安装包只通知一次。重新保存已有 Blob 不会经过这里。
        document.dispatchEvent(new CustomEvent("installer:verified", { detail: { hash } }));
        status.textContent = "文件校验通过，已请求浏览器保存。";
        expiry = setTimeout(clearObject, 60000);
      } catch (err) {
        if (signal.aborted) return;
        if (["size", "integrity"].includes(err.message))
          status.textContent = "文件校验失败，已停止保存。请重新下载。";
        else status.textContent = "下载失败，请重试或打开 GitHub 文件目录手动下载。";
      } finally {
        clearTimeout(timeout);
        if (signal.aborted) status.textContent = "下载已中止，可以重新下载。";
        stop.hidden = true;
        progress.hidden = true;
        trigger.innerHTML = label;
        trigger.removeAttribute("aria-disabled");
        trigger.removeAttribute("aria-busy");
        active = null;
      }
    };
    window.addEventListener("pagehide", () => {
      active?.abort();
      clearObject();
    });
  }
  return { bind, filesPage, asset };
})();
