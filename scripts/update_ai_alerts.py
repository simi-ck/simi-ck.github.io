"""同步公开 X 账号及厂商公告。使用公开 RSS，无须用户登录或授权写入 X。"""
import datetime as dt
import json
import re
import sys
import time
import urllib.parse
import xml.etree.ElementTree as ET
from zoneinfo import ZoneInfo

if __package__:
    from . import update_news as news
else:
    import update_news as news

OUTPUT = news.OUTPUT_PATH.with_name("ai-alerts.json")
WINDOW = dt.timedelta(days=21)
FEEDS = {
    "OpenAI": ("https://openai.com/news/rss.xml", "openai.com"),
    "Gemini": ("https://blog.google/products/gemini/rss/", "blog.google"),
}
CLAUDE_LOG = "https://platform.claude.com/docs/en/release-notes/overview"
MODEL = re.compile(
    r"\b(?:gpt-(?:[a-z]+-)?\d+(?:\.\d+)*|gpt-[a-z]+|o\d\b|"
    r"claude (?:opus|sonnet|haiku|(?:\d+(?:\.\d+)*))(?: \d+(?:\.\d+)*)?|"
    r"gemini (?:\d+(?:\.\d+)*(?: (?:pro|flash|ultra|nano))?|(?:live duplex|transcribe|live) \d+|"
    r"(?-i:[A-Z][a-z]{2,})(?= (?:is|has|to|in|for)|[,.:]|$))|"
    r"deepseek[- ](?:v|r|[a-z]+-)\d[\w.-]*|(?:nano banana|veo|imagen|lyria) \d+(?:\.\d+)*)", re.I)
LAUNCH = re.compile(
    r"\b(?:introducing|launch(?:ed|ing)|releas(?:ing|ed)|dropping|meet|unveiling|"
    r"now (?:live|available)|rolling out|(?:is|are) here|our (?:new|latest|newest) (?:\w+ )?model)\b|发布|上线|推出", re.I)
RESET = re.compile(
    r"\b(?:resetting|reset|resets)\b.{0,50}\b(?:usage|quota|credits?|(?:rate )?limits?)\b|"
    r"\b(?:usage|quota|credits?|(?:rate )?limits?|plus|pro|weekly|codex)\b.{0,36}\bresets?\b|"
    r"\b(?:ship(?:ping)? (?:a |another )?reset|reset (?:lands?|landing|landed|by|is live|for everyone)|(?:manual|banked|claim a|use your) reset)\b|"
    r"(?:配额|额度|限额).{0,8}重置|重置.{0,8}(?:额度|配额)", re.I)
LIMIT = re.compile(
    r"(?:\b\d+(?:\.\d+)?[x×]|\b(?:doubl|increas|rais|reduc|boost|extend|lower)(?:e|es|ed|s|ing)?)"
    r".{0,45}\b(?:usage|quota|(?:rate )?limits?|credits?)\b|"
    r"\b(?:usage limits?|quota|rate limits?|credits?)\b.{0,26}(?:\d+[x×]|doubl|increas|rais|reduc|boost|lower)|"
    r"\b(?:free|extra|bonus) (?:usage )?credits?\b|提额|额度翻倍|提高.{0,6}限额", re.I)
NEGATIVE = re.compile(
    r"\b(?:not|never|won.t|don.t|no|doesn.t|didn.t|isn.t)\b.{0,25}\bresets?\b|"
    r"\breset (?:button|password|your password|settings|context)\b|不(?:会)?重置", re.I)


def classify(text):
    """只标注明确的发布或用量变化。提问、密码重置、额度显示等不算重置公告。"""
    text = text.replace("‑", "-").replace("–", "-")
    if RESET.search(text) and not NEGATIVE.search(text) and not text.rstrip().endswith("?"):
        if re.search(r"\bbanked\b|use (?:your|this) reset|claim (?:a |your )?reset|手动重置", text, re.I):
            return "reset", "手动重置"
        if re.search(r"done now|reset (?:landed|is live|complete)|(?:have|we.ve|just) reset\b|已重置", text, re.I):
            return "reset", "已重置"
        if re.search(r"\b(?:tomorrow|will (?:be )?reset|landing|lands)\b|\bby \d|即将|计划", text, re.I):
            return "reset", "计划重置"
        return "reset", "重置公告"
    if LIMIT.search(text) and not re.search(r"\b(?:less quota|lower cancellation|no change|no increase)\b", text, re.I):
        return "limit", "额度调整"
    if MODEL.search(text[:230]) and LAUNCH.search(text[:230]):
        return "model", "模型发布"
    return None


