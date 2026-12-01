---
title: 表格 Table
description: 语义化表格：反转标题带、行高两档、排序、选中、行展开、冻结首列与吸顶表头；整行不可点。
---

<script setup>
import { computed, ref } from "vue";

const rows = [
    { id: "TR-2041", count: 12, route: "北段管廊", state: "在途" },
    { id: "TR-2042", count: 4, route: "荒原站", state: "待装车" },
    { id: "TR-2043", count: 28, route: "第七区", state: "已签收" }
];

const direction = ref("ascending");
const sorted = computed(() => {
    const list = [...rows];
    list.sort((a, b) => (direction.value === "ascending" ? a.count - b.count : b.count - a.count));
    return list;
});

const selected = ref("TR-2042");
const detailOpen = ref(false);
const wideRows = Array.from({ length: 7 }, (_, index) => ({
    id: `TR-30${index + 1}`,
    route: ["北段管廊", "荒原站", "第七区", "遗迹带"][index % 4],
    count: 6 + index * 3,
    weight: 1.2 + index * 0.4,
    crew: 2 + (index % 4),
    state: ["在途", "待装车", "已签收", "异常"][index % 4],
    eta: `12-0${index + 1} 18:40`
}));
</script>

# 表格 Table

原生 `<table>` 套上终末地的画法：表头是一条反转标题带，行间只有 1px 横线，数字右对齐。

## 基本表格

表头默认是 `band`：反转的标题带，和面板的标题带同一个样子。行高有 `sm` 36px 与 `md` 44px 两档；数字列用 `numeric`，自动右对齐并换成等宽字体。

<Demo label="反转标题带">
    <EfTable
        label="运输批次"
        style="width: 100%;"
    >
        <EfTableHead>
            <EfTableRow>
                <EfTableHeaderCell>批次</EfTableHeaderCell>
                <EfTableHeaderCell>路线</EfTableHeaderCell>
                <EfTableHeaderCell numeric>件数</EfTableHeaderCell>
                <EfTableHeaderCell align="end">状态</EfTableHeaderCell>
            </EfTableRow>
        </EfTableHead>
        <EfTableBody>
            <EfTableRow
                v-for="row in rows"
                :key="row.id"
            >
                <EfTableCell rowHeader>{{ row.id }}</EfTableCell>
                <EfTableCell>{{ row.route }}</EfTableCell>
                <EfTableCell numeric>{{ row.count }}</EfTableCell>
                <EfTableCell align="end">{{ row.state }}</EfTableCell>
            </EfTableRow>
        </EfTableBody>
    </EfTable>
</Demo>

## 排序与选中

传了 `@sort` 的列，列名变成铺满整格的按钮，右侧一个小三角；`sort` 只写在当前排序的那一列上，输出到 `aria-sort`。选中行是浅灰底 + 左缘黄条。

<Demo label="排序与选中行">
    <EfTable
        label="运输批次（可排序）"
        size="sm"
        style="width: 100%;"
    >
        <EfTableHead>
            <EfTableRow>
                <EfTableHeaderCell>批次</EfTableHeaderCell>
                <EfTableHeaderCell>路线</EfTableHeaderCell>
                <EfTableHeaderCell
                    numeric
                    :sort="direction"
                    @sort="direction = $event"
                >件数</EfTableHeaderCell>
            </EfTableRow>
        </EfTableHead>
        <EfTableBody>
            <EfTableRow
                v-for="row in sorted"
                :key="row.id"
                :selected="selected === row.id"
            >
                <EfTableCell rowHeader>{{ row.id }}</EfTableCell>
                <EfTableCell>{{ row.route }}</EfTableCell>
                <EfTableCell numeric>{{ row.count }}</EfTableCell>
            </EfTableRow>
        </EfTableBody>
    </EfTable>
</Demo>

## 行展开

