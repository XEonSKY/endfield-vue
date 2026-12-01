---
title: 设计令牌与主题
description: 语义变量、原始色阶、字体、圆角、阴影、层叠与动效；以及如何接管主题
---

# 设计令牌与主题

组件里不出现具体色值，只引用 `--ef-*` 与 `--color-*`。想整体换皮，覆盖变量即可，不必改组件。

## 语义色

| 变量 | 亮色 | 暗色 | 用在哪 |
| --- | --- | --- | --- |
| `--ef-surface` | `#ffffff` | `#141414` | 页面底 |
| `--ef-surface-raised` | `#fafafa` | `#1f1f1f` | 抬起的卡片 |
| `--ef-surface-sunken` | `#f2f2f2` | `#000000` | 凹陷的输入框、工具条 |
| `--ef-surface-muted` | `#e6e6e6` | `#282828` | 选中底、分隔区 |
| `--ef-ink` | `#191919` | `#fafafa` | 正文 |
| `--ef-ink-secondary` | `#626262` | `#b3b3b3` | 次要说明 |
| `--ef-ink-tertiary` | `#8a8a8a` | `#8a8a8a` | 占位、弱化 |
| `--ef-line` | `#d9d9d9` | `#383838` | 常规分隔线 |
| `--ef-line-strong` | `#b3b3b3` | `#626262` | 控件边线 |
| `--ef-action` | `#fffa00` | `#fffa00` | 唯一行动按钮 |
| `--ef-on-action` | `#191919` | `#191919` | 行动色上的字 |
| `--ef-control` | `#383838` | `#383838` | 深灰控件 |
| `--ef-danger` | `#de0909` | `#f74040` | 错误文字 |
| `--ef-success` | `#007f43` | `#00d872` | 成功文字 |
| `--ef-warning` | `#b74e00` | `#fc6c00` | 警告文字 |
| `--ef-info` | `#25759f` | `#2d8fc2` | 说明文字 |

原始色阶（`--color-neutral-0` … `--color-neutral-950`）与角色色（`--color-signal`、`--color-notice`、`--color-gain`、`--color-alert-fill`、`--color-rarity-1..4`）定义在 `tokens.css`，不随主题变化。

<Demo label="色板" column>
  <div style="display:grid;grid-template-columns:repeat(auto-fill,minmax(120px,1fr));gap:8px;width:100%">
    <div style="background:var(--ef-surface-sunken);padding:12px;border:1px solid var(--ef-line)">surface-sunken</div>
    <div style="background:var(--ef-surface-raised);padding:12px;border:1px solid var(--ef-line)">surface-raised</div>
    <div style="background:var(--ef-action);color:var(--ef-on-action);padding:12px">action</div>
    <div style="background:var(--ef-control);color:var(--ef-on-control);padding:12px">control</div>
    <div style="background:var(--ef-danger);color:#fff;padding:12px">danger</div>
    <div style="background:var(--ef-success);color:#fff;padding:12px">success</div>
  </div>
</Demo>

## 修改主题色

主题色就是行动色 `--ef-action`。有两种改法，按范围选：

**整块界面换色**——用 `EfConfigProvider` 的 `accent`，文字色会按亮度自动选黑或白：

```vue
<EfConfigProvider accent="#ff5c00">
    <EfButton variant="action">启动序列</EfButton>
    <EfSwitch v-model:value="online">在线</EfSwitch>
</EfConfigProvider>
```

**全站换色**——直接覆盖 CSS 变量，组件不用改：

```css
:root {
    --ef-action: #ff5c00;
    --ef-action-pressed: #d94f00;
    --ef-on-action: #ffffff;
}
```

<Demo label="自定义主题色" column>
    <EfConfigProvider accent="#ff5c00">
        <div style="display:flex;flex-wrap:wrap;gap:16px;align-items:center">
            <EfButton variant="action">行动</EfButton>
            <EfButton variant="control">对照</EfButton>
            <EfTag variant="accent">强调</EfTag>
        </div>
    </EfConfigProvider>
</Demo>

配套的强调文字色是 `--ef-accent-ink`，`accent` 会自动按亮暗主题推导；要精确控制时用 `:root` 覆盖。

更细的个性化都挂在 `EfConfigProvider` 上，不改组件：

