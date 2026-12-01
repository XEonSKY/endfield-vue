---
title: 气泡卡片 Popover
description: 点击触发、可以操作的一小块面板；自动翻转、点外与 Esc 关闭、自带焦点管理
---

<script setup lang="ts">
import { ref } from "vue";

const open = ref(false);
const closes = ref(0);
</script>

# 气泡卡片 Popover

点击触发、里面可以操作的一小块面板；不是模态，页面其余部分照常可用。

第一张卡把开合绑在 `open` 上：点「筛选」展开，面板里的两个复选框可以直接操作；点面板外、按 `Esc` 或让焦点移出去都会收起，关闭后焦点回到触发钮。

<Demo label="基础筛选卡片">

<EfPopover
    v-model:open="open"
    title="筛选条件"
    description="只显示符合条件的终端。"
>
    <template #trigger>
        <EfButton variant="light">筛选</EfButton>
    </template>
    <template #default="{ close }">
        <div style="display: flex; flex-direction: column; gap: 8px;">
            <label style="display: flex; gap: 8px; align-items: center;">
                <input type="checkbox" checked>
                仅显示在线
            </label>
            <label style="display: flex; gap: 8px; align-items: center;">
                <input type="checkbox">
                仅显示告警
            </label>
        </div>
        <EfButton
            variant="control"
            size="sm"
            @click="close"
        >
            应用
        </EfButton>
    </template>
</EfPopover>

</Demo>

第二张卡不绑定状态，用 `EfPopoverClose` 包住「完成」：点击后关闭，插槽里的按钮是真实按钮，`Enter` / `Space` 同样有效。面板开在触发元素上方（`side="top"`）。

<Demo label="配合 PopoverClose">

<EfPopover
    side="top"
    align="start"
    title="快速备注"
>
    <template #trigger>
        <EfButton variant="text">添加备注</EfButton>
    </template>
    <p>备注会附加到当前调度记录。</p>
    <EfPopoverClose>
        <EfButton
            size="sm"
            variant="control"
        >
            完成
        </EfButton>
    </EfPopoverClose>
</EfPopover>

</Demo>

## 受控与关闭次数

`v-model:open` 之外还有 `open` / `close` 两个事件，可以用来记日志或联动其他浮层。下面显示当前状态与已关闭的次数。

<Demo label="受控开合">
    <div style="display: flex; flex-direction: column; gap: 8px; align-items: flex-start;">
        <EfPopover
            v-model:open="open"
            title="同步设置"
            description="修改会立即生效。"
            @close="closes += 1"
        >
            <template #trigger>
                <EfButton>打开设置</EfButton>
            </template>
            <p style="margin: 0;">面板里的内容可以是一段说明，也可以是表单。</p>
        </EfPopover>
        <span style="font-size: 12px; color: var(--ef-ink-secondary);">
            当前：{{ open ? "展开" : "收起" }}，已关闭 {{ closes }} 次
        </span>
    </div>
</Demo>

## 无标题与指定方向

没有标题时必须自己给 `aria-label`，否则面板是一个没有名字的 `dialog`。`side` 与 `align` 决定贴在哪一侧，放不下时自动翻边。

<Demo label="无标题与右侧定位">
    <EfPopover
        side="right"
        align="center"
        aria-label="坐标图例"
    >
        <template #trigger>
            <EfButton variant="text">查看图例</EfButton>
        </template>
        <ul style="margin: 0; padding-left: 18px; display: grid; gap: 6px;">
            <li>实心点：已测绘</li>
            <li>空心点：待复核</li>
            <li>虚线：边界推测</li>
        </ul>
    </EfPopover>
</Demo>

## 用法

```vue
<script setup lang="ts">
import { ref } from "vue";

const open = ref(false);
</script>

<template>
    <EfPopover
        v-model:open="open"
        title="筛选条件"
        description="只显示符合条件的终端。"
        side="bottom"
        align="start"
    >
        <template #trigger>
            <EfButton>筛选</EfButton>
        </template>
        <p>面板内容。</p>
        <EfPopoverClose>
            <EfButton size="sm">完成</EfButton>
        </EfPopoverClose>
    </EfPopover>
</template>
```

## API

### EfPopover

| 属性 | 类型 | 默认 | 说明 |
| --- | --- | --- | --- |
| `open` | `boolean` | `undefined` | 受控展开状态，支持 `v-model:open` |
| `defaultOpen` | `boolean` | `false` | 非受控时的初始状态 |
| `title` | `string` | — | 面板标题，也是面板的可访问名称 |
| `description` | `string` | — | 标题下的一行说明，关联给读屏 |
| `side` | `"top" \| "bottom" \| "left" \| "right"` | `"bottom"` | 出现在触发元素的哪一侧，放不下自动翻边 |
| `align` | `"start" \| "center" \| "end"` | `"start"` | 和触发元素哪一边对齐 |
| `ariaLabel` | `string` | — | 没有 `title` 时的可访问名称 |
| `initialFocus` | `HTMLElement \| string \| false` | — | 打开后焦点落点：元素、面板内选择器，或 `false` 不抢焦点；不传时落在面板里第一个可聚焦元素 |
| `finalFocus` | `HTMLElement \| string \| false` | — | 关闭后焦点落点：元素、面板内选择器，或 `false` 不恢复；不传时回到打开前的触发元素 |
| `panelClass` | `string` | — | 追加到面板上的 class，只做局部覆盖，不改变默认样式 |

