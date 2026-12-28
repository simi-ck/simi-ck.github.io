#!/usr/bin/env python3
"""抓取国内外具身智能与大模型最新成果（arXiv + HuggingFace Daily + RSS/公众号桥接），
生成静态站数据 assets/data/news.json，并可选通过企业微信 / PushPlus / WxPusher 推送精简周报。

仅依赖 Python 3 标准库，可直接在本机或 GitHub Actions 中每周定时运行。
"""

from __future__ import annotations

import datetime as dt
import email.utils
import gzip
import html
import json
import os
import re
import ssl
import sys
import time
import urllib.error
import urllib.parse
import urllib.request
import xml.etree.ElementTree as ET
from pathlib import Path
from typing import Any

ROOT = Path(__file__).resolve().parent.parent
CONFIG_PATH = ROOT / "scripts" / "news_sources.json"
OUTPUT_PATH = ROOT / "assets" / "data" / "news.json"

USER_AGENT = (
    "Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36 "
    "(KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36"
)

CST = dt.timezone(dt.timedelta(hours=8))

# 强具身信号词（即使同时提及 OpenAI/LLM 也应优先归入具身智能）
STRONG_EMBODIED_KEYWORDS = [
    "具身", "人形机器人", "灵巧手", "跨本体", "运控", "全身控制", "运动控制",
    "宇树", "智元", "银河通用", "优必选", "波士顿动力", "傅利叶", "逐际", "星动纪元",
    "humanoid", "embodied", "vision-language-action", "locomotion", "dexterous",
    "whole-body", "sim-to-real", "sim2real", "teleoperation", "lerobot", "gr00t",
    "bimanual", "quadruped", "unitree", "physical intelligence", "motion retargeting",
]

# 排除低信息量招聘/八卦帖
NOISE_KEYWORDS = [
    "for hire", "hiring", "job opening", "autonomy engineer", "婚礼", "搂席",
]

# 分类关键词（用于自动区分具身智能与大模型，并过滤无关内容）
EMBODIED_KEYWORDS = [
    "具身", "人形", "机器人", "机械臂", "灵巧手", "运控", "运动控制", "全身控制",
    "宇树", "智元", "银河通用", "优必选", "波士顿动力", "傅利叶", "逐际", "星动纪元",
    "humanoid", "embodied", "robotics", "robot", "locomotion", "manipulation",
    "dexterous", "whole-body", "sim-to-real", "sim2real", "vla",
    "vision-language-action", "teleoperation", "mujoco", "isaac sim", "isaac lab",
    "lerobot", "gr00t", "groot", "biped", "quadruped", "unitree", "figure",
    "boston dynamics", "physical intelligence", "world model", "action chunking",
    "motion retargeting", "mimic", "tactile", "grasping", "navigation",
]

LLM_KEYWORDS = [
    "大模型", "语言模型", "多模态", "智能体", "推理", "对齐", "微调", "后训练",
    "深度求索", "通义", "千问", "豆包", "智谱", "月之暗面", "混元", "文心",
    "deepseek", "qwen", "gemini", "claude", "gpt", "openai", "anthropic", "llama",
    "mistral", "llm", "vlm", "large language model", "foundation model",
    "reasoning", "chain-of-thought", "agent", "agentic", "post-training",
    "reinforcement learning", "rlhf", "grpo", "dpo", "mixture of experts", "moe",
    "context window", "attention", "transformer", "diffusion", "benchmark",
    "code generation", "coding model", "multimodal", "mcp", "rag",
]

