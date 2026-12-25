// 页面只请求当前场景。日期和选择逻辑不依赖 DOM，可用 node --test 验证。
(() => {
  "use strict";

  const scenes = {
    classic: {
      name: "日常", dates: "平日工作台", title: "机械工坊", english: "Robot Workshop",
      accent: "#68f1dc", light: "#006f69", glow: "#77ceff",
      description: "小机器人在江边的工作台前写代码，机械臂在一旁待命。",
    },
    "new-year": {
      name: "元旦", place: "跨年港湾", dates: "12.31 – 01.03", title: "新年快乐", english: "Happy New Year",
      accent: "#d1bbff", light: "#6444aa", glow: "#ffd994",
      description: "午夜钟响，机器人点起仙女棒，和小猫一起看跨年烟花。",
    },
    spring: {
      name: "春节", place: "梅雪灯市", dates: "除夕至初七", title: "新春快乐", english: "Happy Lunar New Year",
      accent: "#ffb9a0", light: "#a13521", glow: "#ffd382",
      description: "窗外烟花盛放，红灯笼下的小机器人递来一封梅花红包。",
    },
    lantern: {
      name: "元宵", place: "水乡灯会", dates: "正月十五", title: "元宵喜乐", english: "Lantern Festival",
      accent: "#ffb3d0", light: "#9b2d60", glow: "#ffda93",
      description: "机器人提着鱼灯走过水乡，桥下倒映着两岸的灯火。",
    },
    "dragon-boat": {
      name: "端午", place: "碧水龙舟", dates: "五月初五", title: "端午安康", english: "Dragon Boat Festival",
      accent: "#8df1bd", light: "#04674c", glow: "#e2f58f",
      description: "江面龙舟竞渡，机器人在龙头旁捧着一颗青粽。",
    },
    "mid-autumn": {
      name: "中秋", place: "桂月湖心", dates: "八月十五", title: "中秋快乐", english: "Mid-Autumn Festival",
      accent: "#ffdc93", light: "#87510c", glow: "#ffe4a7",
      description: "桂树下，小机器人和白兔相伴赏月，桌上摆着茶和月饼。",
    },
    national: {
      name: "国庆", place: "秋日长城", dates: "10.01 – 10.07", title: "国庆快乐", english: "National Day",
      accent: "#ffb28c", light: "#a23b22", glow: "#ffdd98",
      description: "机器人背上行囊，在枫叶与晚霞之间拍摄蜿蜒的长城。",
    },
    halloween: {
      name: "万圣夜", place: "南瓜小镇", dates: "10.31", title: "万圣夜快乐", english: "Happy Halloween",
      accent: "#ffbf78", light: "#944500", glow: "#d7b0ff",
      description: "小机器人戴着巫师帽，和黑猫守着一盏南瓜灯。",
    },
    christmas: {
      name: "圣诞季", place: "雪夜小镇", dates: "12.20 – 12.26", title: "圣诞快乐", english: "Merry Christmas",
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

  // 超出对照表时，仍可使用支持农历的浏览器。不能把 "5bis"（闰五月）当作五月。
  function lunarFallback(time) {
    try {
      const calendar = new Intl.DateTimeFormat("en-u-ca-chinese", {
        month: "numeric", day: "numeric", timeZone: "Asia/Shanghai",
      });
      if (calendar.resolvedOptions().calendar !== "chinese") return;
      function parts(day) {
        const fields = calendar.formatToParts(day);
        const number = (type) => Number(fields.find((p) => p.type === type)?.value);
        return number("month") * 100 + number("day");
      }
      const lunar = parts(time);
      if (((lunar === 1230 || lunar === 1229) && parts(time + DAY) === 101) ||
          (lunar >= 101 && lunar <= 107)) return "spring";
      if (lunar === 115) return "lantern";
      if (lunar === 505) return "dragon-boat";
      if (lunar === 815) return "mid-autumn";
    } catch {
      // 老浏览器仍支持公历和所有手动场景。
    }
  }

  function at(time = Date.now()) {
    const local = new Date(+time + BEIJING);
    const monthDay = (local.getUTCMonth() + 1) * 100 + local.getUTCDate();
    if (monthDay >= 1220 && monthDay <= 1226) return "christmas";
    if (monthDay === 1231 || monthDay <= 103) return "new-year";
    if (monthDay === 1031) return "halloween";

    const year = local.getUTCFullYear();
    const dates = lunarDates[year - firstYear];
    if (dates) {
      const [newYear, dragonBoat, moon] = dates;
      const lunarStart = Date.UTC(year, Math.floor(newYear / 100) - 1, newYear % 100);
      const offset = Math.floor((local.getTime() - lunarStart) / DAY);
      if (offset >= -1 && offset <= 6) return "spring";
      if (offset === 14) return "lantern";
      if (monthDay === dragonBoat) return "dragon-boat";
      if (monthDay === moon) return "mid-autumn";
    } else {
      const lunar = lunarFallback(+time);
      if (lunar) return lunar;
    }
    // 中秋与国庆重叠时让出中秋当天。
    if (monthDay >= 1001 && monthDay <= 1007) return "national";
    return "classic";
  }

  const untilMidnight = (time = Date.now()) => DAY - ((+time + BEIJING) % DAY);
  const valid = (id) => id === "auto" || Object.prototype.hasOwnProperty.call(scenes, id);
  const resolve = (mode, time) => valid(mode) && mode !== "auto" ? mode : at(time);

  const api = { scenes, image, landscape, at, untilMidnight, valid, resolve };
  if (typeof module !== "undefined") module.exports = api;
  else window.Festivals = api;
})();
