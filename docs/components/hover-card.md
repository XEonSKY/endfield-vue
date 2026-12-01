---
title: 悬浮卡 HoverCard
description: 指针停在链接上时预览它的去处：600ms 延迟、可移入卡片、对读屏隐藏，触屏上不出现。
---

# 悬浮卡 HoverCard

指针停在一个链接上时，在旁边预览它的去处。

## 链接预览

指针停住 600ms 后出现；离开 300ms 后才消失，这段时间够把指针移进卡片里，移进去就不关。卡片里只放"点进去也看得到"的内容。

<Demo label="链接预览">
    <EfHoverCard
        title="三号管廊中继"
        description="北段的第二个中继站，四人值守。"
    >
        <template #trigger>
            <a href="#hover-card">N-07 三号管廊中继</a>
        </template>
        <p>仓容 62%，最近一次补给在三小时前。当前链路稳定。</p>
    </EfHoverCard>
</Demo>

## 出在侧面

一列链接用 `side="right"`：出在下面会盖住下一行的链接，指针往下移先进了卡片，下面几个就悬停不到了。

<Demo label="出在侧面">
    <EfHoverCard
        side="right"
        title="四号谷地泵站"
        description="东段供水的主节点。"
        :delay="300"
    >
        <template #trigger>
            <a href="#hover-card-side">P-04 四号谷地泵站</a>
        </template>
        <p>两班倒值守；夜间由自动调度接管。</p>
    </EfHoverCard>
</Demo>

## 右对齐与更短延迟

`align="end"` 让卡片和链接右缘对齐，靠近视口右边界时不会顶出去；`delay` 收短到 150ms，适合本来就挨着的一小段说明。

<Demo label="右对齐">
    <EfHoverCard
        side="bottom"
        align="end"
        :delay="150"
        :close-delay="150"
        title="物资清单"
        description="2024 年第 4 季度"
    >
        <template #trigger>
            <a href="#hover-card-align">M-12 物资清单</a>
        </template>
        <ul class="hc-list">
            <li>压缩口粮 ×24</li>
            <li>滤芯 ×8</li>
            <li>备用电池 ×12</li>
        </ul>
    </EfHoverCard>
</Demo>

## 关闭预览

`disabled` 之后卡片完全不出现，链接照常可点。用于"已经看过、不需要再提示"的常驻链接。

<Demo label="关闭预览">
    <EfHoverCard
        disabled
        title="不会出现"
        description="这一张卡片被关掉了。"
    >
        <template #trigger>
            <a href="#hover-card-disabled">A-01 已归档站点</a>
        </template>
        <p>不该出现在这里。</p>
    </EfHoverCard>
</Demo>

## 用法

```vue
<template>
    <EfHoverCard
        title="三号管廊中继"
        description="北段的第二个中继站，四人值守。"
        side="right"
    >
        <template #trigger>
            <a href="/stations/n-07">N-07 三号管廊中继</a>
        </template>
        <p>卡片内容。</p>
    </EfHoverCard>
</template>
```

## API

### EfHoverCard

| 属性 | 类型 | 默认 | 说明 |
| --- | --- | --- | --- |
| `open` | `boolean` | `undefined` | 受控展开状态，支持 `v-model:open` |
| `defaultOpen` | `boolean` | `false` | 非受控时的初始状态 |
| `title` | `string` | — | 卡片里的标题 |
| `description` | `string` | — | 标题下的一行说明 |
| `side` | `"top" \| "bottom" \| "left" \| "right"` | `"bottom"` | 出现在链接的哪一侧，放不下自动翻边 |
| `align` | `"start" \| "center" \| "end"` | `"start"` | 和链接哪一边对齐 |
| `delay` | `number` | `600` | 指针停住多久后出现，毫秒 |
| `closeDelay` | `number` | `300` | 指针离开多久后消失，毫秒 |
| `disabled` | `boolean` | `false` | 不再出现 |
| `panelClass` | `string` | — | 追加到卡片面板上的 class，只做局部覆盖，不改变默认样式 |

| 事件 | 参数 | 说明 |
| --- | --- | --- |
| `update:open` | `(open: boolean)` | 展开状态变化 |
| `open` | — | 出现之后 |
| `close` | — | 消失之后 |

| 插槽 | 说明 |
| --- | --- |
| `trigger` | 触发元素，应当是一个链接；会自动接上悬停、聚焦与 `Esc` 处理 |
| `default` | 卡片内容，只放点进去也看得到的东西 |

## 状态与交互

| 状态 | 表现 |
| --- | --- |
| 指针进入链接 | 等 `delay` 毫秒后出现；期间移开就取消 |
| 指针移进卡片 | 保持打开，不再计时关闭 |
| 指针离开卡片 | 等 `closeDelay` 毫秒后消失 |
| 键盘聚焦链接 | 与悬停相同，等 `delay` 后出现 |
| `Esc`（焦点在链接上） | 立刻关闭 |
| 点外部 | 关闭 |
| `disabled` | 悬停与聚焦都不出现 |
| 触屏 | 没有悬停，点一下直接进链接，卡片不出现 |

## 无障碍

- 面板带 `aria-hidden`：它是去处的预览，读屏用户进入链接读到的是同一份内容，所以卡片里不要放只有这里才有的信息或操作。
- 触发元素应当是真正的链接（`<a href>`），没有可访问名称的图标链接必须自己补 `aria-label`。
- 卡片不抢焦点、不可聚焦：不要在里面放按钮或表单。
- 延迟出现的内容不适合做关键提示；需要被读屏读到的说明放在链接旁的正文里。

## 设计说明

- **出现慢、消失慢**：指针停住 600ms 才出现（比文字提示的 300ms 慢一倍），离开 300ms 后才消失——这段时间够把指针移进卡片里，移进去就不关。键盘聚焦同样要等。
- **面板和气泡卡片相同**：`surface-raised` + 1px `line` + `shadow-sm`，顶部半宽行动条，内边距 16px，最宽 320px，不带指向链接的小三角。
- **内容长度**：一段标题、一句说明、再加两三行正文；超过这个量就该做成链接指向的页面，而不是预览。
- **出场位移**：从触发侧位移 4px 并淡入，200ms；消失只淡出。
- 触屏上没有悬停，点一下直接进链接，卡片不会出现；不要在卡片里再放悬浮卡。

## 相关

- [工具提示 Tooltip](/components/tooltip)：只解释一个图标或短词，不承载富内容。
- [气泡卡片 Popover](/components/popover)：需要点击打开、里面能放按钮时用它。
- [媒体卡 MediaCard](/components/media-card)：图片与标题的预览，常和悬浮卡指向同一个去处。

<style scoped>
.hc-list {
    display: grid;
    gap: 4px;
    padding-left: 16px;
    margin: 0;
    color: var(--ef-ink-secondary);
    font-size: var(--text-sm);
}
</style>
