---
title: 图标按钮 IconButton
description: 只有图标的按钮：方形浅灰、圆形浮动、信号黄与墨底四种变体，三档尺寸；aria-label 必填。
---

# 图标按钮 IconButton

工具栏、顶栏、图像上的操作。没有文字，所以 **`aria-label` 是必填的**。

## 四种变体

方形浅灰是默认；圆形浮动压在图上；信号黄表示"当前工具"；墨底用于打开浮层的触发钮。

<Demo label="四种变体">
    <EfIconButton aria-label="新建">
        <Plus :size="16" />
    </EfIconButton>
    <EfIconButton aria-label="上一张" variant="floating">
        <ChevronLeft :size="16" />
    </EfIconButton>
    <EfIconButton aria-label="播放" variant="accent">
        <TriangleRight :size="16" />
    </EfIconButton>
    <EfIconButton aria-label="更多" variant="inverse">
        <Menu :size="16" />
    </EfIconButton>
</Demo>

```vue
<template>
    <EfIconButton aria-label="新建">
        <Plus />
    </EfIconButton>
    <EfIconButton aria-label="上一张" variant="floating">
        <ChevronLeft />
    </EfIconButton>
    <EfIconButton aria-label="播放" variant="accent">
        <TriangleRight />
    </EfIconButton>
    <EfIconButton aria-label="更多" variant="inverse">
        <Menu />
    </EfIconButton>
</template>
```

## 何时使用哪种

| 变体 | 外观 | 用在哪 | 不要用 |
| --- | --- | --- | --- |
| `plain`（默认） | 方形、`surface-sunken` 底、4px 圆角 | 工具栏、顶栏、面板标题条 | 压在图片上，会和图混在一起 |
| `floating` | 圆形、白底、`shadow-sm`；**有意不随主题翻转** | 压在图片、地图、深色版块上的翻页与操作 | 亮色页面里的普通工具，白底会显脏 |
| `accent` | 方形浅灰底，悬停或激活变信号黄 | 一屏里"当前那个"工具，数量要少 | 一排放五个，黄色就没有重点 |
| `inverse` | 方形浅灰底，悬停或激活变墨底 | 打开下拉 / 展开条的触发钮 | 深色版块里（`floating` 更稳） |

## 尺寸

按所在容器的高度选：工具条里用 `sm`，主工具栏用 `md`，只有一两个大按钮的操作区才用 `lg`。

<Demo label="三档尺寸">
    <EfIconButton aria-label="小号新建" size="sm">
        <Plus :size="16" />
    </EfIconButton>
    <EfIconButton aria-label="中号新建">
        <Plus :size="20" />
    </EfIconButton>
    <EfIconButton aria-label="大号新建" size="lg">
        <Plus :size="24" />
    </EfIconButton>
</Demo>

32 / 40 / 48px，对应图标 16 / 20 / 24px。`sm` 用伪元素把命中区补到 40px，视觉尺寸不变。

## 开关与禁用

`pressed` 表示"开"，不传就是普通按钮——读屏报的完全不同。禁用一律用原生 `disabled`，不要只把颜色调浅。

<Demo label="开关与禁用">
    <EfIconButton
        aria-label="收藏"
        variant="accent"
        pressed
    >
        <Check :size="16" />
    </EfIconButton>
    <EfIconButton aria-label="收藏">
        <Check :size="16" />
    </EfIconButton>
    <EfIconButton
        aria-label="不可用的操作"
        disabled
    >
        <Lock :size="16" />
    </EfIconButton>
</Demo>

`pressed` 同时输出 `aria-pressed`；禁用用原生 `disabled`，读屏仍会读出"不可用"。不传 `pressed` 时不输出 `aria-pressed`，这是"普通按钮"而不是"未选中的开关"。

## 压在图上

`floating` 的白底与灰阶不跟主题翻，正是为了压在照片、地图这类深浅不定的底上；左右翻页常成对出现。

<Demo label="压在深色版块上">
    <div class="ib-stage">
        <EfIconButton
            aria-label="上一张"
            variant="floating"
            size="sm"
        >
            <ChevronLeft :size="16" />
        </EfIconButton>
        <span class="ib-stage__label">03 / 12</span>
        <EfIconButton
            aria-label="下一张"
            variant="floating"
            size="sm"
        >
            <ChevronRight :size="16" />
        </EfIconButton>
    </div>
</Demo>

## 工具条组合

同一行里的工具用 `plain`，尺寸统一；需要分组时用一条 1px 竖线隔开，而不是换变体。

