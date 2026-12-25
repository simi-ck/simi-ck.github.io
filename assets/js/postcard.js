// 一封来自工作台的节日明信片。直接用浏览器生成 PNG，不上传内容。
(() => {
  "use strict";
  const trigger = document.querySelector("#open-card");
  if (!trigger) return;
  const { scenes, image } = window.Festivals;
  const appearance = window.Appearance;
  const greetings = {
    classic: ["打开明信片",
      ["很高兴在这里遇见你。", "愿这些小工具，给你省下一杯咖啡的时间。"],
      ["机器人今天也在练习抓取。", "希望你一伸手，就能抓住喜欢的生活。"],
      ["今晚的工作台还亮着灯。", "愿每一行好奇，都有机会跑起来。"]],
    christmas: ["拆圣诞礼物",
      ["我让机械臂练习了一整晚，", "终于夹住一片雪花送给你。"],
      ["今晚先把代码放一放。", "热可可刚刚好，窗外也在下雪。"],
      ["愿你写下的愿望都能顺利运行，", "平安和快乐，永远在线。"]],
    "new-year": ["点亮新年",
      ["零点的第一束烟花，送给你。", "愿新的一年，有时间做喜欢的事。"],
      ["今天，新建一个空白项目。", "给每个想试试的念头留个位置。"],
      ["小猫负责倒数，我负责点亮星星。", "你只管许愿就好。"]],
    spring: ["拆新春红包",
      ["给你拜年啦！", "愿团圆有时，灯火可亲，岁岁安康。"],
      ["把一年的好心情打包进红包。", "新岁顺遂，常有惊喜。"],
      ["今年最想听见的提示音，", "是家里人喊你开饭。"]],
    lantern: ["点一盏花灯",
      ["一盏小鱼灯，游过长街和小桥。", "愿它照亮你回家的路。"],
      ["碗里汤圆，窗前月圆。", "愿你牵挂的人，就在身边。"],
      ["今晚把烦恼调暗一点，", "把灯火和笑脸调亮一点。"]],
    "dragon-boat": ["解开粽叶",
      ["竹叶裹住一小份夏天。", "愿你乘风破浪，也有闲时看云。"],
      ["今天的快乐不分甜咸。", "粽叶清香，万事安康。"],
      ["河上鼓声正响，", "愿每一次划桨都离心愿更近。"]],
    "mid-autumn": ["收下月光",
      ["从月亮上借来一小块光，", "装进这张卡片，寄给远方的你。"],
      ["月饼切两半，茶倒两杯。", "愿你的团圆不止在今晚。"],
      ["桂花落了一桌。", "月亮和想念的人，今天都很近。"]],
    national: ["收张旅行照",
      ["今天给自己放个假。", "愿山河辽阔，脚步轻快。"],
      ["长城上遇到一场很好的落日。", "按下快门，也分你一半。"],
      ["小机器人已切换到旅行模式。", "愿你一路有风景，归来有故事。"]],
    halloween: ["领取南瓜糖",
      ["一颗糖换走一个小烦恼。", "黑猫说，今晚可以多拿几颗。"],
      ["今晚的怪事只有一件，", "改完最后一行，所有测试都过了。"],
      ["南瓜灯亮了，魔法也生效了。", "祝你今晚只遇见可爱的小意外。"]],
  };

  const dialog = document.createElement("dialog");
  dialog.className = "season-dialog postcard";
  dialog.setAttribute("aria-labelledby", "card-heading");
  dialog.innerHTML = `
    <div class="season-head">
      <h2 id="card-heading">${pixel("gift")}工作台明信片</h2>
      <button type="button" class="icon-button" aria-label="关闭明信片" autofocus>${icon("close")}</button>
    </div>
    <div class="print">
      <canvas width="1080" height="1260" aria-hidden="true"></canvas>
      <div class="paper-sparks" aria-hidden="true">${Array.from({length: 18}, (_, i) =>
        `<i style="--turn:${i * 20}deg;--delay:${(i % 4) * 0.06}s"></i>`).join("")}</div>
    </div>
    <p id="card-words" class="sr" aria-live="polite"></p>
    <div class="card-controls">
      <button type="button" class="button" id="new-wish">${icon("refresh")}换一句</button>
      <button type="button" class="button primary" id="save-card">${icon("download")}保存贺卡</button>
    </div>
    <p id="card-info" role="status" hidden></p>`;
  document.body.append(dialog);

  const canvas = dialog.querySelector("canvas");
  const ctx = canvas.getContext("2d");
  const save = dialog.querySelector("#save-card");
  const note = dialog.querySelector("#card-info");
  const words = dialog.querySelector("#card-words");
  const font = '"PingFang SC","Microsoft YaHei","Noto Sans CJK SC",system-ui,sans-serif';
  let current, index, picture;

  function draw() {
    const scene = scenes[current];
    const [line1, line2] = greetings[current][index];
    words.textContent = [scene.title, scene.description, line1, line2].join(" ");
    const gold = scene.glow;
    ctx.fillStyle = "#050e28";
    ctx.fillRect(0, 0, 1080, 1260);
    if (picture.complete && picture.naturalWidth) {
      const width = picture.naturalWidth / picture.naturalHeight * 690;
      ctx.drawImage(picture, 1080 - width, 0, width, 690);
    }
    const night = ctx.createLinearGradient(0, 515, 0, 1230);
    night.addColorStop(0, "transparent");
    night.addColorStop(0.24, "#0a1435");
    night.addColorStop(1, "#050e28");
    ctx.fillStyle = night;
    ctx.fillRect(0, 515, 1080, 745);
    ctx.lineWidth = 2;
    ctx.strokeStyle = gold + "aa";
    ctx.strokeRect(23, 23, 1034, 1214);
    ctx.textAlign = "center";
    function print(text, y, style, color) {
      ctx.fillStyle = color;
      ctx.font = style;
      ctx.fillText(text, 540, y, 960);
    }
    print(scene.english.toUpperCase(), 733, "600 32px Jet, monospace", gold);
    print(scene.title, 854, `700 88px ${font}`, "#fff7e6");
    print(line1, 960, `500 43px ${font}`, "#edf5ff");
    print(line2, 1030, `500 43px ${font}`, "#edf5ff");
    ctx.fillStyle = gold;
    for (const x of [385, 540, 695]) {
      ctx.fillRect(x - 3, 1100, 6, 26);
      ctx.fillRect(x - 13, 1110, 26, 6);
    }
    ctx.fillRect(415, 1112, 96, 2);
    ctx.fillRect(570, 1112, 96, 2);
    print("Kun Chen   /   simi-ck.github.io", 1190, "500 29px Jet, monospace", "#b9d0ed");
    note.hidden = true;
    if (appearance.motion) canvas.animate?.([{opacity: 0.4}, {opacity: 1}], {duration: 290});
  }
  function reset() {
    if (current === appearance.id) return;
    if (dialog.open) dialog.close();
    current = appearance.id;
    index = 1;
    trigger.innerHTML = `${pixel("gift")}${greetings[current][0]} ${icon("next")}`;
    trigger.hidden = false;
  }
  reset();
  window.addEventListener("appearancechange", reset);

  trigger.onclick = () => {
    picture = new Image();
    const img = picture;
    save.disabled = true;
    function ready() {
      img.onload = img.onerror = null;
      if (picture !== img) return;
      draw();
      save.disabled = !img.naturalWidth;
      if (save.disabled) {
        note.hidden = false;
        note.textContent = "插画加载失败，请稍后重新打开。";
      }
    }
    img.onload = img.onerror = ready;
    img.src = image(current);
    if (img.complete) ready();
    else draw();
    dialog.showModal();
    dialog.scrollTop = 0;
  };
  dialog.querySelector(".season-head button").onclick = () => dialog.close();
  dialog.addEventListener("click", (event) => {
    if (event.target !== dialog) return;
    const r = dialog.getBoundingClientRect();
    if (event.clientX < r.left || event.clientX > r.right ||
        event.clientY < r.top || event.clientY > r.bottom) dialog.close();
  });
  dialog.querySelector("#new-wish").onclick = () => {
    index = index % (greetings[current].length - 1) + 1;
    draw();
  };
  save.onclick = () => {
    const filename = `simi-ck-${current}-${index}.png`;
    const failed = () => {
      note.hidden = false;
      note.textContent = "当前浏览器无法保存图片。请使用网站地址打开页面，或截图留存。";
    };
    try {
      canvas.toBlob((blob) => {
        if (!blob) return failed();
        const link = document.createElement("a");
        link.href = URL.createObjectURL(blob);
        link.download = filename;
        link.click();
        setTimeout(() => URL.revokeObjectURL(link.href), 30000);
      }, "image/png");
    } catch { failed(); }
  };
})();
