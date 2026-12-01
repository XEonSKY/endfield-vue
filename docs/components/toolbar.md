---
title: 工具栏 Toolbar
description: 一排作用于同一个对象的小工具，整条只占一个 Tab 停靠点，方向键在各项之间移动
---
<script setup lang="ts">
import { ref } from "vue";

const align = ref<string[]>(["left"]);
const bold = ref(true);
const marks = ref<string[]>(["grid"]);
</script>

# 工具栏 Toolbar

一排作用于同一个对象的小工具，收在一条带子里。整条只占一个 Tab 停靠点，方向键在各项之间走（Home / End 到首尾）。

## 基本工具栏

里面放 `EfToolbarButton`、`EfToolbarToggle`、`EfToolbarToggleGroup`、`EfToolbarGroup`、`EfToolbarSeparator`。只有图标的钮必须有 `aria-label`；有文字时文字本身就是名称。点方向键或点中哪一项，哪一项就成为 Tab 停靠点。

<Demo label="图标与文字混排">
    <EfToolbar aria-label="文本格式">
        <EfToolbarToggleGroup v-model:value="align" aria-label="对齐方式">
            <EfToolbarToggle value="left" aria-label="左对齐">
                <template #icon>
                    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true">
                        <path d="M4 6h16M4 12h10M4 18h13" />
                    </svg>
                </template>
            </EfToolbarToggle>
            <EfToolbarToggle value="center" aria-label="居中">
                <template #icon>
                    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true">
                        <path d="M4 6h16M7 12h10M6 18h12" />
                    </svg>
                </template>
            </EfToolbarToggle>
            <EfToolbarToggle value="right" aria-label="右对齐">
                <template #icon>
                    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true">
                        <path d="M4 6h16M10 12h10M7 18h13" />
                    </svg>
                </template>
            </EfToolbarToggle>
        </EfToolbarToggleGroup>
        <EfToolbarSeparator />
        <EfToolbarToggle v-model:pressed="bold" aria-label="加粗">
            <template #icon>
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true">
                    <path d="M7 4h6a4 4 0 0 1 0 8H7zM7 12h7a4 4 0 0 1 0 8H7z" />
                </svg>
            </template>
        </EfToolbarToggle>
        <EfToolbarSeparator />
        <EfToolbarButton aria-label="复制">
            <template #icon>
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true">
                    <path d="M9 9h11v11H9zM4 15V4h11" />
                </svg>
            </template>
        </EfToolbarButton>
        <EfToolbarButton>粘贴</EfToolbarButton>
    </EfToolbar>
</Demo>

## 竖排

`orientation="vertical"` 时方向键换成上下，布局改为纵向。竖排工具栏适合贴在画布或地图的右侧，占的横向空间只有一格。

<Demo label="竖排">
    <EfToolbar aria-label="视图" orientation="vertical">
        <EfToolbarButton aria-label="放大">
            <template #icon>
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true">
                    <path d="M12 4v16M4 12h16" />
                </svg>
            </template>
        </EfToolbarButton>
        <EfToolbarButton aria-label="缩小">
            <template #icon>
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true">
                    <path d="M4 12h16" />
                </svg>
            </template>
        </EfToolbarButton>
        <EfToolbarSeparator />
        <EfToolbarButton aria-label="复位">
            <template #icon>
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true">
                    <path d="M4 4h6v6M20 20h-6v-6M4 20v-6h6M20 4v6h-6" />
                </svg>
            </template>
        </EfToolbarButton>
    </EfToolbar>
</Demo>

## 整条禁用

`disabled` 让整条不响应操作，但每一项仍然走得到，读屏会听到 `aria-disabled`——键盘路径不会突然断掉。

<Demo label="整条禁用">
    <EfToolbar aria-label="只读视图" disabled>
        <EfToolbarButton>编辑</EfToolbarButton>
        <EfToolbarButton>删除</EfToolbarButton>
        <EfToolbarToggle default-pressed aria-label="锁定">锁定</EfToolbarToggle>
    </EfToolbar>
</Demo>

## 小尺寸与描边

