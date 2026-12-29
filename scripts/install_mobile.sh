#!/usr/bin/env bash
set -euo pipefail

source_dir="$(cd "$(dirname "$0")" && pwd)"
app="$HOME/.local/share/simi-ck-mobile"
units="$HOME/.config/systemd/user"
launchers="$HOME/.local/share/applications"
for command_name in systemctl qrencode; do
  command -v "$command_name" >/dev/null
done
/usr/bin/python3 -B -c 'from PyQt5 import QtWidgets'
install -d -m 700 "$app"
mkdir -p "$units" "$launchers"
install -m 600 "$source_dir/setup_mobile.py" "$source_dir/push_ai_alerts.py" "$app/"
cat >"$units/simi-ck-mobile.service" <<'UNIT'
[Unit]
Description=Send new personal AI alerts to the configured phone
After=network-online.target
ConditionPathExists=%h/.config/simi-ck-news/mobile.json

[Service]
Type=oneshot
ExecStart=/usr/bin/python3 -B "%h/.local/share/simi-ck-mobile/push_ai_alerts.py" --local
UMask=0077
NoNewPrivileges=true
PrivateTmp=true
TimeoutStartSec=180
UNIT
cat >"$units/simi-ck-mobile.timer" <<'UNIT'
[Unit]
Description=Look for published AI alerts every five minutes

[Timer]
OnCalendar=*-*-* *:00/5:00
AccuracySec=20s
Persistent=true

[Install]
WantedBy=timers.target
UNIT
cat >"$launchers/simi-ck-mobile.desktop" <<EOF
[Desktop Entry]
Type=Application
Name=AI 快讯手机推送
Comment=绑定微信 PushPlus 或 ntfy，测试、启用和关闭快讯推送
Exec=/usr/bin/python3 -B "$app/setup_mobile.py"
Icon=preferences-system-notifications
Terminal=false
Categories=Network;
StartupNotify=true
EOF
systemctl --user daemon-reload
echo "已安装 AI 快讯手机推送。请从应用菜单打开，确认测试消息后再启用。"
