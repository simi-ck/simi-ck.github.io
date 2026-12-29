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

test("GitHubStore 使用可供云端访问的 RSS，已发布的订阅配置与采集器一致", () => {
  const cfg = JSON.parse(readFileSync(configPath, "utf8"));
  const data = JSON.parse(readFileSync(dataPath, "utf8"));
  const accounts = (list) => list.filter((account) => account.name === "GitHubStore");
  const configured = accounts(cfg.wechat_watchlist);
  assert.equal(configured.length, 1);
  assert.equal(configured[0].status, "rss_active");
  assert.equal(new URL(configured[0].rss_url).protocol, "https:");
  assert.deepEqual(accounts(data.sources.wechat_watchlist), configured);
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

test("每期日报 200 条，周报 50 条，期内链接、编号和标题不重复", () => {
  const data = JSON.parse(readFileSync(dataPath, "utf8"));
  const cfg = JSON.parse(readFileSync(configPath, "utf8"));
  assert.equal(cfg.daily_limit, 200);
  assert.equal(cfg.weekly_limit, 50);
  for (const [issues, key, limit, max] of [
    [data.daily_issues, "date", 200, cfg.daily_history],
    [data.issues, "week_id", 50, cfg.max_issues_history],
  ]) {
    assert.ok(issues.length && issues.length <= max);
    assert.equal(new Set(issues.map((issue) => issue[key])).size, issues.length);
    for (const issue of issues) {
      const items = [...issue.embodied, ...issue.llm];
      assert.ok(issue.embodied.length && issue.llm.length);
      assert.equal(items.length, limit);
      for (const field of ["id", "url", "title"]) {
        assert.equal(new Set(items.map((x) => x[field])).size, limit, field);
      }
      for (const item of items) {
        assert.ok(item.title && (item.summary_zh || item.summary) && item.topics.length);
        assert.match(item.url, /^https?:\/\//);
        assert.ok(item.published <= issue.date);
        if (key === "week_id") {
          assert.ok(item.published >= issue.period_start && item.published <= issue.period_end);
          assert.notEqual(item.title, item.summary_zh || item.summary);
        }
      }
      if (key === "week_id") {
        assert.equal(new Date(issue.period_start).getUTCDay(), 1);
        assert.equal(Date.parse(issue.period_end) - Date.parse(issue.period_start), 6 * 86400000);
      }
    }
  }
});

test("AI 快讯的作者、来源、日期和类型符合发布配置", () => {
  const cfg = JSON.parse(readFileSync(configPath, "utf8"));
  const feed = JSON.parse(readFileSync(path.join(__dirname, "../assets/data/ai-alerts.json"), "utf8"));
  assert.deepEqual(feed.accounts, cfg.x_watchlist);
  assert.deepEqual(feed.priority, cfg.x_priority);
  assert.equal(Object.keys(feed.priority)[0], "thsottiaux");
  assert.ok(Object.keys(feed.priority).every((user) => Object.hasOwn(feed.accounts, user)));
  assert.ok(feed.replies_unavailable.every((user) => Object.hasOwn(feed.priority, user)));
  assert.ok(feed.unavailable.every((user) => Object.hasOwn(feed.accounts, user)));
  assert.equal(new Set(feed.items.map((item) => item.url)).size, feed.items.length);
  for (const item of feed.items) {
    const url = new URL(item.url);
    assert.equal(url.protocol, "https:");
    if (item.account) {
      const expected = cfg.x_watchlist[item.account];
      assert.ok(expected === item.product || (expected === "OpenAI" && item.product === "Codex")
        || (expected === "Gemini" && item.product === "Antigravity"));
      assert.equal(url.hostname, "x.com");
      assert.equal(url.pathname.split("/")[1], item.account);
      assert.match(url.pathname, /\/status\/\d+$/);
    } else {
      assert.ok(["openai.com", "platform.claude.com", "blog.google"].includes(url.hostname));
    }
    const age = Date.parse(feed.checked_at) - Date.parse(item.published);
    assert.ok(age >= 0 && age <= 21 * 86400000);
    assert.ok(item.title && ["model", "reset", "limit", "signal"].includes(item.kind));
    if (item.until) assert.ok(Number.isFinite(Date.parse(item.until)));
  }
});