给 `EfTableRow` 一个 `#detail` 插槽，这一行就能展开；展开钮 `EfTableExpander` 由使用方放进某一格。明细按高度长出来，横向滚动时不跟着滚走。

<Demo label="展开明细">
    <EfTable
        label="装车清单"
        style="width: 100%;"
    >
        <EfTableHead>
            <EfTableRow>
                <EfTableHeaderCell>批次</EfTableHeaderCell>
                <EfTableHeaderCell numeric>件数</EfTableHeaderCell>
                <EfTableHeaderCell align="end">操作</EfTableHeaderCell>
            </EfTableRow>
        </EfTableHead>
        <EfTableBody>
            <EfTableRow
                v-model:expanded="detailOpen"
                :selected="detailOpen"
            >
                <EfTableCell rowHeader>
                    <span style="display: inline-flex; align-items: center; gap: 8px;">
                        <EfTableExpander aria-label="TR-2041 的明细" />
                        TR-2041
                    </span>
                </EfTableCell>
                <EfTableCell numeric>12</EfTableCell>
                <EfTableCell align="end">
                    <EfButton
                        variant="text"
                        size="sm"
                    >
                        改派
                    </EfButton>
                </EfTableCell>
                <template #detail>
                    <div style="display: grid; gap: 4px;">
                        <span>装载：低温样本箱 × 3</span>
                        <span>目的地：荒原站 / 03 号机库</span>
                        <span>预计到达：11 月 30 日 18:40</span>
                    </div>
                </template>
            </EfTableRow>
            <EfTableRow>
                <EfTableCell rowHeader>TR-2042</EfTableCell>
                <EfTableCell numeric>4</EfTableCell>
                <EfTableCell align="end">待装车</EfTableCell>
            </EfTableRow>
        </EfTableBody>
    </EfTable>
</Demo>

## 浅表头、冻结首列与隔行线

`header-variant="muted"` 换成浅灰表头，用在页面已经有很多深色块的时候；`sticky-first-column` 在横向滚动时把第一列钉在左缘，`ruled` 每隔五行加重一条线。列多时把容器宽度收窄，表格自己横向滚动。

<Demo label="宽表：冻结首列与隔行线">
    <EfTable
        label="批次明细（宽表）"
        header-variant="muted"
        sticky-first-column
        ruled
        size="sm"
        style="width: 100%; max-width: 100%;"
    >
        <EfTableHead>
            <EfTableRow>
                <EfTableHeaderCell>批次</EfTableHeaderCell>
                <EfTableHeaderCell>路线</EfTableHeaderCell>
                <EfTableHeaderCell numeric>件数</EfTableHeaderCell>
                <EfTableHeaderCell numeric>重量（t）</EfTableHeaderCell>
                <EfTableHeaderCell numeric>押运人数</EfTableHeaderCell>
                <EfTableHeaderCell align="end">状态</EfTableHeaderCell>
                <EfTableHeaderCell align="end">预计到达</EfTableHeaderCell>
            </EfTableRow>
        </EfTableHead>
        <EfTableBody>
            <EfTableRow
                v-for="row in wideRows"
                :key="row.id"
            >
                <EfTableCell rowHeader>{{ row.id }}</EfTableCell>
                <EfTableCell>{{ row.route }}</EfTableCell>
                <EfTableCell numeric>{{ row.count }}</EfTableCell>
                <EfTableCell numeric>{{ row.weight.toFixed(1) }}</EfTableCell>
                <EfTableCell numeric>{{ row.crew }}</EfTableCell>
                <EfTableCell align="end">{{ row.state }}</EfTableCell>
                <EfTableCell align="end">{{ row.eta }}</EfTableCell>
            </EfTableRow>
        </EfTableBody>
    </EfTable>
</Demo>

## 行内操作

`reveal` 把这一格的操作藏起来，鼠标悬停或键盘焦点进入这一行时显示；没有鼠标的设备上它始终可见，不会丢操作。整行仍然不可点，两个按钮各自是独立的点击目标。

