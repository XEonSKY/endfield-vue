---
title: 加载指示 Spinner
description: 行内加载指示：一个匀速旋转的小方块，颜色继承文字，对读屏播报"加载中"；旁边已有说明时只作装饰。
---

# 加载指示 Spinner

最小的等待指示，放在按钮里、文字旁或输入框尾部；整块内容加载用 `EfSkeleton`，整页等待用 `EfLoader`。

## 尺寸

两档：12px（`sm`）与 16px（`md`）。颜色继承 `currentColor`，放在深色按钮里自动变白。下面一排从小到大的上下文里各放一个，看它与文字的对齐。

<Demo label="两档尺寸与文字对齐">
    <EfSpinner />
    <EfSpinner size="sm" />
    <span style="display: inline-flex; align-items: center; gap: 8px; color: var(--ef-ink-secondary);">
        <EfSpinner
            size="sm"
            :label="null"
        />
        正在同步遥测…
    </span>
    <span style="display: inline-flex; align-items: center; gap: 8px; font-size: var(--text-lg);">
        <EfSpinner />
        载入档案
    </span>
</Demo>

## 读屏标签

默认读屏会听到"加载中"。旁边已经有文字说明时传 `:label="null"`，它只作为装饰，整块 `aria-hidden`，避免同一句话被播报两次。

<Demo label="默认标签与隐藏标签">
    <div style="display: flex; flex-direction: column; gap: 12px; color: var(--ef-ink-secondary);">
        <span style="display: inline-flex; align-items: center; gap: 8px;">
            <EfSpinner label="正在加载配装方案" />
            独立出现：读屏播报"正在加载配装方案"
        </span>
        <span style="display: inline-flex; align-items: center; gap: 8px;">
            <EfSpinner :label="null" />
            旁边已有说明：传 null，只作装饰
        </span>
    </div>
</Demo>

## 放在按钮里

按钮的 `loading` 已内置加载指示，无需手写；下面是一个自定义组合，以及按钮自己禁用时的样子。

<Demo label="按钮内的加载态">
    <EfButton
        variant="action"
        loading
        loading-text="部署中"
    >
        部署
    </EfButton>
    <EfButton
        variant="control"
        loading
    >
        提交
    </EfButton>
    <EfButton
        variant="light"
        loading
        loading-text="同步中"
    >
        同步
    </EfButton>
</Demo>

## 颜色继承

方块用 `currentColor`，不写死颜色：放在反转块、危险色提示条里都跟着文字走。下面三块的底色与字色不同，指示器没有改任何参数。

<Demo label="继承上下文颜色">
    <div style="display: flex; gap: 16px; flex-wrap: wrap;">
        <div style="display: flex; align-items: center; gap: 8px; padding: 10px 16px; color: var(--ef-on-action); background-color: var(--ef-action);">
            <EfSpinner :label="null" />
            正在部署
        </div>
        <div style="display: flex; align-items: center; gap: 8px; padding: 10px 16px; color: var(--color-neutral-0); background-color: var(--ef-danger);">
            <EfSpinner :label="null" />
            正在回滚
        </div>
        <div style="display: flex; align-items: center; gap: 8px; padding: 10px 16px; color: var(--ef-ink); background-color: var(--ef-surface-muted);">
            <EfSpinner :label="null" />
            正在读取
        </div>
    </div>
</Demo>

## 列表里的行内等待

放在每一行尾部时用 `sm`，并传 `:label="null"`；整行的状态由行文字与 `aria-busy` 表达，不要每行都播报一次"加载中"。

