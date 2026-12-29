#!/usr/bin/env python3
"""AI 快讯手机通知。凭据只从环境或本机私有配置读取。"""
import argparse
import fcntl
import datetime as dt
import html
import json
import os
from pathlib import Path
import re
import sys
import tempfile
import time
import urllib.parse
import urllib.request

ROOT = Path(__file__).resolve().parents[1]
FEED = ROOT / "assets/data/ai-alerts.json"
PAGE = "https://simi-ck.github.io/?report=x#news"
PUBLIC_FEED = "https://simi-ck.github.io/assets/data/ai-alerts.json"
CONFIG = Path.home() / ".config/simi-ck-news/mobile.json"
STATE = Path.home() / ".local/state/simi-ck-news/notified.json"
CST = dt.timezone(dt.timedelta(hours=8))
BATCH = 5
# 按渲染后的 UTF-8 字节数保守分包，包含 HTML 转义、链接和页脚。
BODY_LIMIT = {"pushplus": 18_000, "ntfy": 3_800}
KINDS = {"reset", "limit", "model", "signal"}


class DeliveryError(Exception):
    pass


def save_json(path, data):
    path.parent.mkdir(mode=0o700, parents=True, exist_ok=True)
    with tempfile.NamedTemporaryFile("w", encoding="utf-8", dir=path.parent, delete=False) as f:
        json.dump(data, f, ensure_ascii=False, indent=2)
        f.write("\n")
    os.replace(f.name, path)


def read_feed(data):
    items = {}
    for row in data["items"]:
        url = urllib.parse.urlsplit(row["url"])
        if (row["kind"] not in KINDS or url.scheme != "https" or url.hostname not in
                {"x.com", "openai.com", "blog.google", "platform.claude.com"}):
            raise DeliveryError("快讯类型或原文域名异常，已停止发送。")
        items.setdefault(row["url"], row)
    return items


def caption(item, now):
    when = dt.datetime.fromisoformat(item["published"]).astimezone(CST)
    account = "@" + item["account"] if item.get("account") else item["product"] + " 官网"
    if item.get("reply"):
        account += " · 回复"
    label = "待确认" if item["kind"] == "signal" else item["label"]
    lines = [f"【{label}】{item['product']} · {account}", item["title"]]
    if item.get("detail"):
        lines.append(item["detail"])
    if item["kind"] == "signal":
        lines.append("仅为线索，尚未确认额度重置。")
    timing = f"{when:%m-%d %H:%M} 发布"
    if item.get("until"):
        end = dt.datetime.fromisoformat(item["until"]).astimezone(CST)
        status = "已结束" if end <= now else "截止"
        timing += f" · {status} {end:%m-%d %H:%M}"
    lines.append(timing)
    if item.get("reference") and item["reference"] != item["url"]:
        lines.append("官方说明 " + item["reference"])
    return lines


def notification(items, now):
    head = items[0]
    label = "待确认" if head["kind"] == "signal" else head["label"]
    title = f"AI 快讯 · {head['product']} {label}"
    if len(items) > 1:
        title += f" 等 {len(items)} 条"
    return title, [(caption(i, now), i["url"]) for i in items]


def render_html(entries):
    sections = []
    for lines, url in entries:
        content = "<br>".join(html.escape(line) for line in lines)
        if url != PAGE:
            content += f'<br><a href="{html.escape(url, quote=True)}">查看原文</a>'
        sections.append(f'<p>{content}</p>')
    sections.append(f'<p>北京时间 · <a href="{PAGE}">全部 AI 快讯</a></p>')
    return "".join(sections)


def render_text(entries):
    blocks = ["\n".join(lines) + ("\n" + url if url != PAGE else "") for lines, url in entries]
    return "\n\n".join(blocks) + "\n\n北京时间 · 点按查看全部快讯"


def message_pages(entries, channel):
    """优先整条放入同一页。单条超长时按字符拆开，保留原文链接。"""
    render = render_html if channel == "pushplus" else render_text

    def fits(page):
        return len(render(page).encode("utf-8")) <= BODY_LIMIT[channel]

    pages, page = [], []
    for lines, url in entries:
        entry = (lines, url)
        if page and not fits(page + [entry]):
            pages.append(page)
            page = []
        while not fits([entry]):
            text = "\n".join(entry[0])
            low, high = 0, len(text)
            while high - low > 1:
                mid = (low + high) // 2
                if fits([(text[:mid].split("\n"), url)]):
                    low = mid
                else:
                    high = mid
            if not low:
                raise DeliveryError("原文链接超出推送长度限制。")
            pages.append([(text[:low].split("\n"), url)])
            entry = (text[low:].split("\n"), url)
        page.append(entry)
    if page:
        pages.append(page)
    return pages