# 细分主题标签映射
TOPIC_RULES: list[tuple[str, list[str]]] = [
    ("人形机器人", ["humanoid", "人形", "biped", "宇树", "unitree", "智元", "figure", "g1", "h1"]),
    ("全身运控", ["locomotion", "whole-body", "运控", "运动控制", "mimic", "retarget", "balance", "gait", "tracking"]),
    ("VLA / 具身策略", ["vla", "vision-language-action", "visuomotor", "imitation", "action chunk", "diffusion policy"]),
    ("灵巧操作", ["manipulation", "dexterous", "grasp", "tactile", "灵巧手", "机械臂", "bimanual"]),
    ("Sim-to-Real", ["sim-to-real", "sim2real", "domain randomization", "mujoco", "isaac", "真机"]),
    ("世界模型", ["world model", "世界模型", "video generation", "dynamics model"]),
    ("推理与后训练", ["reasoning", "chain-of-thought", "grpo", "rlhf", "post-training", "推理", "后训练", "verifier"]),
    ("AI Agent", ["agent", "agentic", "tool use", "mcp", "智能体", "computer use", "browser"]),
    ("多模态", ["multimodal", "vlm", "vision-language", "多模态", "video", "audio", "omni"]),
    ("架构与效率", ["moe", "mixture of experts", "attention", "kv cache", "quantization", "sparse", "long context", "架构"]),
    ("开源发布", ["open-source", "open source", "open-weight", "开源", "github.com/", "huggingface"]),
]

GITHUB_RE = re.compile(r"https?://github\.com/[A-Za-z0-9_.-]+/[A-Za-z0-9_.-]+")
TAG_RE = re.compile(r"<[^>]+>")
WS_RE = re.compile(r"\s+")


def fetch_bytes(url: str, timeout: int = 20, retries: int = 3) -> bytes:
    ctx = ssl.create_default_context()
    if hasattr(ssl, "OP_IGNORE_UNEXPECTED_EOF"):
        ctx.options |= ssl.OP_IGNORE_UNEXPECTED_EOF

    last_err: Exception | None = None
    for attempt in range(retries):
        req = urllib.request.Request(
            url,
            headers={
                "User-Agent": USER_AGENT,
                "Accept": "application/atom+xml,application/rss+xml,application/xml,application/json,text/xml;q=0.9,*/*;q=0.8",
                "Accept-Encoding": "gzip, identity",
                "Connection": "close",
            },
        )
        try:
            with urllib.request.urlopen(req, timeout=timeout, context=ctx) as resp:
                raw = resp.read()
                if resp.headers.get("Content-Encoding") == "gzip" or raw[:2] == b"\x1f\x8b":
                    try:
                        raw = gzip.decompress(raw)
                    except OSError:
                        pass
                return raw
        except Exception as exc:
            last_err = exc
            if attempt + 1 < retries:
                time.sleep(1.5 * (attempt + 1))
    assert last_err is not None
    raise last_err


def clean_text(raw: str | None) -> str:
    if not raw:
        return ""
    text = html.unescape(raw)
    text = TAG_RE.sub(" ", text)
    text = WS_RE.sub(" ", text).strip()
    return text


def shorten(text: str, limit: int = 210) -> str:
    text = clean_text(text)
    if len(text) <= limit:
        return text
    cut = text[:limit].rsplit(" ", 1)[0] if " " in text[:limit] else text[:limit]
    if len(cut) < limit * 0.6:
        cut = text[:limit]
    return cut.rstrip(" ,.;:，。；：") + "…"


def parse_date(value: str | None) -> dt.datetime | None:
    if not value:
        return None
    value = value.strip()
    try:
        iso = value.replace("Z", "+00:00")
        parsed = dt.datetime.fromisoformat(iso)
        return parsed if parsed.tzinfo else parsed.replace(tzinfo=dt.timezone.utc)
    except ValueError:
        pass
    try:
        parsed = email.utils.parsedate_to_datetime(value)
        return parsed if parsed.tzinfo else parsed.replace(tzinfo=dt.timezone.utc)
    except (TypeError, ValueError):
        pass
    m = re.search(r"(\d{4})-(\d{2})-(\d{2})", value)
    if m:
        return dt.datetime(int(m.group(1)), int(m.group(2)), int(m.group(3)), tzinfo=dt.timezone.utc)
    return None


def score_keywords(text: str, keywords: list[str]) -> int:
    lower = text.lower()
    score = 0
    for kw in keywords:
        if kw in lower:
            score += 2 if len(kw) >= 6 or ord(kw[0]) > 127 else 1
    return score


