---
title: 下拉菜单 DropdownMenu
description: 点击触发的一组操作或选项：完整键盘导航、分组、单选、复选、危险项、链接与一层子菜单。
---

<script setup lang="ts">
import { ref } from "vue";

const order = ref("time");
const showGrid = ref(true);
const menuOpen = ref(false);
const menuDetail = ref("未选择");
</script>

# 下拉菜单 DropdownMenu

点击触发的一组操作或选项；方向键移动、回车选择、Esc 关闭、按首字母跳转。

## 操作菜单

分组标题、分隔线与危险项是同一套结构：危险项放最后，前面隔一条线。点操作项会关闭菜单并把焦点还给触发按钮。

<Demo label="操作菜单">
    <EfDropdownMenu>
        <template #trigger>
            <EfButton variant="control">操作</EfButton>
        </template>
        <EfDropdownMenuGroup label="查看">
            <EfDropdownMenuItem>打开详情</EfDropdownMenuItem>
            <EfDropdownMenuItem>复制链接</EfDropdownMenuItem>
        </EfDropdownMenuGroup>
        <EfDropdownMenuSeparator />
        <EfDropdownMenuItem>归档</EfDropdownMenuItem>
        <EfDropdownMenuItem tone="danger">删除</EfDropdownMenuItem>
    </EfDropdownMenu>
</Demo>

## 深色面板与单选、复选、子菜单

`variant="strong"` 固定深色面板，当前项整行黄底；单选组用 `v-model:value`、复选项用 `v-model:checked`，子菜单只做一层。

<Demo label="单选、复选与子菜单">
    <EfDropdownMenu variant="strong">
        <template #trigger>
            <EfButton variant="light">排序与显示</EfButton>
        </template>
        <EfDropdownMenuRadioGroup
            v-model:value="order"
            label="排序方式"
        >
            <EfDropdownMenuRadioItem value="time">按更新时间</EfDropdownMenuRadioItem>
            <EfDropdownMenuRadioItem value="name">按名称</EfDropdownMenuRadioItem>
            <EfDropdownMenuRadioItem value="power">按输出功率</EfDropdownMenuRadioItem>
        </EfDropdownMenuRadioGroup>
        <EfDropdownMenuSeparator />
        <EfDropdownMenuCheckboxItem v-model:checked="showGrid">
            显示网格
        </EfDropdownMenuCheckboxItem>
        <EfDropdownMenuSub label="导出">
            <EfDropdownMenuItem>导出 CSV</EfDropdownMenuItem>
            <EfDropdownMenuItem>导出 JSON</EfDropdownMenuItem>
        </EfDropdownMenuSub>
    </EfDropdownMenu>
</Demo>

## 图标、快捷键与禁用项

`icon-start` 放图标，`end` 放快捷键或计数。禁用项仍然留在方向键序列里（读屏要能读到它），但点了没反应。

<Demo label="图标、快捷键与禁用项">
    <EfDropdownMenu aria-label="记录操作">
        <template #trigger>
            <EfButton variant="light">记录操作</EfButton>
        </template>
        <EfDropdownMenuItem>
            <template #icon-start>
                <ArrowRight :size="14" />
            </template>
            打开详情
            <template #end>
                <EfKbd>Enter</EfKbd>
            </template>
        </EfDropdownMenuItem>
        <EfDropdownMenuItem>
            <template #icon-start>
                <Upload :size="14" />
            </template>
            上传副本
            <template #end>
                <span class="dm-count">3</span>
            </template>
        </EfDropdownMenuItem>
        <EfDropdownMenuItem disabled>
            <template #icon-start>
                <Lock :size="14" />
            </template>
            归档（需审批）
        </EfDropdownMenuItem>
        <EfDropdownMenuSeparator />
        <EfDropdownMenuItem tone="danger">
            删除
        </EfDropdownMenuItem>
    </EfDropdownMenu>
</Demo>

## 受控展开

`v-model:open` 让菜单状态可以被外部读取；这一例还把面板放到触发按钮上方并右对齐（`side="top"`、`align="end"`），靠近屏幕底部的触发按钮用得上。

<Demo label="受控展开">
    <div class="dm-inline">
        <EfDropdownMenu
            v-model:open="menuOpen"
            side="top"
            align="end"
        >
            <template #trigger>
                <EfButton variant="control">更多操作</EfButton>
            </template>
            <EfDropdownMenuItem @click="menuDetail = '已创建副本'">
                创建副本
            </EfDropdownMenuItem>
            <EfDropdownMenuItem @click="menuDetail = '已重命名'">
                重命名
            </EfDropdownMenuItem>
            <EfDropdownMenuItem @click="menuDetail = '已加入归档'">
                加入归档
            </EfDropdownMenuItem>
        </EfDropdownMenu>
        <span class="dm-state">
            {{ menuOpen ? "展开中" : "已收起" }} · {{ menuDetail }}
        </span>
    </div>
</Demo>

## 链接项

传 `href` 就渲染成 `<a>`；链接项默认点了**不**关菜单（浏览器自己跳转），需要关就显式传 `close-on-click`。