def short_excerpt(text):
    # 仅保留简短预览，完整条款和适用范围以原帖为准。
    words = text.split()
    excerpt = news.shorten(" ".join(words[:22]), 150)
    return excerpt.rstrip("…") + "…" if len(words) > 22 else excerpt


def deadline(text, date):
    """只转换有明确月份、日期、时间和时区的截止时间。"""
    m = re.search(r"\b(?:until|til|through|by) ([a-z]{3,9}) (\d{1,2})(?:,? (20\d\d))?,? (?:at )?"
                  r"(\d{1,2})(?::(\d\d))? ?(am|pm) (PT|ET|UTC)\b", text, re.I)
    if not m:
        return None
    zone = ZoneInfo({"PT": "America/Los_Angeles", "ET": "America/New_York", "UTC": "UTC"}[m[7].upper()])
    local = date.astimezone(zone)
    try:
        month = dt.datetime.strptime(m[1][:3], "%b").month
        hour = int(m[4])
        if not 1 <= hour <= 12:
            return None
        hour = hour % 12 + (12 if m[6].lower() == "pm" else 0)
        year = int(m[3]) if m[3] else local.year + (month == 1 and local.month == 12)
        end = dt.datetime(year, month, int(m[2]), hour, int(m[5] or 0), tzinfo=zone)
        return end.astimezone(news.CST).isoformat(timespec="minutes")
    except ValueError:
        return None


def make_item(product, account, url, date, text, now):
    if not date or not now - WINDOW <= date <= now:
        return None
    text = re.sub(r"https?://\S+", "", text).strip().replace("‑", "-")
    topic = classify(text)
    if not topic:
        return None
    kind, label = topic
    if product == "OpenAI" and re.search(r"\bcodex\b", text, re.I) and kind != "model":
        product = "Codex"
    model = MODEL.search(text.replace("–", "-"))
    event = model[0].lower().strip(".") if kind == "model" else ""
    if kind == "limit":
        multiplier = re.search(r"\b(\d+(?:\.\d+)?)[x×] ", text, re.I)
        if multiplier:
            event = product + "-" + multiplier[1] + "x"
    return {"product": product, "account": account, "url": url, "event": event,
            "until": deadline(text, date) if kind != "model" else None,
            "published": date.astimezone(news.CST).isoformat(timespec="minutes"),
            "kind": kind, "label": label, "title": short_excerpt(text)}


def read_account(data, handle, product, now):
    root = ET.fromstring(data)
    entries = root.findall("./channel/item")
    if not entries:
        raise ValueError("empty timeline")
    result = []
    for entry in entries:
        link = urllib.parse.urlsplit(entry.findtext("link", ""))
        match = re.fullmatch(r"/([A-Za-z0-9_]+)/status/(\d{15,22})/?", link.path)
        creator = entry.findtext("{http://purl.org/dc/elements/1.1/}creator", "").lstrip("@")
        if (link.hostname != "teapaw.org" or not match or match[1].lower() != handle.lower()
                or creator.lower() != handle.lower()):
            continue
        # RSS 的横线之后是引用内容。不能将引用人的话归给当前账号。
        raw = entry.findtext("description", "")
        body = news.clean_text(re.split(r"<(?:hr|blockquote)\b", raw, flags=re.I)[0])
        item = make_item(product, handle, f"https://x.com/{handle}/status/{match[2]}",
                         news.parse_date(entry.findtext("pubDate")), body, now)
        if item:
            result.append(item)
    return result


def read_blog(data, product, now):
    result = []
    for row in news.parse_rss_entries(data):
        url = urllib.parse.urlsplit(row["link"])
        if url.scheme != "https" or url.hostname != FEEDS[product][1]:
            continue
        item = make_item(product, "", row["link"], news.parse_date(row["published"]), row["title"], now)
        if item:
            result.append(item)
    return result


