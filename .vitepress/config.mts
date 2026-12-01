import { defineConfig } from "vitepress";
import { fileURLToPath } from "node:url";

import { demoCodePlugin } from "./plugins/demo-code";

/** 文档站直连组件库源码，发布包则指向构建产物 dist */
const source = (path: string) => fileURLToPath(new URL(`../packages/ui/${path}`, import.meta.url));

/** 组件文档分组：新增组件时同步这里与 docs/components/<slug>.md */
const componentGroups = [
    {
        "text": "基础",
        "items": [
            {
                "text": "主题配置 ConfigProvider",
                "link": "/components/config-provider"
            },
            {
                "text": "按钮 Button",
                "link": "/components/button"
            },
            {
                "text": "图标按钮 IconButton",
                "link": "/components/icon-button"
            },
            {
                "text": "按钮组 ButtonGroup",
                "link": "/components/button-group"
            },
            {
                "text": "工具栏 Toolbar",
                "link": "/components/toolbar"
            },
            {
                "text": "标签 Tag",
                "link": "/components/tag"
            },
            {
                "text": "徽标 Badge",
                "link": "/components/badge"
            },
            {
                "text": "按键 Kbd",
                "link": "/components/kbd"
            },
            {
                "text": "分节标题 SectionTitle",
                "link": "/components/section-title"
            },
            {
                "text": "括号标题 BracketTitle",
                "link": "/components/bracket-title"
            },
            {
                "text": "面板 Panel",
                "link": "/components/panel"
            },
            {
                "text": "页签 Tabs",
                "link": "/components/tabs"
            },
            {
                "text": "胶囊 Chip",
                "link": "/components/chip"
            },
            {
                "text": "头像 Avatar",
                "link": "/components/avatar"
            }
        ]
    },
    {
        "text": "表单",
        "items": [
            {
                "text": "字段 Field",
                "link": "/components/field"
            },
            {
                "text": "输入框 Input",
                "link": "/components/input"
            },
            {
                "text": "验证码输入 OtpInput",
                "link": "/components/otp-input"
            },
            {
                "text": "多行文本 Textarea",
                "link": "/components/textarea"
            },
            {
                "text": "下拉选择 Select",
                "link": "/components/select"
            },
            {
                "text": "组合框 Combobox",
                "link": "/components/combobox"
            },
            {
                "text": "标签输入 TagInput",
                "link": "/components/tag-input"
            },
            {
                "text": "日期选择 DatePicker",
                "link": "/components/date-picker"
            },
            {
                "text": "月历 Calendar",
                "link": "/components/calendar"
            },
            {
                "text": "文件上传 FileUpload",
                "link": "/components/file-upload"
            },
            {
                "text": "复选框 Checkbox",
                "link": "/components/checkbox"
            },
            {
                "text": "单选框 Radio",
                "link": "/components/radio"
            },
            {
                "text": "分段选择 SegmentedControl",
                "link": "/components/segmented-control"
            },
            {
                "text": "开关 Switch",
                "link": "/components/switch"
            },
            {
                "text": "步进器 Stepper",
                "link": "/components/stepper"
            },
            {
                "text": "滑块 Slider",
                "link": "/components/slider"
            }
        ]
    },
    {
        "text": "反馈",
        "items": [
            {
                "text": "提示条 Alert",
                "link": "/components/alert"
            },
            {
                "text": "轻提示 Toast",
                "link": "/components/toast"
            },
            {
                "text": "进度 Progress",
                "link": "/components/progress"
            },
            {
                "text": "加载指示 Spinner",
                "link": "/components/spinner"
            },
            {
                "text": "骨架 Skeleton",
                "link": "/components/skeleton"
            },
            {
                "text": "空状态 EmptyState",
                "link": "/components/empty-state"
            },
            {
                "text": "加载页 Loader",
                "link": "/components/loader"
            },
            {
                "text": "开屏页 SplashScreen",
                "link": "/components/splash-screen"
            },
            {
                "text": "完成横幅 CompletionBanner",
                "link": "/components/completion-banner"
            }
        ]
    },
    {
        "text": "浮层",
        "items": [
            {
                "text": "文字提示 Tooltip",
                "link": "/components/tooltip"
            },
            {
                "text": "气泡卡片 Popover",
                "link": "/components/popover"
            },
            {
                "text": "悬浮卡 HoverCard",
                "link": "/components/hover-card"
            },
            {
                "text": "弹窗 Dialog",
                "link": "/components/dialog"
            },
            {
                "text": "抽屉 Drawer",
                "link": "/components/drawer"
            },
            {
                "text": "下拉菜单 DropdownMenu",
                "link": "/components/dropdown-menu"
            },
            {
                "text": "右键菜单 ContextMenu",
                "link": "/components/context-menu"
            },
            {
                "text": "展开条 FlyoutBar",
                "link": "/components/flyout-bar"
            }
        ]
    },
    {
        "text": "数据展示",
        "items": [
            {
                "text": "表格 Table",
                "link": "/components/table"
            },
            {
                "text": "列表 List",
                "link": "/components/list"
            },
            {
                "text": "数据行 DataRow",
                "link": "/components/data-row"
            },
            {
                "text": "折叠面板 Accordion",
                "link": "/components/accordion"
            },
            {
                "text": "统计值 Stat",
                "link": "/components/stat"
            },
            {
                "text": "滚动数字 RollingNumber",
                "link": "/components/rolling-number"
            },
            {
                "text": "迷你折线 Sparkline",
                "link": "/components/sparkline"
            },
            {
                "text": "时间线 Timeline",
                "link": "/components/timeline"
            },
            {
                "text": "日程 Schedule",
                "link": "/components/schedule"
            },
            {
                "text": "术语 Term",
                "link": "/components/term"
            },
            {
                "text": "倒计时 Countdown",
                "link": "/components/countdown"
            },
            {
                "text": "跑马灯 Marquee",
                "link": "/components/marquee"
            },
            {
                "text": "滚动提示 ScrollHint",
                "link": "/components/scroll-hint"
            },
            {
                "text": "滚动区域 ScrollArea",
                "link": "/components/scroll-area"
            },
            {
                "text": "轮播 Carousel",
                "link": "/components/carousel"
            },
            {
                "text": "媒体卡 MediaCard",
                "link": "/components/media-card"
            },
            {
                "text": "播放按钮 PlayButton",
                "link": "/components/play-button"
            },
            {
                "text": "图片查看 ImageViewer",
                "link": "/components/image-viewer"
            },
            {
                "text": "物品格 ItemSlot",
                "link": "/components/item-slot"
            }
        ]
    },
    {
        "text": "导航",
        "items": [
            {
                "text": "侧轨 SideRail",
                "link": "/components/side-rail"
            },
            {
                "text": "顶栏 TopBar",
                "link": "/components/top-bar"
            },
            {
                "text": "导航菜单 NavMenu",
                "link": "/components/nav-menu"
            },
            {
                "text": "导航动作 NavAction",
                "link": "/components/nav-action"
            },
            {
                "text": "页头 PageHeader",
                "link": "/components/page-header"
            },
            {
                "text": "面包屑 Breadcrumb",
                "link": "/components/breadcrumb"
            },
            {
                "text": "分页 Pagination",
                "link": "/components/pagination"
            },
            {
                "text": "胶囊导航 Navigator",
                "link": "/components/navigator"
            },
            {
                "text": "回到顶部 BackToTop",
                "link": "/components/back-to-top"
            },
            {
                "text": "步骤条 Steps",
                "link": "/components/steps"
            },
            {
                "text": "目录 Toc",
                "link": "/components/toc"
            }
        ]
    },
    {
        "text": "母题",
        "items": [
            {
                "text": "角括号 CornerBrackets",
                "link": "/components/corner-brackets"
            },
            {
                "text": "斜纹 Hatch",
                "link": "/components/hatch"
            },
            {
                "text": "底纹 Texture",
                "link": "/components/texture"
            },
            {
                "text": "警示条纹 HazardStripe",
                "link": "/components/hazard-stripe"
            },
            {
                "text": "镂空字 GhostText",
                "link": "/components/ghost-text"
            },
            {
                "text": "虚线指示 DashIndicator",
                "link": "/components/dash-indicator"
            },
            {
                "text": "录制指示 RecIndicator",
                "link": "/components/rec-indicator"
            },
            {
                "text": "注册色条 RegistrationStrip",
                "link": "/components/registration-strip"
            },
            {
                "text": "刻度环 TickRing",
                "link": "/components/tick-ring"
            },
            {
                "text": "取景框 Viewfinder",
                "link": "/components/viewfinder"
            }
        ]
    }
];

