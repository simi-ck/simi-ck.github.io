"""离线验证日报与周报生成，不访问外部 API。"""

import datetime as dt
import json
import os
import unittest
from unittest.mock import patch

from scripts import update_news as news


def entry(n, day, track=None):
    category = track or ("embodied" if n % 2 else "llm")
    date = dt.datetime.fromisoformat(day).replace(tzinfo=news.CST)
    return {
        "id": str(n), "url": f"https://example.org/work/{n}",
        "title": f"Project {n}: New findings", "summary": f"We present method {n}.",
        "kind": "paper", "source": "Research", "category": category,
        "published": day, "timestamp": int(date.timestamp()), "score": n % 20,
    }


@patch.dict(os.environ, {"LLM_API_KEY": ""})
class DigestTest(unittest.TestCase):
    def setUp(self):
        self.cfg = json.loads(news.CONFIG_PATH.read_text())
        self.monday = dt.datetime(2027, 1, 4, 9, tzinfo=news.CST)
        self.raw = [entry(n, "2026-12-31") for n in range(280)]

    def test_week_boundary(self):
        target = ("2026-W53", "2026-12-28", "2027-01-03")
        self.assertEqual(news.previous_week(self.monday.date()), target)
        self.assertEqual(news.previous_week(dt.date(2027, 1, 10)), target)
        self.assertEqual(news.previous_week(dt.date(2027, 1, 11))[0], "2027-W01")

    def test_duplicate_id_title_tracking_link_and_arxiv_version(self):
        a, b, c, d, e = self.raw[:5]
        b["url"] = a["url"] + "?utm_source=rss"
        b["score"] = 99
        c["title"] = b["title"].upper().replace(":", " -")
        d["url"] = "https://arxiv.org/abs/2612.00001v2"
        e["url"] = "https://arxiv.org/abs/2612.00001"
        found = news.unique_items([a, b, c, d, e, dict(b, url=a["url"])])
        self.assertEqual(len(found), 2)
        self.assertEqual(found[0], b)

    def test_balanced_and_overflow(self):
        for limit in [200, 50]:
            picks = news.select_items(self.raw, limit, weekly=(limit == 50))
            self.assertEqual([len(picks[c]) for c in news.TRACKS], [limit // 2] * 2)
        short = [entry(1000, "2026-12-30", "llm")]
        short.extend(entry(n, "2026-12-30", "embodied") for n in range(205))
        self.assertEqual(len(news.select_items(short, 200)["embodied"]), 199)
        with self.assertRaises(ValueError):
            news.select_items(self.raw[:199], 200)

    def test_one_issue_per_day_and_week_keeps_original_archive(self):
        old = {"issues": [{"date": "2026-12-25", "week_id": "2026-W52"}]}
        first = news.build_payload(self.raw, old, self.cfg, self.monday)
        first["issues"][0]["briefs"]["llm"] = "已校对的导语"
        for i in (0, 1, 2):
            second = news.build_payload(self.raw, first, self.cfg, self.monday + dt.timedelta(days=i))
            self.assertEqual(len(second["daily_issues"]), min(2, i + 1))
            self.assertEqual(second["issues"], first["issues"])
            self.assertEqual(second["legacy_issues"], old["issues"])

    def test_complete_week_uses_daily_archive_and_excludes_out_of_week(self):
        days = []
        for i in range(7):
            day = (self.monday.date() - dt.timedelta(days=i + 1)).isoformat()
            items = [entry(n + i * 20, day) for n in range(20)]
            days.append({"date": day, **news.select_items(items, 20)})
        today = [entry(n + 1000, "2027-01-04") for n in range(205)]
        extra = [entry(3001, "2026-12-27"), entry(3002, "2027-01-05")]
        data = news.build_payload(today + extra, {"daily_issues": days}, self.cfg, self.monday)
        self.assertEqual(len(data["daily_issues"]), 8)
        self.assertTrue(all(x["published"] == "2027-01-04"
                            for x in news.issue_items(data["daily_issues"][0])))
        picks = news.issue_items(data["issues"][0])
        self.assertEqual(len(picks), 50)
        self.assertTrue(all(int(x["id"]) < 140 for x in picks))
        self.assertGreater(len(set(x["published"] for x in picks)), 1)

    def test_partial_outage_does_not_cancel_daily_or_erase_previous_week(self):
        old = news.build_payload(self.raw, {}, self.cfg, self.monday)
        next_monday = self.monday + dt.timedelta(days=7)
        new = news.build_payload([entry(n, "2027-01-11") for n in range(200)], old, self.cfg, next_monday)
        self.assertEqual(old["issues"], new["issues"])
        self.assertEqual(new["daily_issues"][0]["date"], "2027-01-11")
        with self.assertRaises(ValueError):
            news.build_payload([], old, self.cfg, next_monday)

    def test_summary_and_category(self):
        self.assertEqual(news.paper_highlight("A problem. We propose a new method. Results."),
                         "We propose a new method.")
        item = entry(2, "2026-12-31", "llm")
        item["title"] = "Robots using LLM agents"
        self.assertEqual(news.refine_item(item)["category"], "embodied")
        self.assertNotIn("人形机器人", news.extract_topics("Figure 1: results.", "llm"))