def classify_category(title: str, summary: str, default_category: str = "auto") -> str | None:
    combined = f"{title} {title} {summary}"
    lower = combined.lower()
    if any(nk in lower for nk in NOISE_KEYWORDS):
        return None

    strong_embodied = sum(1 for kw in STRONG_EMBODIED_KEYWORDS if kw in lower)
    e_score = score_keywords(combined, EMBODIED_KEYWORDS) + strong_embodied * 3
    l_score = score_keywords(combined, LLM_KEYWORDS)

    if default_category in ("embodied", "llm"):
        # 如果默认分类是 llm 但明显是具身智能（例如 DeepMind Gemini Robotics），自动归入具身
        if default_category == "llm" and (strong_embodied >= 1 or (e_score >= 4 and e_score >= l_score)):
            return "embodied"
        return default_category

    if e_score == 0 and l_score == 0:
        return None
    if strong_embodied >= 1 and e_score >= 3:
        return "embodied"
    if e_score >= 2 and e_score >= l_score:
        return "embodied"
    if l_score >= 2:
        return "llm"
    if e_score > 0:
        return "embodied"
    return None


def extract_topics(text: str, category: str) -> list[str]:
    lower = text.lower()
    tags: list[str] = []
    for label, kws in TOPIC_RULES:
        if any(kw in lower for kw in kws):
            tags.append(label)
        if len(tags) >= 3:
            break
    if not tags:
        tags.append("具身前沿" if category == "embodied" else "大模型前沿")
    return tags


def extract_github_url(text: str) -> str:
    m = GITHUB_RE.search(text or "")
    if not m:
        return ""
    return m.group(0).rstrip(".,);:]")


def fetch_arxiv(config: dict[str, Any], now: dt.datetime, lookback_days: int) -> list[dict[str, Any]]:
    ns = {"atom": "http://www.w3.org/2005/Atom", "arxiv": "http://arxiv.org/schemas/atom"}
    cutoff = now - dt.timedelta(days=max(lookback_days, 21))
    items: list[dict[str, Any]] = []
    seen_ids: set[str] = set()

    for category, spec in config.get("arxiv", {}).items():
        for query in spec.get("queries", []):
            max_res = int(spec.get("max_results_per_query", 15))
            params = urllib.parse.urlencode(
                {
                    "search_query": query,
                    "sortBy": "submittedDate",
                    "sortOrder": "descending",
                    "max_results": max_res,
                }
            )
            url = f"https://export.arxiv.org/api/query?{params}"
            try:
                raw = fetch_bytes(url, timeout=22, retries=3)
                root = ET.fromstring(raw)
                time.sleep(1.2)
            except Exception as exc:
                print(f"[warn] arXiv fetch failed ({category}): {exc}", file=sys.stderr)
                continue

            for entry in root.findall("atom:entry", ns):
                id_url = clean_text(entry.findtext("atom:id", "", ns))
                arxiv_id = id_url.rsplit("/", 1)[-1]
                base_id = re.sub(r"v\d+$", "", arxiv_id)
                if not base_id or base_id in seen_ids:
                    continue
                title = clean_text(entry.findtext("atom:title", "", ns))
                summary = clean_text(entry.findtext("atom:summary", "", ns))
                published = parse_date(entry.findtext("atom:published", "", ns))
                if not title or not published or published < cutoff:
                    continue
                authors = [
                    clean_text(a.findtext("atom:name", "", ns))
                    for a in entry.findall("atom:author", ns)
                ]
                primary_cat_el = entry.find("arxiv:primary_category", ns)
                primary_cat = primary_cat_el.attrib.get("term", "") if primary_cat_el is not None else ""
                comment = clean_text(entry.findtext("arxiv:comment", "", ns))
                code_url = extract_github_url(f"{summary} {comment}")
                final_cat = classify_category(title, summary, default_category=category) or category
                seen_ids.add(base_id)

                items.append(
                    {
                        "id": f"arxiv:{base_id}",
                        "category": final_cat,
                        "kind": "paper",
                        "title": title,
                        "summary": shorten(summary, 220),
                        "source": f"arXiv {primary_cat or ('cs.RO' if final_cat == 'embodied' else 'cs.CL')}",
                        "url": f"https://arxiv.org/abs/{base_id}",
                        "pdf_url": f"https://arxiv.org/pdf/{base_id}.pdf",
                        "code_url": code_url,
                        "authors": authors[:4],
                        "published": published.astimezone(CST).strftime("%Y-%m-%d"),
                        "timestamp": int(published.timestamp()),
                        "topics": extract_topics(f"{title} {summary}", final_cat),
                        "score": score_keywords(
                            f"{title} {title} {summary}",
                            EMBODIED_KEYWORDS if final_cat == "embodied" else LLM_KEYWORDS,
                        )
                        + (4 if code_url else 0),
                    }
                )
    return items


