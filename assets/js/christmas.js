// simi-ck.github.io — Christmas Eve Snowfall, Interactive Wind Breeze,
// Twinkling Fairy String Lights & Festive Snow-Star Celebration
(() => {
  "use strict";
  const $ = (s, b = document) => b.querySelector(s);
  const reduce = matchMedia("(prefers-reduced-motion: reduce)");

  let snowEnabled = true;
  try {
    if (localStorage.getItem("xmas_snow") === "off") snowEnabled = false;
  } catch {}

  const greetings = [
    "🎄 圣诞快乐！愿你的代码零 Bug，机械臂稳稳抓起好运 ✨",
    "❄️ 平安夜快乐！愿冬日雪景与温暖咖啡常伴左右 ☕",
    "🎅 Merry Christmas! 祝你新的一年灵感不断、万事顺意 🎁",
    "✨ 下雪啦！点击页面任意处可以撒落圣诞星雪 ❄️",
  ];
  let greetIdx = 0;

  function showToast(msg) {
    const t = $("#toast");
    if (!t) return;
    t.textContent = msg;
    t.classList.add("on");
    clearTimeout(t._xmasT);
    t._xmasT = setTimeout(() => t.classList.remove("on"), 3400);
  }

  // ---------------- 1. Twinkling Fairy String Lights under Sticky Header ----------------
  const lights = document.createElement("div");
  lights.className = "xmas-lights";
  lights.setAttribute("aria-hidden", "true");
  const bulbColors = ["#fbbf24", "#f87171", "#34d399", "#38bdf8", "#fde68a", "#fb7185"];
  const bulbCount = window.innerWidth < 680 ? 14 : 26;
  lights.innerHTML = Array.from({ length: bulbCount }, (_, i) => {
    const col = bulbColors[i % bulbColors.length];
    const dur = (1.8 + (i % 5) * 0.42).toFixed(2);
    const delay = (-(i * 0.37) % 3).toFixed(2);
    return `<span class="xmas-bulb" style="--bulb-col:${col};--bulb-dur:${dur}s;--bulb-delay:${delay}s;"></span>`;
  }).join("");
  document.body.append(lights);

  // ---------------- 2. Multi-Layer Realistic Snowfall + Interactive Wind Canvas ----------------
  const canvas = document.createElement("canvas");
  canvas.className = "snow-canvas";
  canvas.setAttribute("aria-hidden", "true");
  document.body.append(canvas);
  const ctx = canvas.getContext("2d");

  let W = 0, H = 0;
  function resize() {
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    W = window.innerWidth;
    H = window.innerHeight;
    canvas.width = Math.round(W * dpr);
    canvas.height = Math.round(H * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }
  resize();
  window.addEventListener("resize", resize, { passive: true });

  // 3 depth layers: far mist, mid flakes, foreground rotating crystal snowflakes
  const FLAKE_COUNT = window.innerWidth < 680 ? 55 : 95;
  function makeFlake(randomY = true) {
    const layer = Math.random();
    const crystal = layer > 0.86;
    return {
      x: Math.random() * (W || 1440),
      y: randomY ? Math.random() * (H || 900) : -12 - Math.random() * 40,
      r: crystal ? 4.5 + Math.random() * 4.2 : layer > 0.45 ? 1.8 + Math.random() * 2.2 : 0.9 + Math.random() * 1.2,
      vy: crystal ? 0.95 + Math.random() * 0.75 : layer > 0.45 ? 0.65 + Math.random() * 0.85 : 0.35 + Math.random() * 0.45,
      vx: (Math.random() - 0.5) * 0.35,
      swayAmp: 0.25 + Math.random() * 0.65,
      swayFreq: 0.008 + Math.random() * 0.014,
      phase: Math.random() * Math.PI * 2,
      rot: Math.random() * Math.PI,
      vrot: (Math.random() - 0.5) * 0.025,
      alpha: crystal ? 0.78 : layer > 0.45 ? 0.62 + Math.random() * 0.28 : 0.32 + Math.random() * 0.25,
      crystal,
    };
  }
  const flakes = Array.from({ length: FLAKE_COUNT }, () => makeFlake(true));

  // Extra festive celebration snow-stars spawned on clicks / holiday button
  const bursts = [];

  // Track gentle mouse breeze
  let mouseX = -999, mouseY = -999, windBoost = 0;
  let lastMx = 0;
  document.addEventListener("pointermove", (e) => {
    if (lastMx) {
      const dx = e.clientX - lastMx;
      windBoost = Math.max(-2.6, Math.min(2.6, windBoost + dx * 0.015));
    }
    lastMx = e.clientX;
    mouseX = e.clientX;
    mouseY = e.clientY;
  }, { passive: true });
  document.addEventListener("pointerleave", () => { mouseX = -999; mouseY = -999; });

  function drawCrystal(c, x, y, r, rot) {
    c.save();
    c.translate(x, y);
    c.rotate(rot);
    c.lineWidth = Math.max(1, r * 0.16);
    c.lineCap = "round";
    for (let i = 0; i < 6; i++) {
      c.rotate(Math.PI / 3);
      c.beginPath();
      c.moveTo(0, 0);
      c.lineTo(0, -r);
      c.moveTo(0, -r * 0.58);
      c.lineTo(-r * 0.26, -r * 0.8);
      c.moveTo(0, -r * 0.58);
      c.lineTo(r * 0.26, -r * 0.8);
      c.stroke();
    }
    c.restore();
  }

  function spawnFestiveBurst(x, y, big = false) {
    if (!snowEnabled || reduce.matches) return;
    const cols = ["#ffffff", "#e0f2fe", "#fde047", "#f87171", "#34d399", "#fbbf24"];
    const n = big ? 48 : 8;
    for (let i = 0; i < n; i++) {
      const ang = big ? Math.random() * Math.PI * 2 : (Math.PI * 2 * i) / n + Math.random() * 0.4;
      const spd = big ? 2.5 + Math.random() * 6.5 : 1.4 + Math.random() * 2.6;
      bursts.push({
        x,
        y,
        vx: Math.cos(ang) * spd,
        vy: Math.sin(ang) * spd - (big ? 2.8 : 0.9),
        r: big ? 4 + Math.random() * 5 : 3.2 + Math.random() * 3.4,
        rot: Math.random() * Math.PI,
        vrot: (Math.random() - 0.5) * 0.12,
        alpha: 1,
        decay: big ? 0.011 + Math.random() * 0.008 : 0.02 + Math.random() * 0.014,
        color: cols[i % cols.length],
        kind: i % 2 === 0 ? "crystal" : "dot",
      });
    }
  }

  // Click anywhere spawns delicate bonus snow crystals alongside motion.js ripples
  document.addEventListener("pointerdown", (e) => {
    if (e.button === 2) return;
    spawnFestiveBurst(e.clientX, e.clientY, false);
  }, { passive: true });

  let t = 0;
  function tick() {
    if (snowEnabled && !reduce.matches && !document.hidden) {
      t += 1;
      windBoost *= 0.96;
      const globalWind = Math.sin(t * 0.006) * 0.45 + windBoost;
      const isLight = document.documentElement.dataset.theme === "light";
      const flakeColor = isLight ? "#c8e4ff" : "#ffffff";
      const strokeColor = isLight ? "#7dd3fc" : "#e6f6ff";

      ctx.clearRect(0, 0, W, H);

      for (const f of flakes) {
        f.y += f.vy;
        f.x += f.vx + Math.sin(t * f.swayFreq + f.phase) * f.swayAmp + globalWind * (f.crystal ? 0.7 : 0.35);
        f.rot += f.vrot;

        // Gentle cursor breeze push
        if (mouseX > -500) {
          const dx = f.x - mouseX;
          const dy = f.y - mouseY;
          const d2 = dx * dx + dy * dy;
          if (d2 < 11000 && d2 > 1) {
            const d = Math.sqrt(d2);
            const force = (1 - d / 105) * 1.45;
            f.x += (dx / d) * force;
            f.y += (dy / d) * force * 0.5;
          }
        }

        if (f.y > H + 18) {
          Object.assign(f, makeFlake(false));
        } else if (f.x > W + 20) {
          f.x = -16;
        } else if (f.x < -20) {
          f.x = W + 16;
        }

        ctx.globalAlpha = f.alpha;
        if (f.crystal) {
          ctx.strokeStyle = strokeColor;
          drawCrystal(ctx, f.x, f.y, f.r, f.rot);
        } else {
          ctx.fillStyle = flakeColor;
          ctx.beginPath();
          ctx.arc(f.x, f.y, f.r, 0, Math.PI * 2);
          ctx.fill();
        }
      }

      // Festive burst snow crystals
      for (let i = bursts.length - 1; i >= 0; i--) {
        const b = bursts[i];
        b.x += b.vx;
        b.y += b.vy;
        b.vx *= 0.96;
        b.vy = b.vy * 0.96 + 0.085;
        b.rot += b.vrot;
        b.alpha -= b.decay;
        if (b.alpha <= 0.02) {
          bursts.splice(i, 1);
          continue;
        }
        ctx.globalAlpha = Math.max(0, b.alpha);
        if (b.kind === "crystal") {
          ctx.strokeStyle = b.color;
          drawCrystal(ctx, b.x, b.y, b.r, b.rot);
        } else {
          ctx.fillStyle = b.color;
          ctx.beginPath();
          ctx.arc(b.x, b.y, b.r * 0.55, 0, Math.PI * 2);
          ctx.fill();
        }
      }
      ctx.globalAlpha = 1;
    }
    requestAnimationFrame(tick);
  }
  requestAnimationFrame(tick);

  // ---------------- 3. Interactive Festive Celebration Controls ----------------
  function celebrate(cx, cy) {
    if (!snowEnabled) {
      snowEnabled = true;
      document.body.classList.remove("xmas-off");
      try { localStorage.setItem("xmas_snow", "on"); } catch {}
      const sbtn = $("#snow-toggle");
      if (sbtn) sbtn.classList.remove("off");
    }
    spawnFestiveBurst(cx, cy, true);
    setTimeout(() => spawnFestiveBurst(W * 0.25, H * 0.32, true), 160);
    setTimeout(() => spawnFestiveBurst(W * 0.75, H * 0.28, true), 320);
    showToast(greetings[greetIdx % greetings.length]);
    greetIdx++;
  }

  function mountChristmasUI() {
    document.body.classList.toggle("xmas-off", !snowEnabled);

    // Hero festive pill next to online presence
    const presence = $(".presence");
    if (presence && !$("#xmas-pill")) {
      const pill = document.createElement("button");
      pill.id = "xmas-pill";
      pill.type = "button";
      pill.className = "xmas-pill";
      pill.innerHTML = `<span class="xmas-pill-icon">🎄</span><span>Merry Christmas · 平安夜快乐</span>`;
      pill.title = "点击放一场圣诞雪花烟花";
      pill.onclick = (e) => celebrate(e.clientX || W / 2, e.clientY || H / 3);
      presence.append(pill);
    }

    // Floating festive Christmas Tree celebration button (bottom-right)
    if (!$("#xmas-fab")) {
      const fab = document.createElement("button");
      fab.id = "xmas-fab";
      fab.type = "button";
      fab.className = "xmas-fab";
      fab.textContent = "🎄";
      fab.title = "点击撒落圣诞星雪与祝福";
      fab.setAttribute("aria-label", "点击撒落圣诞星雪与祝福");
      fab.onclick = () => {
        const r = fab.getBoundingClientRect();
        celebrate(r.left + r.width / 2, r.top);
      };
      document.body.append(fab);
    }

    // Snowfall toggle button in header nav tools
    const tools = $(".nav-tools");
    if (tools && !$("#snow-toggle")) {
      const btn = document.createElement("button");
      btn.id = "snow-toggle";
      btn.type = "button";
      btn.className = "icon-button snow-toggle-btn" + (snowEnabled ? "" : " off");
      btn.textContent = "❄";
      const sync = () => {
        btn.classList.toggle("off", !snowEnabled);
        btn.title = snowEnabled ? "圣诞下雪氛围已开启（点击关闭）" : "圣诞下雪氛围已关闭（点击开启）";
        btn.setAttribute("aria-label", btn.title);
        document.body.classList.toggle("xmas-off", !snowEnabled);
      };
      sync();
      btn.onclick = () => {
        snowEnabled = !snowEnabled;
        try { localStorage.setItem("xmas_snow", snowEnabled ? "on" : "off"); } catch {}
        sync();
        if (snowEnabled) {
          const r = btn.getBoundingClientRect();
          spawnFestiveBurst(r.left + r.width / 2, r.top + r.height + 10, true);
        }
      };
      tools.prepend(btn);
    }
  }

  requestAnimationFrame(mountChristmasUI);
})();
