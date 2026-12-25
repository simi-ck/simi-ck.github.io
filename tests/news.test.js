// node --test tests/news.test.js
const { test } = require("node:test");
const assert = require("node:assert/strict");
const { readFileSync } = require("node:fs");
const path = require("node:path");

const dataPath = path.join(__dirname, "..", "assets/data/news.json");
const configPath = path.join(__dirname, "..", "scripts/news_sources.json");

test("news_sources.json 包含所有指定关注公众号与双赛道 arXiv 配置", () => {
  const cfg = JSON.parse(readFileSync(configPath, "utf8"));
  assert.ok(cfg.arxiv.embodied.queries.length > 0);
  assert.ok(cfg.arxiv.llm.queries.length > 0);
  const names = new Set(cfg.wechat_watchlist.map((x) => x.name));
  for (const required of [
    "具身智能之心",
    "大模型与具身智能",
    "深蓝具身智能",
    "量子位",
    "具身智能漫谈",
    "GitHubStore",
    "具身运控",
  ]) {
    assert.ok(names.has(required), `缺少公众号: ${required}`);
  }
});

test("news.json 结构合法且同时包含具身智能与大模型条目", () => {
  const data = JSON.parse(readFileSync(dataPath, "utf8"));
  assert.ok(Array.isArray(data.issues) && data.issues.length >= 1, "issues 不能为空");
  const latest = data.issues[0];
  assert.match(latest.week_id, /^\d{4}-W\d{2}$/);
  assert.ok(Array.isArray(latest.embodied) && latest.embodied.length > 0, "具身智能条目不能为空");
  assert.ok(Array.isArray(latest.llm) && latest.llm.length > 0, "大模型条目不能为空");
  assert.ok(latest.briefs.embodied && latest.briefs.llm, "双赛道导语不能为空");

  for (const category of ["embodied", "llm"]) {
    for (const item of latest[category]) {
      assert.equal(item.category, category);
      assert.ok(item.title && item.title.length > 3, `标题异常: ${item.id}`);
      assert.match(item.url, /^https?:\/\//, `链接异常: ${item.url}`);
      assert.ok(["paper", "media", "blog", "video"].includes(item.kind), `类型异常: ${item.kind}`);
      assert.match(item.published, /^\d{4}-\d{2}-\d{2}$/, `日期格式异常: ${item.published}`);
    }
  }
});