def fetch_hf_daily_papers(now: dt.datetime) -> list[dict[str, Any]]:
    url = "https://huggingface.co/api/daily_papers?limit=40"
    items: list[dict[str, Any]] = []
    try:
        data = json.loads(fetch_bytes(url, timeout=18).decode("utf-8"))
    except Exception as exc:
        print(f"[warn] HuggingFace Daily Papers fetch failed: {exc}", file=sys.stderr)
        return items

    for row in data:
        paper = row.get("paper") or {}
        paper_id = str(paper.get("id") or "").strip()
        title = clean_text(paper.get("title") or row.get("title"))
        summary = clean_text(paper.get("ai_summary") or paper.get("summary") or row.get("summary"))
        if not paper_id or not title:
            continue
        cat = classify_category(title, summary, default_category="auto")
        if not cat:
            continue
        published = parse_date(row.get("publishedAt") or paper.get("publishedAt")) or now
        upvotes = int(paper.get("upvotes") or 0)
        code_url = str(paper.get("githubRepo") or "") or extract_github_url(summary)
        authors = [clean_text(a.get("name")) for a in (paper.get("authors") or []) if a.get("name")]

        items.append(
            {
                "id": f"arxiv:{paper_id}",
                "category": cat,
                "kind": "paper",
                "title": title,
                "summary": shorten(summary, 220),
                "source": f"HF Daily Papers · ▲{upvotes}" if upvotes else "HF Daily Papers",
                "url": f"https://arxiv.org/abs/{paper_id}",
                "pdf_url": f"https://arxiv.org/pdf/{paper_id}.pdf",
                "code_url": code_url,
                "authors": authors[:4],
                "published": published.astimezone(CST).strftime("%Y-%m-%d"),
                "timestamp": int(published.timestamp()),
                "topics": extract_topics(f"{title} {summary}", cat),
                "upvotes": upvotes,
                "score": 12 + min(upvotes, 80) // 5 + (4 if code_url else 0),
            }
        )
    return items


def parse_rss_entries(xml_bytes: bytes) -> list[dict[str, str]]:
    entries: list[dict[str, str]] = []
    root = ET.fromstring(xml_bytes)
    tag_lower = root.tag.lower()

    if tag_lower.endswith("feed"):
        ns = {
            "atom": "http://www.w3.org/2005/Atom",
            "media": "http://search.yahoo.com/mrss/",
        }
        for el in root.findall("atom:entry", ns):
            title = clean_text(el.findtext("atom:title", "", ns))
            link = ""
            for link_el in el.findall("atom:link", ns):
                href = link_el.attrib.get("href", "")
                if href and link_el.attrib.get("rel", "alternate") == "alternate":
                    link = href
                    break
                if href and not link:
                    link = href
            desc = clean_text(
                el.findtext("atom:summary", "", ns)
                or el.findtext("atom:content", "", ns)
                or el.findtext("media:group/media:description", "", ns)
            )
            pub = el.findtext("atom:published", "", ns) or el.findtext("atom:updated", "", ns)
            entries.append({"title": title, "link": link, "summary": desc, "published": pub})
    else:
        for el in root.findall(".//item"):
            title = clean_text(el.findtext("title"))
            link = clean_text(el.findtext("link"))
            desc = clean_text(el.findtext("description"))
            if not desc or desc == title:
                for child in el:
                    if child.tag.endswith("encoded") and child.text:
                        encoded_txt = clean_text(child.text)
                        if encoded_txt:
                            desc = encoded_txt
                            break
            pub = el.findtext("pubDate") or el.findtext("{http://purl.org/dc/elements/1.1/}date") or ""
            entries.append({"title": title, "link": link, "summary": desc, "published": pub})
    return entries


