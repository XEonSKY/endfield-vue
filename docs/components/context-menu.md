---
title: 右键菜单 ContextMenu
description: 在区域上点右键或按菜单键、Shift+F10 时出现在指针处的菜单，与下拉菜单共用同一套选项；Esc 关闭并把焦点还回去。
---

<script setup>
import { ref } from "vue";

const showGrid = ref(true);
const showLabels = ref(false);
const selectedLayer = ref("terrain");
</script>

# 右键菜单 ContextMenu

在一块区域上点右键（或按菜单键、`Shift+F10`）时出现在指针处的下拉菜单。

## 基础：指针处打开

在虚线区域上点右键，面板出现在指针位置；靠视口边缘时会自动翻到另一侧。点外面、按 `Esc` 或滚动页面都会关闭。

<Demo label="右键区域：普通面板">
    <EfContextMenu>
        <template #trigger>
            <div style="min-width: 280px; padding: 24px; border: 1px dashed var(--ef-line-strong); color: var(--ef-ink-secondary);">
                在这块区域上点右键
            </div>
        </template>
        <EfDropdownMenuItem>打开详情</EfDropdownMenuItem>
        <EfDropdownMenuItem>复制标识</EfDropdownMenuItem>
        <EfDropdownMenuSeparator />
        <EfDropdownMenuItem tone="danger">移除终端</EfDropdownMenuItem>
    </EfContextMenu>
</Demo>

## 深色面板与复选

`variant="strong"` 换成固定的深色面板，适合压在图像或地图上。选项组件与下拉菜单完全共用：复选项用 `v-model:checked`，选中状态由使用方保管。

<Demo label="深色面板 + 复选项">
    <EfContextMenu variant="strong">
        <template #trigger>
            <div style="min-width: 280px; padding: 24px; border: 1px dashed var(--ef-line-strong); color: var(--ef-ink-secondary);">
                这里也是右键区域
            </div>
        </template>
        <EfDropdownMenuCheckboxItem v-model:checked="showGrid">
            显示网格
        </EfDropdownMenuCheckboxItem>
        <EfDropdownMenuCheckboxItem v-model:checked="showLabels">
            显示标签
        </EfDropdownMenuCheckboxItem>
        <EfDropdownMenuSeparator />
        <EfDropdownMenuItem>重置视图</EfDropdownMenuItem>
    </EfContextMenu>
</Demo>

## 图标、快捷键与单选

菜单项可以用 `#icon-start` 放图标、`#end` 放快捷键提示；提示只是文字，真正的快捷键要在页面里自己实现，并在菜单里同步显示。互斥的视图层级用单选组。

<Demo label="图标 + 快捷键 + 单选组">
    <EfContextMenu aria-label="画布操作">
        <template #trigger>
            <div style="min-width: 280px; padding: 24px; border: 1px dashed var(--ef-line-strong); color: var(--ef-ink-secondary);">
                右键打开带图标与单选的菜单
            </div>
        </template>
        <EfDropdownMenuItem>
            <template #icon-start>
                <Check :size="14" />
            </template>
            <template #end>
                <span class="ctx-key">Enter</span>
            </template>
            设为当前
        </EfDropdownMenuItem>
        <EfDropdownMenuItem>
            <template #icon-start>
                <Upload :size="14" />
            </template>
            <template #end>
                <span class="ctx-key">⌘D</span>
            </template>
            导出为图片
        </EfDropdownMenuItem>
        <EfDropdownMenuSeparator />
        <EfDropdownMenuRadioGroup v-model:value="selectedLayer">
            <EfDropdownMenuRadioItem value="terrain">
                地形层
            </EfDropdownMenuRadioItem>
            <EfDropdownMenuRadioItem value="facility">
                设施层
            </EfDropdownMenuRadioItem>
            <EfDropdownMenuRadioItem value="signal">
                信号层
            </EfDropdownMenuRadioItem>
        </EfDropdownMenuRadioGroup>
    </EfContextMenu>
</Demo>

## 键盘打开

触发区域本身要可聚焦（`tabindex="0"` 或内部有原生控件）。聚焦后按 `Shift+F10` 或菜单键，面板出现在元素左上角；`Esc` 关闭后焦点回到打开前所在的元素。

<Demo label="键盘打开：从元素左上角弹出" column>
    <EfContextMenu>
        <template #trigger>
            <div
                tabindex="0"
                style="min-width: 280px; padding: 24px; border: 1px dashed var(--ef-line-strong); color: var(--ef-ink-secondary);"
            >
                先 Tab 到这里，再按 Shift+F10
            </div>
        </template>
        <EfDropdownMenuItem>整理记录</EfDropdownMenuItem>
        <EfDropdownMenuItem>标注位置</EfDropdownMenuItem>
        <EfDropdownMenuItem>关闭面板</EfDropdownMenuItem>
    </EfContextMenu>
</Demo>

## 禁用：交还浏览器菜单

`disabled` 时不拦截右键，弹的是浏览器自己的菜单（复制、检查元素等）。适合可选中文字、可输入的区域——那里的右键本来就属于浏览器。

<Demo label="禁用：交还浏览器菜单">
    <EfContextMenu disabled>
        <template #trigger>
            <div style="min-width: 280px; padding: 24px; border: 1px dashed var(--ef-line); color: var(--ef-ink-tertiary);">
                右键这块区域：出现的是浏览器菜单
            </div>
        </template>
        <EfDropdownMenuItem>不会出现的选项</EfDropdownMenuItem>
    </EfContextMenu>
</Demo>

## 用法