<Demo label="工具条">
    <div class="ib-toolbar">
        <EfIconButton
            aria-label="新建终结点"
            size="sm"
        >
            <Plus :size="16" />
        </EfIconButton>
        <EfIconButton
            aria-label="删除终结点"
            size="sm"
        >
            <Minus :size="16" />
        </EfIconButton>
        <span class="ib-toolbar__sep" />
        <EfIconButton
            aria-label="上传配置"
            size="sm"
        >
            <Upload :size="16" />
        </EfIconButton>
        <EfIconButton
            aria-label="刷新状态"
            size="sm"
        >
            <Crosshair :size="16" />
        </EfIconButton>
        <span class="ib-toolbar__sep" />
        <EfIconButton
            aria-label="更多操作"
            variant="inverse"
            size="sm"
        >
            <Menu :size="16" />
        </EfIconButton>
    </div>
</Demo>

## API

### Props

| 属性 | 说明 | 类型 | 默认值 |
| --- | --- | --- | --- |
| `ariaLabel` | 可访问名称，必填 | `string` | — |
| `variant` | 变体 | `plain \| floating \| accent \| inverse` | `plain` |
| `size` | 32 / 40 / 48px | `sm \| md \| lg` | `md` |
| `pressed` | 开关状态；传了才输出 `aria-pressed` | `boolean` | — |
| `disabled` | 禁用 | `boolean` | `false` |
| `type` | 原生按钮类型 | `button \| submit \| reset` | `button` |

### Emits

| 事件 | 说明 | 参数 |
| --- | --- | --- |
| `click` | 点击（禁用时不触发） | `MouseEvent` |

### Slots

| 插槽 | 说明 |
| --- | --- |
| `default` | 图标；组件会为它加上 `aria-hidden` |

## 状态与交互

| 状态 | `plain` | `floating` | `accent` | `inverse` |
| --- | --- | --- | --- | --- |
| 默认 | 浅灰底、次要字色 | 白底、`shadow-sm` | 浅灰底、次要字色 | 浅灰底、次要字色 |
| 悬停 | 底升一档、字变主色 | 底降到 `neutral-200` | 信号黄底、`on-action` 字 | 墨底、反白字 |
| 按下 | 底再降一档 | `neutral-300` | `action-pressed` | 墨底 |
| `pressed` | 同按下 | 同按下 | 同按下 | 同按下 |
| 键盘聚焦 | 2px `--ef-focus` 环、向外 2px | 同左 | 同左 | 同左 |
| 禁用 | 禁用字色、无阴影、`not-allowed` | 仍是白底 + 阴影，字降为 `neutral-400` | 禁用字色 | 禁用字色 |

- 悬停与按下只换颜色，不上浮、不放大、不加阴影。
- 禁用用原生 `disabled`，不接收焦点，也不触发 `click`。
- 没有方向键行为：一组图标按钮各自是一个 Tab 停靠点；要"一组里只选一个"，用分段控件或单选组。

## 无障碍

- 原生 `<button>`，默认 `type="button"`，不会误提交表单。
- `aria-label` 必填；图标容器 `aria-hidden="true"`，所以名称只能来自这个属性。
- 开关类按钮传 `pressed`，读屏会报"已按下 / 未按下"；普通按钮不要传，否则读屏会以为它是开关。
- 命中区：`sm` 视觉 32px，伪元素补到 40px，满足触屏最小点击区。
- 高对比模式下四种变体都补一圈线；激活态改用系统 `Highlight`，图标不会因状态变化而挪位。

## 设计说明

- 方形三种是 4px（`--radius-sm`）微圆角，浮动的 `floating` 是正圆（`999px`）。
- `floating` 的白色与灰阶不随主题翻转：它本来就要压在图像和深色块上。
- `accent` 的激活态是黄底墨字；`inverse` 的激活态是墨底、强调色字。
- 颜色过渡 `--duration-fast`（200ms）、`--ease-standard`；没有位移与缩放。

## 相关

- [按钮 Button](/components/button)：带文字的操作；图标按钮不该替代有明确文案的主行动。
- [工具栏 Toolbar](/components/toolbar)：多个图标按钮成组时，由它管分组与溢出。
- [键帽 Kbd](/components/kbd)：图标按钮背后若有快捷键，把键帽放在旁边的文字说明里。

<style scoped>
.ib-stage {
    display: flex;
    align-items: center;
    gap: 12px;
    padding: 16px 20px;
    background-color: var(--color-neutral-900);
}

.ib-stage__label {
    color: var(--color-neutral-0);
    font-family: var(--font-tech);
    font-size: var(--text-xs);
    letter-spacing: 0.08em;
}

.ib-toolbar {
    display: flex;
    align-items: center;
    gap: 4px;
    padding: 4px;
    border: 1px solid var(--ef-line);
    background-color: var(--ef-surface-muted);
}

.ib-toolbar__sep {
    width: 1px;
    height: 20px;
    margin: 0 4px;
    background-color: var(--ef-line-strong);
}
</style>
