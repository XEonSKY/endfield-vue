---
title: 面板 Panel
description: 围住一组信息的容器：直角、底色只比页面差一档、没有阴影，带标题带与属性行两种组合
---

# 面板 Panel

围住一组信息的容器：直角、底色只比页面差一档、没有阴影。标题带 + 内容区 / 属性行列表两种常见组合。

## 基本面板

`band` 标题带是反转的横带 + 左端短竖条（默认）：它把整条换成反色主题，里面的按钮、标签、焦点环都按带子的底色取值。

下面是默认的 `band`：32px 高的墨色横带，左端一条 4px 的行动色短竖条，内容区四周 16px 内边距。

<Demo label="标题带与内容">
    <EfPanel class="pn-panel">
        <EfPanelHeader>
            机组状态
        </EfPanelHeader>
        <EfPanelBody>
            三号机组的输出稳定在 1.2 MW，冷却回路压力正常。
        </EfPanelBody>
    </EfPanel>
</Demo>

## 属性行列表

`line` 标题带更轻；属性行用 `EfPanelRows` + `EfPanelRow`，名称左对齐、值右对齐并等宽加粗。

`line` 是 40px 高、只带一条底线的标题；行之间一条细线，最后一行不带线。标题右侧的 `#extra` 放了一个 `LIVE` 微标。

<Demo label="line 标题带与属性行">
    <EfPanel class="pn-panel">
        <EfPanelHeader
            variant="line"
            :level="3"
        >
            遥测读数
            <template #extra>
                <span class="pn-meta">LIVE</span>
            </template>
        </EfPanelHeader>
        <EfPanelRows>
            <EfPanelRow label="输出功率">
                1.2 MW
            </EfPanelRow>
            <EfPanelRow label="回路压力">
                0.84 MPa
            </EfPanelRow>
            <EfPanelRow label="冷却液">
                62%
            </EfPanelRow>
        </EfPanelRows>
    </EfPanel>
</Demo>

## 去掉描边

`bordered=false` 只靠底色差分层；不要面板套面板。

关掉描边后，面板与页面之间只剩一档底色差，适合已经压在另一块同色区域里的情况。

<Demo label="去掉描边">
    <EfPanel :bordered="false" class="pn-panel">
        <EfPanelHeader variant="line">
            无描边
        </EfPanelHeader>
        <EfPanelBody>
            适合已经压在一块更大的同色区域里的情况。
        </EfPanelBody>
    </EfPanel>
</Demo>

## 标题带里的控件

`band` 会给整条挂 `data-theme="inverse"`，所以带子里的按钮、标签、焦点环自动换到反色主题，不用另写一套颜色。

<Demo label="标题带里的控件">
    <EfPanel class="pn-panel">
        <EfPanelHeader>
            机组状态
            <template #extra>
                <EfTag
                    variant="muted"
                    size="sm"
                >
                    在线
                </EfTag>
                <EfButton
                    size="sm"
                    variant="light"
                >
                    刷新
                </EfButton>
            </template>
        </EfPanelHeader>
        <EfPanelBody>
            三号机组输出稳定，冷却回路压力正常。带子里的控件按反色主题取值。
        </EfPanelBody>
    </EfPanel>
</Demo>

## 长属性名与空值

属性名换行时值仍贴右；没有值时写一个破折号占位，不要让右列塌成空白，扫读时两列才对得齐。

<Demo label="长属性名与空值">
    <EfPanel class="pn-panel">
        <EfPanelHeader
            variant="line"
            :level="4"
        >
            档案字段
        </EfPanelHeader>
        <EfPanelRows>
            <EfPanelRow label="编号">
                EF-2041-008
            </EfPanelRow>
            <EfPanelRow label="一个很长很长、需要换行的属性名，用来检查两列是否还对得齐">
                0.84 MPa
            </EfPanelRow>
            <EfPanelRow label="备注">
                <span style="color: var(--ef-ink-tertiary);">—</span>
            </EfPanelRow>
        </EfPanelRows>
    </EfPanel>
</Demo>

## 用法

```vue
<script setup lang="ts">
import {
    EfPanel,
    EfPanelBody,
    EfPanelHeader,
    EfPanelRow,
    EfPanelRows
} from "endfield-vue";
</script>

<template>
    <EfPanel>
        <EfPanelHeader>
            遥测读数
            <template #extra>
                <span>LIVE</span>
            </template>
        </EfPanelHeader>
        <EfPanelRows>
            <EfPanelRow label="输出功率">1.2 MW</EfPanelRow>
            <EfPanelRow label="回路压力">0.84 MPa</EfPanelRow>
        </EfPanelRows>
    </EfPanel>
</template>
```

## API

### EfPanel

| 属性 | 类型 | 默认值 | 说明 |
| --- | --- | --- | --- |
| `bordered` | `boolean` | `true` | 1px 描边；关掉后只靠底色差分层 |