def deliver_pages(title, entries, channel, deliver):
    """每次服务受理后，返回完整发出的链接及是否已到最后一页。"""
    pages = message_pages(entries, channel)
    for index, page in enumerate(pages, 1):
        heading = title if len(pages) == 1 else f"{title} · {index}/{len(pages)}"
        deliver(heading, page)
        last = index == len(pages)
        continued = None if last else pages[index][0][1]
        yield {url for _, url in page if url not in (PAGE, continued)}, last


class NoRedirect(urllib.request.HTTPRedirectHandler):
    def redirect_request(self, *args, **kwargs):
        return None


def post_json(url, body):
    req = urllib.request.Request(url, data=json.dumps(body, ensure_ascii=False).encode(),
                                 headers={"Content-Type": "application/json"}, method="POST")
    try:
        with urllib.request.build_opener(NoRedirect).open(req, timeout=20) as response:
            return json.load(response)
    except (OSError, ValueError) as exc:
        raise DeliveryError(f"推送服务请求失败（{type(exc).__name__}），未确认的批次将在下次重试。") from None


def send(channel, key, title, entries):
    if channel == "pushplus":
        response = post_json("https://www.pushplus.plus/send", {
            "token": key, "title": title, "content": render_html(entries),
            "channel": "wechat", "template": "html",
        })
        if not isinstance(response, dict) or response.get("code") != 200 or not response.get("data"):
            raise DeliveryError("PushPlus 未受理，请核对消息令牌和微信绑定状态。")
    elif channel == "ntfy":
        if not re.fullmatch(r"[a-zA-Z0-9_-]{22,64}", key):
            raise DeliveryError("请使用 22 至 64 位难以猜测的 ntfy 主题。")
        response = post_json("https://ntfy.sh/", {
            "topic": key, "title": title, "message": render_text(entries), "click": PAGE,
        })
        if not isinstance(response, dict) or not response.get("id") or response.get("topic") != key:
            raise DeliveryError("ntfy 未确认接收，稍后重试。")
    else:
        raise DeliveryError("未选择支持的推送方式。")


def test_message(channel, key):
    send(channel, key, "AI 快讯 · 手机推送测试",
         [(["这是绑定测试。模型发布、额度重置、额度调整和待确认消息都将推送。"], PAGE)])


def live_feed():
    with urllib.request.urlopen(PUBLIC_FEED, timeout=20) as response:
        return json.load(response)


def dispatch(feed, state, deliver, baseline=None, channel="pushplus"):
    """按原文永久链接去重。每批获服务确认后才写入进度。"""
    current = read_feed(feed)
    if not current:
        return 0
    if state.exists():
        previous = json.loads(state.read_text(encoding="utf-8"))
        known = set(previous["seen"])
    else:
        known = set(read_feed(baseline)) if baseline is not None else set(current)
        save_json(state, {"seen": sorted(known)})
    pending = [row for url, row in current.items() if url not in known]
    pending.sort(key=lambda row: (row["kind"] == "signal", row.get("account") != "thsottiaux"))
    now = dt.datetime.now(CST)
    for pos in range(0, len(pending), BATCH):
        batch = pending[pos:pos + BATCH]
        for accepted, _ in deliver_pages(*notification(batch, now), channel, deliver):
            known.update(accepted)
            save_json(state, {"seen": sorted(known)})
    return len(pending)


