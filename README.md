# 个人项目主页（GitHub Pages）

纯静态网站（HTML + CSS + JS），无需构建，直接部署到 GitHub Pages。

## 功能

- **个人介绍**：头像、简介、技能、社交链接
- **软件项目**：卡片展示，支持搜索、按标签筛选，推荐项目置顶
- **项目详情页**：介绍、功能特性、技术栈、安装命令（一键复制）、下载 / 源码 / 反馈按钮、更新日志
- **在线 Demo**：`demos/` 目录下的网页 demo，首页集中展示，详情页内嵌预览
- **交流讨论**：基于 [Giscus](https://giscus.app)（GitHub Discussions）的留言板和每个项目的独立评论区
- 深色 / 浅色主题自动切换，适配手机

## 目录结构

```
GithubPage/
├── index.html            # 首页：介绍 / 项目 / Demo / 交流
├── project.html          # 项目详情页（project.html?id=项目id）
├── 404.html
├── .nojekyll             # 让 GitHub Pages 跳过 Jekyll 处理
├── assets/
│   ├── css/style.css
│   ├── js/data.js        # ★ 网站内容配置（个人信息、项目列表、评论区）
│   ├── js/main.js        # 页面渲染逻辑
│   └── img/              # 头像、favicon
└── demos/                # 在线 demo，每个 demo 一个文件夹
    ├── pomodoro/
    └── particles/
```

## 本地预览

```bash
cd /home/ck/Code/GithubPage
python3 -m http.server 8000
# 浏览器打开 http://localhost:8000
```

> 也可以直接双击 `index.html` 打开，但 404 页面需要通过服务器访问才能正常显示样式。

## 修改内容

日常维护基本只需改 **`assets/js/data.js`**：

1. 修改 `profile` 里的名字、简介、邮箱、GitHub 链接等。
2. 替换头像：把图片放到 `assets/img/`，修改 `profile.avatar`。
3. 新增项目：在 `projects` 数组里添加一项（字段说明见文件内注释）。
4. 新增 demo：在 `demos/` 下新建文件夹放 `index.html`，然后把项目的 `demo` 字段设为 `"demos/文件夹名/"`。

软件包的安装文件建议放在各项目仓库的 **GitHub Releases** 中，把 `download` 设为
`https://github.com/用户名/仓库名/releases/latest`。

## 部署到 GitHub Pages

1. 在 GitHub 新建仓库，仓库名必须是 **`你的用户名.github.io`**（公开仓库）。
2. 推送代码：

   ```bash
   cd /home/ck/Code/GithubPage
   git init
   git add .
   git commit -m "init site"
   git branch -M main
   git remote add origin git@github.com:你的用户名/你的用户名.github.io.git
   git push -u origin main
   ```

3. 仓库 **Settings → Pages** → Source 选择 `Deploy from a branch`，分支选 `main`，目录选 `/ (root)`。
4. 等待 1～2 分钟，访问 `https://你的用户名.github.io`。

## 启用评论区（Giscus）

1. 仓库 **Settings → General → Features** 中勾选 **Discussions**。
2. 安装 [Giscus App](https://github.com/apps/giscus) 并授权给该仓库。
3. 打开 <https://giscus.app/zh-CN>，填入仓库名，分类建议选 `Announcements`（只有你能新建话题，访客只能回复，避免垃圾帖）。
4. 从页面底部生成的代码中复制 `data-repo-id` 和 `data-category-id`，填到 `data.js` 的 `giscus` 配置里，并设置 `enabled: true`。

首页留言板对应话题 `guestbook`，每个项目对应话题 `project:项目id`，首次有人评论时会自动创建。
# simi-ck.github.io
# simi-ck.github.io