<Demo label="行内操作：悬停显示">
    <EfTable
        label="可操作的批次"
        style="width: 100%;"
    >
        <EfTableHead>
            <EfTableRow>
                <EfTableHeaderCell>批次</EfTableHeaderCell>
                <EfTableHeaderCell numeric>件数</EfTableHeaderCell>
                <EfTableHeaderCell align="end">操作</EfTableHeaderCell>
            </EfTableRow>
        </EfTableHead>
        <EfTableBody>
            <EfTableRow
                v-for="row in rows"
                :key="row.id"
            >
                <EfTableCell rowHeader>{{ row.id }}</EfTableCell>
                <EfTableCell numeric>{{ row.count }}</EfTableCell>
                <EfTableCell
                    align="end"
                    reveal
                >
                    <EfButton
                        variant="text"
                        size="sm"
                    >
                        查看
                    </EfButton>
                    <EfButton
                        variant="text"
                        size="sm"
                    >
                        改派
                    </EfButton>
                </EfTableCell>
            </EfTableRow>
        </EfTableBody>
    </EfTable>
</Demo>

## 空态

没有数据时给一行通栏说明，不要留一张只有表头的空表。说明占满所有列（用原生 `colspan` 透传），语气克制，告诉用户为什么空、下一步能做什么。

<Demo label="空态：通栏说明">
    <EfTable
        label="空的批次表"
        header-variant="muted"
        style="width: 100%;"
    >
        <EfTableHead>
            <EfTableRow>
                <EfTableHeaderCell>批次</EfTableHeaderCell>
                <EfTableHeaderCell numeric>件数</EfTableHeaderCell>
                <EfTableHeaderCell align="end">状态</EfTableHeaderCell>
            </EfTableRow>
        </EfTableHead>
        <EfTableBody>
            <EfTableRow>
                <EfTableCell colspan="3">
                    <span style="display: block; padding: 16px 0; text-align: center; color: var(--ef-ink-tertiary);">
                        当前筛选条件下没有批次。
                    </span>
                </EfTableCell>
            </EfTableRow>
        </EfTableBody>
    </EfTable>
</Demo>

## 用法

```vue
<script setup lang="ts">
import { ref } from "vue";
import {
    EfTable, EfTableBody, EfTableCell, EfTableExpander,
    EfTableHead, EfTableHeaderCell, EfTableRow
} from "endfield-vue";

const direction = ref<"ascending" | "descending">("ascending");
const expanded = ref(false);
</script>

<template>
    <EfTable label="运输批次">
        <EfTableHead>
            <EfTableRow>
                <EfTableHeaderCell>批次</EfTableHeaderCell>
                <EfTableHeaderCell
                    numeric
                    :sort="direction"
                    @sort="direction = $event"
                >件数</EfTableHeaderCell>
            </EfTableRow>
        </EfTableHead>
        <EfTableBody>
            <EfTableRow v-model:expanded="expanded">
                <EfTableCell rowHeader>
                    <EfTableExpander aria-label="TR-2041 的明细" />
                    TR-2041
                </EfTableCell>
                <EfTableCell numeric>12</EfTableCell>
                <template #detail>
                    装载清单……
                </template>
            </EfTableRow>
        </EfTableBody>
    </EfTable>
</template>
```

## API

### Props（EfTable）

| 属性 | 类型 | 默认值 | 说明 |
| --- | --- | --- | --- |
| label | `string` | — | 表格名称（必填）：`<table>` 的 `aria-label`，横向滚动时滚动的那一层也用它 |
| headerVariant | `"band" \| "muted"` | `"band"` | 反转标题带 / 浅灰底墨字 |
| size | `"sm" \| "md"` | `"md"` | 行高 36 / 44px |
| stickyFirstColumn | `boolean` | `false` | 横向滚动时冻结第一列；压在别的底色上时用 `style` 改 `--table-surface` |
| stickyHeader | `boolean` | `false` | 表身在容器里纵向滚动时表头留在上沿 |
| ruled | `boolean` | `false` | 每隔五行加重一条线，帮眼睛数行 |

