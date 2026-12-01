---
title: 文字提示 Tooltip
description: 悬停或键盘聚焦时出现的一句说明，300ms 延迟、自动翻边、读屏可读
---

<script setup lang="ts">
import { ref } from "vue";

const pinned = ref(false);
</script>

# 文字提示 Tooltip

悬停或键盘聚焦时出现的一句说明；触屏上不出现。它补充名称或解释图标，不承载必须完成的操作。

## 基础提示

把指针停在“扫描”上，约 300ms 后上方出现提示；第二个用 `side="bottom"` 改到下方。提示放不下时会自动翻到另一侧。

<Demo label="基础提示">
    <EfTooltip content="重新扫描当前区域">
        <EfButton variant="light">扫描</EfButton>
    </EfTooltip>
    <EfTooltip content="导出为 CSV" side="bottom">
        <EfButton variant="control">导出</EfButton>
    </EfTooltip>
</Demo>

## 相邻提示免延迟

`EfTooltipProvider` 统一这一组的延迟。一条提示消失后 400ms 内移到旁边的按钮上，下一条不再等 200ms，几乎立即出现——工具栏里连续查看几个图标时不会一顿一顿。

<Demo label="相邻提示免延迟">
    <EfTooltipProvider :delay="200">
        <div style="display: flex; gap: 8px;">
            <EfTooltip content="标记当前坐标">
                <EfButton size="sm">标记</EfButton>
            </EfTooltip>
            <EfTooltip content="复制坐标">
                <EfButton size="sm">复制</EfButton>
            </EfTooltip>
            <EfTooltip content="清除全部标记">
                <EfButton size="sm">清除</EfButton>
            </EfTooltip>
        </div>
    </EfTooltipProvider>
</Demo>

## 受控展开

`v-model:open` 把展开状态交给外面：点“固定提示”直接把 `pinned` 置为 `true`，提示不依赖指针；再点一次收起。指针离开触发元素时组件仍会请求关闭，受控方随之把状态改回 `false`。

<Demo label="受控展开" column>
    <div style="display: flex; gap: 8px; align-items: center;">
        <EfTooltip v-model:open="pinned" content="由外部的 pinned 控制" side="bottom">
            <EfButton variant="light">受控目标</EfButton>
        </EfTooltip>
        <EfButton variant="control" @click="pinned = !pinned">{{ pinned ? "收起提示" : "固定提示" }}</EfButton>
    </div>
    <p style="margin: 0; color: var(--ef-ink-secondary); font-size: var(--text-sm);">当前状态：{{ pinned ? "open" : "closed" }}</p>
</Demo>

## 富内容与无三角

`#content` 插槽可以放一小段带强调文字的说明；`:arrow="false"` 去掉指向触发元素的小三角，间距同时从 8px 收到 2px。内容仍然限制在 256px 内自动换行。

<Demo label="富内容与无三角">
    <EfTooltip side="right" :arrow="false">
        <template #content>
            <strong>命令面板</strong>：按 <span style="font-family: var(--font-tech);">Ctrl + K</span> 打开，搜索命令或跳转。
        </template>
        <EfButton variant="control">命令面板</EfButton>
    </EfTooltip>
</Demo>

## 禁用与边界

`disabled` 后提示完全不再出现，连 `aria-describedby` 也不挂；适合临时关闭解释、或触发元素自己已经有完整名称的场景。提示内容与触发元素的 `aria-label` 完全相同时，组件也不会重复关联，避免读屏念两遍。

<Demo label="禁用提示">
    <EfTooltip content="不会出现" disabled>
        <EfButton variant="light">禁用提示</EfButton>
    </EfTooltip>
    <EfTooltip content="与触发元素同名，不重复关联" side="bottom">
        <EfButton variant="control" aria-label="与触发元素同名，不重复关联">同名提示</EfButton>
    </EfTooltip>
</Demo>

## 用法

```vue
<template>
    <EfTooltip content="重新扫描当前区域">
        <EfButton>扫描</EfButton>
    </EfTooltip>

    <EfTooltipProvider :delay="200" :timeout="400">
        <EfTooltip content="标记当前坐标">
            <EfButton size="sm">标记</EfButton>
        </EfTooltip>
        <EfTooltip content="复制坐标">
            <EfButton size="sm">复制</EfButton>
        </EfTooltip>
    </EfTooltipProvider>
</template>
```

提示内容默认通过 `aria-describedby` 关联给触发元素，读屏能读到。触发元素要有自己的可访问名称（图标按钮传 `aria-label`）。

## API

### EfTooltip

| 属性 | 类型 | 默认 | 说明 |
| --- | --- | --- | --- |
| `content` | `string` | — | 提示文字；也可以用 `#content` 插槽 |
| `open` | `boolean` | `undefined` | 受控展开状态，支持 `v-model:open` |
| `defaultOpen` | `boolean` | `false` | 非受控时的初始状态 |
| `side` | `"top" \| "bottom" \| "left" \| "right"` | `"top"` | 出现在触发元素的哪一侧，放不下自动翻边 |
| `align` | `"start" \| "center" \| "end"` | `"center"` | 和触发元素哪一边对齐 |
| `delay` | `number` | `undefined` | 悬停多久后出现，毫秒；不传跟随 Provider，裸用为 300；`0` 立即出现 |
| `arrow` | `boolean` | `true` | 是否带指向触发元素的小三角；关掉时间距从 8px 收到 2px |
| `disabled` | `boolean` | `false` | 不再出现，也不建立 `aria-describedby` |
| `panelClass` | `string` | — | 追加到提示面板上的 class，只做局部覆盖，不改变默认样式 |

