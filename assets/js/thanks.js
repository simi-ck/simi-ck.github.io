// 个人收款码没有到账回调。访客点按钮或打开感谢卡链接时播放本地彩蛋，不记录或上报打赏。
(() => {
  "use strict";
  const dialog = document.querySelector(".donate");
  if (!dialog) return;
  const $ = (s) => dialog.querySelector(s);
  const close = $(".dismiss");
  const appearance = window.Appearance;
  const project = new URLSearchParams(location.search).get("id");
  const notes = {
    fairino: "小机器人把这次升级叫作「好心情 2.0」。",
    folio: "Folio 刚把这杯咖啡译成了「继续加油！」",
    r1: "刚才这一下开心的跳跃，值得逐帧回放。",
  };
  const quips = [
    "电量满了，今晚可以多修一个小 bug。",
    "嘀！已把你的好意存进永久记忆。",
    "天台的小猫也给你留了个爪印。",
    "今天的星星，有一颗是专门为你点亮的。",
  ];
  dialog.insertAdjacentHTML(
    "beforeend",
    `
    <div class="reward-start">
      <button type="button" class="button primary" aria-describedby="manual-note">
        <span class="pixel">${pixel("heart")}</span>我已打赏，解锁彩蛋
      </button>
      <p id="manual-note">手动播放动画，付款以支付平台为准。</p>
    </div>
    <div class="reward" hidden>
      <button type="button" class="night-stage" aria-label="戳戳我，点小机器人或小猫送出爱心">
        <canvas width="224" height="132" aria-hidden="true"></canvas>
        <span class="poke" aria-hidden="true">戳戳我</span>
      </button>
      <div class="reward-body">
        <div class="charge" aria-hidden="true"><span>灵感电量</span><i></i><b>7%</b></div>
        <h2 id="reward-title" tabindex="-1">谢谢你的咖啡！<span class="pixel">${pixel("heart")}</span></h2>
        <p class="reward-text" role="status"></p>
        <div class="reward-actions">
          <button type="button" class="text-link return-code">${icon("back")}返回收款码</button>
          <button type="button" class="button primary play-again">${icon("refresh")}再来一次</button>
        </div>
      </div>
    </div>`,
  );

  const start = $(".reward-start button");
  const reward = $(".reward");
  const canvas = $(".night-stage canvas");
  const stage = $(".night-stage");
  const note = $(".reward-text");
  const charge = $(".charge");
  const power = $(".charge b");
  const poke = $(".poke");
  const back = $(".return-code");
  const backLabel = back.innerHTML;
  let scene, frame, last, started, touched, cat, quip;
  let direct = false;
  function paint(now) {
    const t = !appearance.motion ? 4.4 : Math.min((now - started) / 1000, 6);
    const tap = (now - touched) / 1000;
    if (!last || now - last >= 32 || !appearance.motion) {
      const energy = 7 + Math.round(93 * ease((t - 0.92) / 1.18));
      charge.style.setProperty("--power", energy + "%");
      power.textContent = energy + "%";
      poke.hidden = t < 3.7 || tap < 1.2;
      scene(t, !appearance.motion ? Infinity : tap, cat);
      last = now;
    }
    if (appearance.motion && (t < 6 || tap < 2.2)) frame = requestAnimationFrame(paint);
  }
  function play() {
    cancelAnimationFrame(frame);
    started = performance.now();
    last = 0;
    touched = -Infinity;
    cat = false;
    quip = 0;
    note.textContent = Object.hasOwn(notes, project)
      ? notes[project]
      : "一杯咖啡，两份快乐。我和小机器人一人一份。";
    paint(started);
  }
  function reset() {
    cancelAnimationFrame(frame);
    reward.hidden = true;
    dialog.classList.remove("celebrating");
    dialog.setAttribute("aria-labelledby", "thanks");
    close.setAttribute("aria-label", "关闭收款码");
    dialog.scrollTop = 0;
  }
  function openReward(fromLink) {
    direct = fromLink;
    back.innerHTML = direct ? icon("back") + "浏览网页" : backLabel;
    scene ??= makeScene(canvas);
    dialog.classList.add("celebrating");
    dialog.setAttribute("aria-labelledby", "reward-title");
    close.setAttribute("aria-label", "关闭感谢动画");
    reward.hidden = false;
    if (!dialog.open) dialog.showModal();
    dialog.scrollTop = 0;
    $("#reward-title").focus({ preventScroll: true });
    play();
  }
  start.onclick = () => openReward(false);
  back.onclick = () => {
    if (direct) return dialog.close();
    reset();
    start.focus({ preventScroll: true });
  };
  $(".play-again").onclick = play;
  stage.onclick = (ev) => {
    const r = canvas.getBoundingClientRect();
    const onCat = ev.clientX > r.x + r.width * 0.74 && ev.clientY > r.y + r.height * 0.54;
    cat = onCat || quip === 2;
    note.textContent = quips[cat ? 2 : quip];
    quip = (quip + 1) % quips.length;
    cancelAnimationFrame(frame);
    touched = performance.now();
    last = 0;
    paint(touched);
  };
  dialog.addEventListener("close", () => {
    reset();
    if (direct && location.hash === "#thank-you") {
      history.replaceState(history.state, "", location.pathname + location.search);
    }
    direct = false;
  });
  // 站长确认收到打赏后，可直接分享感谢卡。链接不包含订单或付款人信息。
  function checkLink() {
    if (location.hash === "#thank-you") openReward(true);
    else if (dialog.open && direct) dialog.close();
  }
  window.addEventListener("hashchange", checkLink);
  checkLink();
  let motion = appearance.motion;
  window.addEventListener("appearancechange", () => {
    if (motion === appearance.motion) return;
    motion = appearance.motion;
    if (!reward.hidden) play();
  });

  function clamp(x) {
    return Math.max(0, Math.min(1, x));
  }
  function ease(x) {
    x = clamp(x);
    return x * x * (3 - 2 * x);
  }

  // 用整数网格绘制天台、角色关节、杯子和烟花。静止的夜景只画一次。
  function makeScene(canvas) {
    const bg = document.createElement("canvas");
    bg.width = canvas.width;
    bg.height = canvas.height;
    const { sin, cos, round, PI } = Math;
    const tau = 2 * PI;
    const ink = "#091433",
      mint = "#63fff1",
      rose = "#ff788d",
      gold = "#ffca69";
    const white = "#fff8e8",
      steel = "#7985ba",
      blue = "#394777";
    const palette = [gold, rose, mint, "#bf9aff", "#fff4b5"];
    let ctx = bg.getContext("2d");
    let seed = 512;
    const random = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
    function box(x, y, w, h, color) {
      ctx.fillStyle = color;
      ctx.fillRect(round(x), round(y), round(w), round(h));
    }
    function line(x, y, u, v, color, w = 1) {
      const len = Math.ceil(Math.max(Math.abs(x - u), Math.abs(y - v), 1));
      for (let i = 0; i <= len; i++)
        box(x + ((u - x) * i) / len - w / 2, y + ((v - y) * i) / len - w / 2, w, w, color);
    }
    function bevel(x, y, w, h, r, color) {
      box(x, y + r, w, h - 2 * r, color);
      for (let i = 0; i < r; i++) {
        const cut = Math.max(1, round(r - Math.sqrt(r * r - (r - i - 0.1) ** 2)));
        box(x + cut, y + i, w - 2 * cut, 1, color);
        box(x + cut, y + h - 1 - i, w - 2 * cut, 1, color);
      }
    }
    function disk(x, y, r, c) {
      for (let i = -r; i <= r; i++) {
        const half = round(Math.sqrt(r * r - i * i));
        box(x - half, y + i, half * 2 + 1, 1, c);
      }
    }
    function glow(x, y, r, c) {
      const fill = ctx.createRadialGradient(x, y, 0, x, y, r);
      fill.addColorStop(0, c);
      fill.addColorStop(1, c.slice(0, 7) + "00");
      box(x - r, y - r, r * 2, r * 2, fill);
    }
    function star(x, y, r, c) {
      box(x - r, y, r * 2 + 1, 1, c);
      box(x, y - r, 1, r * 2 + 1, c);
      box(x, y, 1, 1, white);
    }
    function heart(x, y, s, color = rose) {
      const widths = [5, 7, 7, 5, 3, 1];
      widths.forEach((w, i) => box(x - ((w - 1) * s) / 2, y + (i - 2) * s, w * s, s, color));
      box(x - 2 * s, y - 3 * s, 2 * s, s, color);
      box(x + s, y - 3 * s, 2 * s, s, color);
      box(x - s * 2, y - 2 * s, s, s, "#ffdee1");
    }
    function skyline() {
      const fill = ctx.createLinearGradient(0, 0, 0, 89);
      ["#040f32", "#132660", "#49429a", "#fa7993", "#ffb068"].forEach((c, i) => fill.addColorStop(i / 4, c));
      box(0, 0, 224, 132, fill);
      for (let i = 0; i < 116; i++) {
        const x = random() * 224,
          y = random() * 57;
        box(x, y, 1, 1, random() > 0.6 ? "#bad8ff" : "#7479be");
      }
      for (let i = 0; i < 48; i++) {
        const x = random() * 245 - 12,
          y = 32 + random() * 34;
        box(x, y, 6 + random() * 40, 1 + random() * 2, "#7773d44a");
        box(x + 4, y + 2, random() * 22, 1, "#ff9dba4c");
      }
      glow(29, 22, 25, "#ffd7734f");
      for (let y = -9; y <= 9; y++)
        for (let x = -9; x <= 9; x++) {
          const d = x * x + y * y;
          if (d <= 81 && (x - 4) ** 2 + (y + 3) ** 2 > 70)
            box(29 + x, 22 + y, 1, 1, d > 63 ? gold : "#fff3ac");
        }
      for (let layer = 0; layer < 2; layer++) {
        let x = -3;
        while (x < 224) {
          const w = round(4 + random() * 8);
          const height = round((layer ? 5 : 13) + random() * 19);
          const y = 83 - height;
          const color = layer ? "#101941" : "#343470";
          box(x, y, w, height, color);
          box(x + 2, y - 2, w - 4, 3, color);
          box(x, y, 1, height, layer ? "#263064" : "#62559b");
          if (random() > 0.7) {
            box(x + 3, y - 7, 1, 6, color);
            box(x + 3, y - 8, 1, 1, rose);
          }
          for (let wx = x + 2; wx < x + w - 1; wx += 3)
            for (let wy = y + 2; wy < 82; wy += 3) {
              if (random() < 0.46)
                box(wx, wy, 2, 1, ["#9ab4ff", "#ffad70", "#bd719e", "#527ef7"][Math.floor(random() * 4)]);
            }
          x += w + round(random() * 2);
        }
      }
      // 靠水的电视塔和摩天轮。
      line(51, 82, 57, 48, "#142558", 3);
      line(63, 82, 57, 48, "#182958", 3);
      line(57, 58, 57, 32, "#111d4c");
      disk(57, 54, 5, "#142457");
      disk(57, 42, 2, "#ff99ad");
      box(52, 53, 11, 2, "#ffae83");
      box(54, 50, 7, 1, "#fff4b1");
      box(57, 32, 1, 2, rose);
      line(172, 82, 181, 65, ink, 3);
      line(190, 82, 181, 65, ink, 3);
      for (let i = 0; i < 96; i++) {
        const a = (tau * i) / 96,
          x = 181 + cos(a) * 15,
          y = 65 + sin(a) * 15;
        if (i % 8 === 0) line(181, 65, x, y, "#bb729b");
        box(x, y, 1, 1, "#ffcb97");
        if (i % 6 === 0) box(x - 1, y - 1, 2, 2, "#ff8496");
      }
      disk(181, 65, 2, gold);
      box(0, 82, 224, 26, "#0c2359");
      for (let i = 0; i < 180; i++) {
        const x = random() * 224,
          y = 82 + random() * 25;
        box(x, y, random() * 10, 1, palette[i % 5] + (i % 4 ? "33" : "88"));
      }
      for (let i = 0; i < 224; i += 5) box(i, 81, 3, 1, i % 3 ? gold : mint);
      box(0, 107, 224, 25, ink);
      box(0, 108, 224, 10, "#685987");
      box(0, 108, 224, 1, "#ffb18e");
      box(0, 110, 224, 1, "#ab7593");
      box(0, 118, 224, 2, "#a36d85");
      box(0, 122, 224, 10, "#1d2853");
      for (let x = 0; x < 240; x += 35) {
        line(x, 109, x - 6, 119, "#40375f", 2);
        box(x - 6, 122, 2, 10, ink);
        box(x + 6, 114, 8, 1, "#977399");
      }
      // 窗边的盆栽。
      bevel(11, 97, 19, 18, 2, ink);
      box(13, 101, 15, 12, "#a54148");
      box(15, 101, 9, 12, "#e07a4e");
      box(10, 98, 21, 4, "#ffb260");
      box(11, 99, 18, 3, "#e68650");
      for (const [x, y] of [
        [4, 86],
        [2, 94],
        [11, 80],
        [32, 79],
        [37, 90],
        [28, 89],
        [21, 74],
        [15, 88],
      ]) {
        line(20, 98, x, y, "#0c3346", 4);
        line(20, 96, x, y, "#3e8864", 2);
        bevel(x - 4, y - 2, 10, 6, 2, "#136158");
        box(x - 2, y - 3, 6, 2, "#a3c45e");
        box(x - 1, y - 1, 6, 1, "#68b867");
      }
    }
    skyline();
    ctx = canvas.getContext("2d");
    ctx.imageSmoothingEnabled = false;

    function kitten(t, hop) {
      ctx.save();
      ctx.translate(183, round(115 - hop * 10));
      // 尾巴、爪子和竖耳。
      line(7, -3, 18, -3, ink, 6);
      line(18, -3, 22, -8, ink, 6);
      line(22, -8, 21 + sin(t * 4) * 3, -15, ink, 6);
      line(7, -3, 18, -3, "#ca6641", 4);
      line(18, -3, 22, -8, "#f98e4e", 4);
      line(22, -8, 21 + sin(t * 4) * 3, -15, "#ffb95d", 4);
      bevel(-10, -17, 22, 18, 5, ink);
      bevel(-8, -16, 18, 15, 4, "#e98340");
      bevel(-6, -15, 11, 13, 4, white);
      for (const s of [-1, 1]) {
        line(8 * s, -15, 10 * s, -28, ink, 3);
        line(10 * s, -28, 3 * s, -20, ink, 3);
        line(9 * s, -24, 6 * s, -19, "#ff9c5f", 4);
        bevel(5 * s - 3, -3, 7, 3, 1, white);
      }
      bevel(-12, -23, 24, 16, 5, ink);
      bevel(-11, -22, 22, 14, 4, "#fcaa59");
      bevel(-8, -14, 15, 6, 3, white);
      box(-2, -22, 2, 4, "#d36548");
      box(2, -22, 2, 3, "#d36548");
      const blink = t % 2.7 < 0.14 || hop > 0.2;
      for (const s of [-1, 1]) {
        box(s * 6 - 1, blink ? -15 : -17, 3, blink ? 1 : 3, ink);
        box(8 * s - 1, -13, 3, 1, rose);
      }
      box(-2, -14, 3, 2, ink);
      box(-1, -12, 1, 1, ink);
      ctx.restore();
    }
    function arm(side, x, y) {
      // 两段短臂绕肩和肘分别转动，手掌始终跟随杯柄。
      const sx = side * 15,
        sy = 84;
      const dx = x - sx,
        dy = y - sy;
      const d = Math.max(1, Math.hypot(dx, dy));
      const lift = Math.sqrt(Math.max(0, 16 * 16 - (d * d) / 4));
      const ex = round((sx + x) / 2 - ((side * dy) / d) * lift);
      const ey = round((sy + y) / 2 + ((side * dx) / d) * lift);
      for (const [w, color] of [
        [12, ink],
        [9, steel],
        [6, white],
      ]) {
        line(sx, sy, ex, ey, color, w);
        line(ex, ey, x, y, color, w);
      }
      disk(ex, ey, 5, ink);
      disk(ex, ey, 4, steel);
      disk(ex, ey, 2, blue);
      disk(ex, ey, 1, mint);
      bevel(x - 6, y - 6, 13, 13, 4, ink);
      bevel(x - 5, y - 5, 11, 10, 3, steel);
      bevel(x - 5, y - 5, 9, 8, 3, white);
      for (let i = 0; i < 3; i++) box(x - 4 + i * 3, y - 3, 1, 3, "#a6aacc");
    }
    function coffee(x, y, t, sip) {
      ctx.save();
      ctx.translate(round(x), round(y));
      const steam = 1 - sip;
      for (let j = 0; j < 2; j++) {
        for (let i = 0; i < 11; i++) {
          ctx.globalAlpha = steam * (0.77 - i / 16);
          box(j * 6 - 4 + sin(t * 7 + i * 0.7 + j) * 1.6, -9 - i, 2, 1, white);
        }
      }
      ctx.globalAlpha = 1;
      ctx.rotate(-sip * 0.26);
      bevel(5, -6, 10, 12, 3, ink);
      bevel(7, -4, 6, 8, 2, "#ffc87b");
      box(8, -2, 3, 4, ink);
      bevel(-10, -9, 20, 19, 4, ink);
      bevel(-9, -8, 18, 16, 3, "#da4d35");
      bevel(-9, -7, 15, 14, 3, "#ff8a3e");
      box(-8, -4, 2, 9, "#ffb852");
      bevel(-10, -9, 20, 5, 2, "#ffd583");
      bevel(-8, -8, 16, 3, 1, "#76362f");
      box(-6, -7, 6, 1, "#df8e4c");
      heart(-1, 1, 1, white);
      ctx.restore();
    }
    function head(t, sip, joy, charge) {
      const light = joy ? rose : mint;
      const lean = round(2 * sin(t * 3) + sip * 3);
      // 两侧耳机、绘有高光的外壳和深色面屏。
      line(0, 46, lean, 30, ink, 4);
      line(0, 46, lean, 30, "#a7aed6", 2);
      glow(lean, 30, 12, light + "8d");
      disk(lean, 30, 5, ink);
      disk(lean, 30, 4, light);
      box(lean - 2, 28, 3, 2, white);
      for (const s of [-1, 1]) {
        bevel(s * 29 - 5, 51, 11, 21, 4, ink);
        bevel(s * 29 - 4, 53, 9, 17, 3, steel);
        box(s * 32 - 1, 56, 2, 10, light);
      }
      bevel(-31, 37, 62, 44, 12, ink);
      bevel(-29, 39, 58, 40, 10, steel);
      bevel(-29, 39, 57, 37, 10, "#ced1ee");
      bevel(-29, 39, 53, 34, 10, white);
      box(-21, 41, 22, 2, "#ffffff");
      box(17, 42, 5, 2, "#ffc580");
      bevel(-25, 45, 50, 30, 9, "#454271");
      bevel(-25, 46, 50, 27, 8, "#080f2b");
      bevel(-23, 48, 46, 21, 7, "#041933");
      box(-17, 48, 14, 1, "#24517a");
      box(-20, 50, 4, 1, "#243263");
      for (const s of [-1, 1]) {
        const x = s * 12;
        if (joy) {
          glow(x, 58, 12, rose + "70");
          heart(x - 1, 58, 2);
        } else if (sip > 0.55) {
          line(x - 4, 60, x, 56, mint, 2);
          line(x, 56, x + 4, 60, mint, 2);
        } else {
          const h = t < 0.36 ? 3 : 10;
          glow(x, 58, 9, mint + "6d");
          bevel(x - 3, 58 - h / 2, 6, h, 1, mint);
          box(x - 2, 58 - h / 2 + 1, 3, 1, white);
        }
        if (charge > 0.15) box(s * 17 - 2, 65, 5, 2, rose);
      }
      line(-4, 64, -2, 66, mint, 2);
      box(-2, 65, 5, 2, mint);
      line(2, 66, 4, 64, mint, 2);
    }
    function robot(t, hop, sip, charge, tap) {
      const joy = charge > 0.67 || tap < 1.5;
      const y = round(3 * sin((sip * PI) / 2) + 3 * sin(PI * clamp((t - 1.75) / 0.4)) - hop * 18);
      ctx.save();
      ctx.translate(112, y);
      for (const s of [-1, 1]) {
        const x = s * 10;
        if (hop > 0.01) {
          const h = round(hop * (15 + sin(t * 33 + s) * 3));
          glow(x, 116, 14, "#52ffe7b0");
          line(x, 115, x, 115 + h * 0.6, "#07abef", 7);
          line(x, 115, x, 115 + h, mint, 3);
          box(x - 2, 116, 4, h * 0.5, white);
        }
        bevel(x - 6, 98, 12, 15, 3, ink);
        box(x - 4, 99, 8, 12, steel);
        bevel(x - 9, 106, 18, 11, 4, ink);
        bevel(x - 7, 107, 14, 7, 3, steel);
        bevel(x - 7, 107, 13, 5, 2, white);
        box(x - 4, 114, 8, 1, mint);
      }
      bevel(-19, 73, 38, 33, 9, ink);
      bevel(-17, 75, 34, 28, 7, steel);
      bevel(-17, 76, 32, 24, 7, "#e8e4f4");
      bevel(-15, 78, 27, 18, 6, white);
      bevel(-11, 84, 22, 11, 3, blue);
      bevel(-10, 85, 20, 9, 2, ink);
      for (let i = 0; i < 4; i++) box(-7 + i * 4, 87, 3, 5, i === 0 || i < charge * 4 ? mint : blue);
      const wave = ease((t - 1.95) / 0.43);
      const waveX = -29 - 10 * wave + wave * 5 * sin(t * 13);
      arm(-1, round(waveX), round(94 - 26 * wave + wave * 2 * cos(t * 13)));
      const mugX = round(34 - sip * 31),
        mugY = round(88 - sip * 15);
      arm(1, mugX + 8, mugY + 3);
      ctx.save();
      ctx.translate(0, round(2 * sin(t * 3) - 1 + 3 * sip));
      head(t, sip, joy, charge);
      ctx.restore();
      coffee(mugX, mugY, t, sip);
      ctx.restore();
    }

    function fireworks(x, y, age, idx) {
      if (age < 0 || age > 2.1) return;
      if (age < 0.45) {
        const top = 82 - (82 - y) * ease(age / 0.45);
        line(x, top, x, top + 7, "#ffcb8380", 2);
        star(x, top, 1, white);
        return;
      }
      const u = (age - 0.45) / 1.65;
      const r = (1 - (1 - u) ** 3) * 1.45;
      ctx.globalAlpha = clamp((1 - u) * 2);
      for (let j = 0; j < 60; j++) {
        const a = (tau * j) / 60;
        const px = 16 * sin(a) ** 3;
        const py = 13 * cos(a) - 5 * cos(2 * a) - 2 * cos(3 * a) - cos(4 * a);
        box(x + px * r, y - py * r + 11 * u * u, 1 + (j % 4 === 1), 1 + (j % 4 === 1), palette[idx]);
      }
      ctx.globalAlpha = 1;
    }
    function confetti(x, y, sec) {
      if (sec < 0 || sec > 2.1) return;
      ctx.globalAlpha = clamp(2.1 - sec);
      for (let j = 0; j < 43; j++) {
        const a = (j * 1.6) % PI;
        const speed = 31 + ((j * 47) % 68);
        const px = x + cos(a) * speed * sec;
        const py = y - sin(a) * speed * sec + 34 * sec ** 2;
        if (j % 8 === 0) heart(px, py, 1, palette[j % 5]);
        else box(px, py, sin(j + sec * 8) > 0 ? 3 : 1, 2, palette[j % 5]);
      }
      ctx.globalAlpha = 1;
    }
    return (t, tap, cat) => {
      ctx.drawImage(bg, 0, 0);
      for (const [x, y] of [
        [12, 37],
        [48, 14],
        [80, 23],
        [135, 14],
        [159, 38],
        [183, 21],
        [211, 32],
      ]) {
        star(x, y, round(1.45 + sin(x + t * 5)), gold);
      }
      const meteor = clamp(t / 1.6);
      if (meteor < 1) {
        const x = 173 - meteor * 116,
          y = meteor * 45;
        line(x, y, x + 12, y - 5, "#9bcefa8a");
        star(x, y, 1, white);
      }
      const wheel = (t + Math.min(tap, 3)) * 2;
      for (let i = 0; i < 8; i++) {
        const a = (i * PI) / 4 + wheel * 0.16;
        box(180 + cos(a) * 15, 64 + sin(a) * 15, 2, 2, i % 2 ? gold : white);
      }
      for (let i = 0; i < 43; i++) {
        const x = (i * 73) % 224,
          y = 83 + (i % 21);
        box(x + sin(t * 2 + i) * 4, y, 2 + (i % 5), 1, i % 2 ? "#ffc081a0" : "#74d4ff80");
      }
      const jump = 4 * clamp((t - 2.12) / 1.2) * (1 - clamp((t - 2.12) / 1.2));
      const extra = tap < 0.68 ? sin(PI * clamp(tap / 0.68)) : 0;
      const hop = Math.max(jump, cat ? 0 : extra * 0.6);
      const sip = ease((t - 0.4) / 0.61) - ease((t - 1.39) / 0.65);
      const charge = ease((t - 0.92) / 1.18);
      fireworks(44, 42, t - 1.75, 1);
      fireworks(178, 30, t - 2.12, 0);
      fireworks(50, 33, t - 3.22, 2);
      fireworks(cat ? 177 : 43, 34, tap, cat ? 0 : 1);
      bevel(84 + hop * 8, 112, 56 - hop * 16, 6, 3, "#1011379c");
      kitten(t, cat ? extra : jump * 0.3);
      robot(t, hop, sip, charge, tap);
      if (t > 2.03) {
        for (const [x, y, s] of [
          [71, 39, 1],
          [151, 45, 2],
          [165, 31, 1],
          [200, 79, 1],
        ]) {
          heart(x + sin(x + t * 2), y + sin(t * 3 + x) * 3, s);
        }
      }
      confetti(112, 65, t - 2.16);
      confetti(cat ? 184 : 112, cat ? 87 : 59, tap);
    };
  }
})();
