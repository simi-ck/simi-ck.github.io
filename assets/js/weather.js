// 插画里的天气。动画限制在首屏和页尾，滚出视口、切到后台或关闭动效后停帧。
(() => {
  "use strict";
  const appearance = window.Appearance;
  const TAU = 2 * Math.PI;
  const mix = (a, b, t) => a + (b - a) * t;
  const clamp = (v, min, max) => Math.max(min, Math.min(v, max));
  const art = [
    document.querySelector("#hero"),
    document.querySelector(".support"),
  ].filter(Boolean);

  // 由小块像素组成的雪橇，驯鹿的脚和围巾按帧交替。
  function sleigh(ctx, x, y, zoom, t) {
    ctx.save();
    ctx.translate(Math.round(x), Math.round(y));
    ctx.scale(zoom, zoom);
    const rect = (color, ...boxes) => {
      ctx.fillStyle = color;
      for (const [left, top, w, h] of boxes) ctx.fillRect(left, top, w, h);
    };
    const run = Math.sin(t * 12) > 0;
    const white = "#ffefd2";
    const red = "#ee4b48";
    const gold = "#ffc969";
    const brown = "#c27c47";
    rect(gold, [-2, 11, 22, 1], [20, 9, 2, 2], [2, 9, 2, 2], [14, 9, 2, 2],
      [17, 5, 9, 1], [26, 4, 2, 1]);
    rect("#964942", [0, 0, 5, 6], [2, -2, 4, 3]);
    rect(red, [-2, 3, 6, 3], [1, 5, 16, 4], [16, 3, 3, 3], [6, 1, 7, 5],
      [6, -4, 7, 2], [4, -3, 3, 3], [8, -6, 3, 2]);
    rect(white, [6, -2, 8, 2], [9, 0, 5, 3], [11, 3, 2, 1], [3, -1, 2, 2]);
    rect("#171e35", [12, 0, 1, 1]);
    rect(gold, [3, 8, 12, 1], [4, 2, 2, 2]);
    rect(brown, [27, 1, 10, 5], [34, -2, 4, 6], [35, -5, 6, 4], [39, -3, 4, 2], [25, 0, 3, 2]);
    rect(white, [26, 0, 2, 1], [37, 0, 1, 3]);
    rect("#ff3933", [42, -4, 2, 2], [34, -1, 4, 1]);
    rect(gold, [36, -9, 1, 4], [33, -8, 4, 1], [33, -10, 1, 3], [38, -8, 1, 3],
      [38, -8, 3, 1], [40, -10, 1, 3]);
    rect("#2a2532", [39, -4, 1, 1]);
    if (run) rect(brown, [26, 5, 4, 2], [24, 6, 3, 2], [35, 5, 4, 2], [38, 4, 3, 2]);
    else rect(brown, [28, 6, 2, 3], [30, 8, 3, 1], [34, 5, 2, 3], [33, 8, 3, 1]);
    ctx.restore();
  }

  function flake(ctx, size) {
    ctx.fillRect(-size, -1, 2 * size, 2);
    ctx.fillRect(-1, -size, 2, 2 * size);
    for (let i = -1; i <= 1; i += 2) {
      for (let j = -1; j <= 1; j += 2) {
        ctx.fillRect(i * size * 0.52 - 1, j * size * 0.52 - 1, 2, 2);
      }
    }
  }

  function leaf(ctx, maple, size, angle) {
    ctx.rotate(angle);
    ctx.scale(size, size * (0.7 + 0.26 * Math.sin(angle)));
    if (maple) {
      ctx.fillRect(-1, -6, 2, 13);
      ctx.fillRect(-3, -3, 6, 7);
      ctx.fillRect(-5, -1, 10, 3);
      ctx.fillRect(-6, -3, 2, 3);
      ctx.fillRect(4, -3, 2, 3);
    } else {
      ctx.beginPath();
      ctx.ellipse(0, 0, 4, 2, 0, 0, TAU);
      ctx.fill();
    }
  }

  function lantern(ctx, size, angle) {
    ctx.rotate(Math.sin(angle) * 0.15);
    ctx.scale(size, size);
    ctx.fillStyle = "#ff6d3266";
    ctx.fillRect(-5, -6, 10, 11);
    ctx.fillStyle = "#ff9353";
    ctx.fillRect(-4, -5, 8, 9);
    ctx.fillStyle = "#ffe290";
    ctx.fillRect(-3, -2, 6, 5);
    ctx.fillStyle = "#ff7436";
    ctx.fillRect(-3, 4, 6, 2);
    ctx.fillRect(0, 6, 1, 3);
  }

  function bat(ctx, size, angle) {
    ctx.scale(size, size);
    ctx.fillStyle = "#141026";
    ctx.fillRect(-2, -1, 4, 5);
    ctx.fillRect(-2, -3, 1, 3);
    ctx.fillRect(1, -3, 1, 3);
    const flap = Math.sin(angle * 9);
    for (const direction of [1, -1]) {
      ctx.save();
      ctx.scale(direction, 1);
      ctx.rotate(flap * 0.64);
      ctx.fillRect(2, -1, 4, 3);
      ctx.fillRect(4, -3, 4, 4);
      ctx.fillRect(7, -4, 3, 2);
      ctx.fillRect(9, -5, 2, 2);
      ctx.restore();
    }
  }

  // 升空、绽放和余辉在同一条时间线上，低帧率下也有相同节奏。
  function fireworks(ctx, x, y, radius, t, color) {
    if (t > 2.2) return;
    ctx.save();
    ctx.translate(x, y);
    ctx.fillStyle = color;
    if (t < 0.55) {
      for (let k = 0; k < 10; k++) {
        ctx.globalAlpha = (1 - k / 10) * 0.8;
        ctx.fillRect(-1, (1 - t / 0.55) * radius * 1.6 + k * 4, 2, 3);
      }
    } else {
      const p = (t - 0.55) / 1.65;
      const distance = radius * (1 - Math.pow(1 - p, 4));
      for (let i = 0; i < 38; i++) {
        const a = (i / 38) * TAU;
        const spread = distance * (1 + 0.12 * Math.sin(i * 22.7)) * (i % 3 ? 1 : 0.68);
        const dx = Math.cos(a) * spread;
        const dy = Math.sin(a) * spread + p * p * 0.62 * radius;
        for (let j = 0; j < 5; j++) {
          const trail = 1 - j * 0.06 * (1 - p);
          ctx.globalAlpha = (1 - p) * (1 - j * 0.2);
          ctx.fillRect(Math.round(dx * trail), Math.round(dy * trail), 2, 2);
        }
      }
    }
    ctx.restore();
  }

  function mount(host) {
    const canvas = document.createElement("canvas");
    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    const isHero = host.id === "hero";
    canvas.className = "season-weather";
    canvas.setAttribute("aria-hidden", "true");
    host.append(canvas);
    const particles = Array.from({ length: 150 }, () => ({
      x: Math.random(), y: Math.random(), size: Math.random(), phase: Math.random() * TAU,
    }));
    let width, height, id, scene;
    let burstStart = -Infinity, treeTop, treeX, treeHeight;
    let townBurst = false;
    for (const tree of host.querySelectorAll(".tree-button")) {
      tree.addEventListener("click", () => {
        if (!appearance.motion || id !== "christmas") return;
        const bounds = tree.getBoundingClientRect();
        townBurst = tree.id === "town-tree";
        const box = host.getBoundingClientRect();
        treeTop = bounds.top - box.top + bounds.height * (townBurst ? 0.12 : 0.1);
        treeX = bounds.left - box.left + bounds.width * (townBurst ? 0.52 : 0.6);
        treeHeight = bounds.height;
        burstStart = time;
        const bulbs = townBurst ? tree.querySelectorAll("i") : host.querySelectorAll(".art-lights i");
        bulbs.forEach((bulb, i) => {
          bulb.animate?.(
            [{ opacity: 1, scale: "1.65" }, { opacity: 0.32, scale: "0.72" }, { opacity: 1, scale: "1.5" }],
            { duration: 1050, delay: i * 37, easing: "ease-in-out" },
          );
        });
      });
    }
    let view = false, frame = 0, last = 0, time = 0, wind = 0, targetWind = 0;
    function resize() {
      width = host.clientWidth;
      height = host.clientHeight;
      const dpr = Math.min(devicePixelRatio || 1, 1.5);
      canvas.width = Math.round(width * dpr);
      canvas.height = Math.round(height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    }
    function draw() {
      const narrow = width <= 740;
      const christmas = id === "christmas";
      const autumn = id === "national";
      const summer = id === "dragon-boat";
      const count = Math.min(particles.length, Math.round(width / (christmas ? 9 : 24)) + 26);
      const speed = christmas ? 1 : 0.67;
      const density = isHero ? count : Math.round(count * 0.67);
      const skyline = narrow ? height - Math.min(width * 0.61, 382) : 0;
      const skyHeight = height - skyline;
      const skyX = (narrow ? 0.17 : width < 1130 ? 0.47 : 0.44) * width;
      ctx.clearRect(0, 0, width, height);
      ctx.save();
      for (let i = 0; i < density; i++) {
        const p = particles[i];
        const drift = time * speed;
        const z = p.size;
        const light = 0.68 + 0.32 * Math.sin(time * 1.7 + p.phase);
        const phase = time + p.phase;
        const x = p.x * width + Math.sin(drift * 0.68 + p.phase) * 17 + wind * (0.6 + z);
        const distance = (p.y * height + drift * (13 + 49 * z)) % (height + 30);
        const y = distance - 15;
        const overCopy = narrow ? y < skyline : x < width * 0.34;
        ctx.save();
        ctx.globalAlpha = (overCopy ? 0.55 : 0.92) * light;
        ctx.fillStyle = "#e0f7ff";
        if (christmas) {
          ctx.translate(Math.floor(x), Math.floor(y));
          if (i % 10 === 0) {
            ctx.rotate(phase * 0.38);
            flake(ctx, 3.6 + z * (narrow ? 1.2 : 3.2));
          } else {
            const r = 1 + z * z * 2.9;
            ctx.fillRect(-r / 2, -r / 2, r, r);
          }
        } else if (id === "lantern" && i % 4 === 0) {
          ctx.translate(x, height - y);
          lantern(ctx, 0.6 + z * 0.75, phase);
        } else if ((autumn || id === "spring" || id === "mid-autumn" || summer) && i % 3 === 0) {
          ctx.translate(x, y);
          ctx.fillStyle = autumn ? (i % 2 ? "#ff7c49" : "#ffb44a") :
            id === "spring" ? "#ff9baa" : summer ? "#8ef8a8" : "#ffda82";
          leaf(ctx, autumn, 0.57 + z, phase + Math.sin(phase * 0.8));
        } else {
          const fy = p.y * height + Math.cos(phase * 0.53) * 17;
          ctx.globalAlpha *= 0.52 + 0.48 * Math.cos(phase * 1.1);
          ctx.translate(x, fy);
          ctx.fillStyle = i % 2 ? scene.glow : scene.accent;
          if (i % 5 === 1) flake(ctx, 3.3);
          else ctx.fillRect(0, 0, 1 + z * 2.5, 1 + z * 2.5);
          if (summer || id === "halloween") {
            ctx.globalAlpha *= 0.2;
            ctx.beginPath();
            ctx.arc(1, 1, 3 + z * 4, 0, TAU);
            ctx.fill();
          }
        }
        ctx.restore();
      }
      if (id === "new-year" || id === "spring") {
        const size = Math.min(68, width * 0.09);
        for (let i = 0; i < 3; i++) {
          fireworks(ctx, skyX + (i - 1) * size * 0.84, skyline + skyHeight * (i === 1 ? 0.17 : 0.28),
            size * (i === 1 ? 0.98 : 0.69), (time + i * 1.85) % 5.55, [scene.glow, "#ffda92", scene.accent][i]);
        }
      } else if (christmas) {
        // 点亮树顶星时，雪花从树枝上方抛出，再沿小抛物线落下。
        const age = time - burstStart;
        if (age < 3) {
          for (let i = 0; i < 78; i++) {
            const p = particles[i];
            const t = age - p.y * 0.55;
            if (t < 0) continue;
            const x = treeX + (p.x - (townBurst ? 0.27 : 0.75)) * treeHeight * 0.58 * t + 6 * Math.sin(4 * t + p.phase);
            const y = treeTop + treeHeight * (0.53 * p.y + 0.45 * t * t - 0.46 * p.size * t);
            ctx.save();
            ctx.translate(x, y);
            ctx.rotate(t * 3 + p.phase);
            ctx.globalAlpha = clamp(1.6 - t, 0, 1);
            ctx.fillStyle = i % 3 ? "#fff7be" : "#e0fcff";
            flake(ctx, 2 + 3 * p.size);
            ctx.restore();
          }
        }
        const u = (time % 19 - 2.4) / 8.5;
        if (u > 0 && u < 1) {
          const x = width * mix(narrow ? -0.12 : 0.24, narrow ? 0.34 : 0.54, u);
          const y = skyline + skyHeight * (0.17 + 0.05 * Math.cos(TAU * u)) + Math.sin(time * 3.4) * 3;
          ctx.globalAlpha = Math.min(u * 6, (1 - u) * 6, 1);
          sleigh(ctx, x, y, clamp(width / 860, 1, 1.8), time);
        }
      } else if (id === "halloween") {
        for (let i = 0; i < 4; i++) {
          const u = ((time + 0.6 * i) % 11) / 8;
          if (u > 1) continue;
          ctx.save();
          ctx.translate(skyX + width * (u - 0.5) * 0.24,
            skyline + skyHeight * (0.2 + 0.04 * i + 0.066 * Math.sin(5 * u)));
          ctx.globalAlpha = Math.min(u * 5, (1 - u) * 5, 1);
          bat(ctx, 0.7 + 0.22 * i, time + i);
          ctx.restore();
        }
      } else if (id === "classic" || id === "mid-autumn") {
        const u = (time % 9) / 1.9;
        if (u < 1) {
          ctx.fillStyle = "#ffebbe";
          for (let i = 0; i < 20; i++) {
            ctx.globalAlpha = Math.sin(u * Math.PI) * (1 - i / 20);
            ctx.fillRect(width * (0.52 - u * 0.28) + i * 3, height * (0.02 + u * 0.24) - i, 3, 2);
          }
        }
      }
      ctx.restore();
    }
    function tick(now) {
      const elapsed = now - last;
      if (elapsed >= 1000 / 32) {
        time += Math.min(0.075, elapsed / 1000);
        last = now;
        wind += (targetWind - wind) * 0.06;
        draw();
      }
      frame = requestAnimationFrame(tick);
    }
    function sync() {
      if (id !== appearance.id) {
        id = appearance.id;
        burstStart = -Infinity;
        scene = window.Festivals.scenes[id];
        time = 0;
      }
      const active = view && !document.hidden && appearance.motion && !document.querySelector("dialog[open]");
      host.classList.toggle("scene-paused", !active);
      if (!active) {
        cancelAnimationFrame(frame);
        frame = 0;
      } else if (!frame) {
        last = performance.now();
        frame = requestAnimationFrame(tick);
      }
    }
    resize();
    new ResizeObserver(resize).observe(host);
    // 顶栏最高 72px，锚点跳转后遮在顶栏下方的图像不必继续绘制。
    new IntersectionObserver(([entry]) => {
      view = entry.isIntersecting;
      sync();
    }, { rootMargin: "-73px 0px 0px" }).observe(host);
    host.addEventListener("pointermove", (event) => {
      targetWind = (event.clientX / width - 0.5) * 60;
    }, { passive: true });
    host.addEventListener("pointerleave", () => { targetWind = 0; });
    window.addEventListener("appearancechange", sync);
    document.addEventListener("visibilitychange", sync);
    return sync;
  }

  const syncs = art.map(mount).filter(Boolean);
  const modalState = new MutationObserver(() => syncs.forEach((sync) => sync()));
  // 也包含稍后载入的节日明信片。
  document.addEventListener("DOMContentLoaded", () => {
    document.querySelectorAll("dialog").forEach((el) =>
      modalState.observe(el, { attributes: true, attributeFilter: ["open"] })
    );
  });
})();
