(() => {
  "use strict";
  const section = document.getElementById("news");
  if (!section) return;

  const $ = (sel, base = section) => base.querySelector(sel);
  const $$ = (sel, base = section) => [...base.querySelectorAll(sel)];

  const DOMAIN_META = {
    embodied: { label: "具身智能", sub: "Embodied AI · 人形运控 / VLA / Sim-to-Real" },
    llm: { label: "大模型", sub: "LLM & Agents · 推理 / 多模态 / 开源架构" },
  };
  const KIND_LABELS = {
    paper: "arXiv 论文",
    media: "公众号 · 资讯",
    blog: "官方博客",
    video: "YouTube 视频",
  };
  const STATUS_LABELS = {
    rss_active: "已自动同步",
    watchlist: "重点关注",
    recommended: "推荐补充",
  };

  const PAGE_SIZE = 10;
  const state = {
    data: null,
    issueIndex: 0,
    track: "all",
    kind: "all",
    query: "",
    expanded: false,
  };

  function esc(str) {
    return String(str ?? "")
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#39;");
  }

  function safeUrl(url) {
    if (!url) return "";
    try {
      const parsed = new URL(url, location.href);
      return parsed.protocol === "http:" || parsed.protocol === "https:" ? parsed.href : "";
    } catch {
      return "";
    }
  }

  function toast(text) {
    const el = document.getElementById("toast");
    if (!el) return;
    el.textContent = text;
    el.classList.add("on");
    clearTimeout(toast._t);
    toast._t = setTimeout(() => el.classList.remove("on"), 2400);
  }

  function currentIssue() {
    const issues = state.data?.issues || [];
    return issues[state.issueIndex] || issues[0] || null;
  }

  function topTopics(items, limit = 4) {
    const counts = new Map();
    items.forEach((item) => {
      (item.topics || []).forEach((t) => counts.set(t, (counts.get(t) || 0) + 1));
    });
    return [...counts.entries()]
      .sort((a, b) => b[1] - a[1])
      .slice(0, limit)
      .map(([k]) => k);
  }

  function renderIssueSelect() {
    const select = $("#news-issue-select");
    const issues = state.data?.issues || [];
    select.innerHTML = issues
      .map(
        (issue, idx) =>
          `<option value="${idx}">${esc(issue.week_id)} · ${esc(issue.date)}${idx === 0 ? "（最新）" : ""}</option>`,
      )
      .join("");
    select.value = String(state.issueIndex);
    select.hidden = issues.length <= 1;
  }

  function renderOverview(issue) {
    const overview = $("#news-overview");
    overview.innerHTML = ["embodied", "llm"]
      .map((key) => {
        const items = issue[key] || [];
        const papers = items.filter((x) => x.kind === "paper").length;
        const videos = items.filter((x) => x.kind === "video").length;
        const others = items.length - papers - videos;
        const tags = topTopics(items, 4);
        const active = state.track === key ? " active" : "";
        return `<button type="button" class="news-brief-card${active}" data-track="${key}" aria-pressed="${state.track === key}">
          <div class="news-brief-head">
            <span class="news-brief-title"><span class="news-dot" aria-hidden="true"></span>${DOMAIN_META[key].label}</span>
            <span class="news-brief-stats">${items.length} 条 · 论文 ${papers} / 资讯 ${others}${videos ? ` / 视频 ${videos}` : ""}</span>
          </div>
          <p class="news-brief-text">${esc(issue.briefs?.[key] || DOMAIN_META[key].sub)}</p>
          <div class="news-brief-tags">${tags.map((t) => `<span class="news-mini-tag">#${esc(t)}</span>`).join("")}</div>
        </button>`;
      })
      .join("");

    $$(".news-brief-card", overview).forEach((btn) => {
      btn.onclick = () => {
        const next = btn.dataset.track;
        state.track = state.track === next ? "all" : next;
        state.expanded = false;
        render();
      };
    });
  }

  function renderTrackTabs(issue) {
    const embodiedLen = (issue.embodied || []).length;
    const llmLen = (issue.llm || []).length;
    const counts = { all: embodiedLen + llmLen, embodied: embodiedLen, llm: llmLen };
    const labels = { all: "全部成果", embodied: "具身智能", llm: "大模型" };

    $$("#news-tracks button").forEach((btn) => {
      const key = btn.dataset.track;
      btn.setAttribute("aria-selected", String(state.track === key));
      btn.innerHTML = `${labels[key]} <small>${counts[key]}</small>`;
    });

    $$("#news-kinds button").forEach((btn) => {
      btn.setAttribute("aria-pressed", String(state.kind === btn.dataset.kind));
    });
  }

  function renderSources() {
    const body = $("#news-sources-body");
    const watchlist = state.data?.sources?.wechat_watchlist || [];
    const activeFeeds = state.data?.sources?.active_feeds || [];
    const activeCount = watchlist.filter((x) => x.status === "rss_active").length;
    $("#news-sources-summary").textContent =
      `已关注 ${watchlist.length} 个公众号（${activeCount} 个直连 RSS）+ ${activeFeeds.length} 个公开论文/博客源`;

    body.innerHTML = `<div class="news-watchlist-grid">
      ${watchlist
        .map(
          (acc) => `<button type="button" class="wechat-chip" data-copy-account="${esc(acc.name)}" title="点击复制公众号名称">
          <div class="wechat-chip-top">
            <strong>${esc(acc.name)}</strong>
            <span class="wechat-status ${esc(acc.status || "watchlist")}">${esc(STATUS_LABELS[acc.status] || "重点关注")}</span>
          </div>
          <p>${esc(acc.focus || "")}</p>
        </button>`,
        )
        .join("")}
    </div>
    <p class="news-sources-note">
      公开信源（自动抓取）：${activeFeeds.map((f) => esc(f.name)).join(" · ")}。<br>
      如需让更多仅发微信的公众号自动进入周报，只需在 <code>scripts/news_sources.json</code> 对应账号的 <code>rss_url</code> 填入自建 WeWe-RSS / RSSHub 地址即可；配置 GitHub Secrets 后还可同步推送精简摘要 + 本页链接到手机微信。
    </p>`;

    $$("[data-copy-account]", body).forEach((btn) => {
      btn.onclick = async () => {
        const name = btn.dataset.copyAccount;
        try {
          await navigator.clipboard.writeText(name);
          toast(`已复制公众号名：${name}`);
        } catch {
          toast(`公众号：${name}`);
        }
      };
    });
  }

  function buildCard(item) {
    const cat = item.category === "embodied" ? "embodied" : "llm";
    const domainLabel = DOMAIN_META[cat].label;
    const kindLabel = KIND_LABELS[item.kind] || "资讯";
    const url = safeUrl(item.url);
    const pdfUrl = safeUrl(item.pdf_url);
    const codeUrl = safeUrl(item.code_url);
    const summaryText = item.summary_zh || item.summary || "";
    const authors = (item.authors || []).slice(0, 3).join(", ");
    const outSvg = typeof window.icon === "function" ? window.icon("out") : "↗";

    return `<article class="news-card" data-category="${cat}">
      <div class="news-card-meta">
        <div class="news-badges">
          <span class="news-badge news-badge-domain">${domainLabel}</span>
          <span class="news-badge news-badge-kind${item.kind === "video" ? " news-badge-video" : ""}">${kindLabel}</span>
        </div>
        <time class="news-date">${esc(item.published || "")}</time>
      </div>
      <h3 class="news-card-title">
        ${url ? `<a href="${esc(url)}" target="_blank" rel="noopener noreferrer">${esc(item.title)}</a>` : esc(item.title)}
      </h3>
      <p class="news-card-summary">${esc(summaryText)}</p>
      ${authors ? `<div class="news-card-authors" title="${esc(authors)}">作者：${esc(authors)}${item.authors.length > 3 ? " et al." : ""}</div>` : ""}
      <div class="news-card-topics">
        ${(item.topics || []).map((t) => `<button type="button" class="news-topic-btn" data-topic="${esc(t)}">#${esc(t)}</button>`).join("")}
      </div>
      <div class="news-card-foot">
        <span class="news-source-name" title="${esc(item.source || "")}">${esc(item.source || "")}</span>
        <div class="news-card-links">
          ${codeUrl ? `<a href="${esc(codeUrl)}" target="_blank" rel="noopener noreferrer">代码 ${outSvg}</a>` : ""}
          ${pdfUrl ? `<a href="${esc(pdfUrl)}" target="_blank" rel="noopener noreferrer">PDF ${outSvg}</a>` : ""}
          ${url ? `<a href="${esc(url)}" target="_blank" rel="noopener noreferrer">${item.kind === "video" ? "看视频" : "原文"} ${outSvg}</a>` : ""}
        </div>
      </div>
    </article>`;
  }

  function render() {
    const issue = currentIssue();
    if (!issue) return;

    $("#news-meta").textContent =
      `最近更新：${state.data.updated_at || issue.date} · ${state.data.schedule || "每周自动更新"}`;
    renderOverview(issue);
    renderTrackTabs(issue);

    let items = [];
    if (state.track === "all" || state.track === "embodied") {
      items = items.concat((issue.embodied || []).map((x) => ({ ...x, category: "embodied" })));
    }
    if (state.track === "all" || state.track === "llm") {
      items = items.concat((issue.llm || []).map((x) => ({ ...x, category: "llm" })));
    }
    if (state.track === "all") {
      items.sort((a, b) => (b.timestamp || 0) - (a.timestamp || 0) || (b.score || 0) - (a.score || 0));
    }

    if (state.kind !== "all") {
      items = items.filter((x) => x.kind === state.kind);
    }

    const tokens = state.query.trim().toLowerCase().split(/\s+/).filter(Boolean);
    if (tokens.length) {
      items = items.filter((x) => {
        const hay = [
          x.title,
          x.summary,
          x.summary_zh,
          x.source,
          ...(x.topics || []),
          ...(x.authors || []),
        ]
          .join(" ")
          .toLowerCase();
        return tokens.every((tk) => hay.includes(tk));
      });
    }

    $("#news-count").textContent = String(items.length).padStart(2, "0");

    const grid = $("#news-grid");
    const empty = $("#news-empty");
    const moreWrap = $("#news-more-wrap");
    const moreBtn = $("#news-more-btn");

    if (!items.length) {
      grid.innerHTML = "";
      empty.hidden = false;
      moreWrap.hidden = true;
      return;
    }

    empty.hidden = true;
    const limit = state.expanded ? items.length : PAGE_SIZE;
    const shown = items.slice(0, limit);
    grid.innerHTML = shown.map(buildCard).join("");

    $$(".news-topic-btn", grid).forEach((btn) => {
      btn.onclick = () => {
        state.query = btn.dataset.topic;
        $("#news-search").value = state.query;
        state.expanded = false;
        render();
      };
    });

    if (items.length > PAGE_SIZE) {
      moreWrap.hidden = false;
      moreBtn.textContent = state.expanded
        ? "收起部分条目"
        : `展开全部 ${items.length} 条成果`;
    } else {
      moreWrap.hidden = true;
    }
  }

  function bindEvents() {
    $$("#news-tracks button").forEach((btn) => {
      btn.onclick = () => {
        state.track = btn.dataset.track;
        state.expanded = false;
        render();
      };
    });
    $$("#news-kinds button").forEach((btn) => {
      btn.onclick = () => {
        state.kind = btn.dataset.kind;
        state.expanded = false;
        render();
      };
    });
    $("#news-search").addEventListener("input", (e) => {
      state.query = e.target.value;
      state.expanded = false;
      render();
    });
    $("#news-issue-select").addEventListener("change", (e) => {
      state.issueIndex = Number(e.target.value) || 0;
      state.expanded = false;
      render();
    });
    $("#news-more-btn").onclick = () => {
      state.expanded = !state.expanded;
      render();
    };
    $("#news-clear").onclick = () => {
      state.track = "all";
      state.kind = "all";
      state.query = "";
      state.expanded = false;
      $("#news-search").value = "";
      render();
    };
  }

  async function init() {
    bindEvents();
    try {
      const resp = await fetch("assets/data/news.json", { cache: "no-cache" });
      if (!resp.ok) throw new Error(`HTTP ${resp.status}`);
      state.data = await resp.json();
      renderIssueSelect();
      renderSources();
      render();
    } catch (err) {
      $("#news-grid").innerHTML =
        `<div class="news-loading">暂未加载到前沿成果数据（可运行 <code>python3 scripts/update_news.py</code> 生成）。</div>`;
      console.error("[news]", err);
    }
  }

  init();
})();
