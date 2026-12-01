---
title: "面包屑 Breadcrumb"
description: 双斜杠起头的层级路径，maxItems 超出时折叠中间项并支持展开；当前页用 aria-current="page" 标记。
---

# 面包屑 Breadcrumb

告诉用户当前页在层级里的位置，并提供回到上层的入口。

## 基础用法

双斜杠起头，单斜杠分隔；最后一项用 `current` 标成当前页。斜杠是装饰，对读屏隐藏，语义由 `<nav>` 里的有序列表承担。

<Demo label="四项路径与当前页">
    <EfBreadcrumb>
        <EfBreadcrumbItem href="#archive">档案</EfBreadcrumbItem>
        <EfBreadcrumbItem href="#region">区域</EfBreadcrumbItem>
        <EfBreadcrumbItem href="#station">站点</EfBreadcrumbItem>
        <EfBreadcrumbItem current>详情</EfBreadcrumbItem>
    </EfBreadcrumb>
</Demo>

## 折叠中间项

`maxItems` 限制最多显示几项：保留首项和靠后的几项，中间折成 `…`。点击后展开完整路径，焦点交给第一个刚露出来的链接。

<Demo label="最多显示 3 项">
    <EfBreadcrumb :max-items="3">
        <EfBreadcrumbItem href="#archive">档案</EfBreadcrumbItem>
        <EfBreadcrumbItem href="#region">区域</EfBreadcrumbItem>
        <EfBreadcrumbItem href="#station">站点</EfBreadcrumbItem>
        <EfBreadcrumbItem href="#log">记录</EfBreadcrumbItem>
        <EfBreadcrumbItem current>详情</EfBreadcrumbItem>
    </EfBreadcrumb>
</Demo>

## 纯文本层级

不传 `href` 也不是当前页的项渲染成 `<span>`，用次要墨色表示"可读但不可点"；`current` 优先于 `href`，同时给两者也只会渲染成当前页文本。适合展示无链接的归档路径。

<Demo label="没有链接的路径">
    <EfBreadcrumb>
        <EfBreadcrumbItem>档案</EfBreadcrumbItem>
        <EfBreadcrumbItem>区域</EfBreadcrumbItem>
        <EfBreadcrumbItem href="#station">站点</EfBreadcrumbItem>
        <EfBreadcrumbItem href="#detail" current>详情</EfBreadcrumbItem>
    </EfBreadcrumb>
</Demo>

## 边界：只留首尾

`maxItems=2` 时只保留根与当前页，中间整段折成一个 `…`。折叠按钮的可访问名称由 `expandLabel` 提供，展开后按钮消失、路径完整显示。

<Demo label="只留首尾：根与当前页">
    <EfBreadcrumb
        :max-items="2"
        expand-label="展开这条归档路径"
    >
        <EfBreadcrumbItem href="#root">档案</EfBreadcrumbItem>
        <EfBreadcrumbItem href="#year">2089 年</EfBreadcrumbItem>
        <EfBreadcrumbItem href="#quarter">第三季度</EfBreadcrumbItem>
        <EfBreadcrumbItem href="#batch">批次 A-17</EfBreadcrumbItem>
        <EfBreadcrumbItem current>装载记录</EfBreadcrumbItem>
    </EfBreadcrumb>
</Demo>

## 用法

```vue
<script setup lang="ts">
import { EfBreadcrumb, EfBreadcrumbItem } from "endfield-vue";
</script>

<template>
    <EfBreadcrumb :max-items="4">
        <EfBreadcrumbItem href="/archive">档案</EfBreadcrumbItem>
        <EfBreadcrumbItem href="/archive/region">区域</EfBreadcrumbItem>
        <EfBreadcrumbItem href="/archive/region/station">站点</EfBreadcrumbItem>
        <EfBreadcrumbItem current>详情</EfBreadcrumbItem>
    </EfBreadcrumb>
</template>
```

## API

### Breadcrumb Props

| 属性 | 类型 | 默认值 | 说明 |
| --- | --- | --- | --- |
| `maxItems` | `number` | `undefined` | 最多显示几项；超出时折叠中间项，不传则全部显示；小于 2 时不折叠 |
| `expandLabel` | `string` | `"显示完整路径"` | 折叠按钮的可访问名称 |
| `label` | `string` | `"面包屑"` | 导航地标的名称，输出到 `<nav aria-label>` |

