#!/usr/bin/env python3
"""Linux 本机绑定工具。令牌与订阅主题不写入仓库。"""
import json
import secrets
import subprocess
import sys
from PyQt5 import QtCore, QtGui, QtWidgets as Qt

if __package__:
    from . import push_ai_alerts as push
else:
    import push_ai_alerts as push

TIMER = "simi-ck-mobile.timer"
SERVICE = "simi-ck-mobile.service"


def systemctl(*args):
    subprocess.run(["systemctl", "--user", *args], check=True, capture_output=True, timeout=20)


def enable(channel, key):
    items = push.read_feed(push.live_feed())
    if not items:
        raise push.DeliveryError("线上快讯暂时为空，请稍后重试。")
    systemctl("stop", TIMER, SERVICE)
    push.save_json(push.STATE, {"seen": sorted(items)})
    push.save_json(push.CONFIG, {"channel": channel, "key": key})
    systemctl("enable", "--now", TIMER)


def disable():
    systemctl("disable", "--now", TIMER)
    systemctl("stop", SERVICE)
    push.CONFIG.unlink(missing_ok=True)


class Task(QtCore.QThread):
    done = QtCore.pyqtSignal(str)

    def __init__(self, fn):
        super().__init__()
        self.fn = fn

    def run(self):
        try:
            self.fn()
            message = ""
        except push.DeliveryError as err:
            message = str(err)
        except subprocess.SubprocessError:
            message = "本机定时服务不可用，请检查 simi-ck-mobile.timer。"
        except Exception:
            message = "操作失败，请检查网络、推送凭据和配置文件权限。"
        self.fn = None
        self.done.emit(message)


