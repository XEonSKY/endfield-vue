---
title: 虚线指示 DashIndicator
description: 一排短横线表示"共几项、在第几项"：当前一根加长并换色，越界自动夹到合法范围，只做指示不可点击。
---

<script setup lang="ts">
import { ref } from "vue";

const index = ref(2);
</script>

# 虚线指示 DashIndicator

一排短横线表示"共几项、在第几项"。只做指示，不可点击；要能翻动，旁边配一对翻页钮。

## 跟随翻页

下面用一对按钮改 `index`：当前一根除了换色还加长一倍，翻页时能看出往哪个方向走。

<Demo label="跟随翻页">
    <div class="di-demo">
        <EfDashIndicator
            :count="6"
            :index="index"
        />
        <div class="di-actions">
            <EfButton
                size="sm"
                @click="index = Math.max(0, index - 1)"
            >
                上一项
            </EfButton>
            <EfButton
                size="sm"
                @click="index = Math.min(5, index + 1)"
            >
                下一项
            </EfButton>
        </div>
    </div>
</Demo>

## 放不下时收窄

各根等比收窄，不会顶出容器。窄栏里把 `count` 控制在一屏能看全的范围内。

<Demo label="窄容器">
    <div class="di-narrow">
        <EfDashIndicator
            :count="8"
            :index="4"
        />
    </div>
</Demo>

项数很少时不必收窄，短横自然铺开，当前项仍比其余宽一倍。

<Demo label="共 3 项">
    <EfDashIndicator
        :count="3"
        :index="0"
    />
</Demo>

## 和文字计数并排

短横负责"扫一眼比例"，精确到第几个交给旁边的等宽数字。两者都从同一份状态取值，不要各算一套。

<Demo label="与文字计数">
    <div class="di-count">
        <span class="di-count__text">03 / 06</span>
        <EfDashIndicator
            :count="6"
            :index="2"
        />
    </div>
</Demo>

## 边界值

`index` 越界会被夹到 `0 .. count - 1`；`count` 为 0 时整排不画。真实界面里不该出现后两种情况——它们通常是后端分页算错了，先修数据，不要指望组件兜住。

<Demo label="单项、越界与空">
    <div class="di-cases">
        <div class="di-case">
            <span class="di-case__label">count=1 / index=0</span>
            <EfDashIndicator
                :count="1"
                :index="0"
            />
        </div>
        <div class="di-case">
            <span class="di-case__label">count=5 / index=9（夹到第 5 项）</span>
            <EfDashIndicator
                :count="5"
                :index="9"
            />
        </div>
        <div class="di-case">
            <span class="di-case__label">count=0（不画）</span>
            <EfDashIndicator
                :count="0"
                :index="0"
            />
        </div>
    </div>
</Demo>

## 状态对照

组件没有交互状态，只有"当前 / 其余"两种画法。

| 位置 | 宽度 | 颜色 | 说明 |
| --- | --- | --- | --- |
| 当前一项 | 32px（`2rem`） | `--ef-accent-ink` | 宽度与颜色同时变，不只靠色相区分 |
| 其余各项 | 16px（`1rem`） | `--ef-line-strong` | 与卡片分隔线同一档 |
| 整排 | 自适应 | — | 容器放不下时各根等比收窄，间距固定 4px |
| `count=0` | — | — | 不渲染任何短横 |

## 用法

```vue
<script setup lang="ts">
import { ref } from "vue";
import { EfDashIndicator } from "endfield-vue";

const index = ref(0);
</script>

<template>
    <EfDashIndicator
        :count="5"
        :index="index"
    />
</template>
```

## API

### Props

| 属性 | 类型 | 默认值 | 说明 |
| --- | --- | --- | --- |
| `count` | `number` | 必填 | 一共几项；向下取整并夹到 0 以上 |
| `index` | `number` | 必填 | 当前是第几项，从 0 起；越界会被夹到合法范围 |

### Emits

无。它不可点击，翻页由旁边的按钮或 Navigator 负责。

### Slots

无。

## 无障碍

- 根节点是 `role="img"`，名字是"第 N 项，共 M 项"；一排短横本身对读屏隐藏。
- 它不接收焦点、不响应键盘：不要把点击或翻页绑在它身上。
- 高对比模式下当前一根改用系统 `Highlight`、其余用 `CanvasText`，宽度差仍然存在。

## 设计说明

- **长度。** 普通一根 16px 宽、2px 高；当前一根 32px，颜色换成 `--ef-accent-ink`。宽度与颜色都走 `--duration-base`（300ms）与 `--ease-standard`，翻页时能看出方向。
- **间距。** 根与根之间固定 `4px`，整体 `max-width: 100%`、`min-width: 0`，靠 `flex: 0 1 auto` 收窄而不是换行。
- **越界。** `count` 向下取整并夹到 0 以上，`index` 夹到 `0 .. count - 1`；`count` 为 0 时整排不画。
- **读屏。** 用 `role="img"` + `aria-label` 一句话报完，避免读屏逐个念 6 个空 `span`。
- **高对比模式。** 底色会被系统换掉，当前一根改用 `Highlight`、其余用 `CanvasText`，仍然分得清。

## 相关

- [导航器 Navigator](/components/navigator)：同样是"第几项 / 共几项"，它带上一项、下一项按钮，适合真正要翻的场合。
- [轮播 Carousel](/components/carousel)：滑动切换内容，指示条通常跟着轮播位置走。
- [图片查看 ImageViewer](/components/image-viewer)：大图层里用"第 N 张，共 M 张"的文字替代短横。

<style scoped>
.di-demo {
    display: flex;
    flex-direction: column;
    gap: 16px;
    width: 320px;
    max-width: 100%;
}

.di-actions {
    display: flex;
    gap: 8px;
}

.di-narrow {
    width: 160px;
    max-width: 100%;
    padding: 8px;
    border: 1px dashed var(--ef-line);
}

.di-cases {
    display: grid;
    gap: 12px;
    width: 320px;
    max-width: 100%;
}

.di-case {
    display: flex;
    flex-direction: column;
    gap: 6px;
}

.di-count {
    display: flex;
    align-items: center;
    gap: 12px;
}

.di-count__text {
    color: var(--ef-ink-secondary);
    font-family: var(--font-tech);
    font-size: var(--text-xs);
    letter-spacing: var(--tracking-label);
    white-space: nowrap;
}

.di-case__label {
    color: var(--ef-ink-tertiary);
    font-family: var(--font-tech);
    font-size: var(--text-micro);
    letter-spacing: var(--tracking-label);
}
</style>
