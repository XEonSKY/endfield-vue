---
title: 按钮 Button
description: 六种变体、三档尺寸与加载态；一屏只放一个行动色，加载时保持宽度且仍是可聚焦按钮。
---

<script setup>
import { ref } from "vue";

const syncing = ref(false);
</script>

# 按钮 Button

页面里唯一需要被点击的东西。变体说明"这一下有多重要"，不是装饰。

<Demo label="六种变体">
    <EfButton>控制</EfButton>
    <EfButton variant="action">行动</EfButton>
    <EfButton variant="light">浅色</EfButton>
    <EfButton variant="back">返回</EfButton>
    <EfButton variant="text">查看详情</EfButton>
    <EfButton variant="danger">销毁</EfButton>
</Demo>

按视觉重量排：`control` 是默认，`action` 是当前页唯一的主行动，`light` 给深色底，`back` 表示向上返回，`text` 是最轻的行内入口，`danger` 只用于不可逆操作。

## 何时使用

| 变体 | 用在哪 | 不要用 |
| --- | --- | --- |
| `control` | 默认的次要操作、工具栏、表单提交 | 一屏多个时不要都想要"更重" |
| `action` | 当前页面唯一的主行动 | 同一屏放两个；它不做确认 |
| `light` | 深色底上的次要项、卡片里的轻操作 | 亮色页上的主行动 |
| `back` | 返回上一级 | 前进、跳转首页 |
| `text` | 低强调的"查看全部"、行内跳转 | 会改变数据的操作 |
| `danger` | 不可逆的销毁、停用 | 普通删除（先用 Dialog 确认） |

## 尺寸

三档高度 32 / 40 / 56px，字号依次 `--text-sm` / `--text-base` / `--text-lg`。同一组按钮用同一档；`sm` 只适合密集工具栏，不要拿它当默认。

<Demo label="三档尺寸">
    <EfButton size="sm">小</EfButton>
    <EfButton>中</EfButton>
    <EfButton size="lg">大</EfButton>
</Demo>

## 加载与图标

<Demo label="加载态与两侧图标">
    <EfButton loading>同步</EfButton>
    <EfButton loading loading-text="同步中">同步</EfButton>
    <EfButton variant="light">
        <template #icon-start>
            <Upload :size="14" />
        </template>
        上传
    </EfButton>
    <EfButton variant="action">
        前往
        <template #icon-end>
            <ArrowRight :size="16" />
        </template>
    </EfButton>
</Demo>

- `loading` 保留原宽度、不响应点击，但**不是禁用**：焦点与读屏的"忙碌"状态都还在。
- 传了 `loading-text` 之后按两段文字里较宽的一段定宽，切换时不跳动。
- 图标插槽名是 `icon-start` / `icon-end`；无图标时仅显示旋转方块。
- 图标尺寸跟着档位走：`sm` 14px、`md` 16px、`lg` 20px；插槽里不要写死更大的尺寸，否则会顶高行高。

## 禁用

三种变体的禁用态：有底色的两种换成统一的灰底灰字，`text` 只把字与下划线一起变浅。按钮形态用原生 `disabled`，不响应点击、也不进入 Tab 顺序；链接形态没有 `href`，带 `aria-disabled`，仍可聚焦。

<Demo label="三种变体的禁用态">
    <EfButton disabled>控制</EfButton>
    <EfButton variant="action" disabled>行动</EfButton>
    <EfButton variant="text" disabled>查看详情</EfButton>
    <EfButton variant="back" disabled>返回</EfButton>
    <EfButton variant="danger" disabled>销毁</EfButton>
</Demo>

## 加载文案不跳宽

点一次"同步"，按钮进入加载态并切换成"正在同步数据"；两段文字按较宽的一段定宽，所以整颗按钮的宽度不变，旁边的元素也不会被推动。

<Demo label="加载文案不跳宽">
    <EfButton
        variant="action"
        :loading="syncing"
        loading-text="正在同步数据"
        @click="syncing = !syncing"
    >
        同步数据
    </EfButton>
    <EfButton
        variant="light"
        size="sm"
        @click="syncing = !syncing"
    >
        切换加载态
    </EfButton>
</Demo>

## 宽度与链接

<Demo label="通栏与链接形态">
    <div style="display: grid; gap: 12px; width: 100%; max-width: 420px;">
        <EfButton variant="action" block>通栏行动</EfButton>
        <EfButton href="#api">渲染成链接</EfButton>
        <EfButton href="#api" disabled>禁用链接</EfButton>
    </div>
</Demo>

传 `href` 时渲染成 `<a>`；禁用时去掉地址并把 `role` 改回 `link`、标 `aria-disabled`，读屏仍能读出"不可用"，但点不动也不会跳转。`target`、`rel` 等未声明的属性会原样落到根元素上。

## 用法

```vue
<script setup lang="ts">
import { ref } from "vue";
import { EfButton } from "endfield-vue";

const submitting = ref(false);
</script>

<template>
    <EfButton
        variant="action"
        :loading="submitting"
        loading-text="正在提交"
        @click="submitting = true"
    >
        提交
    </EfButton>

    <EfButton href="/archive" variant="text">
        打开档案
    </EfButton>
</template>
```