`size="sm"` 把带子压到 32px（钮 28px），适合表格上方、面板头这类紧凑位置；`variant="outline"` 用四边描边代替凹陷底色，放在已经凹陷的容器里时边界更清楚。

<Demo label="小尺寸与描边">
    <EfToolbar aria-label="紧凑视图工具" size="sm" variant="outline">
        <EfToolbarButton aria-label="放大">
            <template #icon>
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true">
                    <path d="M12 4v16M4 12h16" />
                </svg>
            </template>
        </EfToolbarButton>
        <EfToolbarButton aria-label="缩小">
            <template #icon>
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true">
                    <path d="M4 12h16" />
                </svg>
            </template>
        </EfToolbarButton>
        <EfToolbarSeparator />
        <EfToolbarButton>适应宽度</EfToolbarButton>
    </EfToolbar>
</Demo>

## 多选开关组

`EfToolbarToggleGroup` 默认单选（再按一次会弹起），加 `multiple` 后可以同时按下几个；值始终是字符串数组，用 `v-model:value` 接。下面把选中的 value 回显出来。

<Demo label="多选开关组" column>
    <EfToolbar aria-label="地图叠加层">
        <EfToolbarToggleGroup v-model:value="marks" aria-label="地图叠加层" multiple>
            <EfToolbarToggle value="grid">网格</EfToolbarToggle>
            <EfToolbarToggle value="label">标注</EfToolbarToggle>
            <EfToolbarToggle value="route">路径</EfToolbarToggle>
        </EfToolbarToggleGroup>
    </EfToolbar>
    <p style="margin: 0; color: var(--ef-ink-secondary); font-size: var(--text-sm);">已选：{{ marks.length ? marks.join("、") : "无" }}</p>
</Demo>

## 链接钮与单项禁用

传 `href` 时按钮渲染成 `<a>`；禁用后地址被去掉、保留 `role="link"` 与 `aria-disabled`，仍然可以聚焦。单项禁用只影响自己，整条工具栏的键盘顺序不变。

<Demo label="链接与单项禁用">
    <EfToolbar aria-label="档案操作">
        <EfToolbarButton href="#工具栏-toolbar" aria-label="回到本页顶部">
            <template #icon>
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true">
                    <path d="M12 19V5M6 11l6-6 6 6" />
                </svg>
            </template>
        </EfToolbarButton>
        <EfToolbarButton href="#工具栏-toolbar">查看来源</EfToolbarButton>
        <EfToolbarSeparator />
        <EfToolbarButton disabled>归档</EfToolbarButton>
        <EfToolbarButton href="#工具栏-toolbar" disabled>导出</EfToolbarButton>
    </EfToolbar>
</Demo>

## 用法

```vue
<script setup lang="ts">
import { ref } from "vue";
import {
    EfToolbar,
    EfToolbarButton,
    EfToolbarSeparator,
    EfToolbarToggle,
    EfToolbarToggleGroup
} from "endfield-vue";

const align = ref<string[]>(["left"]);
const bold = ref(false);
</script>

<template>
    <EfToolbar aria-label="文本格式">
        <EfToolbarToggleGroup
            v-model:value="align"
            aria-label="对齐方式"
        >
            <EfToolbarToggle value="left">左</EfToolbarToggle>
            <EfToolbarToggle value="center">中</EfToolbarToggle>
            <EfToolbarToggle value="right">右</EfToolbarToggle>
        </EfToolbarToggleGroup>
        <EfToolbarSeparator />
        <EfToolbarToggle
            v-model:pressed="bold"
            aria-label="加粗"
        >
            粗
        </EfToolbarToggle>
        <EfToolbarButton>复制</EfToolbarButton>
    </EfToolbar>
</template>
```

## API

下面表里的 `aria-label` 不是声明的 prop，而是透传到根节点（`role="toolbar"` / `role="group"`）的原生属性；工具栏和分组都必须有名称。

### EfToolbar

| 属性 | 类型 | 默认值 | 说明 |
| --- | --- | --- | --- |
| `size` | `"sm" \| "md"` | `"md"` | 带子高 32 / 40px（里面的钮 28 / 36px） |
| `variant` | `"sunken" \| "outline"` | `"sunken"` | 凹陷的底，或四边描边 |
| `orientation` | `"horizontal" \| "vertical"` | `"horizontal"` | 竖排时方向键换成上下 |
| `disabled` | `boolean` | `false` | 整条禁用；各项仍可聚焦 |
| `aria-label` | `string` | 必填 | 这条工具栏管的是什么，如“表格工具” |

