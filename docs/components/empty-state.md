---
title: 空状态 EmptyState
description: 没有内容时的占位：取景角 + 准星图形、标题、描述与一个行动；虚线描边与标题层级可调。
---

# 空状态 EmptyState

没有内容时的占位：说清楚**为什么为空**、**接下来能做什么**，不要用大幅插画把空白填满。

## 基础

默认为虚线描边、取景角 + 准星的图形；标题默认 `<h3>`，可用 `level` 调整层级。图形与标题之间留 16px，描述限制在 40 个字符宽。

<Demo label="基础">
    <div style="width: 100%;">
        <EfEmptyState
            title="暂无记录"
            description="完成一次荒原侦察后，行动记录会出现在这里。"
        />
    </div>
</Demo>

## 描述与行动

给一个明确的下一步，通常是一个 `action` 按钮。行动区与描述之间留 20px，按钮居中。

<Demo label="带行动">
    <div style="width: 100%;">
        <EfEmptyState
            title="还没有配装方案"
            description="从零开始搭一套，或导入已有的方案文件。"
        >
            <template #action>
                <EfButton variant="action">
                    新建方案
                </EfButton>
            </template>
        </EfEmptyState>
    </div>
</Demo>

## 换掉图形

用 `#icon` 换成自己的图形；不需要图形时传 `:show-icon="false"`，此时只留文字与行动。

<Demo label="自定义图形">
    <div style="display: grid; gap: 16px; width: 100%;">
        <EfEmptyState
            title="权限不足"
            description="当前账号没有查看该档案的权限。"
            :bordered="false"
        >
            <template #icon>
                <span style="font-family: var(--font-tech); font-size: 32px; line-height: 1;">LOCKED</span>
            </template>
        </EfEmptyState>
        <EfEmptyState
            title="筛选结果为空"
            description="试试放宽条件，或清空筛选。"
            :show-icon="false"
        />
    </div>
</Demo>

## 放在面板里

空状态自己带虚线边框，放进已经描边的面板时关掉 `bordered`，否则会出现两层框。这一例还用默认插槽补了一行说明。

<Demo label="面板内嵌">
    <div class="es-panel">
        <div class="es-panel__head">
            行动记录
        </div>
        <EfEmptyState
            title="本周还没有记录"
            description="记录会在小队回传后自动写入。"
            :bordered="false"
            :level="4"
        >
            <p class="es-panel__hint">
                也可以手动导入上一周的存档。
            </p>
            <template #action>
                <EfButton
                    variant="control"
                    size="sm"
                >
                    导入存档
                </EfButton>
            </template>
        </EfEmptyState>
    </div>
</Demo>

## 紧凑一行

列表、下拉、表格里塞不下 56px 的图形：关掉描边与图形，标题用 `level="5"`，只保留一句现状和一句下一步。

<Demo label="紧凑">
    <div class="es-compact">
        <EfEmptyState
            title="没有匹配的终端"
            description="清空搜索词，或换一个区域再试。"
            :bordered="false"
            :show-icon="false"
            :animate="false"
            :level="5"
        />
    </div>
</Demo>

## 用法

```vue
<script setup lang="ts">
import { EfButton, EfEmptyState } from "endfield-vue";
</script>

<template>
    <EfEmptyState
        title="还没有配装方案"
        description="从零开始搭一套，或导入已有的方案文件。"
    >
        <template #action>
            <EfButton variant="action">新建方案</EfButton>
        </template>
    </EfEmptyState>
</template>
```

## API

### Props

| 属性 | 类型 | 默认值 | 说明 |
| --- | --- | --- | --- |
| `title` | `string` | — | 一句话说明现状，也可用 `#title` 插槽 |
| `description` | `string` | — | 原因或下一步，也可用 `#description` 插槽 |
| `bordered` | `boolean` | `true` | 1px 虚线描边 |
| `level` | `2 \| 3 \| 4 \| 5 \| 6` | `3` | 标题层级，渲染成对应的 `<h2>` – `<h6>` |
| `animate` | `boolean` | `true` | 挂上时淡入一次 |
| `showIcon` | `boolean` | `true` | 是否显示图形（默认取景角 + 准星） |

### Emits

无。

### Slots

| 插槽 | 说明 |
| --- | --- |
| `icon` | 替换默认的取景角 + 准星图形；`showIcon` 为 `false` 时不渲染 |
| `title` | 标题，优先于 `title` 属性 |
| `description` | 描述，优先于 `description` 属性；有插槽就渲染这一段 |
| `default` | 描述与行动之间的补充内容 |
| `action` | 底部行动，通常是一个按钮；不传就没有这一段 |

## 状态与层级

| 状态 | 表现 |
| --- | --- |
| 默认挂载 | 整块淡入一次（`--duration-base`、`--ease-exit`），不加位移 |
| `animate=false` | 直接出现，适合列表里反复出现的空态 |
| `bordered=true` | 1px 虚线 `--ef-line-strong`；放进已描边的面板时改 `false` |
| 只有标题 | 不渲染描述与行动，垂直方向仍保留 40px / 24px 内边距 |
| 只有描述 | 描述在标题下 4px，最大宽 40ch |
| 图形换掉 | `#icon` 里的内容自己控制尺寸；默认图形是 56×56 的 48 网格 |

## 无障碍

- 图形容器 `aria-hidden="true"`，读屏只听到标题、描述与行动按钮。
- 标题是真实标题元素，`level` 要跟页面大纲走：页面级空态用 `2`，面板里用 `4` / `5`，不要为了字号跳级。
- 行动区里只放一两个可聚焦元素；空态本身不抢焦点。
- "空"不是错误：不要用 `role="alert"`，也不要自动把焦点移进来。

## 设计说明

- **图形承担"未获得"的语义**：取景角与准星沿用图鉴里未获得物品的符号，不需要额外插画。
- **文案优先**：标题说现状，描述说原因或下一步；两者都短，避免空状态变成一段说明文。
- **虚实**：虚线描边表示"这里本该有内容"，放在实线面板里时关掉描边，只留居中内容。
- **几何**：上下内边距 40px、左右 24px；图形 56px、距标题 16px；标题 `--text-base`、字重 500；描述 `--text-sm`、`--ef-ink-secondary`；行动区上边距 20px。
- **动效**：只有一次淡入，没有缩放或上浮——空态不该比内容更热闹。

## 相关

- [表格 Table](/components/table)：表体没有数据时，把空态放进表格容器里。
- [列表 List](/components/list)：列表为空时用空态替掉行。
- [加载页 Loader](/components/loader)：数据还在路上时用加载态，不要先给一个空态再换掉。

<style scoped>
.es-panel {
    width: 100%;
    max-width: 480px;
    border: 1px solid var(--ef-line);
    background-color: var(--ef-surface-raised);
}

.es-panel__head {
    padding: 10px 16px;
    color: var(--ef-ink-secondary);
    font-family: var(--font-tech);
    font-size: var(--text-xs);
    letter-spacing: var(--tracking-label);
    background-color: var(--ef-surface-muted);
    border-bottom: 1px solid var(--ef-line);
}

.es-panel__hint {
    margin: 12px 0 0;
    color: var(--ef-ink-tertiary);
    font-size: var(--text-sm);
}

.es-compact {
    width: 100%;
    max-width: 360px;
    border: 1px solid var(--ef-line);
    background-color: var(--ef-surface-raised);
}
</style>
