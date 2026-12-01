---
title: 标签 Tag
description: 直角小签，承载媒体类型、活动分类、日期与名值对；六种变体、两档尺寸、可选关闭按钮与角标。
---

# 标签 Tag

直角、单行、不换行的小标签，用来标记归档性的、不会变的信息；名值对用 `TagPair` 紧贴成一组。

<script setup lang="ts">
import { ref } from "vue";

const tags = ref(["PV", "OST", "档案"]);

function remove(tag: string) {
    tags.value = tags.value.filter((item) => item !== tag);
}
</script>

## 六种变体

`solid` 是深灰底的默认签，`outline` 是白底细边、适合压在浅色块上，`inverse` 是墨底反白、最重；`muted` 是浅灰底的次要信息；`accent` 是黄底状态签，`gain` 是荧光黄绿增益签，后两者是"填充 + 墨字"的角色色，不随主题翻转。

<Demo label="变体对照">
    <EfTag variant="solid">PV</EfTag>
    <EfTag variant="outline">限时活动</EfTag>
    <EfTag variant="inverse">档案</EfTag>
    <EfTag variant="muted">已归档</EfTag>
    <EfTag variant="accent">NEW</EfTag>
    <EfTag variant="gain" numeric>+6%</EfTag>
</Demo>

## 尺寸、等宽数字与角标

两档高度 20 / 28px。`numeric` 换成等宽粗体，日期与编号上下叠放时能对齐；`marked` 在左上角加一个直角三角形，标出一组里需要留意的那个。

<Demo label="尺寸、数字与角标">
    <EfTag
        size="sm"
        variant="outline"
    >sm</EfTag>
    <EfTag
        size="md"
        variant="outline"
    >md</EfTag>
    <EfTag
        variant="inverse"
        numeric
    >10.08</EfTag>
    <EfTag
        variant="inverse"
        numeric
        marked
    >10.21</EfTag>
</Demo>

## 可关闭

`closable` 在右侧补一个原生按钮，读屏名称默认"移除"。点关闭只发 `close`，组件不持有列表，是否真的移除由调用方决定；事件已阻止冒泡，不会顺带触发外层卡片。

<Demo label="可关闭：点 × 移除">
    <EfTag
        v-for="tag in tags"
        :key="tag"
        closable
        variant="muted"
        @close="remove(tag)"
    >{{ tag }}</EfTag>
    <EfTag
        v-if="tags.length === 0"
        variant="outline"
    >全部移除，刷新页面可重来</EfTag>
</Demo>

## 名值对

`TagPair` 的两半紧贴、中间没有缝也没有分隔线；多组之间由使用方负责间距。`emphasis` 只把"名"换成黄底，值始终是浅灰底的次要信息。

<Demo label="名值对">
    <div style="display: flex; flex-wrap: wrap; gap: 8px;">
        <EfTagPair
            name="所属"
            value="第七勘探队"
        />
        <EfTagPair
            name="职能"
            value="地质测绘"
        />
        <EfTagPair
            name="记录员"
            value="示例姓名"
            emphasis
        />
        <EfTagPair
            size="sm"
            name="所属"
            value="第七勘探队"
        />
    </div>
</Demo>

## 一组日期

冒号、角标与等宽数字配合，做一排"可比较"的日期：只有需要留意的那个加 `marked`。一屏不要超过两处，多了角标就失去重点。

<Demo label="日期组：标出异常那一个">
    <div style="display: flex; flex-wrap: wrap; gap: 6px; align-items: center;">
        <EfTag
            variant="muted"
            numeric
        >10.06</EfTag>
        <EfTag
            variant="muted"
            numeric
        >10.08</EfTag>
        <EfTag
            variant="inverse"
            numeric
        >10.14</EfTag>
        <EfTag
            variant="inverse"
            numeric
            marked
        >10.21</EfTag>
        <span style="font-size: var(--text-xs); color: var(--ef-ink-tertiary);">
            10.21 的读数超出阈值
        </span>
    </div>
</Demo>

## 在标题行里组合

标签常跟在标题后面说明状态。标题是主体，标签只是补充；同一行里不要再堆三个以上，否则读起来像一串编号。

<Demo label="标题 + 状态签 + 名值对">
    <div style="display: flex; flex-direction: column; gap: 10px; width: 100%;">
        <div style="display: flex; flex-wrap: wrap; align-items: center; gap: 8px;">
            <strong style="font-size: var(--text-lg);">荒原站 03 号机组</strong>
            <EfTag variant="accent">检修中</EfTag>
            <EfTag variant="outline">A 级</EfTag>
        </div>
        <div style="display: flex; flex-wrap: wrap; gap: 8px;">
            <EfTagPair
                name="负责人"
                value="第七勘探队"
                size="sm"
            />
            <EfTagPair
                name="上次校准"
                value="11.28"
                size="sm"
            />
        </div>
    </div>
</Demo>

## 用法

```vue
<script setup lang="ts">
import { ref } from "vue";

const tags = ref(["PV", "OST", "档案"]);
function remove(tag: string) {
    tags.value = tags.value.filter((item) => item !== tag);
}
</script>

<template>
    <EfTag variant="accent">NEW</EfTag>
    <EfTag
        variant="inverse"
        numeric
    >2026.10.08</EfTag>
    <EfTag
        v-for="tag in tags"
        :key="tag"
        closable
        @close="remove(tag)"
    >{{ tag }}</EfTag>

    <EfTagPair
        name="阵营"
        value="终末地工业"
        emphasis
    />
</template>
```