### EfToolbarButton

| 属性 | 类型 | 默认值 | 说明 |
| --- | --- | --- | --- |
| `disabled` | `boolean` | `false` | 不响应操作；仍然可聚焦，读屏听到 `aria-disabled` |
| `href` | `string` | `undefined` | 传了渲染成 `<a>`；禁用时去掉地址 |
| `target`、`rel` | `string` | `undefined` | 链接属性，仅在 `href` 存在时生效 |
| `type` | `"button" \| "submit" \| "reset"` | `"button"` | 原生按钮类型，仅按钮形态生效 |
| `iconOnly` | `boolean` | `false` | 强制按纯图标处理；包装组件转发空插槽时用 |

| 事件 | 参数 | 说明 |
| --- | --- | --- |
| `click` | `(event: MouseEvent)` | 点击；禁用时不发出，链接也不会跳转 |

| 插槽 | 说明 |
| --- | --- |
| `icon` | 图标，在文字左边 |
| `default` | 文字；没有默认插槽时自动按纯图标定尺寸，此时必须给 `aria-label` |

### EfToolbarToggle

| 属性 | 类型 | 默认值 | 说明 |
| --- | --- | --- | --- |
| `pressed` | `boolean` | `undefined` | 受控的按下状态，支持 `v-model:pressed` |
| `defaultPressed` | `boolean` | `false` | 非受控时的初始状态 |
| `value` | `string` | `undefined` | 在 `EfToolbarToggleGroup` 里是这一项的标识 |
| `disabled` | `boolean` | `false` | 禁用 |

| 事件 | 参数 | 说明 |
| --- | --- | --- |
| `update:pressed` | `(pressed: boolean)` | 单独使用、状态变化时触发 |
| `change` | `(pressed: boolean)` | 同上，语义化别名 |

`EfToolbarToggle` 放进 `EfToolbarToggleGroup` 后不再发 `update:pressed` / `change`，状态统一由组的 `update:value` 汇报。

### EfToolbarToggleGroup

| 属性 | 类型 | 默认值 | 说明 |
| --- | --- | --- | --- |
| `value` | `string[]` | `undefined` | 按下的那几个钮的 value，支持 `v-model:value` |
| `defaultValue` | `string[]` | `[]` | 非受控时的初始值 |
| `multiple` | `boolean` | `false` | 可以同时按下几个 |
| `disabled` | `boolean` | `false` | 整组禁用 |
| `aria-label` | `string` | 必填 | 这一组管的是什么，如“行高” |

| 事件 | 参数 | 说明 |
| --- | --- | --- |
| `update:value` | `(value: string[])` | 选中的 value 数组变化时触发 |

### EfToolbarGroup

| 属性 | 类型 | 默认值 | 说明 |
| --- | --- | --- | --- |
| `disabled` | `boolean` | `false` | 整组禁用 |
| `aria-label` | `string` | 必填 | 这一组管的是什么 |

### EfToolbarSeparator

| 属性 | 类型 | 默认值 | 说明 |
| --- | --- | --- | --- |
| `orientation` | `"horizontal" \| "vertical"` | 自动 | 线的方向；不传时横排工具栏画竖线、竖排工具栏画横线 |

### 插槽

| 组件 | 插槽 | 说明 |
| --- | --- | --- |
| `EfToolbar` | `default` | 按钮、开关、分组与分隔线 |
| `EfToolbarButton` / `EfToolbarToggle` | `icon` | 图标，在文字左边 |
| `EfToolbarButton` / `EfToolbarToggle` | `default` | 文字；不写默认插槽即纯图标 |
| `EfToolbarGroup` / `EfToolbarToggleGroup` | `default` | 组内内容 |
| `EfToolbarSeparator` | — | 无插槽，自闭合 |

## 状态与交互

