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

  // ---------------- 1.5 Luminous Background Christmas Tree ----------------
  const bgTree = document.createElement("div");
  bgTree.className = "xmas-bg-tree";
  bgTree.setAttribute("aria-hidden", "true");
  bgTree.innerHTML = `<svg viewBox="0 0 320 420" fill="none" xmlns="http://www.w3.org/2000/svg">
    <defs>
      <radialGradient id="treeHalo" cx="0.5" cy="0.52" r="0.5">
        <stop offset="0%" stop-color="#fbbf24" stop-opacity="0.34"/>
        <stop offset="55%" stop-color="#10b981" stop-opacity="0.14"/>
        <stop offset="100%" stop-color="#061224" stop-opacity="0"/>
      </radialGradient>
      <linearGradient id="pine1" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stop-color="#166534"/>
        <stop offset="100%" stop-color="#0a3b2c"/>
      </linearGradient>
      <linearGradient id="pine2" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stop-color="#15803d"/>
        <stop offset="100%" stop-color="#0d4a35"/>
      </linearGradient>
      <linearGradient id="pine3" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stop-color="#1e9c50"/>
        <stop offset="100%" stop-color="#115e40"/>
      </linearGradient>
      <linearGradient id="starGold" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0%" stop-color="#fef08a"/>
        <stop offset="100%" stop-color="#f59e0b"/>
      </linearGradient>
    </defs>
    <!-- Soft warm halo behind tree -->
    <ellipse cx="160" cy="230" rx="145" ry="175" fill="url(#treeHalo)"/>
    <!-- Snowy ground mound -->
    <ellipse cx="160" cy="404" rx="126" ry="22" fill="#e0f2fe" fill-opacity="0.28"/>
    <!-- Tree trunk -->
    <rect x="144" y="346" width="32" height="54" rx="5" fill="#5c3a21"/>
    <rect x="150" y="346" width="10" height="54" fill="#7c4f2d" opacity="0.55"/>
    <!-- Pine Tiers (bottom to top) with frost snow-dusted rims -->
    <path d="M160 198 L286 356 Q224 370 160 364 Q96 370 34 356 Z" fill="url(#pine1)"/>
    <path d="M40 354 Q96 367 160 361 Q224 367 280 354" stroke="#e0f2fe" stroke-opacity="0.55" stroke-width="4" stroke-linecap="round"/>
    <path d="M160 128 L262 276 Q210 290 160 284 Q110 290 58 276 Z" fill="url(#pine2)"/>
    <path d="M64 274 Q110 287 160 281 Q210 287 256 274" stroke="#e0f2fe" stroke-opacity="0.62" stroke-width="3.6" stroke-linecap="round"/>
    <path d="M160 64 L234 198 Q196 210 160 205 Q124 210 86 198 Z" fill="url(#pine3)"/>
    <path d="M92 196 Q125 207 160 202 Q195 207 228 196" stroke="#f0f9ff" stroke-opacity="0.7" stroke-width="3.2" stroke-linecap="round"/>
    <!-- Draped Golden Garland Ribbons -->
    <path d="M114 148 Q160 174 206 146" stroke="#fde047" stroke-opacity="0.72" stroke-width="2.5" stroke-dasharray="5 5" stroke-linecap="round"/>
    <path d="M84 224 Q160 258 236 222" stroke="#fde047" stroke-opacity="0.75" stroke-width="2.8" stroke-dasharray="6 5" stroke-linecap="round"/>
    <path d="M58 304 Q160 346 262 302" stroke="#fde047" stroke-opacity="0.78" stroke-width="3" stroke-dasharray="6 5" stroke-linecap="round"/>
    <!-- Twinkling Ornaments & Fairy Lights -->
    <g>
      <circle class="xmas-orn" style="--od:1.9s;--odel:-0.2s" cx="142" cy="128" r="6" fill="#f87171"/>
      <circle class="xmas-orn" style="--od:2.4s;--odel:-1.1s" cx="182" cy="144" r="5.5" fill="#fde047"/>
      <circle class="xmas-orn" style="--od:2.1s;--odel:-0.6s" cx="122" cy="176" r="6.5" fill="#38bdf8"/>
      <circle class="xmas-orn" style="--od:2.7s;--odel:-1.5s" cx="196" cy="182" r="6" fill="#fb7185"/>
      <circle class="xmas-orn" style="--od:1.8s;--odel:-0.4s" cx="158" cy="192" r="5" fill="#fef08a"/>
      <circle class="xmas-orn" style="--od:2.5s;--odel:-0.9s" cx="104" cy="242" r="7" fill="#ef4444"/>
      <circle class="xmas-orn" style="--od:2.0s;--odel:-1.7s" cx="152" cy="232" r="6" fill="#69ecdd"/>
      <circle class="xmas-orn" style="--od:2.6s;--odel:-0.3s" cx="210" cy="248" r="7" fill="#fbbf24"/>
      <circle class="xmas-orn" style="--od:2.2s;--odel:-1.2s" cx="182" cy="268" r="5.5" fill="#f472b6"/>
      <circle class="xmas-orn" style="--od:1.9s;--odel:-0.7s" cx="84" cy="316" r="7.5" fill="#fbbf24"/>
      <circle class="xmas-orn" style="--od:2.4s;--odel:-1.4s" cx="132" cy="306" r="6.5" fill="#f87171"/>
      <circle class="xmas-orn" style="--od:2.1s;--odel:-0.1s" cx="176" cy="322" r="7" fill="#38bdf8"/>
      <circle class="xmas-orn" style="--od:2.8s;--odel:-1.9s" cx="232" cy="326" r="7.5" fill="#ef4444"/>
      <circle class="xmas-orn" style="--od:2.0s;--odel:-0.8s" cx="112" cy="344" r="5.5" fill="#34d399"/>
      <circle class="xmas-orn" style="--od:2.3s;--odel:-1.6s" cx="204" cy="348" r="6" fill="#fde047"/>
    </g>
    <!-- Glowing Star Topper -->
    <polygon class="xmas-tree-star" points="160,26 168,46 190,48 173,61 178,82 160,70 142,82 147,61 130,48 152,46" fill="url(#starGold)"/>
    <!-- Cozy Gift Boxes at Base -->
    <g>
      <rect x="86" y="366" width="42" height="34" rx="5" fill="#dc2626"/>
      <rect x="103" y="366" width="8" height="34" fill="#fde047"/>
      <rect x="86" y="379" width="42" height="7" fill="#fde047"/>
      <rect x="192" y="372" width="38" height="28" rx="5" fill="#0284c7"/>
      <rect x="208" y="372" width="6" height="28" fill="#fef08a"/>
      <rect x="192" y="383" width="38" height="6" fill="#fef08a"/>
    </g>
  </svg>`;
  document.body.append(bgTree);

  // Subtle parallax depth on background Christmas tree
  if (!reduce.matches) {
    document.addEventListener("pointermove", (e) => {
      if (!snowEnabled) return;
      const dx = (e.clientX / (W || 1440) - 0.5) * -10;
      const dy = (e.clientY / (H || 900) - 0.5) * -6;
      bgTree.style.transform = `translate3d(${dx.toFixed(1)}px, ${dy.toFixed(1)}px, 0)`;
    }, { passive: true });
  }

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