`class` 与 `style` 落在外层滚动容器上，其余未声明属性透传给内部的 `<table>`。

### Props（EfTableRow）

| 属性 | 类型 | 默认值 | 说明 |
| --- | --- | --- | --- |
| selected | `boolean` | `false` | 选中：浅灰底 + 左缘黄条，输出 `aria-selected` |
| expanded | `boolean` | — | 受控的展开状态，支持 `v-model:expanded` |
| defaultExpanded | `boolean` | `false` | 非受控时一开始是否展开 |

### Props（EfTableHeaderCell / EfTableCell）

| 属性 | 类型 | 默认值 | 说明 |
| --- | --- | --- | --- |
| numeric | `boolean` | `false` | 数字列：右对齐、等宽 |
| align | `"start" \| "center" \| "end"` | 数字时 `"end"`，否则 `"start"` | 对齐 |
| sort | `"ascending" \| "descending" \| null` | `null` | 仅表头：这一列当前的排序方向 |
| sortable | `boolean` | `false` | 仅表头：不绑 `@sort` 时也能让列头变成排序按钮 |
| rowHeader | `boolean` | `false` | 仅单元格：渲染成 `<th scope="row">` |
| reveal | `boolean` | `false` | 仅单元格：行内操作，悬停或聚焦这一行时才显示 |

### Props（EfTableExpander）

| 属性 | 类型 | 默认值 | 说明 |
| --- | --- | --- | --- |
| label | `string` | `"明细"` | 读屏名称；一张表里多个时写清是哪一行 |
| type | `"button" \| "submit" \| "reset"` | `"button"` | 原生按钮类型 |

`EfTableExpander` 也接受原生 `aria-label`，优先级低于 `label`；不在可展开的行里时不渲染。

### Emits

| 组件 | 事件 | 参数 | 说明 |
| --- | --- | --- | --- |
| EfTableHeaderCell | sort | `next: "ascending" \| "descending"` | 点了排序，拿到该换成的方向 |
| EfTableRow | update:expanded | `expanded: boolean` | 配合 `v-model:expanded` |
| EfTableRow | expanded-change | `expanded: boolean` | 展开状态变了，受控与非受控都会发 |
| EfTableExpander | click | `event: MouseEvent` | 点展开钮；`preventDefault` 可阻止切换 |

### Slots

| 组件 | 插槽 | 说明 |
| --- | --- | --- |
| EfTable | default | `EfTableHead` / `EfTableBody` |
| EfTableHead / EfTableBody | default | `EfTableRow` |
| EfTableRow | default | 单元格 |
| EfTableRow | detail | 展开的明细；传了这一行才能展开 |
| EfTableHeaderCell / EfTableCell | default | 内容 |

## 状态与交互

| 状态 | 表现 |
| --- | --- |
| hover（行） | 叠 5% 墨色（仅 `hover: hover` 设备）；冻结列用同一个实色 `--row-bg`，不会透出下面的列 |
| hover（排序钮） | 排序三角从 40% 不透明度提到 100% |
| active | 行本身不做按下态；排序、展开、行内按钮各自跟随自身控件 |
| focus-visible | 排序钮、展开钮、行内按钮都用 `.ef-focus-ring`；滚动容器在真的溢出时才是 `tabindex="0"`，焦点环 offset -2px |
| selected | 浅灰底 `--ef-surface-muted` + 首格 4px `--ef-action` 内阴影，输出 `aria-selected` |
| sort | 三角升起序 -90°、降序 90°，当前列用 `--ef-accent-ink` 并全不透明；`aria-sort` 同步 |
| expanded | 展开钮三角转 90°；明细 `grid-template-rows` 0fr → 1fr，展开 220ms 后卸载 |
| 收起中的明细 | `inert`，点不到、`Tab` 不进去，但保留在 DOM 里等过渡结束 |
| reveal | 默认 `opacity: 0`，行 hover 或 `:focus-within` 时显示；无 hover 能力的设备始终可见 |
| 空态 | 没有专门组件，给一行通栏说明即可；不要留一张只有表头的空表 |
| 溢出 | 只有 `scrollWidth/clientWidth` 真的超出时，容器才成为 `role="region"` + `tabindex="0"` |

