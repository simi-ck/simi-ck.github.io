// node --test tests/festivals.test.js
const { test } = require("node:test");
const assert = require("node:assert/strict");
const { readFileSync } = require("node:fs");
const path = require("node:path");
const { at, image, landscape, resolve, scenes, valid, untilMidnight } = require("../assets/js/festivals.js");

const midnight = (day) => Date.parse(day + "T00:00:00+08:00");

test("北京时间跨日、圣诞前后和跨年", () => {
  const start = midnight("2026-12-20");
  assert.equal(at(start - 1), "classic");
  assert.equal(at(start), "christmas");
  assert.equal(untilMidnight(start - 1), 1);
  assert.equal(untilMidnight(start), 86400000);
  assert.equal(untilMidnight(start + 3600123), 82799877);
  assert.equal(at(midnight("2026-12-27") - 1), "christmas");
  assert.equal(at(midnight("2026-12-27")), "classic");
  assert.equal(at(midnight("2026-12-31") - 1), "classic");
  assert.equal(at(midnight("2026-12-31")), "new-year");
  assert.equal(at(midnight("2027-01-04") - 1), "new-year");
  assert.equal(at(midnight("2027-01-04")), "classic");
  assert.equal(at(midnight("2027-10-31")), "halloween");
});

test("除夕、初七、元宵与大小月，含部分 ICU 实现会偏一天的 2027 年", () => {
  for (const [date, expected] of Object.entries({
    "2024-02-09": "spring", "2024-02-24": "lantern",
    "2026-02-16": "spring", "2026-02-23": "spring", "2026-02-24": "classic",
    "2026-03-03": "lantern", "2026-06-19": "dragon-boat", "2026-09-25": "mid-autumn",
    "2027-02-04": "classic", "2027-02-05": "spring", "2027-02-06": "spring",
    "2027-02-12": "spring", "2027-02-13": "classic", "2027-02-20": "lantern",
    "2027-02-21": "classic", "2027-06-09": "dragon-boat", "2027-09-15": "mid-autumn",
  })) assert.equal(at(midnight(date)), expected, date);
});

test("闰月不重复，中秋与国庆重叠只替换一天", () => {
  assert.equal(at(midnight("2028-05-28")), "dragon-boat");
  assert.equal(at(midnight("2028-06-27")), "classic");
  assert.equal(at(midnight("2028-10-02")), "national");
  assert.equal(at(midnight("2028-10-03")), "mid-autumn");
  assert.equal(at(midnight("2028-10-04")), "national");
  assert.equal(at(midnight("2028-10-08")), "classic");
});

test("逐日核对每年的显示天数，防止漏行、闰年错位、非法日期", () => {
  for (let year = 2020; year <= 2100; year++) {
    const counts = {};
    for (let day = Date.UTC(year, 0, 1); day < Date.UTC(year + 1, 0, 1); day += 86400000) {
      const id = at(day);
      assert.ok(scenes[id], id);
      counts[id] = (counts[id] || 0) + 1;
    }
    for (const [id, count] of Object.entries({
      "new-year": 4, spring: 8, lantern: 1, "dragon-boat": 1, "mid-autumn": 1, halloween: 1, christmas: 7,
    })) assert.equal(counts[id], count, `${year} ${id}`);
    assert.ok([6, 7].includes(counts.national), year);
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
