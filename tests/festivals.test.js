// node --test tests/festivals.test.js
const { test } = require("node:test");
const assert = require("node:assert/strict");
const { readFileSync } = require("node:fs");
const path = require("node:path");
const { at, schedule, dateLabel, festivalDate, image, landscape, resolve, scenes, valid, untilMidnight } = require("../assets/js/festivals.js");

const midnight = (day) => Date.parse(day + "T00:00:00+08:00");

test("北京时间午夜与跨年的两个展示期", () => {
  const start = midnight("2026-12-15");
  assert.equal(at(start - 1), "classic");
  assert.equal(at(start), "christmas");
  assert.equal(untilMidnight(start - 1), 1);
  assert.equal(untilMidnight(start), 86400000);
  assert.equal(untilMidnight(start + 3600123), 82799877);
  assert.equal(at(midnight("2026-12-29") - 1), "christmas");
  assert.equal(at(midnight("2026-12-29")), "new-year");
  assert.equal(at(midnight("2027-01-12") - 1), "new-year");
  assert.equal(at(midnight("2027-01-12")), "classic");
  const { windows } = schedule(start);
  assert.deepEqual(windows.christmas, schedule(midnight("2027-01-04")).windows.christmas);
  assert.deepEqual(windows["new-year"], schedule(midnight("2027-01-11")).windows["new-year"]);
  assert.deepEqual(Object.values(windows.christmas).map(dateLabel), ["12.15", "12.25", "01.04"]);
  assert.deepEqual(Object.values(windows["new-year"]).map(dateLabel), ["12.22", "01.01", "01.11"]);
});

test("农历切换年份、闰月、等距与同日重叠", () => {
  for (const [date, expected] of Object.entries({
    "2027-01-26": "classic", "2027-01-27": "spring", "2027-02-06": "spring",
    "2027-02-12": "spring", "2027-02-13": "lantern", "2027-02-20": "lantern",
    "2027-03-02": "lantern", "2027-03-03": "classic",
    "2027-05-29": "classic", "2027-05-30": "dragon-boat", "2027-06-19": "dragon-boat",
    "2027-06-20": "classic", "2028-05-28": "dragon-boat", "2028-06-27": "classic",
    "2026-09-27": "mid-autumn", "2026-09-28": "national", "2028-10-01": "national",
    "2028-10-02": "mid-autumn", "2028-10-03": "mid-autumn", "2031-10-01": "mid-autumn",
    "2026-10-20": "classic", "2026-10-21": "halloween", "2026-11-10": "halloween", "2026-11-11": "classic",
  })) assert.equal(at(midnight(date)), expected, date);
  const { windows } = schedule(midnight("2026-12-29"));
  assert.equal(festivalDate(windows.spring.center), "2027 年 2 月 6 日");
  assert.deepEqual(Object.values(windows.spring).map(dateLabel), ["01.27", "02.06", "02.16"]);
  assert.deepEqual(Object.values(windows.lantern).map(dateLabel), ["02.10", "02.20", "03.02"]);
});

test("2020 至 2100 逐日核对八个 21 天窗口及自动选择", () => {
  for (let year = 2020; year <= 2100; year++) {
    const january = schedule(Date.UTC(year, 0, 1));
    const windows = { ...january.windows, christmas: schedule(Date.UTC(year, 11, 25)).windows.christmas };
    assert.equal(Object.keys(windows).length, 8);
    assert.equal(windows.lantern.center - windows.spring.center, 14);
    const expected = new Map();
    windows.next = schedule(Date.UTC(year, 11, 31)).windows["new-year"];
    for (const [key, {start, center, end}] of Object.entries(windows)) {
      const id = key === "next" ? "new-year" : key;
      assert.equal(center - start, 10);
      assert.equal(end - center, 10);
      assert.equal(new Date(center * 86400000).getUTCFullYear(), key === "next" ? year + 1 : year);
      for (let day = start; day <= end; day++) {
        const score = Math.abs(day - center) * 2 + Number(day > center);
        if (!expected.has(day) || expected.get(day).score > score) expected.set(day, { score, id });
      }
    }
    for (let day = january.today; day < Date.UTC(year + 1, 0, 1) / 86400000; day++) {
      assert.equal(at(day * 86400000), expected.get(day)?.id || "classic", year + " " + dateLabel(day));
    }
  }
});

test("只接受已知主题，非法参数回到自动日期", () => {
  const now = midnight("2026-12-25");
  assert.equal(resolve("auto", now), "christmas");
  for (const value of ["toString", "__proto__", "../demo", "", "undefined", null]) {
    assert.equal(valid(value), false);
    assert.equal(resolve(value, now), "christmas");
  }
  for (const key of Object.keys(scenes)) {
    assert.equal(valid(key), true);
    assert.equal(resolve(key, now), key);
  }
});

test("每个节日都有独立的全景，日常只使用实景照片", () => {
  assert.equal(landscape("classic"), null);
  assert.equal(landscape("../demo"), null);
  const others = Object.keys(scenes).filter((id) => id !== "classic");
  assert.equal(new Set(others.map((id) => scenes[id].place)).size, others.length);
  for (const id of others) {
    assert.ok(scenes[id].place);
    assert.equal(landscape(id), `assets/img/festivals/landscapes/${id}.webp`);
  }
});

test("所有插画、全景和缩略图均有本地 WebP 资源", () => {
  const files = ["assets/img/festivals/rooftop.webp"];
  for (const id of Object.keys(scenes)) {
    if (landscape(id)) files.push(landscape(id));
    files.push(image(id), `assets/img/festivals/thumbs/${id}.webp`);
  }
  for (const file of files) {
    const data = readFileSync(path.join(__dirname, "..", file));
    assert.equal(data.toString("ascii", 8, 12), "WEBP", file);
    assert.ok(data.byteLength < 400 * 1024, file);
  }
});