```vue
<template>
    <EfContextMenu>
        <template #trigger>
            <div class="row">右键这一行</div>
        </template>
        <EfDropdownMenuItem @click="open">打开</EfDropdownMenuItem>
        <EfDropdownMenuItem>重命名</EfDropdownMenuItem>
        <EfDropdownMenuSeparator />
        <EfDropdownMenuItem tone="danger">删除</EfDropdownMenuItem>
    </EfContextMenu>
</template>
```

## API

### EfContextMenu Props

| 属性 | 类型 | 默认值 | 说明 |
| --- | --- | --- | --- |
| `variant` | `"plain" \| "strong"` | `"plain"` | 面板画法，同下拉菜单；`strong` 固定深色 |
| `disabled` | `boolean` | `false` | 不拦截右键，回到浏览器自己的菜单 |
| `ariaLabel` | `string` | `undefined` | 面板的可访问名称 |
| `panelClass` | `string` | `undefined` | 追加到菜单面板上的 class，不改变默认样式 |

### Emits

| 事件 | 参数 | 说明 |
| --- | --- | --- |
| `open` | — | 菜单打开（右键或键盘触发） |
| `close` | — | 菜单关闭；`Esc`、点外面、滚动、选中操作项都会触发 |

### Slots

| 插槽 | 说明 |
| --- | --- |
| `trigger` | 被右键的区域，只能是单个元素；键盘触发时它需要可聚焦 |
| `default` | 菜单内容，使用 `EfDropdownMenuItem` / `CheckboxItem` / `RadioGroup` / `Group` / `Separator` / `Sub` |

## 状态与交互

| 状态 | 表现 |
| --- | --- |
| 关闭 | 面板不渲染；触发区域没有任何标记或占位 |
| 打开（指针） | 面板左上角落在 `clientX / clientY`，偏移 0；靠近视口边缘时翻到另一侧 |
| 打开（键盘） | 面板落在触发元素的左上角 |
| hover 菜单项 | 底色叠 5% 墨色（深色面板另有一套取值） |
| focus 菜单项 | 打开后焦点在面板上，用方向键移动；当前项带底色，实际焦点仍在面板 |
| disabled 菜单项 | 字色 `--ef-ink-disabled`、`aria-disabled="true"`、点击不触发；方向键仍会停在它上面，读屏读得到"不可用" |
| danger 菜单项 | 字色 `--ef-danger`；悬停与普通项同一层底色，不额外加红底 |
| 滚动 | 面板外的任意滚动都会关闭菜单（面板内部的滚动不关） |

键盘：

- `Shift+F10` / 菜单键：在聚焦的触发区域上打开菜单。
- `↑` / `↓`：在菜单项之间移动，到端点绕回；`Home` / `End`：第一项 / 最后一项。
- 直接输入字符：按文字首字母跳转（500ms 内的连续输入算一次），菜单里没有匹配项时不移动。
- `Enter` / `Space`：执行当前项；操作项执行后关闭并把焦点还给触发元素。
- `Esc`：关闭，焦点回到打开前所在的元素。
- `Tab`：关闭菜单，不恢复焦点，按正常顺序继续。
- `→` / `←`：右键菜单不处理；需要子菜单的展开与收起时用 `EfDropdownMenu`。

## 无障碍

- 面板是 `role="menu"`，名称来自 `ariaLabel`；有可见标题时改用 `EfPopup` 的 `ariaLabelledby`（ContextMenu 不直接暴露，需要时用 DropdownMenu）。
- 菜单项是 `role="menuitem"`、`tabindex="-1"`：打开后实际焦点先落在面板上，再用方向键移动；菜单项不逐个进入 Tab 顺序。
- 打开时焦点被移进面板，关闭时按触发方式决定是否还原：`Esc` 还原，`Tab` 与点外面不还原。
- 纯图标菜单项也必须有文字；图标只是补充，`#end` 里的快捷键提示不是可访问名称的一部分。
- 菜单里每个操作在页面上必须另有入口：右键只是捷径，触屏与键盘用户未必会尝试。

## 设计说明

- **位置在指针处**：一个零尺寸的 `position: fixed` 锚点放在 `clientX / clientY`，浮层以 `bottom-start`、`offset: 0` 定位；边缘翻转交给 `@floating-ui/dom`。
- **和下拉菜单共用选项**：`EfDropdownMenuItem` / `CheckboxItem` / `RadioGroup` / `Group` / `Separator` / `Sub` 全部可用，视觉、键盘、`plain` / `strong` 两种面板完全一致。
- **面板**：1px 边线、顶部 50% 宽的行动色刻线、4px 顶部内边距、`--shadow-sm`；深色面板由 `data-theme="dark"` 驱动，不需要给每个选项传主题。
- **动效**：与下拉菜单一致的 `--duration-fast` 淡入 + 上移 2px，不做缩放。
- **它只是捷径**：里面的每个操作在页面上必须另有入口（行内按钮、"更多"菜单、工具栏）。触屏上长按不是人人都会试，键盘用户也得先进入这块区域。
- **不要用在可选文字、可输入的区域**：那里的右键属于浏览器（复制、粘贴、拼写检查）。

## 相关

- [下拉菜单 DropdownMenu](/components/dropdown-menu)：有明确触发按钮时用它；右键菜单只是同一套选项的另一种入口。
- [浮层 Popover](/components/popover)：需要自定义面板内容而不是菜单项时，用 Popover 自己搭。
- [列表 List](/components/list)：右键菜单最常见的宿主是列表行，行内另需保留"更多"按钮。

<style scoped>
.ctx-key {
    color: var(--ef-ink-tertiary);
    font-family: var(--font-tech);
    font-size: var(--text-xs);
    letter-spacing: 0.04em;
}
</style>