## API

### Props

| 属性 | 说明 | 类型 | 默认值 |
| --- | --- | --- | --- |
| `variant` | 变体 | `"control" \| "action" \| "light" \| "back" \| "text" \| "danger"` | `"control"` |
| `size` | 高度 32 / 40 / 56px | `"sm" \| "md" \| "lg"` | `"md"` |
| `loading` | 提交中：显示旋转指示，尺寸不变，不响应点击 | `boolean` | `false` |
| `loadingText` | 提交中的文字，按两段较宽者定宽 | `string` | `undefined` |
| `block` | 撑满容器宽度 | `boolean` | `false` |
| `disabled` | 禁用 | `boolean` | `false` |
| `href` | 传了渲染成 `<a>`；禁用时去掉地址 | `string` | `undefined` |
| `type` | 原生按钮类型；`href` 存在时不输出 | `"button" \| "submit" \| "reset"` | `"button"` |

### Emits

| 事件 | 说明 | 参数 |
| --- | --- | --- |
| `click` | 点击；禁用或加载中不触发 | `MouseEvent` |

### Slots

| 插槽 | 说明 |
| --- | --- |
| `default` | 按钮文字 |
| `icon-start` | 文字左侧图标，和文字之间隔一条细竖线；`loading` 时被旋转方块替换（`action` 与 `text` 除外） |
| `icon-end` | 文字右侧图标；`text` 变体没给插槽时默认显示斜箭头 |

## 状态与交互

| 状态 | 表现 |
| --- | --- |
| hover（control / danger / light / back） | 底色提亮或加深一档，字色不变或转白；不上浮、不放大、不加阴影 |
| hover（action） | 底色不变，右侧分隔线的不透明度 10% → 15% |
| hover（text） | 不动画，末尾斜箭头向右下轻移 2px（200ms） |
| active | 底色降到按下档（`--ef-action-pressed` 等），无缩放 |
| focus-visible | 2px `--ef-focus` 焦点环，偏移 2px；鼠标点击不出现 |
| disabled | 灰底灰字（`text` 只变字色）、`cursor: not-allowed`、不触发 `click`；按钮形态用原生 `disabled`，不进入 Tab 顺序 |
| loading | `aria-busy="true"`、`pointer-events: none`、不触发 `click`；可聚焦，读屏仍能读到按钮名与忙碌状态 |
| 链接形态 | 渲染成 `<a href>`；禁用时无 `href`、`role="link"`、`aria-disabled="true"` |

键盘：

- `Tab` / `Shift+Tab`：进入 / 离开按钮；禁用按钮是原生 `disabled`，会被跳过；禁用的链接形态仍可聚焦（带 `aria-disabled`）。
- `Enter`：触发按钮；链接形态下同样触发跳转。
- `Space`：触发按钮；链接形态下**不触发**，这是原生 `<a>` 的行为，不要为它补键盘处理。
- 没有方向键、`Home` / `End` 或 `Esc` 行为。

## 无障碍

- 有 `href` 时是真正的 `<a>`，可右键、可复制地址、可被读屏识别为链接；否则是原生 `<button>`，`type` 默认 `button`，放进表单不会误提交。
- 加载态用 `aria-busy` 而不是把按钮改成 `disabled`：读屏会念"忙碌"，用户知道等待而不是失败。
- 纯图标按钮不要用 `EfButton`——用 `EfIconButton` 并传 `aria-label`；`EfButton` 的文字是它的可访问名称。
- 高对比模式下带底色的变体会补一圈 `ButtonText` 线，图标、分隔线与旋转方块改用按钮字色。

## 设计说明

- **几何**：高度 32 / 40 / 56px；左右内边距 `sm` 16px、`md` 24px、`lg` 32px；圆角统一 4px（`--radius-sm`），并排时外形一致。
- **最小宽度**：`sm` 64px、`md` 96px、`lg` 160px；`action` 的右侧多留一条窄条放分隔线与加载方块，所以右内边距比左内边距大。
- **行动色分隔线**：`action` 右侧一条 2–3px 竖线，高度 65%，颜色是行动前景色的 10%；悬停 / 按下逐步提到 15% / 20%，不换色——它已经是最重的行动。
- **图标与竖线**：有起始图标（含 `back` 的默认左箭头）时，图标与文字之间画 1px、字色 30% 的竖线，高度 12–16px 随档位。
- **动效**：底色与字色 200ms `--ease-standard`；只在 `text` 变体的末尾箭头上做 200ms 位移。没有任何弹跳、上浮或阴影变化。
- **令牌**：`--ef-button`、`--ef-control`、`--ef-action`、`--ef-on-action`、`--ef-ink`、`--ef-ink-disabled`、`--ef-disabled`、`--ef-focus`、`--shadow-xs` / `--shadow-md`。

## 相关

- [图标按钮 IconButton](/components/icon-button)：只有图标、没有文字的按钮用它，并配 `aria-label`。
- [按钮组 ButtonGroup](/components/button-group)：取消 / 确认这类成组的操作，用组来统一间距与对齐。
- [加载器 Loader](/components/loader)：整块区域的等待状态，而不是一次提交的按钮内加载。