| 插槽 | 说明 |
| --- | --- |
| `default` | 面板内容，通常放标题带与内容区 |

### EfPanelHeader

| 属性 | 类型 | 默认值 | 说明 |
| --- | --- | --- | --- |
| `variant` | `'band' \| 'line'` | `'band'` | 反转横带 + 左端短竖条，或只有一条细线 |
| `level` | `2 \| 3 \| 4 \| 5 \| 6` | `3` | 标题层级 |

| 插槽 | 说明 |
| --- | --- |
| `default` | 标题 |
| `extra` | 标题右侧的计数或一个小操作 |

### EfPanelBody

| 插槽 | 说明 |
| --- | --- |
| `default` | 内容，四周 16px 内边距 |

### EfPanelRows

渲染成 `<dl>`，没有 props。

| 插槽 | 说明 |
| --- | --- |
| `default` | 只放 `EfPanelRow` |

### EfPanelRow

| 属性 | 类型 | 默认值 | 说明 |
| --- | --- | --- | --- |
| `label` | `string` | 必填 | 属性名，左对齐 |

| 插槽 | 说明 |
| --- | --- |
| `default` | 属性值，右对齐、等宽、加粗 |

### Emits

各组件都没有自定义事件。

## 构成

| 组件 | 渲染成 | 职责 |
| --- | --- | --- |
| `EfPanel` | `<div>` | 底色与 1px 描边，不带内边距 |
| `EfPanelHeader` | `<div>` + 标题 `h*` | `band` 反转横带或 `line` 细线标题；右侧 `#extra` 放计数或小操作 |
| `EfPanelBody` | `<div>` | 四周 16px 内边距 |
| `EfPanelRows` | `<dl>` | 属性行容器，只放 `EfPanelRow` |
| `EfPanelRow` | `<div>` + `<dt>` / `<dd>` | 名称左、值右；行间细线，末行不带 |

## 标题带对照

| `variant` | 高度 | 画法 | 适合 |
| --- | --- | --- | --- |
| `band` | 32px | 反转底 + 左端 4px 行动色竖条 | 一屏里的主要面板，标题需要"压住"内容 |
| `line` | 40px | 只有一条底线，无底色 | 次级面板、密集排布的属性块 |

同一个界面里选一种；`band` 用多了整页会变成一条条黑带。

## 状态与交互

- 面板本身不可交互，没有 hover / active / focus / disabled 状态。
- 里面的控件各自保留状态；`band` 里的焦点环会自动换成适合反色底的取值。
- `bordered=false` 只影响描边，行与标题带的细线仍然保留。

## 无障碍

- 属性行用的是原生 `<dl>` / `<dt>` / `<dd>`，读屏按"术语 — 描述"成对朗读，不需要额外 `role`。
- 标题按 `level` 输出 `h2`–`h6`，默认 `h3`；面板标题的层级要跟页面大纲一致，不要为了字号随意跳级。
- 面板没有可访问名称：需要命名的分组用 `fieldset` / `section` + 标题，或给 `aria-label`。

## 设计说明

- **分层。** 面板底色是 `--ef-surface-raised`，只比页面差一档；描边 1px `--ef-line`；没有阴影——阴影只留给浮层。
- **反转标题带。** `band` 在根节点上放 `data-theme="inverse"`，整条变成局部反转主题：亮色页面上是墨底黄条，暗色页面上是近白底深黄条。所以里面的控件不用另写一套颜色。
- **行。** 每条上下 10px、行间 1px 细线，最后一行不带线；值用 `--font-tech` + 等宽数字，扫读时数位能对齐。
- **用量。** 不要面板套面板；面板里需要更强的主次时用标题带变体，而不是加边框。
- **几何。** 直角，无圆角；`band` 32px 高、`line` 40px 高，标题左右 16px；内容区与属性行左右 16px；属性行上下 10px。
- **令牌。** 面板 `--ef-surface-raised`、描边 `--ef-line`；`band` 底色 `--ef-surface`、短竖条 `--ef-accent-ink`；值用 `--font-tech` 与 `tabular-nums`，字重 700。
- **没有阴影。** 阴影只留给浮层；面板靠底色差与 1px 线分层。

## 相关

- [数据行](/components/data-row)：属性行的另一种排布，适合图标 + 主次两行的紧凑列表。
- [列表](/components/list)：行数多、需要点击时用列表，不要给属性行加交互。
- [统计块](/components/stat)：面板里要突出一个数时，把 `EfStat` 放进内容区，而不是再加一层标题带。

<style scoped>
.pn-panel {
    width: 380px;
    max-width: 100%;
}

.pn-meta {
    color: var(--ef-ink-tertiary);
    font-family: var(--font-tech);
    font-size: var(--text-micro);
    letter-spacing: var(--tracking-label);
}
</style>
