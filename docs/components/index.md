---
title: 组件总览
description: 86 个组件的分类索引：基础、表单、反馈、浮层、数据展示、导航与母题
---

# 组件总览

按用途分成 7 组，共 86 个组件，另有主题配置容器 [ConfigProvider](/components/config-provider)。想看真实渲染与交互，去 [组件展厅](/gallery)；想看怎么拼页面，去 [组合示例](/playground)。

## 基础

| 组件 | 一句话 |
| --- | --- |
| [主题配置 ConfigProvider](/components/config-provider) | 一处设置亮暗主题与主题色，子树自动跟随 |
| [按钮 Button](/components/button) | 六种变体、三档尺寸与加载态 |
| [图标按钮 IconButton](/components/icon-button) | 只有图标的按钮：方形浅灰、圆形浮动、信号黄与墨底四种变体 |
| [按钮组 ButtonGroup](/components/button-group) | 把一组按钮按固定间距排开，横排靠右、竖排等宽，主要行动始终落在最后 |
| [工具栏 Toolbar](/components/toolbar) | 一排作用于同一个对象的小工具，整条只占一个 Tab 停靠点 |
| [标签 Tag](/components/tag) | 直角小签，承载媒体类型、活动分类、日期与名值对 |
| [徽标 Badge](/components/badge) | 数字与点状通知角标，可压在被标记元素的四个角上，超过上限收敛为 max+ |
| [按键 Kbd](/components/kbd) | 一颗小键帽，贴在真正支持快捷键的控件旁 |
| [分节标题 SectionTitle](/components/section-title) | 版块开头的标题：滑块与斜箭头的标准形态，另有色带、竖排侧签与简化版 |
| [括号标题 BracketTitle](/components/bracket-title) | 把名称包在一对方括号里 [ 名称 ]，语气是"一个被归档的条目 |
| [面板 Panel](/components/panel) | 围住一组信息的容器，直角、底色只比页面差一档、没有阴影 |
| [页签 Tabs](/components/tabs) | 三种外观的页签，支持键盘漫游与滑动指示器 |
| [胶囊 Chip](/components/chip) | 可选中的筛选胶囊，与带图标和数量的资源胶囊 |
| [头像 Avatar](/components/avatar) | 图片、首字与图标三种画法的圆形头像，带选中环、状态点和可翻页的头像切换器 |

## 表单

| 组件 | 一句话 |
| --- | --- |
| [字段 Field](/components/field) | 表单字段：标签、控件、帮助与错误文字自动关联，支持单个控件与 fieldset 分组两种模式 |
| [输入框 Input](/components/input) | 单行文本输入：两种外框、三档尺寸、前后缀与错误态 |
| [验证码输入 OtpInput](/components/otp-input) | 一格一位的短码输入，每格都是真实 input，支持粘贴分配、分组、遮罩与字母数字 |
| [多行文本 Textarea](/components/textarea) | 多行输入，凹陷底与四边描边两种画法，支持字数统计与随内容自动增高 |
| [下拉选择 Select](/components/select) | 外观同输入框的触发器 + 一个落在下方的面板 |
| [组合框 Combobox](/components/combobox) | 一个能打字的下拉：选项多到要找的时候用它，可按文字与别名筛选、可多选、可接远程检索 |
| [标签输入 TagInput](/components/tag-input) | 自己打出来的一串短词：回车或分隔符添加，粘贴自动拆分，可按个数与自定义规则把关 |
| [日期选择 DatePicker](/components/date-picker) | 一个字段加一块带月历的面板 |
| [月历 Calendar](/components/calendar) | 终末地风格的月历：固定六行、直角日期格，选一天或选一段，方向键与翻页键可用 |
| [文件上传 FileUpload](/components/file-upload) | 选文件或者把文件拖进来：真实 input[type=file]、按类型大小个数把关、文件行… |
| [复选框 Checkbox](/components/checkbox) | 原生复选框，支持半选、错误与禁用 |
| [单选框 Radio](/components/radio) | 原生单选与单选组，方向键在组内移动并选中，字段名随表单提交 |
| [分段选择 SegmentedControl](/components/segmented-control) | 两到五个值里选一个，选项并排在一条轨道里，单选语义与方向键切换 |
| [开关 Switch](/components/switch) | 胶囊轨道加圆形旋钮的开关，语义为 role="switch"，空格键切换 |
| [步进器 Stepper](/components/stepper) | 加减数字的三段式控件，中间可直接输入，支持 min / max / step 与按住连续加减 |
| [滑块 Slider](/components/slider) | 在一个范围里拖着选一个数，支持单值与范围、刻度、数值显示与键盘微调 |

