/**
 * ============================================================
 *  网站内容配置 —— 日常维护基本只需要改这个文件
 * ============================================================
 *  - profile：个人信息
 *  - giscus ：评论区配置（基于 GitHub Discussions，见 README）
 *  - projects：软件项目列表，新增项目就往数组里加一项
 */
window.SITE = {
  profile: {
    name: "Kun Chen",
    handle: "simi-ck",
    title: "机器人算法工程师 · Vibe Coder",
    avatar: "assets/img/avatar.svg",
    // 头像旁边的小状态
    status: "正在和 AI 结对编程中",
    // 首页打字机轮播的头衔
    roles: ["机器人算法工程师", "AI 重度依赖者", "AI 末日担忧者", "Vibe Coder"],
    tagline: "一个担忧 AI 毁灭世界、但又每天离不开 AI 的机器人算法工程师。",
    location: "China",
    // 交流区入口（GitHub Discussions 地址）
    discussions: "https://github.com/simi-ck/simi-ck.github.io/discussions",
    // 需要的话可以添加：{ label: "Email", url: "mailto:xxx@xx.com", icon: "mail" }、{ label: "Blog", url: "...", icon: "link" }
    links: [
      { label: "GitHub", url: "https://github.com/simi-ck", icon: "github" }
    ],
    about: [
      "你好，我是 Kun Chen，一名机器人算法工程师。白天教机器人感知世界、规划路径、稳稳地把东西抓起来；晚上和 AI 一起 vibe coding，把脑子里奇奇怪怪的点子变成能用的小工具。",
      "我一边认真地担心 AI 哪天会毁灭世界，一边每天都离不开它：写代码、读论文、debug，都要先问问它。",
      "这里收集了我（和 AI 一起）做的软件包和在线 Demo，全部开源。欢迎下载试用、提 Issue，或者在每个项目下面留言交流。"
    ],
    skills: ["Python", "C++", "ROS 2", "PyTorch", "Motion Planning", "SLAM", "Reinforcement Learning", "MuJoCo / Isaac Sim", "Docker", "Linux", "LLM / Agents"],
    // 关于我 —— 趣味指数（0~100）
    meters: [
      { label: "对 AI 的依赖程度", value: 98, note: "写代码、读论文、debug 全靠它" },
      { label: "对 AI 毁灭世界的担忧", value: 87, note: "每次它答得太好，这个数字就涨一点" },
      { label: "机器人的听话程度", value: 62, note: "还在努力调参中……" }
    ],
    // 首页终端卡片内容：以 "$ " 开头的是命令，# 后面是注释，key: value 会高亮
    terminal: [
      "$ whoami",
      "kun-chen  # robotics algorithm engineer",
      "$ cat status.yaml",
      "ai_usage_today: 100%",
      "fear_of_agi: 87%  # 稳定上升中",
      "robots_tamed: 3 / 5",
      "coffee: ☕☕☕",
      "$ ./save_the_world.sh --with-ai",
      "# 正在请 AI 帮忙阻止 AI……"
    ],
    footerNote: "本站由人类与 AI 共同打造（暂时还是人类说了算）"
  },

  /**
   * Giscus 评论区：到 https://giscus.app 填写仓库后，
   * 把生成的 repoId / categoryId 填到这里，并把 enabled 改为 true。
   */
  giscus: {
    enabled: false,
    repo: "simi-ck/simi-ck.github.io",
    repoId: "",
    category: "Announcements",
    categoryId: "",
    lang: "zh-CN"
  },

  /**
   * 项目字段说明：
   *  id        唯一标识（英文、无空格），详情页地址为 project.html?id=xxx
   *  emoji     封面图标；color 为封面渐变的两种颜色
   *  status    active | beta | stable | archived
   *  repo      源码仓库地址
   *  download  下载地址（推荐用 GitHub Releases：.../releases/latest）
   *  demo      在线演示地址（可以是本站 demos/ 下的相对路径）
   *  install   安装命令（可选，详情页会显示一键复制）
   *  featured  是否置顶
   */
  projects: [
    {
      id: "pomodoro",
      name: "Focus Pomodoro",
      emoji: "🍅",
      color: ["#f97316", "#ef4444"],
      summary: "极简番茄钟，纯前端实现，支持自定义时长与提示音。",
      description: [
        "一个在浏览器里就能用的番茄工作法计时器。专注 25 分钟，休息 5 分钟，循环往复。",
        "完全离线运行，不收集任何数据，适合放在副屏上一直开着。"
      ],
      features: ["专注 / 短休息 / 长休息 三种模式", "自定义每种模式的时长", "结束时播放提示音", "自动统计今日完成的番茄数"],
      tags: ["效率工具", "Web"],
      tech: ["HTML", "CSS", "JavaScript"],
      status: "stable",
      version: "v1.2.0",
      updated: "2026-12-10",
      repo: "https://github.com/simi-ck/focus-pomodoro",
      download: "https://github.com/simi-ck/focus-pomodoro/releases/latest",
      demo: "demos/pomodoro/",
      featured: true,
      changelog: [
        { version: "v1.2.0", date: "2026-12-10", notes: "新增长休息模式和今日统计" },
        { version: "v1.0.0", date: "2026-11-02", notes: "首个版本发布" }
      ]
    },
    {
      id: "particles",
      name: "Particle Playground",
      emoji: "✨",
      color: ["#6366f1", "#06b6d4"],
      summary: "交互式粒子动画，鼠标靠近粒子会被吸引并连成线。",
      description: [
        "用 Canvas 2D 写的粒子系统小实验，可以当作网页背景，也可以拿来学习动画循环和简单的物理模拟。",
        "参数可以实时调整，调到满意后可一键复制配置。"
      ],
      features: ["鼠标交互：吸引 / 排斥", "实时调整粒子数量、速度和连线距离", "自适应高分屏 (DPR)", "零依赖，单文件"],
      tags: ["创意编程", "Web"],
      tech: ["Canvas", "JavaScript"],
      status: "beta",
      version: "v0.3.0",
      updated: "2026-12-18",
      repo: "https://github.com/simi-ck/particle-playground",
      download: "",
      demo: "demos/particles/",
      featured: true
    },
    {
      id: "clip-sync",
      name: "ClipSync CLI",
      emoji: "📋",
      color: ["#10b981", "#14b8a6"],
      summary: "跨设备同步剪贴板的命令行工具，局域网内点对点传输。",
      description: [
        "在多台电脑之间同步剪贴板内容，不经过任何云服务器。",
        "基于 mDNS 自动发现局域网内的设备，内容端到端加密。"
      ],
      features: ["局域网自动发现设备", "端到端加密", "支持文本与图片", "Linux / macOS / Windows"],
      tags: ["命令行", "效率工具"],
      tech: ["Rust", "mDNS"],
      status: "active",
      version: "v0.5.1",
      updated: "2026-12-05",
      repo: "https://github.com/simi-ck/clip-sync",
      download: "https://github.com/simi-ck/clip-sync/releases/latest",
      install: "cargo install clip-sync",
      demo: ""
    },
    {
      id: "md-notes",
      name: "AI Markdown Notes",
      emoji: "📝",
      color: ["#8b5cf6", "#ec4899"],
      summary: "本地优先的 Markdown 笔记应用，内置 AI 摘要和标签建议。",
      description: [
        "笔记全部以 Markdown 文件保存在本地文件夹中，可以随时迁移。",
        "可选接入本地或云端大模型，自动生成摘要、推荐标签。"
      ],
      features: ["本地文件存储，无锁定", "AI 摘要与标签推荐", "全文搜索", "深色模式"],
      tags: ["AI", "桌面应用"],
      tech: ["Electron", "React", "TypeScript"],
      status: "active",
      version: "v0.9.0",
      updated: "2026-11-20",
      repo: "https://github.com/simi-ck/md-notes",
      download: "https://github.com/simi-ck/md-notes/releases/latest",
      demo: ""
    },
    {
      id: "pyinfo",
      name: "pysysinfo",
      emoji: "🐍",
      color: ["#3b82f6", "#eab308"],
      summary: "一行命令打印漂亮的系统信息面板的 Python 包。",
      description: ["类似 neofetch 的 Python 实现，可以作为库在自己的脚本里调用。"],
      features: ["CPU / 内存 / 磁盘 / GPU 信息", "彩色终端输出", "JSON 输出模式"],
      tags: ["命令行", "Python 包"],
      tech: ["Python", "Rich"],
      status: "archived",
      version: "v1.0.3",
      updated: "2026-06-01",
      repo: "https://github.com/simi-ck/pysysinfo",
      download: "https://pypi.org/project/pysysinfo/",
      install: "pip install pysysinfo",
      demo: ""
    }
  ]
};