## API

### Props（EfTag）

| 属性 | 类型 | 默认值 | 说明 |
| --- | --- | --- | --- |
| variant | `"solid" \| "outline" \| "inverse" \| "muted" \| "accent" \| "gain"` | `"solid"` | 视觉变体 |
| size | `"sm" \| "md"` | `"md"` | 20 / 28px 高 |
| numeric | `boolean` | `false` | 等宽数字加粗，用于日期与编号 |
| marked | `boolean` | `false` | 左上角加一个小三角 |
| closable | `boolean` | `false` | 显示移除按钮 |
| closeLabel | `string` | `"移除"` | 移除按钮的可访问名称 |

### Emits（EfTag）

| 事件 | 参数 | 说明 |
| --- | --- | --- |
| close | `MouseEvent` | 点击移除按钮；已阻止冒泡，不会触发外层点击 |

### Slots（EfTag）

| 插槽 | 说明 |
| --- | --- |
| default | 标签文字 |

### Props（EfTagPair）

| 属性 | 类型 | 默认值 | 说明 |
| --- | --- | --- | --- |
| name | `string` | — | 属性名；也可用 `#name` 插槽 |
| value | `string` | — | 属性值；也可用 `#value` 插槽 |
| emphasis | `boolean` | `false` | "名"换成黄底 |
| size | `"sm" \| "md"` | `"md"` | 与 Tag 一致 |

### Slots（EfTagPair）

| 插槽 | 说明 |
| --- | --- |
| name | 覆盖属性名内容（可放图标或富文本） |
| value | 覆盖属性值内容 |

`class` 与 `style` 落在最外层 `<span>` 上；`EfTag` 没有额外的属性透传约定，可访问名称来自内部的移除按钮或外层上下文。

## 状态与交互

| 状态 | 表现 |
| --- | --- |
| 默认 | 单行不换行；文字过长时由外层容器负责截断，组件本身不裁切 |
| hover（关闭钮） | 底色叠 18% 的 `currentColor`，在深色签上也有可见的反馈 |
| active | 不单独做按下样式；点击关闭立即发出事件 |
| focus-visible（关闭钮） | 2px `--ef-focus` 环，offset 1px |
| disabled | 不提供；标签是静态信息，需要禁用请换成按钮或直接不渲染 |
| marked | 左上角 6 × 6px 的直角三角形，用 `--color-alert` |
| closable | 右侧出现 16px（sm 14px）的按钮，与文字间距 4px；标签右内边距相应收窄 |
| 高对比模式 | 每个签补一圈 `CanvasText` 线，角标改 `Highlight`，否则底色被系统换掉后彼此分不开 |

键盘：

- `Tab` / `Shift+Tab`：只在可关闭的标签的关闭钮之间移动；静态标签不进 Tab 顺序。
- `Enter` / `Space`：激活关闭钮（原生按钮），随后由调用方移除标签。
- 标签本身不接收焦点，也没有 hover 展开、点击选中这类交互。

## 无障碍

- 标签渲染成 `<span>`，文字会被读屏正常读出，不额外加 `role`；它不是按钮，也不是列表项。
- 关闭钮是原生 `<button type="button">`，用 `aria-label` 命名（默认"移除"）；一组可关闭标签在同一个容器里时，建议把 `closeLabel` 写成"移除 PV"这种带内容的名称，避免读屏听到一串"移除"。
- 关闭钮里的 × 图标 `aria-hidden`，名称只来自 `aria-label`。
- `marked` 的角标是纯视觉，不携带必须知道的信息；"这一项异常"要写进文字或邻近说明里。
- 名值对两半是两个独立标签，读屏会依次读"所属""第七勘探队"，语序自然；不要用 `aria-label` 把两半合成一句，否则会覆盖可见文字。

## 设计说明

- **直角表示"归档"**：标签不做圆角，只有 2px 的微圆角（`solid`）或完全直角；胶囊留给筛选与资源。
- **颜色有分工**：`accent` 是状态签，`gain` 是增益签；两者都不跟随主题翻转，因为它们是"填充 + 墨字"的角色色。
- **几何**：md 高 28px、内边距 `0 10px`、字号 14px；sm 高 20px、内边距 `0 6px`、字号 12px；可关闭时右内边距收到 4px（sm 2px），按钮 16px。
- **名值对**：两半同为直角、直接贴合，不画分隔线；多组之间至少留 8px，否则会读成一组。
- **角标**：6 × 6px 的三角用 `clip-path` 切出，不占布局；一屏不超过两处。
- **令牌**：`--ef-control`、`--ef-on-control`、`--ef-surface`、`--ef-surface-sunken`、`--ef-surface-inverse`、`--ef-ink-inverse`、`--ef-action`、`--ef-on-action`、`--color-gain`、`--color-neutral-900`、`--color-alert`、`--radius-xs`、`--font-tech`。
- **配色与圆角**：六种变体各有固定配色，圆角只有 2px 与直角两种；名值对两半直接贴合。

## 相关

- [徽标 Badge](/components/badge)：需要叠在图标或头像上的计数小点时用它，Tag 是带文字的独立签。
- [标签输入 TagInput](/components/tag-input)：标签需要用户自己增删时用它，Tag 只是展示。
- [芯片 Chip](/components/chip)：可筛选、可切换的胶囊用 Chip，直角 Tag 表示"归档、不变"。
