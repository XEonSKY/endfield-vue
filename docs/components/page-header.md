---
title: "页头 PageHeader"
description: 页面标题、返回、面包屑与操作区的统一入口；按自身宽度响应，支持吸顶与入场
---

# 页头 PageHeader

一页一个：告诉用户这是哪一页、怎么回去、在这一页能做什么。

## 基础用法

标题、说明、返回与行动区组合在一起；面包屑放在最上面，页签或统计块放在默认插槽。

下面把五处都填满：面包屑在最上、返回在标题左侧、行动区在右侧；把鼠标移到返回钮上能看到悬停色，按 `Tab` 可以走到两个按钮。

<Demo label="完整页头">
    <EfPageHeader
        title="档案"
        meta="// ARCHIVE　共 128 条"
        description="按站点和月份归档的现场记录。"
    >
        <template #breadcrumb>
            <EfBreadcrumb>
                <EfBreadcrumbItem href="#archive">档案</EfBreadcrumbItem>
                <EfBreadcrumbItem current>详情</EfBreadcrumbItem>
            </EfBreadcrumb>
        </template>
        <template #back>
            <EfPageHeaderBack label="返回档案" />
        </template>
        <template #actions>
            <EfButton variant="action">新建记录</EfButton>
            <EfButton>导出</EfButton>
        </template>
    </EfPageHeader>
</Demo>

## 标题层级与分隔线

页头放进抽屉、分栏里时把 `level` 改小；`divider` 在底下补一条线，和下面的内容分开。

这个例子里没有面包屑、返回和行动区，`level=2` 输出的是 `h2`，底下多一条 1px 分隔线。

<Demo label="二级标题与分隔线">
    <EfPageHeader
        title="批次详情"
        :level="2"
        description="本次勘探的采样清单与入库状态。"
        divider
    />
</Demo>

## 吸顶

`sticky` 让页头贴在滚动容器顶上，自带实底和底线；吸顶时不播入场动画，避免内容在用户滚动时移动。

在下面的框里向下滚动，页头会贴在框顶，正文从它下面经过。

<Demo label="吸顶（在框里滚动）">
    <div style="height: 220px; overflow: auto; width: 100%; border: 1px solid var(--ef-line);">
        <EfPageHeader
            title="供电系统"
            sticky
            description="荒原站 / 03 号机组"
        />
        <div style="height: 480px; padding: 16px; color: var(--ef-ink-secondary);">
            向下滚动，页头会贴在这个框的顶部。
        </div>
    </div>
</Demo>

## 窄容器与长标题

页头是容器查询的容器：宽度不到 28rem 时标题停在 32px 行高、行动区折到标题下面；够宽时标题升到 40px、返回与行动区统一 48px 高。

<Demo label="窄容器下的折行">
    <div style="width: 320px; max-width: 100%; padding: 16px; border: 1px solid var(--ef-line);">
        <EfPageHeader
            title="北段管廊三号检修口的连续观测记录"
            description="按站点与月份归档的现场记录。"
            :animate="false"
        >
            <template #actions>
                <EfButton size="sm">导出</EfButton>
                <EfButton
                    size="sm"
                    variant="action"
                >
                    新建
                </EfButton>
            </template>
        </EfPageHeader>
    </div>
</Demo>

## 标题插槽与关闭入场

`#title` 可以放任意节点（状态标签、计数）；`:animate="false"` 关掉一次性入场，用于抽屉、弹层这类已经在动的容器。

<Demo label="标题插槽与关闭入场">
    <EfPageHeader
        :level="2"
        meta="// ARCHIVE　共 128 条"
        :animate="false"
        divider
    >
        <template #title>
            档案
            <EfTag
                variant="outline"
                size="sm"
            >
                草稿
            </EfTag>
        </template>
        <template #description>
            还在补录的档案不计入统计。
        </template>
    </EfPageHeader>
</Demo>

## 用法

```vue
<script setup lang="ts">
import { EfBreadcrumb, EfBreadcrumbItem, EfButton, EfPageHeader, EfPageHeaderBack } from "endfield-vue";
</script>

<template>
    <EfPageHeader
        title="档案"
        meta="// ARCHIVE"
        description="按站点和月份归档。"
    >
        <template #breadcrumb>
            <EfBreadcrumb>
                <EfBreadcrumbItem href="/archive">档案</EfBreadcrumbItem>
                <EfBreadcrumbItem current>详情</EfBreadcrumbItem>
            </EfBreadcrumb>
        </template>
        <template #back>
            <EfPageHeaderBack href="/archive" label="返回档案" />
        </template>
        <template #actions>
            <EfButton variant="action">新建记录</EfButton>
        </template>
    </EfPageHeader>
</template>
```

## API

### PageHeader Props