| 状态 | 表现 |
| --- | --- |
| hover | 底色加 5% 当前字色，文字从 `--ef-ink-secondary` 变 `--ef-ink`；不放大、不上浮 |
| active | 底色加到 10%，仍无缩放 |
| focus-visible | 2px `--ef-focus` 焦点环，offset 2px；环压在相邻钮上面（`z-index: 1`） |
| pressed | 填充反转：底 `--ef-surface-inverse`、字 `--ef-ink-inverse`、图标 `--ef-accent-ink-inverse` |
| disabled | 文字 `--ef-ink-disabled`、底透明；按下的禁用项改用 `--ef-disabled` / `--ef-on-disabled` |
| 整条禁用 | 根节点 `aria-disabled`，所有项继承禁用；仍参与方向键与 Tab |
| 分组禁用 | 组内所有项继承禁用，组外不受影响 |
| 链接 | 与按钮同形；禁用时删除 `href`，点击被拦下 |
| loading / invalid | 不适用：工具栏没有自己的加载或校验状态 |

## 键盘

- `Tab` 只停一次：进入当前持有 `tabindex="0"` 的那一项，`Shift + Tab` 离开整条工具栏。
- 横向：`ArrowRight` / `ArrowLeft` 循环移动；纵向：`ArrowDown` / `ArrowUp`。
- `Home` 到第一项，`End` 到最后一项。
- `Enter` / `Space` 触发当前钮；链接用 `Enter`。
- 禁用的项仍然可以被方向键走到，只是不响应操作；`Esc` 不参与工具栏，不做任何事。
- 不支持首字母跳转（typeahead）：工具栏不是菜单。

## 无障碍

- 根节点 `role="toolbar"`，带 `aria-orientation`；整条禁用时输出 `aria-disabled="true"`。
- roving tabindex 由根节点统一管理：只有一项是 `0`，其余 `-1`；聚焦到哪一项，哪一项就成为停靠点，动态增删项后也会重新落一次。
- 分组是 `role="group"` 并带名称；分隔线是 `role="separator"` 并按实际方向输出 `aria-orientation`。
- 开关钮输出 `aria-pressed="true|false"`；纯图标钮必须由调用方给 `aria-label`。
- 禁用不是原生 `disabled`：读屏听到的是“不可用”，而不是直接从 Tab 顺序里消失。

## 设计说明

- **只占一个 Tab 停靠点。** 这是工具栏与一排独立按钮的核心区别：用户按一次 `Tab` 进入工具区，再用方向键在里面挑；不会为了路过工具区按十几次 `Tab`。
- **尺寸。** `md` 的钮 36 × 36px、`sm` 28 × 28px；点击区用伪元素向外补：`md` 四周 2px，`sm` 横向 2px、纵向 6px。带子内边距 `md` 2px、`outline` 1px 加 1px 描边，总高与输入框同档（40 / 32px）。
- **几何。** 项之间 2px 间隙，图标与文字 6px，图标 16px（纯图标 `md` 20px）；无圆角，靠底色与边线交代边界。
- **颜色。** 底 `--ef-surface-sunken` 或 1px `--ef-line-strong`；按下态用反转填充；所有颜色都走语义令牌，亮暗主题自动适配。
- **动效。** 底色与字色各 200ms（`--duration-fast` + `--ease-standard`），没有位移与缩放。
- **高对比模式。** 底色会被系统换掉，所以带子补一圈线、按下的钮改用 `Highlight` / `HighlightText`、禁用的用 `GrayText`。
- **不要放输入框。** 左右方向键在输入框里是移光标，放进来会和工具栏的键盘模型冲突；搜索框、下拉框放在工具栏外面。
- **禁用不发事件。** 禁用项的外层点击收敛为显式 `click` 事件，禁用时不发出。

## 相关

- [按钮组 ButtonGroup](/components/button-group)：一组同级的行动按钮，每个都占自己的 Tab 停靠点，适合少量、每次都点的操作。
- [分段选择 SegmentedControl](/components/segmented-control)：单选用分段，视觉上也是一条带子，但语义是选择而非工具。
- [文字提示 Tooltip](/components/tooltip)：工具栏里的纯图标钮通常配一条提示，悬停时补出名称。