### Breadcrumb Slots

| 插槽 | 说明 |
| --- | --- |
| `default` | 若干 `EfBreadcrumbItem`，顺序就是层级顺序 |

### BreadcrumbItem Props

| 属性 | 类型 | 默认值 | 说明 |
| --- | --- | --- | --- |
| `href` | `string` | `undefined` | 传了就渲染成 `<a>`；不传且非当前页时渲染成 `<span>` |
| `target` | `string` | `undefined` | 链接的 `target`，如 `_blank` |
| `rel` | `string` | `undefined` | 链接的 `rel`，外链配 `noopener` |
| `current` | `boolean` | `false` | 当前页：加粗、不可点，输出 `aria-current="page"`；优先于 `href` |

### BreadcrumbItem Slots

| 插槽 | 说明 |
| --- | --- |
| `default` | 项的文字 |

### Emits

无；展开由组件内部处理，点击链接就是普通导航。

## 状态与交互

| 状态 | 表现 |
| --- | --- |
| 链接默认 | 次要墨色 `--ef-ink-secondary`，无下划线 |
| hover（链接 / 展开钮） | 字色升到 `--ef-ink`，链接补下划线 |
| active | 无单独按下样式，交给浏览器与页面跳转反馈 |
| focus-visible | 2px `--ef-focus` 焦点环，偏移 2px |
| current | 字重 700、主墨色、不可点，带 `aria-current="page"` |
| plain（无 href） | 次要墨色，无 hover，不进入 Tab 顺序 |
| 折叠 | 中间项不渲染，只保留一个 `…` 按钮 |
| 展开 | 一次性展开全部项，按钮卸载；焦点移到第二个项（索引 1）上的链接或按钮 |

键盘：

- `Tab`：依次经过每个链接、展开按钮与当前页之前的可聚焦项。
- `Enter`：激活链接或展开按钮；展开按钮是原生 `<button>`。
- `Space`：在展开按钮上触发展开（原生按钮行为）。
- `Esc`、方向键、`Home` / `End`：无自定义行为。

## 无障碍

- 外层是带名称的 `<nav>`（默认"面包屑"），内部是有序列表 `<ol>`；读屏能念出层级数量与位置。
- 分隔斜杠与开头的 `//` 都是 `aria-hidden` 的装饰，不会被逐字念出来。
- 当前页用 `aria-current="page"`，不是只靠加粗或颜色。
- 折叠按钮是原生按钮，名称来自 `expandLabel`，折叠时带 `aria-expanded="false"`；展开后按钮直接从 DOM 移除，不会留下一个"已展开但仍可点"的空按钮。
- 链接可换行（`overflow-wrap: anywhere`），长路径在窄屏不会溢出。

## 设计说明

- **层级感来自斜杠**：开头固定两枚 `//` 表示"从根开始"，其余用单斜杠；斜杠三级墨色、字重常规，和项的文字拉开一档。
- **几何**：字号 `--text-sm`（14px），项与斜杠间距 8px，行内 `row-gap: 4px` 允许换行；基线对齐，斜杠与文字坐在同一条基线上。
- **折叠保留首尾**：首项给出根的位置，靠后的几项是用户真正要去的地方；中间才是可以牺牲的。
- **展开后焦点不丢**：折叠按钮消失的同一刻，焦点转到第一个露出来的链接；否则键盘用户会掉回页面开头。
- **令牌**：`--ef-ink`、`--ef-ink-secondary`、`--ef-ink-tertiary`、`--ef-focus`、`--duration-fast`、`--ease-standard`、`--text-sm`。

## 相关

- [页头 PageHeader](/components/page-header)：页面标题旁的返回入口；面包屑负责层级，页头负责动作。
- [步骤 Steps](/components/steps)：流程内的第几步用 Steps，路径层级用 Breadcrumb，两者不要混用。
- [页签 Tabs](/components/tabs)：同一层级下的并列视图切换，不表达层级深度。
