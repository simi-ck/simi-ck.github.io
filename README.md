# Kun Chen 的机器人工作台

[个人主页](https://simi-ck.github.io/) · [使用演示](https://simi-ck.github.io/#demos) · [下载统计](https://simi-ck.github.io/#downloads) · [交流与支持](https://simi-ck.github.io/#contact) · [感谢卡](https://simi-ck.github.io/#thank-you) · [反馈问题](https://github.com/simi-ck/simi-ck.github.io/issues)

这是一个静态 GitHub Pages 站点。首页和项目详情页共用软件资料、操作实录、安装包校验信息和打赏入口。

| 软件 | 这段实录 / 交互预览演示了什么 | 安装包 |
| --- | --- | --- |
| [URDF Viewer 1.1.0](https://simi-ck.github.io/project.html?id=urdfviewer) | 直接拖动机械臂末端实时求解逆运动学、双夹爪聚焦与工具轴旋转 | Ubuntu amd64 |
| [CleanDesk 净盘大师 1.1.1](https://simi-ck.github.io/project.html?id=cleandesk) | 系统总览与实时曲线、C++20 磁盘扫描与系统服务开关交互预览 | Ubuntu amd64 |
| [AppImage & 压缩包安装器 2.0.0](https://simi-ck.github.io/project.html?id=appimage) | 拖入 `.AppImage` / `.tar.xz` / `.zip` 一键提取图标并集成到应用菜单 | Ubuntu amd64 / arm64 通用 |
| [墨页 Moye 1.1.1](https://simi-ck.github.io/project.html?id=moye) | 五款东方护眼主题切换、即时 Markdown 排版与模拟导出 PDF | Ubuntu amd64 / arm64 压缩包 |
| [Fairino Upgrader 1.5.0](https://simi-ck.github.io/project.html?id=fairino) | 用示例配置检查版本、选择机械臂、离线预览计划，未连接控制器 | Ubuntu amd64 和 arm64 通用、Apple 芯片 Mac |
| [译读 Folio 1.3.3](https://simi-ck.github.io/project.html?id=folio) | 用本机 Qwen4 翻译示例论文第一页，核对译文并保存高亮笔记 | Ubuntu amd64、Apple 芯片 Mac |
| [R1 DataViewer Studio 1.7.0](https://simi-ck.github.io/project.html?id=r1) | 1.8.1 实录展示 G1 分组曲线和双肘叠加比较，下载区保留 R1 1.7.0 | Ubuntu amd64 和 arm64 分包、Apple 芯片 Mac |

[下载演示中的 G1 模拟录制](assets/demos/G1-Demo.mcap)，在 DataViewer Studio 1.8.1 中跟随视频操作。数据为 30 Hz 的 ROS 2 JointState，共 481 帧。旧版用的 [R1 模拟录制](assets/demos/R1-Demo.mcap) 仍可下载。两份数据仅供离线回放。

新版演示由 Codex 于 2026 年 12 月 29 日用本地修改的 [DataViewer Studio](https://github.com/simi-ck/DataViewer-Studio) 录制，展示新增的多关节曲线。画面中的[宇树 G1 模型](https://github.com/unitreerobotics/unitree_ros/tree/be7cab11443e37044c0b548a1073b0012f411133/robots/g1_description)采用 [BSD-3-Clause 许可](assets/demos/Unitree-G1-LICENSE.txt)。

## 前沿日报与周报

[前沿日报](https://simi-ck.github.io/#news) 和 [周报总结](https://simi-ck.github.io/?report=weekly#news) 支持按领域、类型、关键词和期数筛选。每页展示 10 条，可直接跳页。卡片上的日期是原文发布日期。

| 栏目 | 北京时间 | 范围与数量 | 归档 |
| --- | --- | --- | --- |
| 前沿日报 | 每天 09:00 | 从最近 14 天选取 200 条，优先较新的内容 | 8 期 |
| 周报总结 | 每周一 09:00 | 从上周一到周日发布的工作中精选 50 条 | 8 期，另保留旧版两期 |

日报按原文编号、链接和标题去重。不同日期可能收录同一工作。具身智能和大模型各占一半，某一领域数量不足时由另一领域补足。周报合并一周日报并补收周日晚间的内容，第一次生成或缺期时会从同一批信源补齐。筛选考虑研究主题、公开代码和社区关注度，避免同一主题或来源占据全部名额。周报有两篇领域导读，每项工作均可打开原文。

[每日工作流](.github/workflows/weekly-news.yml) 运行 [生成脚本](scripts/update_news.py)，校验 [数据](assets/data/news.json) 后推送，并请求 Pages 重新构建。信源和数量见 [配置文件](scripts/news_sources.json)。日报候选不足时保留原文件，周报候选不足时保留上期周报，下次运行再尝试补齐。定时运行使用 `--if-needed` 避免重复出刊。本地 [后备任务](scripts/local_publish_news.sh) 先同步远端，工作区有改动或已出刊时跳过。

首期周报附有逐条中文摘要。后续周报可通过仓库 Secrets 中的 `LLM_API_KEY`、`LLM_BASE_URL` 和 `LLM_MODEL` 生成中文导读与摘要。未配置或服务不可用时，自动生成中文主题概览，附原文摘要中的工作要点。已有微信通道仅在周一生成新周报时发送精简版，本地后备任务不发消息。

在仓库根目录可运行以下命令进行离线检查。

```bash
python3 -B -m unittest discover -s tests -p 'test_*.py'
node --test tests/*.test.js
```

如需联网刷新当日日报，可执行 `SKIP_NOTIFY=1 python3 -B scripts/update_news.py`。同一自然周已发布的周报会保留原稿。

### AI 快讯

[查看 AI 快讯](https://simi-ck.github.io/?report=x#news) · [只看 Tibo](https://simi-ck.github.io/?report=x&account=thsottiaux#news)

每小时检查三个重点账号的原帖与公开回复。北京时间 03:00、09:00、15:00 和 21:00 同时检查全部订阅和厂商公告。快讯与每日 200 条、每周 50 条的研究栏目独立。点击重点账号或下拉选择作者后，可以直接分享筛选后的页面链接。

| 产品 | 每小时检查 | 其他关注账号 |
| --- | --- | --- |
| Codex | [Tibo · @thsottiaux](https://x.com/thsottiaux) | @OpenAIDevs、@OpenAI |
| Claude Code | [@ClaudeDevs](https://x.com/ClaudeDevs) | @bcherny、@lydiahallie、@claudeai、@AnthropicAI |
| Google Antigravity | [Varun Mohan · @_mohansolo](https://x.com/_mohansolo) | @_anshulr、@antigravity |
| Gemini 应用和 API | — | @GoogleAIDevs、@OfficialLoganK、@joshwoodward、@GoogleDeepMind、@GeminiApp |
| DeepSeek | — | @deepseek_ai |

[订阅配置](scripts/news_sources.json) 中的 `x_watchlist` 是完整列表，`x_priority` 是重点账号。公开动态来自 [Teapaw RSS](https://teapaw.org/)，另核对 OpenAI、Google、Claude 的发布公告。只收录近 21 天与模型发布和额度相关的动态，重复出现的同一原帖按链接合并。数字表示消息条数，同一轮重置可能有多条进度更新。Tibo 未明确提到重置的暗示会单独标为“待确认”，不计入额度重置。公开订阅可能延迟或缺失，个人用量请以产品内的账户信息为准。

`python3 -B scripts/update_ai_alerts.py --priority` 只检查重点账号，保留其他来源的历史消息。内容和读取状态没有变化时跳过提交。首次运行或订阅配置变化时会自动执行一次全量检查。

`python3 -B scripts/update_ai_alerts.py` 只刷新 [快讯数据](assets/data/ai-alerts.json)。无需在 X 登录，不会操作个人关注列表、读取账户用量或发送额外通知。抓取部分失败时会保留窗口内已收录的内容，所有 X 订阅均失败时保留旧文件。日报与快讯独立运行。

### AI 快讯手机推送

推送覆盖[整个 AI 快讯栏目](https://simi-ck.github.io/?report=x#news)，包括模型发布、额度重置、额度调整、待确认线索以及收录的公开回复。网页上的筛选不会影响手机订阅。周报仍然独立发送。可在以下两种方式中选一种，避免同一手机收到两份通知。

**本机绑定（Ubuntu）**

安装好 Python 3、PyQt5、qrencode 和 systemd 用户服务后，在项目根目录执行 `bash scripts/install_mobile.sh`。打开应用菜单中的“AI 快讯手机推送”。

1. 微信用户在 [PushPlus 一对一页面](https://www.pushplus.plus/push1.html) 扫码登录，按页面提示关注公众号，将本人的消息令牌粘贴进绑定窗口。也可选择 [ntfy 手机应用](https://docs.ntfy.sh/subscribe/phone/)，订阅窗口生成的随机主题。知道主题名的人可以读取和发布该主题的消息，请妥善保管。
2. 点击“发送测试消息”。确认本人手机收到后，再点“手机已收到，启用推送”。旧快讯不会集中补发。
3. 可关闭窗口。本机用户定时器 `simi-ck-mobile.timer` 每 5 分钟检查网站已发布的数据，上游账号的采集频率不变。电脑离线或用户服务停止时推送暂停，再次运行时补发当前列表内尚未处理的消息。

本机凭据仅保存在当前用户的 `~/.config/simi-ck-news/mobile.json`，文件权限为 600。“解绑”会关闭本机推送并删除该文件。升级脚本后可重新运行安装命令，不会重置已读记录。

**GitHub Actions 云端推送**

电脑关机期间也需要通知时，可在[仓库 Actions Secrets](https://github.com/simi-ck/simi-ck.github.io/settings/secrets/actions/new) 中新建下列一项。不要把密钥放在网页、仓库文件、工作流输入参数或聊天中。

| Secret 名称 | 内容 |
| --- | --- |
| `AI_ALERT_PUSHPLUS_TOKEN` | PushPlus 一对一消息令牌，默认发给本人微信 |
| `AI_ALERT_NTFY_TOPIC` | 已在 ntfy.sh 订阅的随机主题名，使用 22–64 位英文字母、数字、下划线或短横线 |

保存后手动运行[早报测试](https://github.com/simi-ck/simi-ck.github.io/actions/workflows/test-mobile.yml)，即可预览近 24 小时的全部快讯。消息会标明“测试”，不改变正式进度。若同时配置两个 Secret，会优先使用 PushPlus。删除对应 Secret 即停止该渠道的云端推送。

**每天北京时间 09:30**，GitHub Actions 汇总上次早报以来收录的全部新增快讯，按类型统计数量，并逐条附上栏目收录的详情、发布时间、来源和原文链接。Tibo 的明确消息排在前面，待确认的线索排在最后。内容较长时按渠道容量拆成多条消息，标题会标明顺序，例如 1/3、2/3、3/3。没有新增也会发一条简报。GitHub 排队时可能稍晚送达。日常采集和手动刷新仅更新网站。周报使用单独的通知渠道。

**发送与去重**

云端按北京时间日期和原文链接去重。每条消息获服务受理后记录已完整发送的快讯链接，全部成功后再标记当日早报已完成。进度保存在 Actions 缓存。首次运行或缓存丢失时汇总近 24 小时的快讯。本机模式仍按新增链接分批发送，每批最多 5 条，进度保存在 `~/.local/state/simi-ck-news/notified.json`。服务受理并不保证手机收到，遇到网络超时或缓存丢失时可能有重复或遗漏。详见 [PushPlus 发送限制](https://www.pushplus.plus/doc/help/limit.html) 和 [ntfy 发布文档](https://docs.ntfy.sh/publish/)。

## 本地预览

在项目根目录运行以下命令，然后访问 [本地首页](http://127.0.0.1:8537/)。

```bash
python3 -m http.server 8537 --bind 127.0.0.1
```

正式站点使用 HTTPS。安装包校验使用浏览器的 Web Crypto API。本地测试请优先使用 127.0.0.1 或 localhost。要测试视频任意拖动，请使用支持字节范围请求的静态服务器或线上页面。

## 节日主题

点击右上角当前节日名或「节日主题」，可在日常工作台和八个节日场景中切换。默认按北京时间跟随节日。选择具体场景后，当前浏览器会记住这个选择，点击「跟随节日」即可恢复自动切换。停留在页面跨过午夜，或从后台切回页面，也会重新检查日期。

每个节日以节日当天为中心，前后各 10 天，共 21 天。面板显示当前或下一次的公历日期范围，农历节日逐年换算。重叠时选择距离当天最近的节日，距离相同就选即将到来的节日，中秋与国庆同日时中秋优先。没有节日时回到日常。悬停或用键盘聚焦场景可预览，点击固定。

| 场景 | 节日当天 | 线上预览 |
| --- | --- | --- |
| 圣诞季 | 12 月 25 日 | [雪夜工作台](https://simi-ck.github.io/?festival=christmas) |
| 元旦 | 1 月 1 日 | [跨年烟花](https://simi-ck.github.io/?festival=new-year) |
| 春节 | 正月初一 | [梅花与红包](https://simi-ck.github.io/?festival=spring) |
| 元宵 | 正月十五 | [水乡鱼灯](https://simi-ck.github.io/?festival=lantern) |
| 端午 | 五月初五 | [龙舟竞渡](https://simi-ck.github.io/?festival=dragon-boat) |
| 中秋 | 八月十五 | [桂树赏月](https://simi-ck.github.io/?festival=mid-autumn) |
| 国庆 | 10 月 1 日 | [长城晚霞](https://simi-ck.github.io/?festival=national) |
| 万圣夜 | 10 月 31 日 | [南瓜与黑猫](https://simi-ck.github.io/?festival=halloween) |
| 日常 | 其他日期 | [机械工坊](https://simi-ck.github.io/?festival=classic) |

预览链接只覆盖当前访问的主题。项目详情页也可以加参数，例如 [春节版 URDF Viewer](https://simi-ck.github.io/project.html?id=urdfviewer&festival=spring)。要忽略已保存的主题并检查当天的自动选择，可以打开 [自动模式](https://simi-ck.github.io/?festival=auto)。

- 圣诞季的礼物列车从工作台下方经过。点击圣诞树可以洒下星雪。窗口达到 1660 像素宽时，左侧小镇的树也可以点亮。每个场景都有三条祝福语，点击首图礼盒可以换一句或将当前贺卡保存为 1080 × 1260 的 PNG。贺卡与收款、感谢卡互相独立，图像在浏览器本地生成。
- 每个节日有独立的风景背景，首页与详情页保持一致。在主题面板底部可用左右箭头切换实景照片，选择会按主题单独保存。点回转箭头恢复节日场景，日常模式下则恢复随滚动切换风景。
- 页面动效可在主题面板内关闭。系统开启「减少动态效果」时，装饰动画和自动轮播默认停止，依然可以切换主题、操作图库和保存贺卡。
- 农历使用[香港天文台公历与农历对照表](https://www.hko.gov.hk/en/gts/time/conversion.htm)中的 2020 至 2100 年日期，闰月不重复。这样能避免个别运行环境出现一天的误差，例如 [2027 年](https://www.hko.gov.hk/en/gts/time/calendar/text/files/T2027e.txt)春节为 2 月 6 日。超出对照表后使用浏览器的农历支持。页面运行时无须访问日历服务。

### 维护与测试

当前页面仍是纯静态站点，无构建步骤。在工程目录执行 `node --test tests/festivals.test.js` 可检查节日边界、跨年、重叠日期和图片资源。

| 文件 | 用途 |
| --- | --- |
| `assets/js/festivals.js` | 场景名称、颜色、日期匹配、图片路径 |
| `assets/js/theme.js` | 首屏预加载、手动偏好与自动换日 |
| `assets/js/seasons.js`、`assets/css/seasons.css` | 主题面板、页头与插画布局、发光点位置 |
| `assets/css/scenery.css`、`assets/js/motion.js` | [八套节日风景](docs/landscapes.md)、宽屏取景、列车与背景选择 |
| `assets/js/weather.js` | 天气、烟花、雪橇和点击圣诞树的动画 |
| `assets/js/postcard.js` | 明信片文案、绘制和本地保存 |
| `assets/img/festivals/` | [插画、缩略图及提示词记录](docs/season-art.md) |

自动模式与面板共用 `festivals.js` 的 `schedule()`，修改 `radius` 即可同步调整节日前后的天数。更换日期时请补充测试。修改脚本或样式表后，更新 `index.html` 与 `project.html` 中对应的版本参数。

## 更新内容

- `assets/js/data.js` 维护个人资料、项目、支持平台、视频时长、章节和安装包。章节包含起始秒数、标题和操作说明。
- `assets/demos/` 保存真实软件的静音 MP4、WebP 预览图及模拟录制。视频使用 H.264、yuv420p 和 faststart，访客点击播放后才加载视频。
- `assets/img/projects/` 保存三张插画封面与安装包自带图标。[插画记录](docs/artwork.md) 包含五张插画的路径与提示词。
- `assets/img/support/` 保存站长提供的两张原图。页面用 CSS 限定二维码显示区域。更换照片后，需要检查预览、原图和保存按钮是否指向同一张码。
- `assets/css/style.css` 管理主题和响应式布局。`assets/js/main.js` 管理导航、搜索、实录、项目详情和打赏弹窗。
- `assets/css/impact.css`、`assets/js/stats.js` 和 `assets/js/thanks.js` 分别负责新增界面的样式、下载计数和互动感谢卡。

## 下载统计

[统计面板](https://simi-ck.github.io/#downloads) 展示当前版本的下载量。圆环按 Ubuntu 和 macOS 分色。横条以当前视图中下载最多的软件或安装包为基准。切换到「按安装包」，点击具体架构可直达相应下载项。

- 2026 年 12 月 23 日起，本站在完整读取、校验文件并调用浏览器保存后计一次。分卷合并只计一次。取消传输、校验失败、再次保存、下载模拟数据或直接访问 GitHub 文件不计入。浏览器无法确认用户最终是否保存或安装。
- `downloads.js` 发出 `installer:verified` 事件。只有正式域名监听并发送增量，本地预览只读。统计使用 [Abacus](https://v2.jasoncameron.dev/abacus/) 的公开接口，按 SHA-256 的前 24 位区分安装包。更换文件后自动开始新计数。若需保留管理权限，应在发布前通过服务的 `/create` 接口预建零值计数器，单独保管管理密钥，切勿提交到网站。
- 统计请求使用安装包代号，不附带 Cookie、页面来源路径或支付信息。第三方服务能看到网络 IP。公开增量可能被重复调用，网络错误也可能导致漏计，数据仅供参考。
- 计数在本机缓存一分钟，其他标签页会同步新值。点击刷新可主动查询。服务异常时标注缓存状态或用「—」显示未知数据。增量请求失败不自动重发，避免重复计数。服务长时间无人访问可能清除计数，详见 [Abacus 的保留规则](https://v2.jasoncameron.dev/abacus/#create)。

## 打赏与感谢卡

在[交流与支持](https://simi-ck.github.io/#contact)选择微信或支付宝。个人收款码没有为网页提供支付结果。访客付款后点击「我已打赏，解锁彩蛋」，可观看机器人喝咖啡、起跳和爱心烟花，点机器人或小猫还能互动。开启减少动态效果时直接显示静态画面。页面不收集打赏金额、姓名或交易记录。

站长核对账单后，可以直接分享[通用感谢卡](https://simi-ck.github.io/#thank-you)或对应的 [Fairino](https://simi-ck.github.io/project.html?id=fairino#thank-you)、[Folio](https://simi-ck.github.io/project.html?id=folio#thank-you)、[R1](https://simi-ck.github.io/project.html?id=r1#thank-you) 感谢卡。链接只播放彩蛋，不能作为付款凭证。

## 安装包管理

[downloads 分支](https://github.com/simi-ck/simi-ck.github.io/tree/downloads) 单独存放安装文件和每个版本的 SHA256SUMS。主页分支包含展示资源和 [Ubuntu APT 软件源](https://simi-ck.github.io/apt/)。下载地址固定到已验证的安装包提交。

更新安装包时，先将新版本目录和校验值提交到 `downloads`，再将 `assets/js/downloads.js` 里的 `revision` 指向包含全部展示版本的提交。更新 `data.js` 中的版本号、原文件名、架构、字节数和 SHA-256。Folio 分卷的最后一个字段记录每卷的字节上限。

访客点击下载后，浏览器依次读取对应文件，自动合并分卷，核对文件大小与 SHA-256 后保存。网络异常或校验失败时会停止保存。也可从 [Folio 文件目录](https://github.com/simi-ck/simi-ck.github.io/tree/downloads/folio-v1.3.3) 查看手动合并和校验方法。

发布前检查首页与详情页的深浅色、窄屏布局、视频播放与跳转，使用原始 SHA256SUMS 核对下载结果。