| 属性 | 类型 | 默认 | 说明 |
| --- | --- | --- | --- |
| title | `string` | — | 页面标题；也可用 `#title` 插槽 |
| level | `1 \| 2 \| 3` | `1` | 标题层级 |
| meta | `string` | — | 标题上面的微文字行；也可用 `#meta` |
| description | `string` | — | 标题下面的说明；也可用 `#description` |
| subtitle | `string` | — | `description` 的别名 |
| divider | `boolean` | `false` | 底下加一条分隔线 |
| sticky | `boolean` | `false` | 吸顶，带实底与底线；不播入场 |
| animate | `boolean` | `true` | 挂上时播放一次入场：微文字行 → 标题 → 说明 |

### PageHeader Slots

| 插槽 | 说明 |
| --- | --- |
| breadcrumb | 最上面的层级路径，放 `EfBreadcrumb` |
| meta | 微文字行，优先于 `meta` 属性 |
| back | 标题左边的返回，放 `EfPageHeaderBack` |
| title | 标题内容 |
| description | 说明内容 |
| actions | 右侧行动区；放不下时折到标题下面 |
| default | 标题下面的一行：页签、统计块 |

### PageHeaderBack Props

| 属性 | 类型 | 默认 | 说明 |
| --- | --- | --- | --- |
| label | `string` | `"返回"` | 可访问名称，建议写成"返回档案" |
| href | `string` | — | 传了就渲染成链接 |
| `target` | `string` | — | 链接的 `target`，只在 `href` 存在时输出 |
| `rel` | `string` | — | 链接的 `rel`，只在 `href` 存在时输出 |
| disabled | `boolean` | `false` | 禁用；链接会去掉地址但仍读出"不可用" |
| type | `"button" \| "submit" \| "reset"` | `"button"` | 原生按钮类型 |

### PageHeaderBack Emits

| 事件 | 参数 | 说明 |
| --- | --- | --- |
| click | `MouseEvent` | 点击；禁用时不触发 |

## 状态与响应

| 状态 / 属性 | 表现 |
| --- | --- |
| 默认 | 标题 32px / 行高 40px；说明 `--text-sm`，最宽 65ch |
| 容器 ≥ 28rem | 标题升到 40px / 行高 48px，返回钮与行动区同步到 48px |
| 容器不足 | 行动区整块折到标题下面，标题组至少保留 16rem，不挤成一字一行 |
| `divider` | 底下 1px `--ef-line`，并留 24px 下内边距；`sticky` 时不再重复画 |
| `sticky` | 顶部吸附，`--ef-surface` 实底 + 底线，`--z-float`；不播入场 |
| `animate`（默认开） | 微文字行 → 标题 → 说明依次晚 100ms，从左 8px 淡入 300ms |
| 返回禁用 | 深灰底换成 `--ef-disabled`、字换 `--ef-on-disabled`，斜纹去掉 |

面包屑、返回与行动区不参与入场：能点的元素位置不动，才好点。

## 键盘与无障碍

- 页头是 `<header>`，标题按 `level` 输出 `h1`–`h3`；一页只应有一个 `h1`。
- 返回是纯图标按钮，必须有 `label`（建议写成"返回档案"）；链接态用 `Enter` 跳转，按钮态 `Enter` / `Space` 触发。
- 禁用链接去掉 `href`，不再进入 `Tab` 序列；禁用按钮保留 `disabled`，同样跳过。
- 面包屑是原生链接列表，页签、统计块放在默认插槽，键盘顺序按 DOM 顺序：面包屑 → 返回 → 行动区 → 默认插槽。

## 设计说明

- **按自身宽度响应**：页头是容器查询的容器。行动区放不下时整块折到标题下面，标题至少保留 16rem，不会挤成一个字一行。
- **入场只动文字**：微文字行、标题、说明依次晚 100ms 从左 8px 淡入；面包屑、返回、行动区是能点的，不参与移动动画。
- **返回不随主题翻转**：深灰斜纹块和 `back` 按钮是同一块，压在浅色和深色页面上都稳。
- 无障碍：页头是 `<header>`，标题按 `level` 输出 `h1`–`h3`；返回是图标按钮，必须有 `label`。
- **几何。** 主区上下间距 4px；标题组与行动区间距 24px，折行后行距 16px；页头自身不设左右内边距，由页面容器给；`divider` 下留 24px。
- **动效。** 入场 `--duration-base`（300ms）+ `--ease-exit`，只做 `translateX` 与 `opacity`，每行错开 100ms；`sticky` 或 `animate=false` 时不播。
- **令牌。** 标题 `--ef-ink`、说明 `--ef-ink-secondary`、微文字行 `--font-tech` + `--text-xs`；返回块用 `--ef-control`，有意不随主题翻转；吸顶底 `--ef-surface`，层级 `--z-float`。

## 相关

- [面包屑](/components/breadcrumb)：放在 `#breadcrumb` 里，说明这一页在层级中的位置。
- [页签](/components/tabs)：放在默认插槽，和页头共用同一块横向空间。
- [返回顶部](/components/back-to-top)：长页面里与吸顶页头配合，滚动后把用户送回开头。
