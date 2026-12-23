# Kun Chen 的机器人工作台

[个人主页](https://simi-ck.github.io/) · [使用演示](https://simi-ck.github.io/#demos) · [交流与支持](https://simi-ck.github.io/#contact) · [反馈问题](https://github.com/simi-ck/simi-ck.github.io/issues)

这是一个静态 GitHub Pages 站点。首页和项目详情页共用软件资料、操作实录、安装包校验信息和打赏入口。

| 软件 | 这段实录演示了什么 | 安装包 |
| --- | --- | --- |
| [Fairino Upgrader 1.5.0](https://simi-ck.github.io/project.html?id=fairino) | 用示例配置检查版本、选择机械臂、离线预览计划，未连接控制器 | Ubuntu amd64 和 arm64 通用、Apple 芯片 Mac |
| [译读 Folio 1.3.3](https://simi-ck.github.io/project.html?id=folio) | 用本机 Qwen4 翻译示例论文第一页，核对译文并保存高亮笔记 | Ubuntu amd64、Apple 芯片 Mac |
| [R1 DataViewer Studio 1.7.0](https://simi-ck.github.io/project.html?id=r1) | 回放三维姿态，定位第 241 帧的异常，修改后再次检查 | Ubuntu amd64 和 arm64 分包、Apple 芯片 Mac |

[下载 R1 模拟录制](assets/demos/R1-Demo.mcap) 可跟着视频操作。数据为 30 Hz 的 ROS 2 JointState，共 481 帧，含一个特意设置的跳变点，仅供离线回放。

## 本地预览

在项目根目录运行以下命令，然后访问 [本地首页](http://127.0.0.1:8537/)。

```bash
python3 -m http.server 8537 --bind 127.0.0.1
```

正式站点使用 HTTPS。安装包校验使用浏览器的 Web Crypto API。本地测试请优先使用 127.0.0.1 或 localhost。要测试视频任意拖动，请使用支持字节范围请求的静态服务器或线上页面。

## 更新内容

- `assets/js/data.js` 维护个人资料、项目、支持平台、视频时长、章节和安装包。章节包含起始秒数、标题和操作说明。
- `assets/demos/` 保存真实软件的静音 MP4、WebP 预览图及模拟录制。视频使用 H.264、yuv420p 和 faststart，访客点击播放后才加载视频。
- `assets/img/projects/` 保存三张插画封面与安装包自带图标。[插画记录](docs/artwork.md) 包含五张插画的路径与提示词。
- `assets/img/support/` 保存站长提供的两张原图。页面用 CSS 限定二维码显示区域。更换照片后，需要检查预览、原图和保存按钮是否指向同一张码。
- `assets/css/style.css` 管理主题和响应式布局。`assets/js/main.js` 管理导航、搜索、实录、项目详情和打赏弹窗。

## 安装包管理

[downloads 分支](https://github.com/simi-ck/simi-ck.github.io/tree/downloads) 单独存放安装文件和每个版本的 SHA256SUMS。主页分支仅存放展示所需资源。下载地址固定到已验证的安装包提交。

更新安装包时，先将新版本目录和校验值提交到 `downloads`，再将 `assets/js/downloads.js` 里的 `revision` 指向包含全部展示版本的提交。更新 `data.js` 中的版本号、原文件名、架构、字节数和 SHA-256。Folio 分卷的最后一个字段记录每卷的字节上限。

访客点击下载后，浏览器依次读取对应文件，自动合并分卷，核对文件大小与 SHA-256 后保存。网络异常或校验失败时会停止保存。也可从 [Folio 文件目录](https://github.com/simi-ck/simi-ck.github.io/tree/downloads/folio-v1.3.3) 查看手动合并和校验方法。

发布前检查首页与详情页的深浅色、窄屏布局、视频播放与跳转，使用原始 SHA256SUMS 核对下载结果。