键盘：

- `Tab`：依次经过排序按钮、展开钮、行内操作；表格容器溢出时本身也是一个停靠点。
- `Enter` / `Space`：激活排序钮、展开钮或行内按钮（都是原生 `<button>`）。
- 方向键：容器获得焦点且溢出时，浏览器原生滚动表格，组件不额外接管。
- 行本身不可聚焦，也没有"按 Enter 打开详情"的隐式行为；要进详情请用链接。

## 无障碍

- 原生 `<table>` 结构：`<thead>` / `<tbody>` / `<th scope="col">` / `<th scope="row">`，读屏能按行列报读；`rowHeader` 让首格成为行名。
- 表格用 `label` 命名；横向滚动时外层容器是 `role="region"` 并复用同一个名称，读屏用户知道这里可以横向滚动。
- 排序状态写在 `aria-sort` 上（只在当前排序的列），不要只靠三角方向。
- 选中行 `aria-selected="true"`；但选中不等于可交互，行本身没有 `tabindex`。
- 展开钮带 `aria-expanded` 与 `aria-controls`（收起时省略 `controls`），并必须有能区分行的名称，如"TR-2041 的明细"。
- 行内操作在无 hover 设备上始终可见，不会出现"只有鼠标用户能完成任务"。
- 冻结首列只是视觉固定，DOM 顺序不变，读屏仍按正常表格顺序读。

## 设计说明

- **表头是一条反转的标题带**：和面板标题、弹窗标题栏同一个样子。`muted` 是浅表头，用在页面已经有很多深色块的时候。
- **整行不可点**：要进详情把名称写成链接，要勾选在第一列放复选框，要展开用 `EfTableExpander`；行里再有按钮时不会出现"按钮套按钮"。
- **几何**：表头高 32px、内边距 `0 12px`（首尾 16px）；单元格 `36 / 44px` 高、内边距 `4px 12px`；行间只有 1px `--ef-line` 下边线，没有竖线。
- **冻结列**：首列 `position: sticky; left: 0`，背景必须是不透明的 `--row-bg`，否则滚过去的列会透出来；溢出时右缘补一条 1px 线提示下面还有内容。
- **放不下就横向滚动**：单元格默认不折行，表格在自己的容器里滚，不撑破页面；只有真的溢出时，滚动那一层才成为可聚焦区域。
- **展开状态先变，画面后到**：`aria-expanded` 在点下去的那一刻就变，明细收起的过程中点不到、`Tab` 不进去。
- **动效**：行底色 150ms；展开 200ms、收起 150ms，用 `grid-template-rows` 而不是测量高度。
- **令牌**：`--ef-surface`、`--ef-surface-muted`、`--ef-surface-sunken`、`--ef-line`、`--ef-line-strong`、`--ef-ink`、`--ef-action`、`--ef-accent-ink`、`--ef-focus`、`--font-tech`。
- **几处固定画法**：反转标题带标出表头，选中行在左缘加一条黄条；行内操作与明细默认隐藏，展开时才占位。

## 相关

- [列表 List](/components/list)：条目不需要对齐成列、也不需要排序时，用 List 更轻。
- [分页 Pagination](/components/pagination)：数据量大到需要翻页时，放在表格下方。
- [空状态 EmptyState](/components/empty-state)：整块区域没有数据时用它，比一行空表更能说明下一步。