## 反馈

| 组件 | 一句话 |
| --- | --- |
| [提示条 Alert](/components/alert) | 页面内的一条常驻消息：左缘色调色条 + 同色图标，可关闭，收起时高度收拢再卸载 |
| [轻提示 Toast](/components/toast) | 命令式轻提示：Teleport 到 body、自动消失、队列、四角位置与 aria-live |
| [进度 Progress](/components/progress) | 灰轨 + 信号黄填充的线性与环形进度，支持分段、不确定进度与数值读数 |
| [加载指示 Spinner](/components/spinner) | 行内加载指示：一个匀速旋转的小方块，颜色继承文字，对读屏播报"加载中" |
| [骨架 Skeleton](/components/skeleton) | 内容未到时的占位色块：多行文字、矩形与圆形，可轻微脉动，对读屏隐藏 |
| [空状态 EmptyState](/components/empty-state) | 没有内容时的占位：取景角 + 准星图形、标题、描述与一个行动，虚线描边可选 |
| [加载页 Loader](/components/loader) | 整页或整块的加载遮罩：近黑底、大号百分比、一行标语与黄色进度条，退出时向上滑出 |
| [开屏页 SplashScreen](/components/splash-screen) | 首次载入的开屏页：贴边进度条、跟随条末端的读数、标志与微标插槽，就绪后铺满再淡出 |
| [完成横幅 CompletionBanner](/components/completion-banner) | 里程碑完成时的明暗反转横幅：底色反转、巨型描边词，进入视口时色带从左擦入 |

## 浮层

| 组件 | 一句话 |
| --- | --- |
| [文字提示 Tooltip](/components/tooltip) | 悬停或键盘聚焦时出现的一句说明，300ms 延迟、自动翻边、读屏可读 |
| [气泡卡片 Popover](/components/popover) | 点击触发、可以操作的一小块面板，自动翻转、点外关闭、焦点管理 |
| [悬浮卡 HoverCard](/components/hover-card) | 指针停在链接上时预览它的去处，600ms 延迟、可移入卡片、对读屏隐藏 |
| [弹窗 Dialog](/components/dialog) | 深色斜纹标题带 + 点阵内容区的模态弹窗，支持 alert 确认、三档宽度与焦点锁定 |
| [抽屉 Drawer](/components/drawer) | 从屏幕一侧滑入的面板，四向、三档宽度、焦点锁定与滚动锁定 |
| [下拉菜单 DropdownMenu](/components/dropdown-menu) | 点击触发的一组操作或选项，完整键盘导航、分组、单选、复选、危险项与子菜单 |
| [右键菜单 ContextMenu](/components/context-menu) | 在区域上点右键或按菜单键时出现在指针处的菜单，与下拉菜单共用同一套选项 |
| [展开条 FlyoutBar](/components/flyout-bar) | 从图标按钮旁边拉开的一条横排操作，横向菜单语义、方向键移动 |

## 数据展示

| 组件 | 一句话 |
| --- | --- |
| [表格 Table](/components/table) | 语义化表格：反转标题带、行高两档、排序、选中、行展开与冻结首列 |
| [列表 List](/components/list) | 列表容器与行：细线分隔或深色行带，支持选中、完成态、链接与整行按钮 |
| [数据行 DataRow](/components/data-row) | 浅色画布上的深色数据行带：类目色条、收藏圆、走势图、当前值与参考值 |
| [折叠面板 Accordion](/components/accordion) | 一摞可以各自展开收起的小节，默认单开，可多开 |
| [统计值 Stat](/components/stat) | 一个需要被一眼看到的数字：左缘墨线、微标、单位与增量签 |
| [滚动数字 RollingNumber](/components/rolling-number) | 进入视口时从 0 滚到终值，只滚一次 |
| [迷你折线 Sparkline](/components/sparkline) | 没有坐标轴、网格与图例的行内小图：一块面积或一条折线，进入视口时擦入一次 |
| [时间线 Timeline](/components/timeline) | 竖向时间线：菱形节点、轴只画在节点之间，过去 / 当前 / 未到三种状态 |
| [日程 Schedule](/components/schedule) | 横向的时间轨图：按天分列，条目从起始日开始跨到结束日，支持日期锚、今天竖线与多条轨道 |
| [术语 Term](/components/term) | 正文里着色的机制词：着色的同时加粗，不只靠颜色 |
| [倒计时 Countdown](/components/countdown) | 限时内容的剩余时间：充裕绿、紧迫红并加 !，到点显示到期文字并发出一次事件 |
| [跑马灯 Marquee](/components/marquee) | 巨字与过长单行文字的横向滚动：复制一份首尾相接，走到一半停顿再循环，可暂停 |
| [滚动提示 ScrollHint](/components/scroll-hint) | 只在确实还能往下滚、并且还没开始滚时出现的下坠提示，纯装饰 |
| [滚动区域 ScrollArea](/components/scroll-area) | 一块自己能滚的区域，滚动条是画出来的 |
| [轮播 Carousel](/components/carousel) | 一次看一张的大幅媒体，原生滚动吸附加前后翻页 |
| [媒体卡 MediaCard](/components/media-card) | 图片 + 微标行 + 标题的媒体卡 |
| [播放按钮 PlayButton](/components/play-button) | 播放钮与播放记号：同一个黄色小方块 + 墨色三角，按钮可点、记号只做标示 |
| [图片查看 ImageViewer](/components/image-viewer) | 一组缩略图，点开在整屏大图层里看：缩放、前后切换、键盘与焦点锁定 |
| [物品格 ItemSlot](/components/item-slot) | 游戏背包里的一格：图标、数量、稀有度、选中与各种状态 |