<Demo label="链接项">
    <EfDropdownMenu>
        <template #trigger>
            <EfButton variant="light">导出到</EfButton>
        </template>
        <EfDropdownMenuItem href="#dropdown-menu">
            下载当前视图
        </EfDropdownMenuItem>
        <EfDropdownMenuItem
            href="#dropdown-menu"
            close-on-click
        >
            在新流程里打开
        </EfDropdownMenuItem>
        <EfDropdownMenuSeparator />
        <EfDropdownMenuItem disabled>
            发送到终端（离线）
        </EfDropdownMenuItem>
    </EfDropdownMenu>
</Demo>

## 用法

```vue
<script setup lang="ts">
import { ref } from "vue";

const order = ref("time");
const showGrid = ref(true);
</script>

<template>
    <EfDropdownMenu>
        <template #trigger>
            <EfButton>操作</EfButton>
        </template>
        <EfDropdownMenuItem @click="openDetail">打开详情</EfDropdownMenuItem>
        <EfDropdownMenuItem href="/export">导出</EfDropdownMenuItem>
        <EfDropdownMenuSeparator />
        <EfDropdownMenuItem tone="danger">删除</EfDropdownMenuItem>
    </EfDropdownMenu>
</template>
```

## API

### EfDropdownMenu

| 属性 | 类型 | 默认 | 说明 |
| --- | --- | --- | --- |
| `open` | `boolean` | `undefined` | 受控展开状态，支持 `v-model:open` |
| `defaultOpen` | `boolean` | `false` | 非受控时的初始状态 |
| `variant` | `"plain" \| "strong"` | `"plain"` | plain 跟随主题；strong 固定深色面板、当前项整行黄底 |
| `side` | `"top" \| "bottom" \| "left" \| "right"` | `"bottom"` | 出现在触发元素的哪一侧，放不下自动翻边 |
| `align` | `"start" \| "center" \| "end"` | `"start"` | 和触发元素哪一边对齐 |
| `ariaLabel` | `string` | — | 面板的可访问名称；不传时取触发按钮的名称 |
| `panelClass` | `string` | — | 追加到菜单面板上的 class，只做局部覆盖，不改变默认样式 |

| 事件 | 参数 | 说明 |
| --- | --- | --- |
| `update:open` | `(open: boolean)` | 展开状态变化 |
| `open` | — | 打开之后 |
| `close` | — | 关闭之后 |

| 插槽 | 说明 |
| --- | --- |
| `trigger` | 触发按钮，要有可访问名称；会自动补 `aria-haspopup="menu"` / `aria-expanded` |
| `default` | 菜单项、分组、分隔线、单选组、复选项、子菜单 |

### EfDropdownMenuItem

| 属性 | 类型 | 默认 | 说明 |
| --- | --- | --- | --- |
| `tone` | `"neutral" \| "danger"` | `"neutral"` | 危险项文字变红，放最后并和其他项隔开 |
| `disabled` | `boolean` | `false` | 禁用；仍可被方向键走到，读屏能读到 |
| `closeOnClick` | `boolean` | 操作项 `true`，链接项 `false` | 点了之后是否关掉菜单，并回到触发按钮 |
| `href` | `string` | — | 传了就渲染成 `<a>` |
| `target` | `string` | — | 链接的 target |
| `rel` | `string` | — | 链接的 rel |

| 事件 | 参数 | 说明 |
| --- | --- | --- |
| `click` | `(event: MouseEvent)` | 点击（禁用时不触发） |

| 插槽 | 说明 |
| --- | --- |
| `default` | 文字 |
| `icon-start` | 文字左侧的图标，自动加 `aria-hidden` |
| `end` | 行尾的补充：快捷键、计数 |

### EfDropdownMenuGroup / EfDropdownMenuSeparator

| 属性 | 类型 | 默认 | 说明 |
| --- | --- | --- | --- |
| `label` | `string` | — | 分组小标题（仅 Group） |

Group 的插槽：`default`、`label`；Separator 没有 props、事件与插槽。

### EfDropdownMenuCheckboxItem

| 属性 | 类型 | 默认 | 说明 |
| --- | --- | --- | --- |
| `checked` | `boolean` | `undefined` | 受控勾选状态，支持 `v-model:checked` |
| `defaultChecked` | `boolean` | `false` | 非受控时的初始状态 |
| `disabled` | `boolean` | `false` | 禁用 |
| `closeOnClick` | `boolean` | `false` | 勾了之后是否关掉菜单 |

| 事件 | 参数 | 说明 |
| --- | --- | --- |
| `update:checked` | `(checked: boolean)` | 勾选状态变化 |
| `change` | `(checked: boolean)` | 与 `update:checked` 同一时刻抛出 |

插槽：`default`、`end`。

### EfDropdownMenuRadioGroup / EfDropdownMenuRadioItem

| 属性 | 类型 | 默认 | 说明 |
| --- | --- | --- | --- |
| `value` | `string` | `undefined` | 受控值，支持 `v-model:value`（仅 Group） |
| `defaultValue` | `string` | — | 非受控初始值（仅 Group） |
| `label` | `string` | — | 组小标题（仅 Group） |
| `disabled` | `boolean` | `false` | 组整体禁用（Group）或单项禁用（Item） |
| `value`（Item） | `string` | 必填 | 这一项的值 |
| `closeOnClick` | `boolean` | `true` | 选了之后是否关掉菜单（仅 Item） |