class Setup(Qt.QWidget):
    def __init__(self):
        super().__init__()
        self.work = None
        self.tested = None
        self.topic = "ai-" + secrets.token_urlsafe(22)
        if push.CONFIG.is_file() and not push.CONFIG.stat().st_mode & 0o077:
            try:
                saved = json.loads(push.CONFIG.read_text())
                if saved["channel"] == "ntfy":
                    self.topic = saved["key"]
            except (KeyError, OSError, ValueError):
                pass
        self.setWindowTitle("AI 快讯 · 手机推送")
        self.setMinimumSize(560, 550)
        self.setStyleSheet("""
            QWidget {background:#101a2d; color:#e6edf8; font:14px 'Noto Sans CJK SC';}
            QLabel#heading {font-size:25px; font-weight:700;}
            QLabel#body {color:#acbed5;}
            QLabel#status {background:#172b3e; color:#86ecd7; padding:12px; min-height:36px;border-radius:10px;}
            QPushButton, QLineEdit, QComboBox {background:#1c2e46; border:1px solid #38516a;
                border-radius:8px; min-height:28px; padding:6px 12px;}
            QPushButton:hover {border-color:#68ddca;}
            QPushButton#save {background:#73e1cc; color:#082c30; font-weight:bold;}
            QPushButton:disabled,QPushButton#save:disabled {background:#192337; color:#8092aa;}
        """)
        self.box = Qt.QVBoxLayout(self)
        self.box.setContentsMargins(26, 24, 26, 24)
        self.box.setSpacing(13)
        self.label("AI 快讯 · 手机推送", "heading")
        self.label("模型发布　/　额度重置　/　额度调整　/　待确认", "body")
        self.status = self.label("", "status")
        self.choose = Qt.QComboBox()
        self.choose.addItems(["微信 · PushPlus 一对一", "ntfy · 手机应用"])
        self.box.addWidget(self.choose)
        self.desc = self.label("", "body")
        self.qr = self.label("")
        self.qr.setAlignment(QtCore.Qt.AlignCenter)
        self.entry = Qt.QLineEdit()
        self.entry.setEchoMode(Qt.QLineEdit.Password)
        self.entry.setPlaceholderText("粘贴 PushPlus 消息令牌，仅保存到本机")
        self.box.addWidget(self.entry)
        self.link = Qt.QPushButton("打开 PushPlus 一对一页面")
        self.link.clicked.connect(lambda: QtGui.QDesktopServices.openUrl(
            QtCore.QUrl("https://www.pushplus.plus/push1.html")))
        self.box.addWidget(self.link)
        self.label("启用后，这台电脑每 5 分钟检查一次已发布的快讯。只推送启用后的新增消息。电脑离线期间暂停，恢复后补发仍在列表内的消息。", "body")
        row = Qt.QHBoxLayout()
        self.test = Qt.QPushButton("发送测试消息")
        self.save = Qt.QPushButton("手机已收到，启用推送")
        self.save.setObjectName("save")
        self.stop = Qt.QPushButton("解绑")
        for button in [self.test, self.save, self.stop]:
            row.addWidget(button)
        self.box.addLayout(row)
        self.test.clicked.connect(self.try_send)
        self.save.clicked.connect(self.activate)
        self.stop.clicked.connect(self.disconnect_phone)
        self.entry.textChanged.connect(self.invalidate)
        self.choose.currentIndexChanged.connect(self.change)
        self.change()

    def label(self, text, name=""):
        label = Qt.QLabel(text)
        label.setObjectName(name)
        label.setTextFormat(QtCore.Qt.PlainText)
        label.setWordWrap(True)
        self.box.addWidget(label)
        return label

    def invalidate(self):
        self.tested = None
        self.save.setEnabled(False)

    def change(self):
        self.invalidate()
        connected = push.CONFIG.exists()
        self.stop.setEnabled(connected)
        self.status.setText("已有本地绑定。重新绑定前，请先测试新渠道。" if connected else "尚未绑定。先发一条测试消息，确认手机收到后再启用。")
        ntfy = bool(self.choose.currentIndex())
        self.entry.setVisible(not ntfy)
        self.link.setVisible(not ntfy)
        self.qr.setVisible(ntfy)
        if ntfy:
            self.desc.setText("在 ntfy 应用订阅 ntfy.sh 主题。安卓可扫码，其他设备可输入下方名称。知道主题名的人也能读写，请勿外传。")
            self.qr.setTextFormat(QtCore.Qt.PlainText)
            try:
                image = subprocess.run(["qrencode", "-t", "PNG", "-o", "-", "-s", "4"],
                                       input=f"ntfy://ntfy.sh/{self.topic}".encode(), capture_output=True,
                                       check=True).stdout
                pixmap = QtGui.QPixmap()
                pixmap.loadFromData(image)
                self.qr.setPixmap(pixmap)
            except (OSError, subprocess.SubprocessError):
                self.qr.setVisible(False)
            self.desc.setText(self.desc.text() + "\n" + self.topic)
            self.desc.setTextInteractionFlags(QtCore.Qt.TextSelectableByMouse)
        else:
            self.desc.setText("打开下方页面，用本人微信扫码登录并按提示关注公众号。将消息令牌粘贴到这里，勿发到聊天中。")
        QtCore.QTimer.singleShot(0, self.adjustSize)

    def run(self, fn, after, progress):
        self.setEnabled(False)
        self.status.setText(progress)
        self.work = Task(fn)
        def finish(message):
            self.setEnabled(True)
            if message:
                self.status.setText(message)
            else:
                after()
            self.adjustSize()
        self.work.done.connect(finish)
        self.work.start()

    def try_send(self):
        self.invalidate()
        config = ("ntfy", self.topic) if self.choose.currentIndex() else ("pushplus", self.entry.text().strip())
        if not config[1]:
            self.status.setText("请先粘贴你自己的 PushPlus 消息令牌。")
            return
        def success():
            self.tested = config
            self.save.setEnabled(True)
            self.status.setText("推送服务已受理。请确认自己的手机收到测试消息，再点击启用。")
        self.run(lambda: push.test_message(*config), success, "正在发送测试消息…")

    def activate(self):
        if not self.tested:
            return
        config = self.tested
        def success():
            self.entry.clear()
            self.invalidate()
            self.stop.setEnabled(True)
            self.status.setText("已启用。可关闭窗口，新增快讯将通过本机定时服务推送。")
        self.run(lambda: enable(*config), success, "正在绑定手机…")

    def disconnect_phone(self):
        if Qt.QMessageBox.question(self, "解绑", "停止本机推送并删除本地推送凭据？") == Qt.QMessageBox.Yes:
            def unbound():
                self.topic = "ai-" + secrets.token_urlsafe(22)
                self.entry.clear()
                self.change()
            self.run(disable, unbound, "正在解绑…")

    def closeEvent(self, event):
        if self.work and self.work.isRunning():
            event.ignore()
        else:
            super().closeEvent(event)


if __name__ == "__main__":
    app = Qt.QApplication(sys.argv)
    panel = Setup()
    panel.show()
    sys.exit(app.exec_())
