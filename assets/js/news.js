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
  const requested = new URLSearchParams(location.search).get("report");
  const state = {
    data: null,
    issueIndex: 0,
    track: "all",
    kind: "all",
    query: "",
    period: ["weekly", "x"].includes(requested) ? requested : "daily",
    alerts: null,
    alertKind: "all",
    page: 0,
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

  function currentList() {
    const data = state.data;
    if (!data) return [];
    if (state.period === "daily") return data.daily_issues || [];
    return [...data.issues, ...(data.legacy_issues || [])];
  }

  function currentIssue() {
    const issues = currentList();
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
    const issues = currentList();
    select.innerHTML = issues.map((issue, idx) => {
      const label = state.period === "daily" ? issue.date :
        issue.period_start ? `${issue.period_start} 至 ${issue.period_end.slice(5)}` : `旧版 · ${issue.date}`;
      return `<option value="${idx}">${esc(label)}${idx === 0 ? "（最新）" : ""}</option>`;
    }).join("");
    select.value = String(state.issueIndex);
    select.parentElement.hidden = state.period === "x" || issues.length <= 1;
    $$(".news-period button").forEach((btn) => {
      btn.setAttribute("aria-pressed", String(state.period === btn.dataset.period));
      if (btn.dataset.period === "x") {
        $("small", btn).textContent = state.alerts?.items.length ?? "";
        return;
      }
      const latest = btn.dataset.period === "daily" ? state.data.daily_issues?.[0] : state.data.issues?.[0];
      btn.disabled = !latest;
      $("small", btn).textContent = latest ? latest.embodied.length + latest.llm.length : "";
    });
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
        state.page = 0;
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
      日报从近 14 天的公开资料中按发布日期选取，优先收录新内容。周报按北京时间周一至周日汇总，综合主题、代码和社区关注度筛选。每条日期为原文发布日期，主题可重叠。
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

  function buildCard(item, index) {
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
          <span class="news-index">${String(state.page * PAGE_SIZE + index + 1).padStart(2, "0")}</span>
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

  function alertCard(item) {
    const link = safeUrl(item.url);
    const expired = item.until && Date.parse(item.until) <= Date.now();
    const timing = item.until
      ? `<span class="ai-deadline">${expired ? "已结束" : "截止"} · ${esc(item.until.slice(0, 16).replace("T", " "))}</span>` : "";
    const name = state.alerts.priority?.[item.account];
    const source = item.account ? (name ? name + " · " : "") + "@" + item.account : item.product + " 官网";
    return `<article class="ai-card" data-kind="${esc(item.kind)}">
      <div class="ai-top">
        <span class="ai-label">${esc(item.label)}</span><strong>${esc(item.product)}</strong>${item.reply ? '<span class="ai-reply">回复</span>' : ""}
        <time datetime="${esc(item.published)}">${esc(item.published.slice(5, 16).replace("T", " "))}</time>
      </div>
      <h3><a href="${esc(link)}" target="_blank" rel="noopener noreferrer">${esc(item.title)}</a></h3>
      ${item.detail ? `<p>${esc(item.detail)}</p>` : ""}
      <div class="ai-footer">
        <a href="${esc(link)}" target="_blank" rel="noopener noreferrer">${esc(source)} ↗</a>
        ${timing}
        ${item.reference ? `<a href="${esc(safeUrl(item.reference))}" target="_blank" rel="noopener noreferrer">官方说明 ↗</a>` : ""}
      </div>
    </article>`;
  }

  function renderAlerts() {
    const data = state.alerts;
    $("#news-heading").textContent = "AI 快讯";
    if (!data) {
      $("#news-count").textContent = "";
      $("#news-meta").textContent = "快讯暂时无法加载，请稍后刷新。";
      return;
    }
    const products = $("#ai-product");
    const accounts = Object.entries(data.accounts);
    const authors = $("#ai-author");
    const focus = Object.entries(data.priority || {});
    if (!products.options.length) {
      products.add(new Option("全部产品", ""));
      for (const name of new Set(Object.values(data.accounts))) products.add(new Option(name, name));
      authors.add(new Option("全部账号", ""));
      for (const [handle] of accounts) authors.add(new Option("@" + handle, handle));
      const author = new URLSearchParams(location.search).get("account");
      if (state.period === "x" && Object.hasOwn(data.accounts, author)) authors.value = author;
      $("#ai-focus").innerHTML = focus.map(([handle, name]) => {
        const note = data.unavailable.includes(handle) ? "暂不可用"
          : data.replies_unavailable?.includes(handle) ? "回复暂不可用" : "每小时";
        return `<button type="button" data-author="${esc(handle)}" aria-pressed="false">
          <span class="ai-person"><strong>${esc(name)}</strong> · ${esc(data.accounts[handle])}</span>
          <span class="ai-handle">@${esc(handle)}</span>
          <span class="ai-freq">${note}</span>
        </button>`;
      }).join("");
      $$("#ai-focus button").forEach((btn) => {
        btn.onclick = () => {
          authors.value = authors.value === btn.dataset.author ? "" : btn.dataset.author;
          authors.onchange();
        };
      });
      $("#ai-accounts").innerHTML = accounts.map(([handle, product]) =>
        `<a target="_blank" rel="noopener noreferrer" href="https://x.com/${encodeURIComponent(handle)}">${esc(product)} · @${esc(handle)}${data.unavailable.includes(handle) ? " · 暂不可用" : ""}</a>`
      ).join("");
      $("#ai-status").textContent = `本次读取 ${accounts.length - data.unavailable.length} / ${accounts.length} 个账号`;
    }
    $("#news-meta").textContent = `${data.checked_at.slice(0, 16).replace("T", " ")} · ${accounts.length} 个 X 账号 · 近 21 天`;
    $$("#ai-focus button").forEach((btn) =>
      btn.setAttribute("aria-pressed", String(authors.value === btn.dataset.author)));
    const pool = data.items.filter((item) => (!products.value || item.product === products.value)
      && (!authors.value || item.account === authors.value));
    const matching = (kind) => pool.filter((item) => kind === "all" || item.kind === kind);
    $$("#ai-kinds button").forEach((btn) => {
      btn.setAttribute("aria-pressed", String(btn.dataset.alert === state.alertKind));
      $("small", btn).textContent = matching(btn.dataset.alert).length;
    });
    const items = matching(state.alertKind);
    $("#news-count").textContent = items.length;
    $("#ai-list").innerHTML = items.map(alertCard).join("") ||
      '<div class="news-loading">近 21 天没有符合当前筛选条件的快讯。</div>';
  }

  function render() {
    const alerts = state.period === "x";
    section.dataset.period = state.period;
    $("#ai-alerts").hidden = !alerts;
    if (alerts) return renderAlerts();
    const issue = currentIssue();
    if (!issue) return;

    const weekly = state.period === "weekly";
    $("#news-heading").textContent = weekly ? (issue.period_start ? "周报总结" : "往期周报") : "前沿日报";
    $("#news-meta").textContent = weekly
      ? (issue.period_start ? `${issue.period_start} 至 ${issue.period_end} · 每周一精选上周重点工作` : `旧版归档 · ${issue.date}`)
      : `${issue.updated_at} 更新 · 每天 09:00（北京时间）选取近期成果`;
    renderOverview(issue);
    renderTrackTabs(issue);

    let items;
    if (state.track !== "all") {
      items = issue[state.track].slice();
    } else if (weekly && issue.period_start) {
      // 两列各保留本领域的精选顺序，窄屏下交替阅读。
      items = [];
      const count = Math.max(issue.embodied.length, issue.llm.length);
      for (let i = 0; i < count; i++) {
        if (issue.embodied[i]) items.push(issue.embodied[i]);
        if (issue.llm[i]) items.push(issue.llm[i]);
      }
    } else {
      items = [...issue.embodied, ...issue.llm];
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
    const pages = Math.ceil(items.length / PAGE_SIZE);
    $("#news-pages").hidden = pages < 2;
    $("#news-pages select").innerHTML = Array.from({ length: pages }, (_, i) =>
      `<option value="${i}">第 ${i + 1} / ${pages} 页</option>`).join("");
    $("#news-pages select").value = String(state.page);
    $('#news-pages [data-step="-1"]').disabled = state.page === 0;
    $('#news-pages [data-step="1"]').disabled = state.page + 1 >= pages;
    empty.hidden = items.length > 0;
    const start = state.page * PAGE_SIZE;
    grid.innerHTML = items.slice(start, start + PAGE_SIZE).map(buildCard).join("");

    $$(".news-topic-btn", grid).forEach((btn) => {
      btn.onclick = () => {
        state.query = btn.dataset.topic;
        $("#news-search").value = state.query;
        state.page = 0;
        render();
      };
    });

  }

  function goToPage(page) {
    state.page = page;
    render();
    $(".news-toolbar").scrollIntoView({ block: "start" });
    $("#news-grid a")?.focus({ preventScroll: true });
  }

  function bindEvents() {
    $$("#ai-kinds button").forEach((btn) => {
      btn.onclick = () => {
        state.alertKind = btn.dataset.alert;
        renderAlerts();
      };
    });
    function changeAlertSource(author) {
      const url = new URL(location.href);
      url.searchParams.set("report", "x");
      if (author) url.searchParams.set("account", author);
      else url.searchParams.delete("account");
      url.hash = "news";
      history.replaceState(history.state, "", url);
      state.alertKind = "all";
      renderAlerts();
    }
    $("#ai-product").onchange = () => {
      $("#ai-author").value = "";
      changeAlertSource("");
    };
    $("#ai-author").onchange = () => {
      $("#ai-product").value = "";
      changeAlertSource($("#ai-author").value);
    };
    $$(".news-period button").forEach((btn) => {
      btn.onclick = () => {
        if (!state.data || state.period === btn.dataset.period) return;
        state.period = btn.dataset.period;
        state.issueIndex = 0;
        const url = new URL(location.href);
        if (state.period !== "daily") url.searchParams.set("report", state.period);
        else url.searchParams.delete("report");
        const author = $("#ai-author").value;
        if (state.period === "x" && author) url.searchParams.set("account", author);
        else url.searchParams.delete("account");
        url.hash = "news";
        history.replaceState(history.state, "", url);
        renderIssueSelect();
        $("#news-clear").click();
      };
    });
    $$("#news-pages button").forEach((btn) => {
      btn.onclick = () => goToPage(state.page + Number(btn.dataset.step));
    });
    $("#news-pages select").onchange = (e) => goToPage(Number(e.target.value));
    $$("#news-tracks button").forEach((btn) => {
      btn.onclick = () => {
        state.track = btn.dataset.track;
        state.page = 0;
        render();
      };
    });
    $$("#news-kinds button").forEach((btn) => {
      btn.onclick = () => {
        state.kind = btn.dataset.kind;
        state.page = 0;
        render();
      };
    });
    $("#news-search").addEventListener("input", (e) => {
      state.query = e.target.value;
      state.page = 0;
      render();
    });
    $("#news-issue-select").addEventListener("change", (e) => {
      state.issueIndex = Number(e.target.value) || 0;
      state.page = 0;
      render();
    });
    $("#news-clear").onclick = () => {
      state.track = "all";
      state.kind = "all";
      state.query = "";
      state.page = 0;
      $("#news-search").value = "";
      render();
    };
  }

  async function init() {
    bindEvents();
    try {
      const load = async (name) => {
        const resp = await fetch(`assets/data/${name}.json`, { cache: "no-cache" });
        if (!resp.ok) throw new Error(`HTTP ${resp.status}`);
        return resp.json();
      };
      [state.data, state.alerts] = await Promise.all([load("news"), load("ai-alerts").catch(() => null)]);
      if (!state.data.daily_issues?.length && state.period === "daily") state.period = "weekly";
      renderIssueSelect();
      renderSources();
      render();
    } catch (err) {
      $("#news-grid").innerHTML =
        `<div class="news-loading">前沿成果暂时无法加载，请稍后刷新重试。</div>`;
      console.error("[news]", err);
    }
  }

  init();
})();