| 事件 | 参数 | 说明 |
| --- | --- | --- |
| `update:open` | `(open: boolean)` | 展开状态变化 |
| `open` | — | 打开之后 |
| `close` | — | 关闭之后 |

| 插槽 | 说明 |
| --- | --- |
| `trigger` | 触发按钮 |
| `default` | 面板内容；插槽参数 `{ close }` 可直接关闭 |

### EfPopoverClose

包住"点了就关"的按钮。

| 插槽 | 说明 |
| --- | --- |
| `default` | 一个按钮 |

## 定位与结构

| 属性 | 取值 | 说明 |
| --- | --- | --- |
| `side` | `top` / `bottom` / `left` / `right` | 默认 `bottom`；空间不够时由 `@floating-ui/dom` 翻到对侧 |
| `align` | `start` / `center` / `end` | 默认 `start`；`center` 不拼成 `side-align` 的复合值 |
| `offset` | 固定 4px | 面板与触发元素只留 4px，不浮得太远 |

面板最宽 320px、内边距 16px，宽度跟着内容走；标题 16px / 700，说明 `--text-sm` / `--ef-ink-secondary`，两者之间 4px。

## 状态与交互

| 状态 / 行为 | 表现 |
| --- | --- |
| 展开 | 从触发元素那一侧挪 4px 淡入 200ms，顶部行动色细条从 0 伸到半宽；面板挂到 `<body>` 下 |
| 关闭 | 只淡出 200ms；关闭后若焦点仍在面板里，焦点回到打开前的元素 |
| 点面板外 | 关闭；触发元素本身不算"外面" |
| 焦点移出 | `focusout` 到面板和触发元素之外时关闭 |
| `Esc` | 关闭；只接当前这一层，不会连带关掉别的浮层 |
| 触发钮 | 自动补 `aria-haspopup="dialog"` 与 `aria-expanded`，点击与 `Esc` 已绑定 |

## 键盘与无障碍

| 按键 | 行为 |
| --- | --- |
| `Tab` | 从触发钮进入面板，在面板内的可聚焦元素之间移动；移出面板即关闭 |
| `Shift+Tab` | 反向移动，同样在移出时关闭 |
| `Enter` / `Space` | 打开面板（触发钮）；面板内按钮照常触发 |
| `Esc` | 关闭并归还焦点 |

- 面板是 `role="dialog"`：有 `title` 时用 `aria-labelledby` 指向标题，没有时用 `ariaLabel`；`description` 通过 `aria-describedby` 关联。
- 打开后焦点默认移到面板里第一个可聚焦元素；可用 `initialFocus` 指定元素或面板内选择器，`false` 表示不抢焦点。面板本身带 `tabindex="-1"` 作为兜底。
- 关闭后默认把焦点还回打开前的触发元素；`finalFocus` 可以改成别的落点，`false` 表示不处理。
- 它不是模态：没有焦点陷阱，页面其他部分照常可用；因此面板里不要放"必须处理完才能离开"的流程。

## 设计说明

- **不是模态**：面板开着时页面其他部分照常可以点、可以滚。点外面、按 `Esc`、焦点移出去都会关，关闭后焦点回到触发元素。
- **面板**和下拉菜单同一套画法：`surface-raised` + 1px `line` + `shadow-sm`，顶部一条半宽的行动色细条；内边距 16px，最宽 320px，宽度跟着内容走。
- **进场**：从触发元素那一侧挪过来 4px 并淡入，强调条从 0 伸到一半宽；退场只淡出。
- **角色是 `dialog`**：有 `title` 时它就是可访问名称；没有标题时自己传 `aria-label`。打开时焦点移到面板里第一个可聚焦元素。
- 不要在气泡卡片里再开气泡卡片。
- **几何。** 内边距 16px，最宽 320px；顶部强调条 7px 高、半宽；圆角 0；与触发元素间距 4px。
- **令牌。** 面板 `--ef-surface-raised`、1px `--ef-line`、`--shadow-sm`；强调条 `--ef-action`；标题 `--ef-ink`，说明 `--ef-ink-secondary`。
- **动效。** 进场 `opacity` 200ms + `translate` 300ms `--ease-exit`；退场只有 200ms 淡出，强调条随面板一起收回。

## 相关

- [文字提示](/components/tooltip)：只有一句说明、不需要操作时用它，不抢焦点。
- [下拉菜单](/components/dropdown-menu)：内容是一列动作时用菜单，键盘导航更完整。
- [悬浮卡](/components/hover-card)：悬停即展示、内容只读时用它，不要塞表单。
