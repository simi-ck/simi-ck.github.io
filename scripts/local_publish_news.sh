#!/usr/bin/env bash
set -euo pipefail

REPO_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
cd "$REPO_DIR"

# 本地作为定时任务的后备。先检查上游，避免重复生成和提交其他工作。
if [[ "$(git branch --show-current)" != main || -n "$(git status --porcelain --untracked-files=no)" ]]; then
  echo "Working tree busy, skipping local news update."
  exit 0
fi
git fetch origin main
if ! git merge-base --is-ancestor HEAD origin/main; then
  echo "Local commits pending, skipping local news update."
  exit 0
fi
git merge --ff-only origin/main
if [[ -f "$REPO_DIR/.env.news" ]]; then
  set -a
  # shellcheck disable=SC1091
  source "$REPO_DIR/.env.news"
  set +a
fi

python3 -B -m unittest discover -s tests -p 'test_*.py'
status=0
python3 -B scripts/update_ai_alerts.py --if-needed || status=1
SKIP_NOTIFY=1 python3 -B scripts/update_news.py --if-needed || status=1
if git diff --quiet -- assets/data/news.json assets/data/ai-alerts.json; then
  exit "$status"
fi
if command -v node >/dev/null 2>&1; then
  node --test tests/news.test.js
fi
git commit -m "更新 AI 快讯与前沿研究 ($(TZ=Asia/Shanghai date '+%F'))" -- assets/data/news.json assets/data/ai-alerts.json
git push origin HEAD:main
exit "$status"
