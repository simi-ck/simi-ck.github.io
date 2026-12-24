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

  // ---------------- 1.5 Artisan Glowing Christmas Tree in Hero Top-Left ----------------
  const heroEl = $("#hero");
  if (heroEl) {
    const heroTree = document.createElement("div");
    heroTree.className = "xmas-hero-tree";
    heroTree.title = "点击圣诞树，点亮平安夜雪花烟花 🎄";
    heroTree.innerHTML = `<svg viewBox="0 0 380 480" fill="none" xmlns="http://www.w3.org/2000/svg">
      <defs>
        <radialGradient id="xtAura" cx="0.5" cy="0.52" r="0.52">
          <stop offset="0%" stop-color="#fbbf24" stop-opacity="0.34"/>
          <stop offset="42%" stop-color="#38bdf8" stop-opacity="0.14"/>
          <stop offset="78%" stop-color="#10b981" stop-opacity="0.06"/>
          <stop offset="100%" stop-color="#030c22" stop-opacity="0"/>
        </radialGradient>
        <radialGradient id="xtStarAura" cx="0.5" cy="0.5" r="0.5">
          <stop offset="0%" stop-color="#fef08a" stop-opacity="0.95"/>
          <stop offset="45%" stop-color="#f59e0b" stop-opacity="0.35"/>
          <stop offset="100%" stop-color="#f59e0b" stop-opacity="0"/>
        </radialGradient>
        <linearGradient id="xtTierDark" x1="0.1" y1="0" x2="0.95" y2="1">
          <stop offset="0%" stop-color="#0b3b36"/>
          <stop offset="55%" stop-color="#115e49"/>
          <stop offset="100%" stop-color="#1a7d58"/>
        </linearGradient>
        <linearGradient id="xtTierMid" x1="0.1" y1="0" x2="0.95" y2="1">
          <stop offset="0%" stop-color="#0f4c43"/>
          <stop offset="55%" stop-color="#16795c"/>
          <stop offset="100%" stop-color="#229b6c"/>
        </linearGradient>
        <linearGradient id="xtTierLight" x1="0.1" y1="0" x2="0.95" y2="1">
          <stop offset="0%" stop-color="#145c50"/>
          <stop offset="52%" stop-color="#1e8e68"/>
          <stop offset="100%" stop-color="#34b37e"/>
        </linearGradient>
        <linearGradient id="xtRim" x1="0" y1="0" x2="1" y2="0.4">
          <stop offset="0%" stop-color="#bae6fd" stop-opacity="0.45"/>
          <stop offset="55%" stop-color="#e0f2fe" stop-opacity="0.72"/>
          <stop offset="100%" stop-color="#fde68a" stop-opacity="0.75"/>
        </linearGradient>
        <linearGradient id="xtTrunk" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0%" stop-color="#3b2314"/>
          <stop offset="60%" stop-color="#6b3f23"/>
          <stop offset="100%" stop-color="#925a34"/>
        </linearGradient>
        <linearGradient id="xtStar" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stop-color="#fffbeb"/>
          <stop offset="50%" stop-color="#fde047"/>
          <stop offset="100%" stop-color="#f59e0b"/>
        </linearGradient>
        <!-- Glossy 3D bauble ornament gradients -->
        <radialGradient id="baubRed" cx="0.34" cy="0.3" r="0.7">
          <stop offset="0%" stop-color="#fecaca"/>
          <stop offset="32%" stop-color="#ef4444"/>
          <stop offset="100%" stop-color="#7f1d1d"/>
        </radialGradient>
        <radialGradient id="baubGold" cx="0.34" cy="0.3" r="0.7">
          <stop offset="0%" stop-color="#fef9c3"/>
          <stop offset="35%" stop-color="#fbbf24"/>
          <stop offset="100%" stop-color="#92400e"/>
        </radialGradient>
        <radialGradient id="baubCyan" cx="0.34" cy="0.3" r="0.7">
          <stop offset="0%" stop-color="#e0f2fe"/>
          <stop offset="35%" stop-color="#38bdf8"/>
          <stop offset="100%" stop-color="#0c4a6e"/>
        </radialGradient>
        <radialGradient id="baubRose" cx="0.34" cy="0.3" r="0.7">
          <stop offset="0%" stop-color="#fce7f3"/>
          <stop offset="35%" stop-color="#f472b6"/>
          <stop offset="100%" stop-color="#831843"/>
        </radialGradient>
        <filter id="xtGlow" x="-40%" y="-40%" width="180%" height="180%">
          <feGaussianBlur stdDeviation="4" result="b"/>
          <feMerge><feMergeNode in="b"/><feMergeNode in="SourceGraphic"/></feMerge>
        </filter>
        <filter id="xtSoft" x="-50%" y="-50%" width="200%" height="200%">
          <feGaussianBlur stdDeviation="7"/>
        </filter>
      </defs>

      <!-- Warm golden & cyan atmospheric halo -->
      <ellipse cx="190" cy="260" rx="176" ry="205" fill="url(#xtAura)"/>
      <!-- Soft bokeh lights floating around tree -->
      <g filter="url(#xtSoft)" opacity="0.55">
        <circle cx="76" cy="180" r="9" fill="#fde047"/>
        <circle cx="308" cy="196" r="11" fill="#69ecdd"/>
        <circle cx="52" cy="312" r="8" fill="#fb7185"/>
        <circle cx="326" cy="336" r="10" fill="#fbbf24"/>
        <circle cx="112" cy="108" r="7" fill="#38bdf8"/>
      </g>

      <!-- Soft snowy base fading naturally into Hero bottom -->
      <ellipse cx="190" cy="462" rx="154" ry="26" fill="#93c5fd" fill-opacity="0.18"/>
      <ellipse cx="190" cy="466" rx="116" ry="16" fill="#e0f2fe" fill-opacity="0.22"/>

      <!-- Trunk -->
      <path d="M174 402 H206 L212 458 H168 Z" fill="url(#xtTrunk)"/>

      <!-- 5 Sculpted Organic Layered Pine Boughs (scalloped branches + warm-snow rim) -->
      <!-- Tier 5 (bottom) -->
      <path d="M190 278 C240 315 296 364 334 408 C306 420 278 412 258 422 C236 428 214 416 190 424 C166 416 144 428 122 422 C102 412 74 420 46 408 C84 364 140 315 190 278 Z" fill="url(#xtTierDark)"/>
      <path d="M52 406 C76 416 102 409 122 419 C144 425 166 413 190 421 C214 413 236 425 258 419 C278 409 304 416 328 406" stroke="url(#xtRim)" stroke-width="3.2" stroke-linecap="round"/>

      <!-- Tier 4 -->
      <path d="M190 220 C235 258 282 302 312 344 C288 355 264 348 244 358 C224 364 208 352 190 360 C172 352 156 364 136 358 C116 348 92 355 68 344 C98 302 145 258 190 220 Z" fill="url(#xtTierMid)"/>
      <path d="M74 342 C94 352 116 346 136 355 C156 361 172 349 190 357 C208 349 224 361 244 355 C264 346 286 352 306 342" stroke="url(#xtRim)" stroke-width="3" stroke-linecap="round"/>

      <!-- Tier 3 -->
      <path d="M190 166 C228 202 266 242 290 280 C268 290 248 283 232 293 C214 298 204 288 190 295 C176 288 166 298 148 293 C132 283 112 290 90 280 C114 242 152 202 190 166 Z" fill="url(#xtTierDark)"/>
      <path d="M96 278 C114 287 132 281 148 290 C166 295 176 285 190 292 C204 285 214 295 232 290 C248 281 266 287 284 278" stroke="url(#xtRim)" stroke-width="2.8" stroke-linecap="round"/>

      <!-- Tier 2 -->
      <path d="M190 116 C220 148 248 182 268 216 C248 225 232 220 218 228 C206 232 198 224 190 230 C182 224 174 232 162 228 C148 220 132 225 112 216 C132 182 160 148 190 116 Z" fill="url(#xtTierMid)"/>
      <path d="M118 214 C134 222 148 218 162 225 C174 229 182 221 190 227 C198 221 206 229 218 225 C232 218 246 222 262 214" stroke="url(#xtRim)" stroke-width="2.6" stroke-linecap="round"/>

      <!-- Tier 1 (top spire) -->
      <path d="M190 72 C210 100 228 128 242 154 C228 162 214 158 204 164 C196 167 194 162 190 166 C186 162 184 167 176 164 C166 158 152 162 138 154 C152 128 170 100 190 72 Z" fill="url(#xtTierLight)"/>
      <path d="M144 152 C155 159 166 156 176 161 C184 164 187 159 190 163 C193 159 196 164 204 161 C214 156 225 159 236 152" stroke="url(#xtRim)" stroke-width="2.4" stroke-linecap="round"/>

      <!-- Warm Golden Swooping Garland Ribbons -->
      <g stroke="#fde68a" stroke-linecap="round" fill="none" opacity="0.72">
        <path d="M148 140 Q190 166 232 136" stroke-width="2.2"/>
        <path d="M124 202 Q192 238 258 196" stroke-width="2.5"/>
        <path d="M100 268 Q194 312 282 260" stroke-width="2.8"/>
        <path d="M78 332 Q196 382 304 326" stroke-width="3"/>
        <path d="M58 394 Q194 440 322 388" stroke-width="3.2"/>
      </g>

      <!-- Warm Twinkling Micro Fairy LEDs along garlands -->
      <g filter="url(#xtGlow)">
        <circle class="xmas-led" style="--ld:1.4s;--ldel:-0.2s" cx="164" cy="149" r="3" fill="#fef08a"/>
        <circle class="xmas-led" style="--ld:1.9s;--ldel:-0.8s" cx="192" cy="153" r="3.2" fill="#fffbeb"/>
        <circle class="xmas-led" style="--ld:1.6s;--ldel:-1.3s" cx="218" cy="145" r="2.8" fill="#69ecdd"/>
        <circle class="xmas-led" style="--ld:2.1s;--ldel:-0.5s" cx="144" cy="212" r="3.2" fill="#fde047"/>
        <circle class="xmas-led" style="--ld:1.5s;--ldel:-1.1s" cx="176" cy="220" r="3" fill="#fbbf24"/>
        <circle class="xmas-led" style="--ld:2.0s;--ldel:-0.3s" cx="212" cy="216" r="3.4" fill="#fffbeb"/>
        <circle class="xmas-led" style="--ld:1.7s;--ldel:-1.5s" cx="242" cy="206" r="3" fill="#69ecdd"/>
        <circle class="xmas-led" style="--ld:1.8s;--ldel:-0.6s" cx="122" cy="278" r="3.4" fill="#fef08a"/>
        <circle class="xmas-led" style="--ld:2.3s;--ldel:-1.2s" cx="158" cy="289" r="3.2" fill="#fb7185"/>
        <circle class="xmas-led" style="--ld:1.5s;--ldel:-0.1s" cx="198" cy="290" r="3.5" fill="#fde047"/>
        <circle class="xmas-led" style="--ld:2.0s;--ldel:-0.9s" cx="238" cy="281" r="3.2" fill="#fffbeb"/>
        <circle class="xmas-led" style="--ld:1.6s;--ldel:-1.4s" cx="268" cy="268" r="3" fill="#38bdf8"/>
        <circle class="xmas-led" style="--ld:2.2s;--ldel:-0.4s" cx="100" cy="342" r="3.6" fill="#fde047"/>
        <circle class="xmas-led" style="--ld:1.7s;--ldel:-1.0s" cx="146" cy="356" r="3.4" fill="#69ecdd"/>
        <circle class="xmas-led" style="--ld:1.9s;--ldel:-1.7s" cx="196" cy="360" r="3.6" fill="#fffbeb"/>
        <circle class="xmas-led" style="--ld:1.5s;--ldel:-0.3s" cx="246" cy="351" r="3.4" fill="#fbbf24"/>
        <circle class="xmas-led" style="--ld:2.1s;--ldel:-0.8s" cx="286" cy="336" r="3.4" fill="#fb7185"/>
        <circle class="xmas-led" style="--ld:1.8s;--ldel:-1.3s" cx="84" cy="402" r="3.6" fill="#fffbeb"/>
        <circle class="xmas-led" style="--ld:2.0s;--ldel:-0.5s" cx="148" cy="414" r="3.6" fill="#fde047"/>
        <circle class="xmas-led" style="--ld:1.6s;--ldel:-1.1s" cx="222" cy="414" r="3.6" fill="#69ecdd"/>
        <circle class="xmas-led" style="--ld:2.2s;--ldel:-0.2s" cx="294" cy="398" r="3.6" fill="#fde047"/>
      </g>

      <!-- Glossy 3D Glass Bauble Ornaments -->
      <g>
        <circle class="xmas-orn" style="--od:2.2s;--odel:-0.3s" cx="176" cy="124" r="7" fill="url(#baubRed)"/>
        <circle class="xmas-orn" style="--od:2.6s;--odel:-1.1s" cx="206" cy="136" r="6.5" fill="url(#baubGold)"/>
        <circle class="xmas-orn" style="--od:2.0s;--odel:-0.7s" cx="156" cy="186" r="8" fill="url(#baubCyan)"/>
        <circle class="xmas-orn" style="--od:2.5s;--odel:-1.4s" cx="218" cy="192" r="8" fill="url(#baubRed)"/>
        <circle class="xmas-orn" style="--od:1.9s;--odel:-0.2s" cx="186" cy="204" r="7" fill="url(#baubGold)"/>
        <circle class="xmas-orn" style="--od:2.4s;--odel:-0.9s" cx="132" cy="252" r="8.5" fill="url(#baubRed)"/>
        <circle class="xmas-orn" style="--od:2.1s;--odel:-1.6s" cx="184" cy="260" r="8" fill="url(#baubRose)"/>
        <circle class="xmas-orn" style="--od:2.7s;--odel:-0.4s" cx="242" cy="254" r="8.5" fill="url(#baubGold)"/>
        <circle class="xmas-orn" style="--od:2.3s;--odel:-1.2s" cx="108" cy="318" r="9.5" fill="url(#baubGold)"/>
        <circle class="xmas-orn" style="--od:1.8s;--odel:-0.6s" cx="164" cy="328" r="9" fill="url(#baubCyan)"/>
        <circle class="xmas-orn" style="--od:2.5s;--odel:-1.5s" cx="222" cy="324" r="9.5" fill="url(#baubRed)"/>
        <circle class="xmas-orn" style="--od:2.0s;--odel:-0.8s" cx="272" cy="314" r="9" fill="url(#baubRose)"/>
        <circle class="xmas-orn" style="--od:2.6s;--odel:-0.1s" cx="96" cy="382" r="9.5" fill="url(#baubRed)"/>
        <circle class="xmas-orn" style="--od:2.2s;--odel:-1.3s" cx="152" cy="390" r="9" fill="url(#baubGold)"/>
        <circle class="xmas-orn" style="--od:1.9s;--odel:-0.5s" cx="212" cy="392" r="9.5" fill="url(#baubCyan)"/>
        <circle class="xmas-orn" style="--od:2.4s;--odel:-1.8s" cx="274" cy="382" r="9.5" fill="url(#baubGold)"/>
      </g>

      <!-- Radiant 8-Point Golden Star Topper with Light Halo -->
      <circle cx="190" cy="62" r="38" fill="url(#xtStarAura)"/>
      <g class="xmas-tree-rays" stroke="#fef08a" stroke-opacity="0.55" stroke-width="1.6" stroke-linecap="round">
        <line x1="190" y1="26" x2="190" y2="98"/>
        <line x1="154" y1="62" x2="226" y2="62"/>
        <line x1="166" y1="38" x2="214" y2="86"/>
        <line x1="214" y1="38" x2="166" y2="86"/>
      </g>
      <polygon class="xmas-tree-star" points="190,34 197,52 217,53 201,65 207,84 190,73 173,84 179,65 163,53 183,52" fill="url(#xtStar)"/>

      <!-- Cozy Wrapped Gift Boxes under the Tree -->
      <g>
        <!-- Ruby red gift -->
        <rect x="92" y="420" width="54" height="42" rx="6" fill="#dc2626"/>
        <rect x="92" y="420" width="54" height="11" rx="4" fill="#ef4444"/>
        <rect x="114" y="420" width="10" height="42" fill="#fde047"/>
        <rect x="92" y="436" width="54" height="8" fill="#fde047"/>
        <path d="M119 420 C110 409 102 414 114 420 M119 420 C128 409 136 414 124 420" stroke="#fef08a" stroke-width="3" stroke-linecap="round"/>
        <!-- Sapphire blue gift -->
        <rect x="230" y="426" width="50" height="36" rx="6" fill="#0284c7"/>
        <rect x="230" y="426" width="50" height="10" rx="4" fill="#0ea5e9"/>
        <rect x="251" y="426" width="8" height="36" fill="#fef08a"/>
        <rect x="230" y="440" width="50" height="7" fill="#fef08a"/>
        <path d="M255 426 C247 416 240 421 250 426 M255 426 C263 416 270 421 260 426" stroke="#fef08a" stroke-width="2.8" stroke-linecap="round"/>
        <!-- Small golden gift -->
        <rect x="148" y="434" width="34" height="28" rx="5" fill="#d97706"/>
        <rect x="162" y="434" width="6" height="28" fill="#fef08a"/>
        <rect x="148" y="445" width="34" height="6" fill="#fef08a"/>
      </g>
    </svg>`;
    heroEl.append(heroTree);

    heroTree.onclick = (e) => {
      e.stopPropagation();
      const r = heroTree.getBoundingClientRect();
      celebrate(r.left + r.width * 0.5, r.top + r.height * 0.28);
    };

    if (!reduce.matches) {
      heroEl.addEventListener("pointermove", (e) => {
        if (!snowEnabled) return;
        const r = heroEl.getBoundingClientRect();
        const dx = (e.clientX - r.left) / r.width - 0.5;
        const dy = (e.clientY - r.top) / r.height - 0.5;
        heroTree.style.transform = `translate3d(${(dx * 10).toFixed(1)}px, ${(dy * 5).toFixed(1)}px, 0)`;
      }, { passive: true });
      heroEl.addEventListener("pointerleave", () => { heroTree.style.transform = ""; });
    }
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
