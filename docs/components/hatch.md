---
title: 斜纹 Hatch
description: 一块 −45° 的 6px 方格斜纹，三档密度；给条带状表面一点质感，或填"未探索"的留白。
---

# 斜纹 Hatch

一块纯装饰的 45° 斜纹：铺在条带、标题栏、工具条这类表面上，或者填未探索的区域。

## 三档密度

`bold` 是墨色 5% 的宽斜带，跟随主题；`mid` 比底色亮一档，压在深色控件上；`fine` 是很细的墨色斜带，用来填"留空"。三块的高度都由外面给，组件只负责长相。

<Demo label="三档密度">
    <div class="h-stack">
        <div class="h-bar">
            <EfHatch density="bold" />
        </div>
        <div class="h-bar h-bar--control">
            <EfHatch density="mid" />
        </div>
        <div class="h-bar h-bar--fine">
            <EfHatch density="fine" />
        </div>
    </div>
</Demo>

## 条带上的用法

尺寸不由组件给：高度、位置、底色交给使用方。放在标题条、分页条、工具条里时，让斜纹只占一条，文字压在上面。

<Demo label="标题条">
    <div class="h-titlebar">
        <EfHatch density="bold" />
        <div class="h-titlebar__label">
            SURVEY LOG / 03
        </div>
    </div>
</Demo>

## 深浅两套主题

同一档 `bold` 在两套主题下的取值不同：亮色下是深线，暗色下自动变成浅线。`mid` 有意固定为中性阶 700，它是压在深色控件上的，不跟主题翻。

<Demo label="深浅两套主题">
    <div class="h-stack h-stack--row">
        <div class="h-bar">
            <EfHatch density="bold" />
        </div>
        <div
            class="h-bar h-bar--control"
            data-theme="dark"
        >
            <EfHatch density="bold" />
        </div>
    </div>
</Demo>

## 只占一侧

斜纹是普通块级元素，宽高跟着父容器走；要它只占工具条的一端，就把它放进一个定宽的盒子。

<Demo label="工具条右侧">
    <div class="h-toolbar">
        <span class="h-toolbar__label">通讯频段</span>
        <div class="h-toolbar__texture">
            <EfHatch density="fine" />
        </div>
    </div>
</Demo>

## 填未探索的留白

比条带更常见的用法是"这块还没有数据"：细档斜纹铺满一块矩形，说明文字压在中间的实色小标签上。斜纹本身不表意，文字仍然要写出来。

<Demo label="未探索区域">
    <div class="h-blank">
        <EfHatch density="fine" />
        <span class="h-blank__label">未测绘</span>
    </div>
</Demo>

## 用法

```vue
<script setup lang="ts">
import { EfHatch } from "endfield-vue";
</script>

<template>
    <div class="titlebar">
        <EfHatch
            density="bold"
            class="titlebar__texture"
        />
        <span class="titlebar__label">行动记录</span>
    </div>
</template>

<style scoped>
.titlebar {
    position: relative;
    display: flex;
    align-items: center;
    min-height: 48px;
    padding: 0 16px;
    background-color: var(--ef-surface-muted);
}

.titlebar__texture {
    position: absolute;
    inset: 0;
}

.titlebar__label {
    position: relative;
}
</style>
```

## API

### Props

| 属性 | 类型 | 默认值 | 说明 |
| --- | --- | --- | --- |
| `density` | `'fine' \| 'mid' \| 'bold'` | `'bold'` | 斜带的宽度与颜色档位 |

### Emits

无。

### Slots

无。斜纹块不带内容。

## 变体与边界

| 档位 | 斜带厚度 | 颜色 | 用在哪 | 不要用 |
| --- | --- | --- | --- | --- |
| `bold` | 1.9px | 墨色 5%，跟随主题 | 标题带、条带、深色标题栏的底纹 | 正文下面的整页背景 |
| `mid` | 1.5px | 固定 `--color-neutral-700` | 压在深色控件、深色条带上的质感 | 亮色卡片，几乎看不出来 |
| `fine` | 0.75px | 墨色 60% | 填"未探索"的留白、图表底 | 小尺寸元素，1 倍屏容易出摩尔纹 |