def read_claude_log(data, now):
    date = None
    result = []
    for line in data.decode().splitlines():
        if line.startswith("### "):
            try:
                date = dt.datetime.strptime(line[4:].strip(), "%B %d, %Y").replace(tzinfo=dt.timezone.utc)
            except ValueError:
                date = None
        if date and line.startswith("* "):
            m = re.search(r"\[(Claude (?:Opus|Sonnet|Haiku) [\d.]+)\]\((https://platform\.claude\.com/docs/en/models/[^)]+)\)", line)
            if m and re.search(r"(?:launched|released|introducing)", line[:60], re.I):
                item = make_item("Claude", "", m[2], date, "Introducing " + m[1], now)
                if item:
                    result.append(item)
    return result


def combine(items, old, accounts, failed, now):
    """窗口内保留已采集的动态及人工校对的标题。原帖优先于同一模型的官网公告。"""
    by_url = {x["url"]: x for x in items}
    for x in old.get("items", []):
        if x["account"] and x["account"] not in accounts:
            continue
        if now - WINDOW <= news.parse_date(x["published"]) <= now:
            by_url[x["url"]] = x
    seen, result = set(), []
    ordered = sorted(by_url.values(), key=lambda x: (not bool(x["account"]), x["published"]))
    for item in ordered:
        key = re.sub(r"[\W_]", "", item["title"].casefold())
        if key in seen and item["kind"] != "reset":
            continue
        # 同一发布会被多个官方账号转发。仅在相近时间内合并，额度重置逐次记录。
        if item["kind"] == "model" and not item["account"] and any(
            item["event"] in x["title"].lower() for x in result if x["kind"] == "model" and x["account"]
        ):
            continue
        if item["event"] and any(
            prev["event"] == item["event"] and prev["kind"] == item["kind"]
            and abs(news.parse_date(prev["published"]) - news.parse_date(item["published"])) < dt.timedelta(days=3)
            for prev in result
        ):
            continue
        seen.add(key)
        result.append(item)
    return {"checked_at": now.isoformat(timespec="minutes"), "accounts": accounts, "unavailable": failed,
            "items": sorted(result, key=lambda x: x["published"], reverse=True)}


def collect(accounts, now, fetch, pause=time.sleep):
    items, failed = [], []
    for handle, product in accounts.items():
        try:
            items.extend(read_account(fetch(f"https://teapaw.org/{handle}/rss"), handle, product, now))
        except Exception as err:
            print(f"[warn] ${handle} {err}", file=sys.stderr)
            failed.append(handle)
        pause(1)
    for product, (url, _) in FEEDS.items():
        try:
            items.extend(read_blog(fetch(url), product, now))
        except Exception as err:
            print(f"[warn] {product} news {err}", file=sys.stderr)
    try:
        items.extend(read_claude_log(fetch(CLAUDE_LOG + ".md"), now))
    except Exception as err:
        print(f"[warn] Claude release notes {err}", file=sys.stderr)
    return items, failed


def main():
    now = dt.datetime.now(news.CST)
    old = json.loads(OUTPUT.read_text()) if OUTPUT.exists() else {}
    if ("--if-needed" in sys.argv and old.get("checked_at") and
            now - news.parse_date(old["checked_at"]) < dt.timedelta(hours=2)):
        return 0
    accounts = json.loads(news.CONFIG_PATH.read_text())["x_watchlist"]
    items, failed = collect(accounts, now, lambda url: news.fetch_bytes(url, timeout=15, retries=1))
    if len(failed) == len(accounts):
        print("[error] 全部 X 订阅暂不可用，保留上次快讯。", file=sys.stderr)
        return 1
    payload = combine(items, old, accounts, failed, now)
    temp = OUTPUT.with_suffix(".tmp")
    temp.write_text(json.dumps(payload, ensure_ascii=False, indent=2) + "\n")
    temp.replace(OUTPUT)
    print(f"[info] X 账号 {len(accounts) - len(failed)}/{len(accounts)}，快讯 {len(payload['items'])} 条")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