const guide = [
    { text: "快速开始", link: "/guide/quickstart" },
    { text: "设计令牌与主题", link: "/guide/theme" },
    { text: "自动导入", link: "/guide/auto-import" },
    { text: "用 AI 助手搭界面", link: "/guide/ai" }
];

const showcase = [
    { text: "组件展厅", link: "/gallery" },
    { text: "组合示例", link: "/playground" },
    { text: "主题实验室", link: "/theme-lab" }
];

const design = [
    { text: "设计语言总览", link: "/design/overview" },
    { text: "色彩", link: "/design/color" },
    { text: "字体", link: "/design/typography" },
    { text: "形状与切角", link: "/design/shape" },
    { text: "母题与纹理", link: "/design/texture" },
    { text: "动效", link: "/design/motion" }
];

export default defineConfig({
    lang: "zh-CN",
    title: "Endfield UI · Vue",
    description: "终末地风格的 Vue 3 组件库：独立实现、亮暗双主题、可组合的设计令牌",
    srcDir: "./docs",
    // GitHub Pages 不支持无扩展名重写，链接统一带 .html
    cleanUrls: false,
    lastUpdated: true,
    sitemap: {
        hostname: "https://ef.xeonsky.com"
    },
    head: [
        ["meta", { name: "theme-color", content: "#fffa00" }],
        ["meta", { property: "og:type", content: "website" }],
        ["meta", { property: "og:title", content: "Endfield UI · Vue" }],
        ["link", { rel: "icon", href: "/favicon.svg" }]
    ],
    markdown: {
        lineNumbers: true,
        theme: { light: "github-light", dark: "github-dark" },
        config: (md) => {
            demoCodePlugin(md);
        }
    },
    vite: {
        resolve: {
            alias: [
                { find: /^endfield-vue$/, replacement: source("src/index.ts") },
                { find: "endfield-vue/styles.css", replacement: source("src/styles/index.css") },
                { find: "endfield-vue/theme.css", replacement: source("src/styles/tokens.css") },
                { find: "endfield-vue/utilities.css", replacement: source("src/styles/utilities.css") },
                { find: "endfield-vue/resolver", replacement: source("src/resolver.js") }
            ]
        },
        ssr: {
            noExternal: ["endfield-vue"]
        }
    },
    themeConfig: {
        logo: "/logo.svg",
        siteTitle: "Endfield UI · Vue",
        nav: [
            { text: "指南", link: "/guide/quickstart", activeMatch: "/guide/" },
            { text: "组件", link: "/components/", activeMatch: "/components/" },
            { text: "设计", link: "/design/overview", activeMatch: "/design/" },
            { text: "展厅", link: "/gallery", activeMatch: "/gallery" },
            { text: "示例", link: "/playground", activeMatch: "/playground" }
        ],
        sidebar: [
            { text: "指南", items: guide },
            { text: "索引", items: [{ text: "组件总览", link: "/components/" }] },
            { text: "展厅与示例", items: showcase },
            { text: "设计", items: design },
            ...componentGroups
        ],
        outline: {
            level: [2, 3],
            label: "本页目录"
        },
        docFooter: {
            prev: "上一页",
            next: "下一页"
        },
        lastUpdated: {
            text: "最后更新于",
            formatOptions: { dateStyle: "short", timeStyle: "short" }
        },
        search: {
            provider: "local",
            options: {
                translations: {
                    button: { buttonText: "搜索文档", buttonAriaLabel: "搜索文档" },
                    modal: {
                        noResultsText: "没有找到结果",
                        resetButtonTitle: "清除查询条件",
                        footer: { selectText: "选择", navigateText: "切换", closeText: "关闭" }
                    }
                }
            }
        },
        returnToTopLabel: "回到顶部",
        sidebarMenuLabel: "目录",
        darkModeSwitchLabel: "主题",
        notFound: {
            title: "页面不存在",
            quote: "这里没有你要找的内容。",
            linkLabel: "回到首页",
            linkText: "返回首页"
        }
    }
});
