#!/usr/bin/env bash
set -euo pipefail

REPO_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
cd "$REPO_DIR"

# 如本机配置了 .env.news（已被 .gitignore 忽略），自动加载 LLM 与微信推送密钥
if [[ -f "$REPO_DIR/.env.news" ]]; then
  set -a
  # shellcheck disable=SC1091
  source "$REPO_DIR/.env.news"
  set +a
fi

echo "[$(date '+%F %T')] Updating Embodied AI & LLM news digest..."
python3 scripts/update_news.py

if command -v node >/dev/null 2>&1; then
  node --test tests/news.test.js
fi

if git diff --quiet assets/data/news.json; then
  echo "[$(date '+%F %T')] No changes in assets/data/news.json, skip commit."
  exit 0
fi

# 仅提交 assets/data/news.json，不干扰仓库里其他未提交改动
git add assets/data/news.json
git commit -m "Update weekly Embodied AI & LLM news digest ($(date '+%Y-%m-%d'))"
git push origin main
echo "[$(date '+%F %T')] Published latest digest to GitHub Pages."
