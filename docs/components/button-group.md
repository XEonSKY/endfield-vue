---
title: 按钮组 ButtonGroup
description: 把一组按钮按固定间距排开，横排靠右、竖排等宽，主要行动始终落在最后
---

# 按钮组 ButtonGroup

**一句话定位**：把语义相关的一组按钮收进一个有节奏的容器——间距一致、对齐可控，主要行动永远在最后。

## 横排：取消 + 确认

横排默认靠右对齐，让主要行动落在最后一个。两个按钮之间 12px，顺序就是阅读顺序，不需要额外的分隔线。

<Demo label="横排：主要行动在最右">
    <EfButtonGroup>
        <EfButton variant="light">取消</EfButton>
        <EfButton variant="action">开始任务</EfButton>
    </EfButtonGroup>
</Demo>

## 竖排：按钮等宽

竖排时 `align-items: stretch`，组里最宽的按钮决定整列宽度；主行动放在最后，视线从上往下收在一个动作上。

<Demo label="竖排：主行动在最下" column>
    <div class="btn-group-demo">
        <EfButtonGroup orientation="vertical" gap="sm">
            <EfButton variant="control">保存草稿</EfButton>
            <EfButton variant="control">预览</EfButton>
            <EfButton variant="action">发布</EfButton>
        </EfButtonGroup>
    </div>
</Demo>

## 对齐与间距

`align` 只对横排生效：`start` 靠左、`end`（默认）靠右、`between` 把首尾推向两端。`gap` 只有 8px 与 12px 两档。

<Demo label="两端分开：按钮推向两侧">
    <div class="btn-group-demo btn-group-demo--wide">
        <EfButtonGroup align="between">
            <EfButton variant="text">查看记录</EfButton>
            <EfButton variant="control">继续</EfButton>
        </EfButtonGroup>
    </div>
</Demo>

## 图标按钮与禁用

组里可以混放 `EfButton` 与 `EfIconButton`；纯图标按钮必须各自带 `aria-label`。禁用是每个按钮自己的状态，组不会替你统一禁用。

<Demo label="图标 + 文字混排，含禁用项">
    <EfButtonGroup gap="sm">
        <EfIconButton aria-label="上一个">
            <ChevronLeft />
        </EfIconButton>
        <EfIconButton aria-label="下一个">
            <ChevronRight />
        </EfIconButton>
        <EfButton
            variant="light"
            size="sm"
            disabled
        >
            批量导出
        </EfButton>
        <EfButton
            variant="action"
            size="sm"
        >
            确认
        </EfButton>
    </EfButtonGroup>
</Demo>

## 边界：窄容器换行

横排容器不够宽时整组换行，按钮保持自己的最小宽度，不会被压扁；竖排没有这个问题，但组宽会跟着最宽的按钮走。

<Demo label="240px：整组换行，不挤压按钮" column>
    <div style="width: 240px; max-width: 100%; border: 1px dashed var(--ef-line); padding: 8px;">
        <EfButtonGroup>
            <EfButton variant="light">取消</EfButton>
            <EfButton variant="control">稍后处理</EfButton>
            <EfButton variant="action">开始任务</EfButton>
        </EfButtonGroup>
    </div>
</Demo>

## 用法

```vue
<template>
    <EfButtonGroup align="end" gap="md">
        <EfButton variant="light">取消</EfButton>
        <EfButton variant="action">确认</EfButton>
    </EfButtonGroup>

    <EfButtonGroup orientation="vertical" gap="sm">
        <EfButton variant="control">保存草稿</EfButton>
        <EfButton variant="control">预览</EfButton>
        <EfButton variant="action">发布</EfButton>
    </EfButtonGroup>
</template>
```

## API

### Props

| 属性 | 类型 | 默认值 | 说明 |
| --- | --- | --- | --- |
| `align` | `"start" \| "end" \| "between"` | `"end"` | 横排时整组靠左、靠右或两端分开；竖排时忽略 |
| `orientation` | `"horizontal" \| "vertical"` | `"horizontal"` | 横排会换行；竖排时按钮等宽 |
| `gap` | `"sm" \| "md"` | `"md"` | 按钮间距 8px / 12px |

组件根元素是 `role="group"` 的 `div`，其余属性与事件原样透传（`class`、`style`、`aria-label` 等）。

### Slots

| 插槽 | 说明 |
| --- | --- |
| `default` | 放 `EfButton` 或 `EfIconButton`，顺序就是视觉顺序 |

### Emits

无自有事件；需要监听点击时直接写在各按钮上。

## 状态与交互

| 状态 | 表现 |
| --- | --- |
| 默认 | 只有布局：`display: flex`、`gap` 8 / 12px；组本身没有底色、边线或内边距 |
| hover / active / focus | 全部由组里的按钮自己处理，组不接管、不画额外的环 |
| 横排溢出 | `flex-wrap: wrap`，整组换行；按钮不收缩（`flex-shrink: 0` 在按钮上） |
| 竖排 | 交叉轴 `stretch`，按钮等宽；组宽度由最宽的按钮决定 |
| 按钮禁用 | 逐个按钮传 `disabled`；组没有 `disabled` 属性，也不做统一禁用 |

键盘：组不是复合控件，`Tab` 逐个经过每个按钮（禁用的原生按钮跳过），`Enter` / `Space` 触发当前按钮；没有方向键导航。

## 无障碍

- 根元素是 `role="group"` 的 `<div>`，本身没有可访问名称；`aria-label` 等未声明的属性会原样透传，成组操作建议补一句（如"任务操作"）。
- 组内顺序就是焦点顺序；视觉顺序与 DOM 顺序必须一致，不要用 `order` 调换。
- 一组里最多一个 `action` 变体；如果两个动作同等重要，说明页面缺少一个决定，先改信息层级。
- 纯图标按钮（`EfIconButton`）必须有 `aria-label`；组不会替它们补名字。

## 设计说明

- **主行动在最后。** 横排靠右、竖排靠下，阅读与视线都以最后一个为终点；一组里最多一个 `action`。
- **不挤压按钮。** 横排放不下时整组换行，按钮保持自己的最小宽度，不会被压扁。
- **间距只有两档。** 8px 用于紧密的次要操作，12px 是默认；不要用间距表达层级，层级交给变体。
- **没有容器装饰。** 组不画边框、底色或内边距，按钮之间也没有分隔线——按钮自己的形状已经足够，再加一层容器会让工具栏显得重。
- **与工具栏的区别。** 需要图标按钮、开关状态与分隔线时用 `EfToolbar`；ButtonGroup 只解决"一组相关按钮怎么排"。

## 相关

- [按钮 Button](/components/button)：组里的每一项都是它；变体与尺寸按按钮页的规则选。
- [工具栏 Toolbar](/components/toolbar)：需要成组的图标按钮、开关状态与分隔线时用 Toolbar。
- [分段控件 SegmentedControl](/components/segmented-control)：选项互斥、始终有选中项时，用分段控件而不是按钮组。

<style scoped>
.btn-group-demo {
    width: 16rem;
}

.btn-group-demo--wide {
    width: 24rem;
}
</style>
