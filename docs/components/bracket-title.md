---
title: 括号标题 BracketTitle
description: 把名称包在一对方括号里 [ 名称 ]，语气是"一个被归档的条目"；默认进入视口时括号先淡入、名称晚 100ms。
---

# 括号标题 BracketTitle

把名称包在一对方括号里 `[ 名称 ]`：人物、地点、物品的名称——"一个被归档的条目"。普通的分节标题请用 `EfSectionTitle`。

## 条目名称

括号比名称轻一档、颜色退到三级墨色；名称换行时右括号跟在最后一个字后面，不会停在第一行的行尾。

<Demo label="默认三级标题与条目字号" column>
    <EfBracketTitle>佩丽卡</EfBracketTitle>
    <EfBracketTitle>荒原站 · 03 号机组</EfBracketTitle>
</Demo>

## 标题层级与字号

`level` 决定渲染成哪个标题元素；字号用 class 或 style 覆盖，默认是名称用的 `--text-4xl`。层级按页面大纲选，不要为了让字更大就跳到 `h1`。

<Demo label="三级层级与逐级字号" column>
    <EfBracketTitle
        :level="1"
        style="font-size: var(--text-5xl)"
    >
        终末地工业
    </EfBracketTitle>
    <EfBracketTitle
        :level="2"
        style="font-size: var(--text-3xl)"
    >
        协议回收部门
    </EfBracketTitle>
    <EfBracketTitle
        :level="4"
        style="font-size: var(--text-2xl)"
    >
        陈千语
    </EfBracketTitle>
</Demo>

括号默认取当前文字色，压在深色版块上时由 `data-theme="dark"` 一起换掉名称与括号的颜色，不需要单独传色。

<Demo label="压在深色底上">
    <div class="bt-dark" data-theme="dark">
        <EfBracketTitle>安洁莉娜</EfBracketTitle>
    </div>
</Demo>

## 长名称换行

名称很长时整体自然换行；括号是行内文字而不是弹性盒，右括号会跟着最后一个字走。容器再窄也不会把 `[` 和名称拆到两行。

<Demo label="窄容器里的长名称" column>
    <div class="bt-narrow">
        <EfBracketTitle style="font-size: var(--text-2xl)">
            北境联合开拓区第三观测站旧档案室
        </EfBracketTitle>
    </div>
</Demo>

## 关闭入场动画

`animate=false` 时不观察视口，标题直接以最终状态出现。批量渲染的列表、打印视图或已经被父级动画带进来的场景用它，避免二次闪烁。

<Demo label="关掉入场：直接出现" column>
    <EfBracketTitle :animate="false">
        静默条目
    </EfBracketTitle>
    <EfBracketTitle :animate="false">
        另一条静默条目
    </EfBracketTitle>
</Demo>

## 用法

```vue
<script setup lang="ts">
import { EfBracketTitle } from "endfield-vue";
</script>

<template>
    <EfBracketTitle :level="3">
        佩丽卡
    </EfBracketTitle>
</template>
```

## API

### Props

| 属性 | 类型 | 默认值 | 说明 |
| --- | --- | --- | --- |
| `level` | `1 \| 2 \| 3 \| 4 \| 5 \| 6` | `3` | 标题层级，渲染成对应的 `h1`–`h6` |
| `animate` | `boolean` | `true` | 进入视口时播放一次入场；关掉后不做观察 |

### Emits

无。

### Slots

| 插槽 | 说明 |
| --- | --- |
| `default` | 名称，纯文字或行内元素 |

## 状态与交互

| 状态 | 表现 |
| --- | --- |
| 未进入视口 | 括号与名称 `opacity: 0`，不占动画时间，也不可交互 |
| 进入视口 | 两个括号先淡入，名称延迟 100ms 淡入，各 300ms；播完即止，不循环 |
| `animate=false` | 不创建 `IntersectionObserver`，直接显示 |
| 减少动态效果 | 由全局 `prefers-reduced-motion` 规则把动画时长压到接近 0，停在最终形态 |
| hover / active / focus | 标题不是控件，没有这些状态，也不进入 Tab 顺序 |

键盘：无自定义按键行为；标题只作为读屏的跳转目标存在。

## 无障碍

- 渲染成真实标题元素（`h1`–`h6`），读屏可以按标题层级跳转；`level` 要与页面大纲一致。
- 两个方括号 `aria-hidden="true"`，读屏只念名称，不会念成"左方括号、名称、右方括号"。
- 名称本身就是完整标题，不需要额外的 `aria-label`；不要用图片或纯图标代替名称。

## 设计说明

- **排在同一行内。** 括号和名称是行内的三段文字，而不是弹性盒：名称换行时右括号会跟在最后一个字后面。这是刻意的选择——弹性盒会把右括号留在第一行行尾。
- **括号。** 字重 500（比名称的 700 轻一档），颜色 `--ef-ink-tertiary`，与名称之间留 `0.4em`；左括号 `margin-right`、右括号 `margin-left`，不写空格字符。
- **字号与行高。** 默认 `--text-4xl`、`line-height: 1`；不写会继承正文的 1.6，看起来会松。
- **入场。** `ef-fade-in` 300ms `--ease-exit`，只淡入、不位移——行内的字做不了位移；名称的 100ms 延迟让括号先落位。
- **用法边界。** 只给"条目"性质的内容：人物、地点、物品。普通分节标题、按钮文字、正文强调都不要加括号。

## 相关

- [分节标题 SectionTitle](/components/section-title)：普通章节标题用它；BracketTitle 只用于被归档的条目名称。
- [页头 PageHeader](/components/page-header)：页面级标题与返回入口；BracketTitle 常作为页头里的主标题。
- [面板 Panel](/components/panel)：条目详情通常放在 Panel 里，标题再用 BracketTitle。

<style scoped>
.bt-dark {
    padding: 24px;
    background-color: var(--ef-surface-inverse);
}

.bt-narrow {
    width: 16rem;
    padding: 16px;
    border: 1px dashed var(--ef-line);
}
</style>