def fetch_rss_sources(config: dict[str, Any], now: dt.datetime, lookback_days: int) -> list[dict[str, Any]]:
    cutoff = now - dt.timedelta(days=max(lookback_days, 30))
    feeds = list(config.get("rss_feeds", []))

    # 将用户已配置 rss_url 的公众号也自动纳入抓取（避免与 rss_feeds 重复）
    existing_urls = {f.get("url") for f in feeds if f.get("url")}
    for account in config.get("wechat_watchlist", []):
        rss_url = (account.get("rss_url") or "").strip()
        if rss_url and rss_url not in existing_urls:
            cat = account.get("category", "auto")
            feeds.append(
                {
                    "id": f"wechat_{account['name']}",
                    "name": f"公众号·{account['name']}",
                    "url": rss_url,
                    "kind": "media",
                    "lang": "zh",
                    "default_category": "auto" if cat == "both" else cat,
                    "max_items": 10,
                }
            )
            existing_urls.add(rss_url)

    items: list[dict[str, Any]] = []
    for feed in feeds:
        url = feed.get("url", "").strip()
        if not url:
            continue
        try:
            raw = fetch_bytes(url, timeout=16)
            entries = parse_rss_entries(raw)
        except Exception as exc:
            print(f"[warn] RSS fetch failed ({feed.get('name')}): {exc}", file=sys.stderr)
            continue

        kept = 0
        for row in entries:
            if kept >= int(feed.get("max_items", 10)):
                break
            title = row["title"]
            link = row["link"]
            summary = row["summary"]
            if not title or not link:
                continue
            published = parse_date(row["published"]) or now
            if published < cutoff:
                continue
            cat = classify_category(title, summary, default_category=feed.get("default_category", "auto"))
            if not cat and str(feed.get("id", "")).startswith("wechat_"):
                cat = "llm"
            if not cat:
                continue

            code_url = extract_github_url(summary)
            is_wechat = str(feed.get("id", "")).startswith("wechat_")
            lang_bonus = (14 if is_wechat else 6) if feed.get("lang") == "zh" else 2
            items.append(
                {
                    "id": f"rss:{link}",
                    "category": cat,
                    "kind": feed.get("kind", "media"),
                    "title": title,
                    "summary": shorten(summary or title, 200),
                    "source": feed["name"],
                    "url": link,
                    "pdf_url": "",
                    "code_url": code_url,
                    "authors": [],
                    "published": published.astimezone(CST).strftime("%Y-%m-%d"),
                    "timestamp": int(published.timestamp()),
                    "topics": extract_topics(f"{title} {summary}", cat),
                    "score": score_keywords(
                        f"{title} {title} {summary}",
                        EMBODIED_KEYWORDS if cat == "embodied" else LLM_KEYWORDS,
                    )
                    + lang_bonus,
                }
            )
            kept += 1
    return items