## 无障碍

- `aria-hidden="true"`：它不承担任何含义，读屏不会读到。
- `pointer-events: none`、`user-select: none`：不挡点击、不被选中。
- 高对比模式与打印时整块隐藏——这两处不靠纹理传达信息。

## 设计说明

- **几何。** 全站统一：6px 方格（`--hatch-size`）、−45°、重复周期是边长的 0.7071 倍。三档只改斜带的垂直厚度与颜色：粗 1.9px、中 1.5px、细 0.75px。
- **跟随主题。** 粗档与细档用 `color-mix(in srgb, var(--ef-ink) N%, transparent)`，亮色下是深线、暗色下自动变成浅线；中档有意固定为 `--color-neutral-700`，它是压在深色控件上的。
- **边界。** 只给条带和控件用，不要铺满整页，也不要压在正文下面。斜纹很细，1 倍屏上可能出现摩尔纹——真机上确认一眼。
- **不只是视觉。** 需要"未探索"语义时，文字或图标仍要写出来；斜纹只能是第二层提示。

## 相关

- [纹理 Texture](/components/texture)：另一种点阵 / 网格底纹，需要更明显的质感时用它。
- [镂空字 GhostText](/components/ghost-text)：同样用斜纹，但掏在字形里，是版面背景层的写法。
- [警示条纹 HazardStripe](/components/hazard-stripe)：带含义的斜条，只给危险区域用，别和装饰斜纹混用。

<style scoped>
.h-stack {
    display: flex;
    flex-direction: column;
    gap: 12px;
    width: 320px;
    max-width: 100%;
}

.h-stack--row {
    flex-direction: row;
    flex-wrap: wrap;
}

.h-bar {
    height: 40px;
    overflow: hidden;
    background-color: var(--ef-surface-muted);
}

.h-bar--control {
    background-color: var(--ef-control);
}

.h-bar--fine {
    height: 72px;
    background-color: var(--ef-surface-sunken);
}

.h-bar > .ef-hatch {
    height: 100%;
}

.h-titlebar {
    position: relative;
    display: flex;
    width: 320px;
    max-width: 100%;
    min-height: 48px;
    align-items: center;
    padding: 0 16px;
    overflow: hidden;
    background-color: var(--ef-surface-muted);
}

.h-titlebar > :first-child {
    position: absolute;
    inset: 0;
}

.h-titlebar__label {
    position: relative;
    color: var(--ef-ink-secondary);
    font-family: var(--font-tech);
    font-size: var(--text-xs);
    letter-spacing: var(--tracking-label);
}

.h-toolbar {
    display: flex;
    width: 360px;
    max-width: 100%;
    align-items: stretch;
    overflow: hidden;
    border: 1px solid var(--ef-line);
    background-color: var(--ef-surface-raised);
}

.h-toolbar__label {
    flex: 1;
    padding: 12px 16px;
    color: var(--ef-ink-secondary);
    font-family: var(--font-tech);
    font-size: var(--text-xs);
    letter-spacing: var(--tracking-label);
}

.h-toolbar__texture {
    width: 96px;
    overflow: hidden;
}

.h-toolbar__texture > .ef-hatch {
    height: 100%;
}

.h-blank {
    position: relative;
    display: flex;
    width: 320px;
    max-width: 100%;
    height: 120px;
    align-items: center;
    justify-content: center;
    overflow: hidden;
    background-color: var(--ef-surface-sunken);
}

.h-blank > :first-child {
    position: absolute;
    inset: 0;
}

.h-blank__label {
    position: relative;
    padding: 4px 10px;
    color: var(--ef-ink-secondary);
    font-family: var(--font-tech);
    font-size: var(--text-xs);
    letter-spacing: var(--tracking-label);
    background-color: var(--ef-surface-raised);
    border: 1px solid var(--ef-line);
}
</style>
