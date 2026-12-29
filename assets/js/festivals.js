// 页面只请求当前场景。日期和选择逻辑不依赖 DOM，可用 node --test 验证。
(() => {
  "use strict";

  const scenes = {
    classic: {
      name: "日常", title: "机械工坊", english: "Robot Workshop",
      accent: "#68f1dc", light: "#006f69", glow: "#77ceff",
      description: "小机器人在江边的工作台前写代码，机械臂在一旁待命。",
    },
    "new-year": {
      name: "元旦", place: "跨年港湾", title: "新年快乐", english: "Happy New Year",
      accent: "#d1bbff", light: "#6444aa", glow: "#ffd994",
      description: "午夜钟响，机器人点起仙女棒，和小猫一起看跨年烟花。",
    },
    spring: {
      name: "春节", place: "梅雪灯市", title: "新春快乐", english: "Happy Lunar New Year",
      accent: "#ffb9a0", light: "#a13521", glow: "#ffd382",
      description: "窗外烟花盛放，红灯笼下的小机器人递来一封梅花红包。",
    },
    lantern: {
      name: "元宵", place: "水乡灯会", title: "元宵喜乐", english: "Lantern Festival",
      accent: "#ffb3d0", light: "#9b2d60", glow: "#ffda93",
      description: "机器人提着鱼灯走过水乡，桥下倒映着两岸的灯火。",
    },
    "dragon-boat": {
      name: "端午", place: "碧水龙舟", title: "端午安康", english: "Dragon Boat Festival",
      accent: "#8df1bd", light: "#04674c", glow: "#e2f58f",
      description: "江面龙舟竞渡，机器人在龙头旁捧着一颗青粽。",
    },
    "mid-autumn": {
      name: "中秋", place: "桂月湖心", title: "中秋快乐", english: "Mid-Autumn Festival",
      accent: "#ffdc93", light: "#87510c", glow: "#ffe4a7",
      description: "桂树下，小机器人和白兔相伴赏月，桌上摆着茶和月饼。",
    },
    national: {
      name: "国庆", place: "秋日长城", title: "国庆快乐", english: "National Day",
      accent: "#ffb28c", light: "#a23b22", glow: "#ffdd98",
      description: "机器人背上行囊，在枫叶与晚霞之间拍摄蜿蜒的长城。",
    },
    halloween: {
      name: "万圣夜", place: "南瓜小镇", title: "万圣夜快乐", english: "Happy Halloween",
      accent: "#ffbf78", light: "#944500", glow: "#d7b0ff",
      description: "小机器人戴着巫师帽，和黑猫守着一盏南瓜灯。",
    },
    christmas: {
      name: "圣诞季", place: "雪夜小镇", title: "圣诞快乐", english: "Merry Christmas",
      accent: "#7af1d0", light: "#00765d", glow: "#ffda8e",
      description: "窗外飘着雪，戴圣诞帽的小机器人坐在灯火闪烁的圣诞树旁，双手捧着礼物。",
    },
  };

  const image = (id) =>
    id === "classic" ? "assets/img/workbench.webp" : `assets/img/festivals/${id}.webp`;

  const landscape = (id) => scenes[id]?.place ? `assets/img/festivals/landscapes/${id}.webp` : null;

  const DAY = 86400000;
  const BEIJING = 8 * 3600000;
  // 香港天文台公历与农历对照表 https://www.hko.gov.hk/en/gts/time/conversion.htm
  // 每行是春节、端午、中秋的公历月日（MDD）。用首个非闰月，避免浏览器农历实现间的偏差。
  const firstYear = 2020;
  const lunarDates = [
    [125, 625, 1001], // 2020
    [212, 614, 921], // 2021
    [201, 603, 910], // 2022
    [122, 622, 929], // 2023
    [210, 610, 917], // 2024
    [129, 531, 1006], // 2025
    [217, 619, 925], // 2026
    [206, 609, 915], // 2027
    [126, 528, 1003], // 2028
    [213, 616, 922], // 2029
    [203, 605, 912], // 2030
    [123, 624, 1001], // 2031
    [211, 612, 919], // 2032
    [131, 601, 908], // 2033
    [219, 620, 927], // 2034
    [208, 610, 916], // 2035
    [128, 530, 1004], // 2036
    [215, 618, 924], // 2037
    [204, 607, 913], // 2038
    [124, 527, 1002], // 2039
    [212, 614, 920], // 2040
    [201, 603, 910], // 2041
    [122, 622, 928], // 2042
    [210, 611, 917], // 2043
    [130, 531, 1005], // 2044
    [217, 619, 925], // 2045
    [206, 608, 915], // 2046
    [126, 529, 1004], // 2047
    [214, 615, 922], // 2048
    [202, 604, 911], // 2049
    [123, 623, 930], // 2050
    [211, 613, 919], // 2051
    [201, 601, 907], // 2052
    [219, 620, 926], // 2053
    [208, 610, 916], // 2054
    [128, 530, 1005], // 2055
    [215, 617, 924], // 2056
    [204, 606, 913], // 2057
    [124, 625, 1002], // 2058
    [212, 614, 921], // 2059
    [202, 603, 909], // 2060
    [121, 622, 928], // 2061
    [209, 611, 917], // 2062
    [129, 601, 1006], // 2063
    [217, 619, 925], // 2064
    [205, 608, 915], // 2065
    [126, 528, 1003], // 2066
    [214, 616, 923], // 2067
    [203, 604, 911], // 2068
    [123, 623, 929], // 2069
    [211, 613, 919], // 2070
    [131, 602, 908], // 2071
    [219, 620, 926], // 2072
    [207, 610, 916], // 2073
    [127, 530, 1005], // 2074
    [215, 617, 924], // 2075
    [205, 606, 912], // 2076
    [124, 624, 1001], // 2077
    [212, 614, 920], // 2078
    [202, 604, 910], // 2079
    [122, 622, 928], // 2080
    [209, 611, 917], // 2081
    [129, 601, 1006], // 2082
    [217, 619, 926], // 2083
    [206, 607, 914], // 2084
    [126, 527, 1003], // 2085
    [214, 615, 922], // 2086
    [203, 605, 911], // 2087
    [124, 623, 929], // 2088
    [210, 613, 918], // 2089
    [130, 602, 908], // 2090
    [218, 621, 927], // 2091
    [207, 609, 916], // 2092
    [127, 529, 1005], // 2093
    [215, 617, 924], // 2094
    [205, 606, 913], // 2095
    [125, 624, 930], // 2096
    [212, 614, 920], // 2097
    [201, 604, 909], // 2098
    [121, 623, 929], // 2099
    [209, 612, 918], // 2100
  ];

  const radius = 10;
  const fallbackYears = new Map();

  // 表外年份按年缓存。Number("5bis") 为 NaN，闰五月不会被当作五月。
  function lunarFallback(year) {
    if (fallbackYears.has(year)) return fallbackYears.get(year);
    const dates = [];
    try {
      const calendar = new Intl.DateTimeFormat("en-u-ca-chinese", {
        month: "numeric", day: "numeric", timeZone: "Asia/Shanghai",
      });
      if (calendar.resolvedOptions().calendar === "chinese") {
        const targets = [101, 505, 815];
        for (let time = Date.UTC(year, 0, 20); time < Date.UTC(year, 9, 11); time += DAY) {
          const fields = calendar.formatToParts(time);
          const number = (type) => Number(fields.find((p) => p.type === type)?.value);
          const index = targets.indexOf(number("month") * 100 + number("day"));
          if (index < 0) continue;
          const day = new Date(time);
          dates[index] = (day.getUTCMonth() + 1) * 100 + day.getUTCDate();
          if (index === 2) break;
        }
      }
    } catch {
      // 老浏览器仍支持公历和所有手动场景。
    }
    fallbackYears.set(year, dates);
    return dates;
  }

  // 用北京时间的日序号做运算。面板列出正在进行或下一次的区间，首尾都包含在内。
  function schedule(time = Date.now()) {
    const today = Math.floor((+time + BEIJING) / DAY);
    const year = new Date(today * DAY).getUTCFullYear();
    const day = (y, md) => Date.UTC(y, Math.floor(md / 100) - 1, md % 100) / DAY;
    const lunar = (y) => lunarDates[y - firstYear] || lunarFallback(y);
    function nextLunar(index, offset = 0) {
      const center = day(year, lunar(year)[index]) + offset;
      return center + radius < today ? day(year + 1, lunar(year + 1)[index]) + offset : center;
    }
    function solar(md) {
      const previous = day(year - 1, md);
      if (previous + radius >= today) return previous;
      const center = day(year, md);
      return center + radius < today ? day(year + 1, md) : center;
    }
    const centers = {
      "new-year": solar(101),
      spring: nextLunar(0),
      lantern: nextLunar(0, 14),
      "dragon-boat": nextLunar(1),
      "mid-autumn": nextLunar(2),
      national: solar(1001),
      halloween: solar(1031),
      christmas: solar(1225),
    };
    let active = "classic";
    const windows = {};
    for (const [id, center] of Object.entries(centers)) {
      if (!Number.isFinite(center)) continue;
      const start = center - radius;
      const end = center + radius;
      windows[id] = { start, center, end };
      if (today < start || today > end) continue;
      // 选最近的节日，等距时取较晚的日期，同日按上面的顺序（中秋优先于国庆）。
      const nearest = centers[active];
      const distance = Math.abs(center - today);
      if (nearest === undefined || distance < Math.abs(nearest - today) ||
          (distance === Math.abs(nearest - today) && center > nearest)) active = id;
    }
    return { today, windows, active };
  }

  const at = (time) => schedule(time).active;
  const dateLabel = (day) => new Date(day * DAY).toISOString().slice(5, 10).replace("-", ".");
  function festivalDate(day) {
    const date = new Date(day * DAY);
    return `${date.getUTCFullYear()} 年 ${date.getUTCMonth() + 1} 月 ${date.getUTCDate()} 日`;
  }
  const untilMidnight = (time = Date.now()) => DAY - ((+time + BEIJING) % DAY);
  const valid = (id) => id === "auto" || Object.prototype.hasOwnProperty.call(scenes, id);
  const resolve = (mode, time) => valid(mode) && mode !== "auto" ? mode : at(time);

  const api = { scenes, image, landscape, at, schedule, radius, dateLabel, festivalDate, untilMidnight, valid, resolve };
  if (typeof module !== "undefined") module.exports = api;
  else window.Festivals = api;
})();