def daily_digest(feed, state, deliver, now, preview=False, channel="pushplus"):
    """按北京时间每天发送一期。测试只预览近 24 小时，不读写正式进度。"""
    now = now.astimezone(CST)
    day = now.date().isoformat()
    previous = {} if preview or not state.exists() else json.loads(state.read_text(encoding="utf-8"))
    if previous.get("date", "") >= day:
        return None

    current = read_feed(feed)
    known = set(previous.get("seen", []))
    cutoff = now - dt.timedelta(days=1)
    pending = []
    for url, row in current.items():
        published = dt.datetime.fromisoformat(row["published"]).astimezone(CST)
        if published > now or url in known:
            continue
        if previous or published > cutoff:
            pending.append(row)
        else:
            known.add(url)  # 首次运行前的历史记录不补发。
    pending.sort(key=lambda row: (row["kind"] == "signal", row.get("account") != "thsottiaux",
                                  -dt.datetime.fromisoformat(row["published"]).timestamp()))

    total = len(pending)
    summary = f"新增 {total} 条" if total else "暂无新增"
    title = ("【测试】" if preview else "") + f"AI 快讯早报 · {now:%m月%d日} · {summary}"
    period = "上次早报以来" if previous else "最近 24 小时"
    intro = [f"{period}，{summary}。"]
    if total:
        labels = [("reset", "额度重置"), ("limit", "额度调整"), ("model", "模型发布"), ("signal", "待确认")]
        intro.append(" · ".join(f"{label} {count}" for kind, label in labels
                                if (count := sum(item["kind"] == kind for item in pending))))
    if feed.get("full_checked_at"):
        checked = dt.datetime.fromisoformat(feed["full_checked_at"]).astimezone(CST)
        intro.append(f"上次全量检查 {checked:%m-%d %H:%M}（北京时间）")
    if feed.get("unavailable") or feed.get("replies_unavailable"):
        intro.append("部分来源暂不可用，以下仅统计已收录的快讯。")
    entries = [(intro, PAGE)]
    for index, item in enumerate(pending, 1):
        lines = caption(item, now)
        lines[0] = f"{index}. {lines[0]}"
        entries.append((lines, item["url"]))

    for accepted, last in deliver_pages(title, entries, channel, deliver):
        if not preview:
            known.update(accepted)
            save_json(state, {"date": day if last else previous.get("date", ""), "seen": sorted(known)})
    return total


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--state", type=Path)
    parser.add_argument("--baseline", type=Path, help="首次运行前的快讯文件")
    parser.add_argument("--local", action="store_true", help="使用本机绑定，读取已发布的快讯")
    parser.add_argument("--test", action="store_true", help="推送标注为测试的消息，不更新正式进度")
    parser.add_argument("--daily", action="store_true", help="按北京时间每日汇总一次，可搭配 --test 预览")
    args = parser.parse_args()
    if args.state is None:
        args.state = STATE.with_name("daily.json") if args.daily else STATE
    if args.local:
        if not CONFIG.is_file():
            print("尚未绑定手机。")
            return 0
        if CONFIG.stat().st_mode & 0o077:
            raise DeliveryError("本机推送配置须仅本人可读。")
        cfg = json.loads(CONFIG.read_text())
        channel, key = cfg["channel"], cfg["key"]
    else:
        key = os.getenv("AI_ALERT_PUSHPLUS_TOKEN", "").strip()
        channel = "pushplus"
        if not key:
            channel, key = "ntfy", os.getenv("AI_ALERT_NTFY_TOPIC", "").strip()
    if not key:
        if args.test:
            raise DeliveryError("请先配置 AI 快讯专用的推送凭据。")
        print("未设置 AI 快讯专用推送渠道，跳过。")
        return 0
    if args.daily:
        data = live_feed() if args.local else json.loads(FEED.read_text(encoding="utf-8"))
        sent = 0

        def deliver(title, entries):
            nonlocal sent
            if channel == "pushplus" and sent and sent % 5 == 0:
                time.sleep(61)
            send(channel, key, title, entries)
            sent += 1

        count = daily_digest(data, args.state, deliver, dt.datetime.now(CST),
                             preview=args.test, channel=channel)
        if count is None:
            print("今日早报已发送，跳过。")
        else:
            mode = "测试早报" if args.test else "每日早报"
            print(f"推送服务已受理{mode}，共 {count} 条快讯，分 {sent} 条消息发送。")
        return 0
    if args.test:
        test_message(channel, key)
        print("推送服务已受理测试消息，请在手机上核对。")
        return 0
    args.state.parent.mkdir(mode=0o700, parents=True, exist_ok=True)
    with args.state.with_suffix(".lock").open("a") as lock:
        fcntl.flock(lock, fcntl.LOCK_EX | fcntl.LOCK_NB)
        data = live_feed() if args.local else json.loads(FEED.read_text())
        before = json.loads(args.baseline.read_text()) if args.baseline and not args.state.exists() else None
        count = dispatch(data, args.state, lambda *payload: send(channel, key, *payload), before, channel)
    print(f"推送服务受理的新增快讯共 {count} 条。")
    return 0


if __name__ == "__main__":
    try:
        raise SystemExit(main())
    except DeliveryError as exc:
        sys.exit(str(exc))
    except (OSError, ValueError, KeyError, TypeError):
        sys.exit("读取消息或保存状态失败，请检查配置文件、网络和目录权限。")