Group 事件：`update:value`、`change`；RadioItem 没有事件。Group 插槽：`default`、`label`；Item 插槽：`default`、`end`。

### EfDropdownMenuSub

| 属性 | 类型 | 默认 | 说明 |
| --- | --- | --- | --- |
| `label` | `string` | 必填 | 这一行的文字 |
| `side` | `"right" \| "left"` | `"right"` | 子面板出现在哪一侧，放不下自动翻边 |
| `disabled` | `boolean` | `false` | 禁用 |

插槽：`default`（子菜单项）、`icon-start`（行首图标）。只做一层。

## 状态与交互

| 状态 | 表现 |
| --- | --- |
| 打开 | 从触发侧位移 4px 并淡入，200ms；顶部半宽行动条从 0 伸到一半，条上挂一个朝下小三角 |
| 指针悬停项 | 底色加 5% 墨色；危险项字色仍是 `--ef-danger` |
| 键盘聚焦项 | 同上底色 + 2px 焦点环，环向内收 2px |
| 当前项（plain） | 浅灰底 + 左缘 3px 墨条 |
| 当前项（strong） | 整行黄底墨字 |
| 禁用项 | 禁用字色、`not-allowed`，仍可被方向键走到 |
| 子菜单 | 指针停留 100ms 后打开；离开 150ms 后收起 |
| 点外部 | 关闭（不强制把焦点拉回） |
| `Tab` | 关闭菜单，焦点照常前进 |

## 键盘

| 按键 | 行为 |
| --- | --- |
| `Enter` / `Space` / `ArrowDown` / `ArrowUp` | 在触发按钮上打开菜单，并直接进入第一项 |
| `ArrowDown` / `ArrowUp` | 在主菜单里上下移动，循环；禁用项也在序列里 |
| `ArrowRight` | 在子菜单行上展开子面板并进入第一项 |
| `ArrowLeft` | 在子面板里收起，焦点回到子菜单行 |
| `Home` / `End` | 到第一项 / 最后一项 |
| 首字母 | 跳到以该字母开头的一项，500ms 内的连续按键会拼成一个前缀 |
| `Esc` | 关闭当前层并把焦点还给触发按钮；子菜单先关，主菜单后关 |
| `Tab` | 关闭菜单，焦点按页面顺序前进 |

## 无障碍

- 面板角色 `menu`，项分别是 `menuitem` / `menuitemcheckbox` / `menuitemradio`；分组 `role="group"` 并用 `aria-labelledby` 关联标题；分隔线 `role="separator"`。
- 面板名称优先取 `ariaLabel`，否则用 `aria-labelledby` 指向触发按钮——触发按钮必须自己有一个清楚的名字。
- 勾选状态用 `aria-checked` 报出；禁用项用 `aria-disabled` 而不是原生 `disabled`，这样它仍能被方向键走到、被读屏读到。
- 打开时焦点先在面板上，第一次按方向键落到第一项或最后一项；鼠标打开不抢第一项。
- 项高 36px，点击区足够大；`end` 里的快捷键用 [键帽 Kbd](/components/kbd) 写，别只画一个字母。

## 设计说明

- **面板**：`surface-raised` + 1px `line` + `shadow-sm`；顶部一条半宽的行动色细条，展开时从 0 伸到一半宽。面板出现在触发按钮下方、和左边对齐，离它 4px，放不下时翻边。
- **两种画法**：`plain` 跟随主题，当前项是浅灰底 + 左缘 3px 墨条；`strong` 是固定的深色面板，当前项整行黄底墨字，焦点环换成压得住黄底的颜色并往里收。
- **复选项**行首是一个 16px 小方格，未选时也在；`data-choice="diamond"` 的容器里换成菱形。勾选后是 10px 的对勾。
- **子菜单**只做一层：再往下套，指针要走的路太长，不如换成弹窗或单独的页面。
- **面板宽度**按内容走，最宽不超过视口；选项 `--text-sm`、行高 1.4。

## 相关

- [右键菜单 ContextMenu](/components/context-menu)：同样的菜单语义，由右键或长按打开。
- [展开条 FlyoutBar](/components/flyout-bar)：一条横排操作，键盘是左右方向键。
- [键帽 Kbd](/components/kbd)：菜单项 `end` 插槽里的快捷键写法。

<style scoped>
.dm-inline {
    display: flex;
    align-items: center;
    gap: 12px;
}

.dm-state {
    color: var(--ef-ink-tertiary);
    font-family: var(--font-tech);
    font-size: var(--text-xs);
    letter-spacing: var(--tracking-label);
}

.dm-count {
    min-width: 18px;
    padding: 0 4px;
    color: var(--ef-ink-tertiary);
    font-family: var(--font-tech);
    font-size: var(--text-xs);
    text-align: center;
    border: 1px solid var(--ef-line);
}
</style>