| 属性 | 能改什么 |
| --- | --- |
| `colors` / `darkColors` | 22 个语义色：底色、正文、边线、控件、状态色、焦点环、遮罩 |
| `fonts` | `sans` / `display` / `latin` / `tech` / `mono` 五组字体栈 |
| `radius` | `xs` / `sm` / `md` 三档圆角（数字按 px） |
| `motion` | 五档动效时长（数字按 ms），可以整体放慢或加快 |
| `tokens` | 任意 CSS 变量，优先级最高 |

```vue
<EfConfigProvider
    accent="#3f6f4a"
    :colors="{ surface: '#f7f2e6', ink: '#1d1a14', line: '#d6cbb4' }"
    :dark-colors="{ surface: '#14120e', ink: '#f7f2e6', line: '#3a352b' }"
    :fonts="{ sans: 'Georgia, serif' }"
    :radius="{ sm: 10, md: 12 }"
    :motion="{ fast: 400, base: 500 }"
>
    <App />
</EfConfigProvider>
```

想边调边看，去 [主题实验室](/theme-lab)：拖颜色、圆角、过渡时长，直接复制生成的 CSS。

## 主题解析顺序

1. 最近的 `[data-theme]` 容器：`light` / `dark` / `inverse`；
2. 没有容器时读 `<html data-theme>`；
3. 都没有就是 `light`。

`.dark` 类同样可用（VitePress 等工具默认用它），效果等于 `data-theme="dark"`。

`inverse` 表示"和所在主题相反"：用在深色底上的浅色块，或亮色页里的深色横幅。反转块里的组件会自动取反后的令牌，不需要逐个改写法。

`EfConfigProvider` 的 `theme` 默认只影响它包住的那一块；要让整页（包括库外元素）一起切，传 `:manage-global-theme="true"`。

```html
<section>
    <div data-theme="inverse" class="banner">
        <EfSectionTitle latin="Alert">紧急通告</EfSectionTitle>
        <EfButton variant="action">查看</EfButton>
    </div>
</section>
```

## 字体

| 变量 | 字体栈 | 用途 |
| --- | --- | --- |
| `--font-sans` | HarmonyOS Sans SC / Noto Sans SC / 系统 | 正文 |
| `--font-latin` | Outfit / Urbanist | 英文标签、数字 |
| `--font-tech` | Space Grotesk | 技术读数、微标签（等宽数字） |
| `--font-display` | Archivo（wdth 125） | 大标题 |
| `--font-mono` | JetBrains Mono / Cascadia | 代码 |

字阶从 10px 的微标签到 96px 的主视觉，见 `--text-micro` … `--text-6xl`。

## 形状与阴影

- 圆角默认直角：`--radius-xs` 2px、`--radius-sm` 4px、`--radius-md` 6px。胶囊用 `999px`。
- 阴影是零偏移的环境光：`--shadow-xs` 0 0 4px、`--shadow-sm` 0 0 8px、`--shadow-md` 0 0 12px、`--shadow-lg` 0 0 24px。
- 切角尺寸：`--cut-sm` 6px、`--cut-md` 10px、`--cut-lg` 16px。

## 动效

| 变量 | 值 | 用途 |
| --- | --- | --- |
| `--duration-instant` | 50ms | 按下反馈 |
| `--duration-fast` | 200ms | 底色、边线 |
| `--duration-base` | 300ms | 擦出、浮层进场 |
| `--duration-slow` | 400ms | 大面积位移 |
| `--duration-slower` | 600ms | 开屏、进度充填 |
| `--ease-standard` | ease | 默认 |
| `--ease-emphasis` | ease-in-out | 强调 |
| `--ease-exit` | ease-out | 退场 |

`@media (prefers-reduced-motion: reduce)` 下所有动画与过渡缩到 0.01ms，组件会停成静态形态（例如加载方块变成 45° 菱形）。

## 接管主题

在应用样式之后覆盖变量即可。例如把行动色换成青色：

```css
:root {
    --ef-action: #00e5ff;
    --ef-action-pressed: #00c8e0;
    --ef-on-action: #001418;
    --ef-accent-ink: #005c66;
}
```

只改一个区域时，把变量写在容器上：

```css
.danger-zone {
    --ef-action: #de0909;
    --ef-on-action: #ffffff;
}
```

## 与 VitePress 共存

文档站用 VitePress 自己的 `html.dark` 切主题；`tokens.css` 同时匹配 `.dark`，所以组件无需额外桥接。若你的站点用别的类名，加一条：

```css
html[data-color-mode="dark"] {
    /* 复制 tokens.css 里 .dark 那一块，或直接给根元素加 data-theme="dark" */
}
```
