"""本地替身验证消息内容、去重与部分失败，测试不会连接真实推送渠道。"""
import datetime as dt
import json
import os
from pathlib import Path
import tempfile
import unittest
from unittest.mock import Mock, patch

from scripts import push_ai_alerts as push


def feed(*ids):
    return {"items": [
        {"product": "Codex", "kind": "reset", "label": "计划重置", "account": "thsottiaux",
         "title": f"消息 {n}", "published": "2026-12-29T08:58+08:00",
         "url": f"https://x.com/thsottiaux/status/{n}"}
        for n in ids]}


class MobileTest(unittest.TestCase):
    def setUp(self):
        tmp = tempfile.TemporaryDirectory()
        self.addCleanup(tmp.cleanup)
        self.state = Path(tmp.name) / "state.json"

    def test_daily_once_in_beijing_and_empty_next_day(self):
        now = dt.datetime(2026, 12, 29, 1, 30, tzinfo=dt.timezone.utc)
        deliver = Mock()
        self.assertEqual(push.daily_digest(feed(1, 1), self.state, deliver, now), 1)
        self.assertIsNone(push.daily_digest(feed(1, 2), self.state, deliver, now + dt.timedelta(hours=12)))
        deliver.assert_called_once()
        self.assertEqual(push.daily_digest(feed(1), self.state, deliver, now + dt.timedelta(days=1)), 0)
        self.assertIn("暂无新增", deliver.call_args.args[0])
        self.assertEqual(deliver.call_count, 2)

    def test_daily_preview_is_one_real_summary_without_progress(self):
        now = dt.datetime(2026, 12, 29, 9, 30, tzinfo=push.CST)
        rows = feed(*range(9))
        rows["items"][0]["published"] = "2026-12-28T08:00+08:00"
        rows["items"][1]["kind"] = "signal"
        rows["items"][2]["published"] = "2026-12-30T08:00+08:00"
        deliver = Mock()
        self.assertEqual(push.daily_digest(rows, self.state, deliver, now, preview=True), 7)
        deliver.assert_called_once()
        title, entries = deliver.call_args.args
        self.assertIn("【测试】", title)
        self.assertIn("新增 7 条", title)
        self.assertEqual(len(entries), 1 + push.BATCH)
        self.assertIn("待确认 1", push.render_html(entries))
        self.assertNotIn("消息 1", push.render_html(entries))
        self.assertFalse(self.state.exists())

    def test_daily_progress_only_after_acceptance_including_late_items(self):
        now = dt.datetime(2026, 12, 29, 9, 30, tzinfo=push.CST)
        with self.assertRaises(push.DeliveryError):
            push.daily_digest(feed(1), self.state, Mock(side_effect=push.DeliveryError("test")), now)
        self.assertFalse(self.state.exists())
        self.assertEqual(push.daily_digest(feed(1), self.state, Mock(), now), 1)
        before = self.state.read_bytes()
        push.daily_digest(feed(1, 2), self.state, Mock(), now, preview=True)
        self.assertEqual(self.state.read_bytes(), before)
        self.assertEqual(push.daily_digest(feed(1, 2), self.state, Mock(), now + dt.timedelta(days=1)), 1)

    def test_start_once_and_increment(self):
        delivery = Mock()
        initial = feed(1, 2, 3)
        self.assertEqual(push.dispatch(initial, self.state, delivery), 0)
        self.assertEqual(push.dispatch(feed(1, 2), self.state, delivery), 0)
        changed = feed(1, 2, 3, 4, 4)
        changed["items"][1]["title"] = "改过的标题"
        self.assertEqual(push.dispatch(changed, self.state, delivery), 1)
        self.assertIn("消息 4", push.render_html(delivery.call_args.args[1]))
        self.assertEqual(push.dispatch(changed, self.state, delivery), 0)
        delivery.assert_called_once()
        self.assertEqual(self.state.stat().st_mode & 0o777, 0o600)

    def test_failure_is_retried_without_replaying_accepted_batch(self):
        rows = feed(*range(9))
        first = Mock(side_effect=[None, push.DeliveryError("test")])
        with self.assertRaises(push.DeliveryError):
            push.dispatch(rows, self.state, first, feed(0))
        self.assertEqual(len(json.loads(self.state.read_text())["seen"]), 1 + push.BATCH)
        second = Mock()
        self.assertEqual(push.dispatch(rows, self.state, second), 3)
        second.assert_called_once()
        self.assertEqual(push.dispatch(rows, self.state, second), 0)

    def test_all_types_and_html_escaping(self):
        rows = feed(0, 1, 2, 3)["items"]
        for item, kind in zip(rows, ["model", "reset", "limit", "signal"]):
            item.update(kind=kind, title=kind + ' <img src=x>')
        rows[1].update(reply=True)
        rows[2].update(until="2026-12-20T11:00+08:00")
        title, entries = push.notification(rows, dt.datetime(2026, 12, 29, tzinfo=push.CST))
        content = push.render_html(entries)
        self.assertIn("4 条", title)
        for value in ["model", "reset", "limit", "signal", "回复", "已结束", "待确认", push.PAGE]:
            self.assertIn(value, content)
        self.assertNotIn("<img", content)

    def test_bad_link_blocks_delivery(self):
        rows = feed(1)
        rows["items"][0]["url"] = "https://x.com@example.org/unsafe"
        with self.assertRaises(push.DeliveryError):
            push.dispatch(rows, self.state, Mock(), feed())

    @patch.object(push, "post_json")
    def test_pushplus_acceptance_and_business_error(self, post):
        post.return_value = {"code": 200, "data": "fake-receipt"}
        push.test_message("pushplus", "sample")
        data = post.call_args.args[1]
        self.assertEqual(data["channel"], "wechat")
        self.assertNotIn("topic", data)
        self.assertNotIn("to", data)
        post.return_value = {"code": 500, "msg": "do-not-log"}
        with self.assertRaises(push.DeliveryError) as error:
            push.test_message("pushplus", "fake-token")
        self.assertNotIn("fake-token", str(error.exception))
        self.assertNotIn("do-not-log", str(error.exception))

    @patch.object(push, "post_json")
    def test_ntfy_topic_and_click(self, post):
        channel = "unit-test-example-value-9600"
        post.return_value = {"id": "ok", "topic": channel}
        push.test_message("ntfy", channel)
        self.assertEqual(post.call_args.args[1]["click"], push.PAGE)
        with self.assertRaises(push.DeliveryError):
            push.test_message("ntfy", "short")

    @patch.dict(os.environ, {"PUSHPLUS_TOKEN": "weekly-only"}, clear=True)
    @patch.object(push, "post_json")
    def test_weekly_credentials_not_reused(self, post):
        with patch.object(push.sys, "argv", ["test"]):
            self.assertEqual(push.main(), 0)
        post.assert_not_called()

    @patch.object(push, "post_json")
    def test_entire_deployed_feed(self, post):
        data = json.loads(push.FEED.read_text())
        post.return_value = {"code": 200, "data": "fake-receipt"}
        deliver = lambda *payload: push.send("pushplus", "test-only", *payload)
        count = push.dispatch(data, self.state, deliver, feed())
        self.assertEqual(count, len(data["items"]))
        self.assertEqual(post.call_count, (count+push.BATCH-1)//push.BATCH)
        self.assertEqual(push.dispatch(data, self.state, deliver), 0)