## 导航

| 组件 | 一句话 |
| --- | --- |
| [侧轨 SideRail](/components/side-rail) | 桌面端贴在左边的主导航，可收起为图标窄轨，带二级折叠 |
| [顶栏 TopBar](/components/top-bar) | 窄屏主导航的顶栏容器，标志、工具、主行动与菜单各占一格 |
| [导航菜单 NavMenu](/components/nav-menu) | 全屏导航菜单，打开时锁滚动、限制焦点，Esc 关闭 |
| [导航动作 NavAction](/components/nav-action) | 整个产品最主要去处的反转色行动块，三种摆法 |
| [页头 PageHeader](/components/page-header) | 页面标题、返回、面包屑与操作区的统一入口，按自身宽度响应 |
| [面包屑 Breadcrumb](/components/breadcrumb) | 层级路径，超过上限时折叠中间项并支持展开 |
| [分页 Pagination](/components/pagination) | 两端方钮加补零页码的窄分页条，支持直接输入跳页 |
| [胶囊导航 Navigator](/components/navigator) | 在少量条目间前后翻动的胶囊控件，显示计数与当前名称 |
| [回到顶部 BackToTop](/components/back-to-top) | 滚过一段才出现的悬浮钮，点击平滑回到顶部并转移焦点 |
| [步骤条 Steps](/components/steps) | 横向或纵向的步骤条，当前、已完成与有误状态由位置算出 |
| [目录 Toc](/components/toc) | 页内目录，用 IntersectionObserver 高亮当前小节 |

## 母题

| 组件 | 一句话 |
| --- | --- |
| [角括号 CornerBrackets](/components/corner-brackets) | 四角各一个 L 形短线，把矩阵里被选中的格子框起来 |
| [斜纹 Hatch](/components/hatch) | 一块 −45° 斜纹，给条带状表面一点质感，或标出"未探索 |
| [底纹 Texture](/components/texture) | 点阵、工程网格、等高线三种低对比底纹，铺在内容之下 |
| [警示条纹 HazardStripe](/components/hazard-stripe) | 黄黑相间的窄条，用删除确认这类不可逆区域的边缘 |
| [镂空字 GhostText](/components/ghost-text) | 版面背景层里的一个词或编号，用斜纹或描边掏空 |
| [虚线指示 DashIndicator](/components/dash-indicator) | 一排短横线表示"共几项、在第几项 |
| [录制指示 RecIndicator](/components/rec-indicator) | 一个红点加方括号里的 REC/LIVE：只在确有"进行中"语义时使用的实时指示 |
| [注册色条 RegistrationStrip](/components/registration-strip) | 品红、青、黄三段的微条，印刷品语气的点缀 |
| [刻度环 TickRing](/components/tick-ring) | 细内环、一圈刻度与两段不对称粗弧，围住一个主体 |
| [取景框 Viewfinder](/components/viewfinder) | 框住一张图或一片区域，标的是"范围"，不是选中 |

## 怎么选

- **先看形状**：切角表示不可逆，斜纹表示未探索，角括号表示锁定/选中；形状本身就是语义。
- **再看层级**：一屏只有一个 `action`，其余用 `control` / `text` / `danger`。
- **最后看规模**：选项少于 8 个用 Select，能打字过滤用 Combobox，两三个都该看见用 Tabs 或 SegmentedControl。