<Demo label="行内：紧凑列表">
    <div style="width: 100%; max-width: 380px; border: 1px solid var(--ef-line);">
        <div style="display: flex; align-items: center; justify-content: space-between; gap: 12px; padding: 10px 14px; border-bottom: 1px solid var(--ef-line);">
            <span style="font-size: var(--text-sm);">荒原站 · 批次 07</span>
            <EfSpinner
                size="sm"
                :label="null"
            />
        </div>
        <div style="display: flex; align-items: center; justify-content: space-between; gap: 12px; padding: 10px 14px; border-bottom: 1px solid var(--ef-line);">
            <span style="font-size: var(--text-sm);">北岭站 · 批次 12</span>
            <EfSpinner
                size="sm"
                :label="null"
            />
        </div>
        <div style="display: flex; align-items: center; justify-content: space-between; gap: 12px; padding: 10px 14px;">
            <span style="font-size: var(--text-sm); color: var(--ef-ink-tertiary);">遗迹站 · 已完成</span>
            <EfTerm tone="success">OK</EfTerm>
        </div>
    </div>
</Demo>

## 用法

```vue
<script setup lang="ts">
import { EfSpinner } from "endfield-vue";
</script>

<template>
    <!-- 独立出现：读屏播报"加载中" -->
    <EfSpinner />

    <!-- 旁边已有说明：只是装饰 -->
    <span class="row">
        <EfSpinner
            size="sm"
            :label="null"
        />
        正在同步…
    </span>
</template>
```

## API

### Props

| 属性 | 类型 | 默认值 | 说明 |
| --- | --- | --- | --- |
| size | `"sm" \| "md"` | `"md"` | 12px 或 16px |
| label | `string \| null` | `"加载中"` | 读屏听到的话；`null` 表示对读屏隐藏 |

### Emits

无。

### Slots

无。

`class` 与 `style` 落在最外层元素上；`label` 为 `null` 时会落在真正旋转的那一层，方便调尺寸与间距。

## 状态与交互

| 状态 | 表现 |
| --- | --- |
| 默认 | 方块以 1s 匀速旋转，颜色 `currentColor` |
| 减少动态效果 | 停止旋转，停在 45° 菱形，仍能看出"这里在等"但不闪动 |
| 高对比模式 | 底色被系统替换，方块改用 `CanvasText`，不会消失 |
| 深色 / 反转块 | 不需要额外参数，跟着 `currentColor` 变 |
| label=null | 整块 `aria-hidden="true"`，不生成隐藏文字节点 |
| 无 loading 态 | 组件不提供"完成"状态，由使用方 `v-if` 移除 |

不可聚焦、不可点击，没有 hover / active / disabled 样式；禁用的语义应该落在承载它的按钮上。

## 无障碍

- 默认 `role="status"`，内部有一句 `.ef-sr-only` 文本"加载中"；这是持续状态而不是一次性提示，不要改成 `role="alert"`。
- 一处页面只播报一次：列表里每一行都放指示器时传 `:label="null"`，由外层区域统一加 `aria-busy="true"`。
- 方块本身 `aria-hidden`，状态只通过文案传达，不依赖旋转动画。
- 纯图标的加载按钮要由按钮自己的 `aria-label`（如"提交中"）提供名称，不要只靠这里的一句"加载中"。

## 设计说明

- **一个方块，不是圆环**：旋转的方块与列表里的菱形记号同源；圆环形的进度用 `EfProgressRing`。
- **几何**：`sm` 0.75rem、`md` 1rem，`inline-flex` + `vertical-align: middle`，与正文行高自然对齐；`flex-shrink: 0` 防止在窄容器里被压扁。
- **动效**：`1s linear infinite`——匀速、无缓动，等待本来就不该有"节奏感"。
- **令牌**：只用 `currentColor` 与尺寸，不引入任何颜色令牌，所以能落在任意底色上。
- **兜底**：`forced-colors` 与 `prefers-reduced-motion` 两条媒体查询兜住高对比与减少动态效果。

## 相关

- [加载遮罩 Loader](/components/loader)：盖住整页或整块区域的等待，适合还没有内容可显示时。
- [骨架 Skeleton](/components/skeleton)：已经知道版式、只等内容到达时，骨架比转圈更少跳动。
- [按钮 Button](/components/button)：按钮自带 `loading` 与 `loading-text`，通常不需要单独放 Spinner。