def merge_and_rank(items: list[dict[str, Any]], max_per_category: int) -> dict[str, list[dict[str, Any]]]:
    dedup: dict[str, dict[str, Any]] = {}
    seen_titles: set[str] = set()

    # HF Daily Papers 排在前面合并，这样同一篇 arXiv 论文保留更高权重和点赞数
    for item in items:
        key = item["id"]
        norm_title = re.sub(r"[^a-z0-9\u4e00-\u9fff]+", "", item["title"].lower())[:60]
        if key in dedup:
            prev = dedup[key]
            if item.get("score", 0) > prev.get("score", 0):
                if not item.get("code_url") and prev.get("code_url"):
                    item["code_url"] = prev["code_url"]
                dedup[key] = item
            continue
        if norm_title and norm_title in seen_titles:
            continue
        seen_titles.add(norm_title)
        dedup[key] = item

    grouped: dict[str, list[dict[str, Any]]] = {"embodied": [], "llm": []}
    for item in dedup.values():
        cat = item["category"]
        if cat in grouped:
            grouped[cat].append(item)

    result: dict[str, list[dict[str, Any]]] = {}
    for cat, bucket in grouped.items():
        # 按「论文 + 资讯/博客 + YouTube 视频」均衡配额，避免视频被高频快讯挤出列表
        papers = [x for x in bucket if x["kind"] == "paper"]
        videos = [x for x in bucket if x["kind"] == "video"]
        articles = [x for x in bucket if x["kind"] not in ("paper", "video")]
        papers.sort(key=lambda x: (x.get("score", 0), x.get("timestamp", 0)), reverse=True)
        videos.sort(key=lambda x: (x.get("timestamp", 0), x.get("score", 0)), reverse=True)
        articles.sort(
            key=lambda x: (
                1 if str(x.get("source", "")).startswith("公众号·") else 0,
                x.get("timestamp", 0),
                x.get("score", 0),
            ),
            reverse=True,
        )

        target_videos = min(len(videos), 4)
        target_articles = min(len(articles), max(8, (max_per_category - target_videos) // 2))
        target_papers = max(0, max_per_category - target_videos - target_articles)
        selected = papers[:target_papers] + articles[:target_articles] + videos[:target_videos]
        if len(selected) < max_per_category:
            rest = [x for x in papers[target_papers:] + articles[target_articles:] + videos[target_videos:] if x not in selected]
            selected.extend(rest[: max_per_category - len(selected)])
        selected.sort(key=lambda x: (x.get("timestamp", 0), x.get("score", 0)), reverse=True)
        result[cat] = selected[:max_per_category]
    return result


def enrich_with_llm(grouped: dict[str, list[dict[str, Any]]]) -> dict[str, str]:
    """如配置了 LLM_API_KEY（兼容 OpenAI / DeepSeek / 通义千问 / Gemini），
    自动为英文条目生成中文摘要并撰写每周双栏编者导语。未配置时平滑回退。"""
    api_key = os.environ.get("LLM_API_KEY", "").strip()
    if not api_key:
        return build_fallback_briefs(grouped)

    base_url = os.environ.get("LLM_BASE_URL", "https://api.deepseek.com/v1").rstrip("/")
    model = os.environ.get("LLM_MODEL", "deepseek-chat")

    compact = {
        cat: [
            {"id": x["id"], "title": x["title"], "source": x["source"], "summary": x["summary"][:240]}
            for x in items[:12]
        ]
        for cat, items in grouped.items()
    }
    prompt = (
        "你是具身智能与大模型周报编辑。请阅读以下 JSON 列表，输出严格合法的 JSON 对象：\n"
        '{"briefs": {"embodied": "60~90字中文周报总览", "llm": "60~90字中文周报总览"}, '
        '"summaries": {"<id>": "一句话中文核心亮点（不超过65字）"}}\n'
        "只翻译/提炼英文条目或冗长条目，保持专业准确，不要输出 Markdown 代码块。\n"
        + json.dumps(compact, ensure_ascii=False)
    )
    payload = json.dumps(
        {
            "model": model,
            "messages": [{"role": "user", "content": prompt}],
            "temperature": 0.3,
        }
    ).encode("utf-8")

    req = urllib.request.Request(
        f"{base_url}/chat/completions",
        data=payload,
        headers={
            "Authorization": f"Bearer {api_key}",
            "Content-Type": "application/json",
            "User-Agent": USER_AGENT,
        },
        method="POST",
    )
    try:
        with urllib.request.urlopen(req, timeout=45) as resp:
            body = json.loads(resp.read().decode("utf-8"))
        content = body["choices"][0]["message"]["content"].strip()
        content = re.sub(r"^```(?:json)?\s*|\s*```$", "", content)
        parsed = json.loads(content)
        summaries = parsed.get("summaries") or {}
        for items in grouped.values():
            for item in items:
                zh = clean_text(summaries.get(item["id"]))
                if zh:
                    item["summary_zh"] = zh
        briefs = parsed.get("briefs") or {}
        fallback = build_fallback_briefs(grouped)
        return {
            "embodied": clean_text(briefs.get("embodied")) or fallback["embodied"],
            "llm": clean_text(briefs.get("llm")) or fallback["llm"],
        }
    except Exception as exc:
        print(f"[warn] LLM enrichment skipped: {exc}", file=sys.stderr)
        return build_fallback_briefs(grouped)


def build_fallback_briefs(grouped: dict[str, list[dict[str, Any]]]) -> dict[str, str]:
    briefs: dict[str, str] = {}
    labels = {"embodied": "具身智能", "llm": "大模型"}
    for cat, items in grouped.items():
        papers = sum(1 for x in items if x["kind"] == "paper")
        videos = sum(1 for x in items if x["kind"] == "video")
        media = len(items) - papers - videos
        topic_counts: dict[str, int] = {}
        for x in items:
            for t in x.get("topics", []):
                topic_counts[t] = topic_counts.get(t, 0) + 1
        top_topics = [k for k, _ in sorted(topic_counts.items(), key=lambda kv: kv[1], reverse=True)[:4]]
        topic_str = "、".join(top_topics) if top_topics else labels[cat]
        video_part = f"、YouTube 视频 {videos} 条" if videos else ""
        briefs[cat] = (
            f"本期收录 {len(items)} 条{labels[cat]}最新进展（arXiv/HF 论文 {papers} 篇、资讯与博客 {media} 篇{video_part}），"
            f"重点聚焦 {topic_str} 等方向。"
        )
    return briefs


def maybe_push_wechat(issue: dict[str, Any], site_url: str) -> None:
    """可选：推送精简摘要 + GitHub 主页链接到手机微信，避免微信单条字数超限。"""
    embodied = issue["embodied"][:3]
    llm = issue["llm"][:3]
    lines = [
        f"## 具身智能 & 大模型周报（{issue['week_id']}）",
        f"> 更新时间：{issue['updated_at']}",
        "",
        "### 具身智能精选",
        *[f"- [{x['title']}]({x['url']})（{x['source']}）" for x in embodied],
        "",
        "### 大模型精选",
        *[f"- [{x['title']}]({x['url']})（{x['source']}）" for x in llm],
        "",
        f"查看完整图文列表与历史归档：{site_url}",
    ]
    markdown_body = "\n".join(lines)

    webhook = os.environ.get("WECHAT_WEBHOOK_URL", "").strip()
    if webhook:
        data = json.dumps({"msgtype": "markdown", "markdown": {"content": markdown_body}}).encode("utf-8")
        try:
            req = urllib.request.Request(webhook, data=data, headers={"Content-Type": "application/json"})
            with urllib.request.urlopen(req, timeout=12) as resp:
                print(f"[info] Enterprise WeChat push status: {resp.status}")
        except Exception as exc:
            print(f"[warn] Enterprise WeChat push failed: {exc}", file=sys.stderr)

    pushplus = os.environ.get("PUSHPLUS_TOKEN", "").strip()
    if pushplus:
        data = json.dumps(
            {
                "token": pushplus,
                "title": f"AI 前沿周报 {issue['week_id']}（具身智能 & 大模型）",
                "content": markdown_body,
                "template": "markdown",
            }
        ).encode("utf-8")
        try:
            req = urllib.request.Request(
                "https://www.pushplus.plus/send",
                data=data,
                headers={"Content-Type": "application/json"},
            )
            with urllib.request.urlopen(req, timeout=12) as resp:
                print(f"[info] PushPlus push status: {resp.status}")
        except Exception as exc:
            print(f"[warn] PushPlus push failed: {exc}", file=sys.stderr)

    wxpusher_token = os.environ.get("WXPUSHER_APP_TOKEN", "").strip()
    wxpusher_uid = os.environ.get("WXPUSHER_UID", "").strip()
    if wxpusher_token and wxpusher_uid:
        data = json.dumps(
            {
                "appToken": wxpusher_token,
                "content": markdown_body,
                "summary": f"AI 前沿周报 {issue['week_id']} 已更新，点击查看完整栏目",
                "contentType": 3,
                "uids": [u.strip() for u in wxpusher_uid.split(",") if u.strip()],
                "url": site_url,
            }
        ).encode("utf-8")
        try:
            req = urllib.request.Request(
                "https://wxpusher.zjiecode.com/api/send/message",
                data=data,
                headers={"Content-Type": "application/json"},
            )
            with urllib.request.urlopen(req, timeout=12) as resp:
                print(f"[info] WxPusher push status: {resp.status}")
        except Exception as exc:
            print(f"[warn] WxPusher push failed: {exc}", file=sys.stderr)


def main() -> int:
    config = json.loads(CONFIG_PATH.read_text(encoding="utf-8"))
    now = dt.datetime.now(CST)
    lookback_days = int(config.get("lookback_days", 14))
    max_per_cat = int(config.get("max_items_per_category", 16))
    max_history = int(config.get("max_issues_history", 8))

    print(f"[info] Fetching latest Embodied AI & LLM updates ({now.strftime('%Y-%m-%d %H:%M %Z')})...")
    raw_items: list[dict[str, Any]] = []
    raw_items.extend(fetch_hf_daily_papers(now))
    raw_items.extend(fetch_arxiv(config, now, lookback_days))
    raw_items.extend(fetch_rss_sources(config, now, lookback_days))

    grouped = merge_and_rank(raw_items, max_per_cat)
    briefs = enrich_with_llm(grouped)

    iso_year, iso_week, _ = now.isocalendar()
    week_id = f"{iso_year}-W{iso_week:02d}"
    issue = {
        "week_id": week_id,
        "date": now.strftime("%Y-%m-%d"),
        "updated_at": now.strftime("%Y-%m-%d %H:%M"),
        "briefs": briefs,
        "embodied": grouped["embodied"],
        "llm": grouped["llm"],
    }

    existing_issues: list[dict[str, Any]] = []
    if OUTPUT_PATH.exists():
        try:
            old_data = json.loads(OUTPUT_PATH.read_text(encoding="utf-8"))
            existing_issues = [
                x for x in (old_data.get("issues") or []) if x.get("week_id") != week_id
            ]
        except Exception:
            existing_issues = []

    all_issues = [issue, *existing_issues][:max_history]
    payload = {
        "updated_at": issue["updated_at"],
        "schedule": config.get("schedule_label", "每周一 09:00（北京时间）自动更新"),
        "site_url": config.get("site_url", "https://simi-ck.github.io/#news"),
        "sources": {
            "active_feeds": [
                {"name": "arXiv (cs.RO / cs.CL / cs.AI / cs.LG)", "type": "paper"},
                {"name": "Hugging Face Daily Papers", "type": "paper"},
                *[
                    {"name": f["name"], "type": f.get("kind", "media")}
                    for f in config.get("rss_feeds", [])
                ],
            ],
            "wechat_watchlist": config.get("wechat_watchlist", []),
        },
        "issues": all_issues,
    }

    OUTPUT_PATH.parent.mkdir(parents=True, exist_ok=True)
    OUTPUT_PATH.write_text(json.dumps(payload, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
    print(
        f"[info] Saved {OUTPUT_PATH.relative_to(ROOT)}: "
        f"embodied={len(issue['embodied'])}, llm={len(issue['llm'])}, issues={len(all_issues)}"
    )

    if os.environ.get("SKIP_NOTIFY") != "1":
        maybe_push_wechat(issue, payload["site_url"])
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