| 事件 | 参数 | 说明 |
| --- | --- | --- |
| `update:open` | `(open: boolean)` | 展开状态变化 |
| `open` | — | 出现之后 |
| `close` | — | 消失之后 |

| 插槽 | 说明 |
| --- | --- |
| `default` | 触发元素，通常是一个按钮或链接 |
| `trigger` | 触发元素的显式写法；存在时优先于 `default` |
| `content` | 富内容提示，覆盖 `content` 属性 |

### EfTooltipProvider

| 属性 | 类型 | 默认 | 说明 |
| --- | --- | --- | --- |
| `delay` | `number` | `300` | 这一组统一的出现延迟，毫秒 |
| `timeout` | `number` | `400` | 一个提示消失后多久之内，旁边的提示免延迟 |

| 插槽 | 说明 |
| --- | --- |
| `default` | 一组相邻的提示 |

## 状态与交互

| 状态 | 表现 |
| --- | --- |
| 展开 | 状态变为 open，面板淡入并从触发元素一侧挪近 4px；状态落定后发出 `open` |
| 关闭 | 指针离开、失焦、`Esc` 或外部把 `open` 置为 `false` 时淡出；随后发出 `close` |
| 指针进入 | 悬停设备上等待 `delay`（默认 300ms，Provider 可覆盖），随后淡入 |
| 指针离开 | 立即关闭；但触发元素仍有键盘焦点时不关 |
| 键盘聚焦 | 可悬停设备上立即出现，不等延迟；触屏或不可悬停设备不出现 |
| 失焦 | 关闭 |
| `Esc` | 打开时关闭；在触发元素上按 Esc 会先止住冒泡，避免同时关掉外层弹窗 |
| 相邻切换 | 一条关闭后 400ms 内，下一条跳过延迟 |
| 受控 | `open` 由外部决定；指针与键盘行为仍会发出 `update:open` |
| disabled | 完全不进入打开流程，触发元素也不关联描述 |
| 触屏 | 不出现；内容仍通过隐藏副本提供给读屏 |

## 键盘

- `Tab` 聚焦触发元素；在可悬停设备上提示立即出现。
- `Shift + Tab` 离开，提示关闭。
- `Esc` 关闭提示；在触发元素上按键时事件在此止住，不会再传给页面上其他浮层。
- 提示本身不接收焦点，也不在 Tab 顺序里；里面不要放按钮或链接。

## 无障碍

- 面板角色是 `role="tooltip"`，不是对话框，也不抢焦点。
- 有内容且未禁用时，触发元素始终带着 `aria-describedby` 指向一份隐藏的说明副本，而不是指向浮层里的节点；提示没显示时读屏也能读到。
- 已有的 `aria-describedby` 会拼在一起，不会被覆盖；`content` 与 `aria-label` 文本完全相同时跳过关联，避免重复朗读。
- 触发元素必须有可访问名称：纯图标按钮传 `aria-label`，链接用可见文字。
- 提示文字里的强调、数字同样会进入隐藏副本，读屏读到的是完整一句话。

## 设计说明

- **出现前 300ms，消失不延迟。** 悬停需要一点耐心，避免扫过一排按钮时闪出一串提示；键盘聚焦则立即出现。Provider 只改变延迟，不改变关闭时机。
- **颜色取反。** 提示是一块和页面相反的颜色（亮色页面上是近黑，暗色页面上是近白），通过局部 `inverse` 主题实现；里面的强调色、键位也按这块底取值。没有阴影，靠色差与页面分开。
- **几何。** 直角、最大宽 256px，内边距 `0.375rem 0.625rem`，字号 `--text-sm`，行高跟随正文；距触发元素 8px，带 8px 小三角（旋转 45° 的方块），无三角时收到 2px。
- **动效。** 进出都是 200ms：淡入 + 位移 4px；提示是小件，没有方向性的拖尾，所以位移也用 `--duration-fast`。
- **只放一句话。** 需要交互的用[气泡卡片](/components/popover)，必须做完才能继续的用[弹窗](/components/dialog)。触屏上没有悬停，必要信息不要只放在这里。
- **读屏关联。** 展开时才给触发元素挂 `aria-describedby`，收起后移除；面板不带阴影。

## 相关

- [气泡卡片 Popover](/components/popover)：需要点击、需要放按钮时用它，提示只做一句话补充。
- [悬浮卡 HoverCard](/components/hover-card)：悬停预览链接去处，内容比一句提示多，但同样不可交互。
- [按键 Kbd](/components/kbd)：在提示里补快捷键时用键帽，组合键拆开写、加号连接。
