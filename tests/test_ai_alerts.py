import datetime as dt
import unittest
from unittest.mock import patch
from scripts import update_ai_alerts as alerts


class AlertsTest(unittest.TestCase):
    now = dt.datetime(2026, 12, 29, 9, tzinfo=alerts.news.CST)

    def test_kinds_and_status(self):
        cases = {
            "We will ship a reset by 4pm PST.": ("reset", "计划重置"),
            "We have reset all Codex usage limits.": ("reset", "已重置"),
            "Use your reset by December 24.": ("reset", "手动重置"),
            "Resetting Gemini quota again.": ("reset", "重置公告"),
            "Giving you up to 2x usage until Jan 3.": ("limit", "额度调整"),
            "We increased the rate limits for developers.": ("limit", "额度调整"),
            "Introducing GPT-Live-1.2": ("model", "模型发布"),
            "Claude Sonnet 5.6 is here.": ("model", "模型发布"),
            "DeepSeek-V4.1-Flash-1214 is here!": ("model", "模型发布"),
            "额度重置后如何使用?": None,
            "We will not reset the usage limits.": None,
            "Should we reset the quota?": None,
            "Click to reset your password.": None,
            "New quota display.": None,
            "Elevated error rates are resolved.": None,
            "GPT-6.3 made its own launch video.": None,
            "Introducing the new Gemini agent": None,
        }
        for title, expected in cases.items():
            with self.subTest(title=title):
                self.assertEqual(alerts.classify(title), expected)

    def test_codex_quota_under_openai(self):
        item = alerts.make_item("OpenAI", "OpenAIDevs", "url", self.now,
                                "We have reset all Codex usage limits.", self.now)
        self.assertEqual(item["product"], "Codex")

    def test_deadline_and_year_rollover(self):
        self.assertEqual(alerts.deadline("until Jan 3, 4pm PT", self.now), "2027-01-04T08:00+08:00")
        self.assertEqual(alerts.deadline("by December 24 at 11:59pm PT", self.now), "2026-12-25T15:59+08:00")
        self.assertIsNone(alerts.deadline("until Jan 4", self.now))
        self.assertIsNone(alerts.deadline("until Feb 31, 9am UTC", self.now))

    def test_rss_checks_author_and_excludes_quoted_text(self):
        def row(author, path, message):
            return f"""<item><dc:creator>@{author}</dc:creator>
              <link>https://teapaw.org/{path}/status/2137685978311720999</link>
              <description><![CDATA[<p>{message}</p>]]></description>
              <pubDate>Mon, 28 Dec 2026 23:03:48 GMT</pubDate></item>"""

        post = "Resetting Gemini quota."
        body = (row("Dev", "dev", post) + row("Other", "dev", post) + row("dev", "Other", post)
                + row("Dev", "Dev", "My post<hr/>" + post))
        data = f'<rss xmlns:dc="http://purl.org/dc/elements/1.1/"><channel>{body}</channel></rss>'
        items = alerts.read_account(data.encode(), "Dev", "Gemini", self.now)
        self.assertEqual(len(items), 1)
        self.assertEqual(items[0]["url"], "https://x.com/Dev/status/2137685978311720999")
        self.assertEqual(items[0]["published"], "2026-12-29T07:03+08:00")

    def test_merge_models_keep_separate_resets_and_edited_titles(self):
        def make(url, text, day=0):
            when = self.now - dt.timedelta(days=day)
            return alerts.make_item("OpenAI", "OpenAI", url, when, text, self.now)

        updated = make("a", "Introducing GPT-6.3.")
        old = {"items": [{**updated, "title": "中文导读"}]}
        fresh = [updated, make("b", "GPT-6.3 is here."), make("c", "Resetting quota."),
                 make("d", "Resetting quota.", 2)]
        data = alerts.combine(fresh, old, {"OpenAI": "OpenAI"}, [], self.now)
        self.assertEqual([x["url"] for x in data["items"]], ["a", "c", "d"])
        self.assertEqual(data["items"][0]["title"], "中文导读")
        self.assertIsNone(make("e", "Introducing GPT-6.3.", 22))
        self.assertIsNone(make("f", "Introducing GPT-6.3.", -1))
        after = self.now + dt.timedelta(days=22)
        self.assertEqual(alerts.combine([], data, data["accounts"], ["OpenAI"], after)["items"], [])

    def test_outage_keeps_saved_file(self):
        accounts = alerts.json.loads(alerts.news.CONFIG_PATH.read_text())["x_watchlist"]
        with patch.object(alerts, "collect", return_value=([], list(accounts), [])), \
                patch.object(alerts, "OUTPUT") as output:
            output.exists.return_value = False
            self.assertEqual(alerts.main(), 1)
            output.with_suffix.assert_not_called()

    def test_tibo_reply_and_unconfirmed_signal(self):
        self.assertEqual(alerts.classify("We will reset again tomorrow", "thsottiaux"),
                         ("reset", "计划重置"))
        self.assertEqual(alerts.classify("At 4pm something was pressed.", "thsottiaux"),
                         ("signal", "待确认"))
        self.assertIsNone(alerts.classify("At 4pm something was pressed.", "Other"))
        self.assertIsNone(alerts.classify("We won't reset again tomorrow.", "thsottiaux"))
        self.assertEqual(alerts.classify("Use your holiday reset.", "lydiahallie"),
                         ("reset", "手动重置"))
        self.assertEqual(alerts.classify("Resets rolling out", "_anshulr"),
                         ("reset", "重置公告"))

    def test_replies_do_not_duplicate_posts(self):
        def rss(title, text, number):
            return f"""<rss xmlns:dc="http://purl.org/dc/elements/1.1/"><channel><item>
              <title>{title}</title><dc:creator>@thsottiaux</dc:creator>
              <link>https://teapaw.org/thsottiaux/status/{number}</link>
              <description>{text}</description><pubDate>Tue, 29 Dec 2026 00:58:05 GMT</pubDate>
              </item></channel></rss>""".encode()

        users = {"thsottiaux": "Codex"}
        reply = rss("R to @user: hello", "We will reset again tomorrow", 2137714741552595054)
        found, failed, missing = alerts.collect(users, self.now, lambda url: reply,
                                               users, True, lambda _: None)
        self.assertFalse(failed or missing)
        merged = alerts.combine(found, {}, users, failed, self.now)
        self.assertEqual(len(merged["items"]), 1)
        self.assertTrue(merged["items"][0]["reply"])

    def test_hourly_refresh_preserves_other_feeds_and_full_check_time(self):
        cfg = alerts.json.loads(alerts.news.CONFIG_PATH.read_text())
        now = alerts.dt.datetime.now(alerts.news.CST)
        old_item = alerts.make_item("DeepSeek", "deepseek_ai", "deep", now,
                                    "Introducing DeepSeek-V5", now)
        fresh = alerts.make_item("Codex", "thsottiaux", "new", now, "Reset landed.", now)
        previous = {"accounts": cfg["x_watchlist"], "priority": cfg["x_priority"],
                    "checked_at": "2026-09-29T03:00+08:00", "unavailable": ["bcherny"],
                    "items": [old_item]}
        with patch.object(alerts, "collect", return_value=([fresh], [], [])) as collect, \
                patch.object(alerts, "OUTPUT") as output, patch.object(alerts.sys, "argv", ["test", "--priority"]):
            output.exists.return_value = True
            output.read_text.return_value = alerts.json.dumps(previous)
            self.assertEqual(alerts.main(), 0)
            self.assertEqual(list(collect.call_args.args[0]), list(cfg["x_priority"]))
            new = alerts.json.loads(output.with_suffix.return_value.write_text.call_args.args[0])
            self.assertEqual(new["full_checked_at"], previous["checked_at"])
            self.assertEqual(new["unavailable"], ["bcherny"])
            self.assertEqual({x["url"] for x in new["items"]}, {"deep", "new"})
            output.read_text.return_value = alerts.json.dumps(new)
            self.assertEqual(alerts.main(), 0)
            output.with_suffix.return_value.write_text.assert_called_once()
