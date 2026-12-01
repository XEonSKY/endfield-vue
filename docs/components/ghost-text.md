---
title: 镂空字 GhostText
description: 版面背景层里的一个词或编号，用斜纹或 1.5px 描边掏空；不参与读屏，位置与裁切交给使用方。
---

# 镂空字 GhostText

版面背景层里的一个词或一个编号，不是标题：`hatch` 用细斜纹填充，`outline` 只有一圈描边，`solid` 是纯墨色。

## 两种画法

同一句话写成三种取法：`hatch` 最重，`outline` 只留轮廓，`solid` 用来压一层很浅的墨色。字号用 `style` 覆盖，默认值是 `--text-ghost`。

<Demo label="三种取法">
    <div class="gt-stage">
        <EfGhostText
            variant="hatch"
            style="font-size: var(--text-5xl)"
        >
            SURVEY
        </EfGhostText>
    </div>
    <div class="gt-stage">
        <EfGhostText
            variant="outline"
            style="font-size: var(--text-5xl)"
        >
            ARCHIVE
        </EfGhostText>
    </div>
    <div class="gt-stage">
        <EfGhostText
            variant="solid"
            style="font-size: var(--text-5xl); color: var(--ef-ink-tertiary)"
        >
            LOG
        </EfGhostText>
    </div>
</Demo>

## 版块里的背景字

通常是绝对定位在一个 `position: relative + overflow: clip` 的版块里，越过边界被裁掉；正文压在自己的实色底上，别让巨字穿过。

<Demo label="版块背景">
    <div class="gt-hero">
        <EfGhostText
            variant="hatch"
            class="gt-hero__ghost"
            style="font-size: 6rem"
        >
            DELTA
        </EfGhostText>
        <div class="gt-hero__body">
            <p class="gt-hero__meta">
                // ZONE 04
            </p>
            <p class="gt-hero__title">
                三角裂隙
            </p>
            <p class="gt-hero__text">
                一个版块只放一个词；窄屏上往往直接去掉更好。
            </p>
        </div>
    </div>
</Demo>

## 深色版块里的描边

两种画法的墨色都取当前主题的 `--ef-ink`，放进 `data-theme="dark"` 的局部主题里会自动改成浅色，不需要单独传颜色。

<Demo label="深色版块">
    <div
        class="gt-stage gt-stage--dark"
        data-theme="dark"
    >
        <EfGhostText
            variant="outline"
            style="font-size: var(--text-5xl)"
        >
            NIGHT
        </EfGhostText>
    </div>
</Demo>

## 编号

短编号比长单词更适合做背景：它不会在窄容器里被裁掉一半，也不容易和正文打架。

<Demo label="编号背景">
    <div class="gt-card">
        <EfGhostText
            variant="hatch"
            class="gt-card__ghost"
            style="font-size: 4.5rem"
        >
            07
        </EfGhostText>
        <div class="gt-card__body">
            <p class="gt-card__meta">
                站点编号
            </p>
            <p class="gt-card__title">
                N-07 三号管廊中继
            </p>
        </div>
    </div>
</Demo>

## 用法

```vue
<script setup lang="ts">
import { EfGhostText } from "endfield-vue";
</script>

<template>
    <section class="hero">
        <EfGhostText
            variant="hatch"
            class="hero__ghost"
        >
            DELTA
        </EfGhostText>
        <div class="hero__content">
            正文
        </div>
    </section>
</template>

<style scoped>
.hero {
    position: relative;
    overflow: clip;
}

.hero__ghost {
    position: absolute;
    right: -0.1em;
    bottom: -0.2em;
    font-size: var(--text-6xl);
}

.hero__content {
    position: relative;
    background-color: var(--ef-surface-raised);
}
</style>
```

## API

### Props

| 属性 | 类型 | 默认值 | 说明 |
| --- | --- | --- | --- |
| `variant` | `'hatch' \| 'outline' \| 'solid'` | `'hatch'` | 斜纹填充 / 描边 / 纯墨色 |

### Emits

无。

### Slots

| 插槽 | 说明 |
| --- | --- |
| `default` | 要显示的字，通常是一个短词或编号 |

## 变体对照

| 变体 | 画法 | 用在哪 | 不要用 |
| --- | --- | --- | --- |
| `hatch` | 字形透明，6px 方格斜纹做 `background-clip: text`，斜线 0.75px | 版块主背景字、编号 | 小字号，斜纹会糊成一片 |
| `outline` | `-webkit-text-stroke: 1.5px`，墨色 22% | 压在深色版块上的大词 | 很细的字重，描边会填掉字腔 |
| `solid` | 直接取 `--ef-ink`（可被 `color` 覆盖） | 需要更实、更近的编号 | 和正文同一层，会读成标题 |

## 无障碍

- `aria-hidden="true"`：读屏不需要听到这个背景词；版块的语义由真实的标题承担。
- `pointer-events: none`、`user-select: none`：不挡点击、不被选中。
- 纯装饰：不要在这里放"只有背景字里才有"的信息。

## 设计说明

- **字号。** 默认 `var(--text-ghost)`（`clamp(5rem, 10.4vw, 12.5rem)`）、`--font-display`、字重 800、`letter-spacing: -0.04em`、全大写、不换行；要改字号用 `style` 或 class 覆盖。
- **画法。** `hatch` 把字设为透明、用斜纹做 `background-clip: text`；`outline` 用 `-webkit-text-stroke` 画 1.5px 描边；两者都跟着主题取墨色。`solid` 保留实色，通常再压一档 `--ef-ink-tertiary`。
- **内容。** 写与版块相关的真实词语，一个版块一个，短到能一眼看完。它是背景层，不是标题，也不是装饰性乱码。
- **裁切。** 组件只管长相，不管位置与裁切——由使用方绝对定位，并让父容器裁掉越界的部分；父容器没有 `overflow: clip` 时巨字会顶出布局。

## 相关

- [斜纹 Hatch](/components/hatch)：同一套斜纹，但不掏在字里，适合铺条带。
- [纹理 Texture](/components/texture)：点阵、网格这类底纹，和背景字一起用要控制层数。
- [分节标题 SectionTitle](/components/section-title)：页面里真正的标题层级，别让背景字抢它的位置。

<style scoped>
.gt-stage {
    position: relative;
    width: 100%;
    overflow: clip;
    background-color: var(--ef-surface-sunken);
}

.gt-stage--dark {
    background-color: var(--color-neutral-950);
}

.gt-hero {
    position: relative;
    width: 380px;
    max-width: 100%;
    overflow: clip;
    background-color: var(--ef-surface-sunken);
}

.gt-hero__ghost {
    position: absolute;
    right: -0.08em;
    bottom: -0.18em;
}

.gt-hero__body {
    position: relative;
    width: 72%;
    padding: 20px;
    background-color: var(--ef-surface-raised);
}

.gt-hero__meta {
    margin: 0 0 8px;
    color: var(--ef-ink-tertiary);
    font-family: var(--font-tech);
    font-size: var(--text-micro);
    letter-spacing: var(--tracking-label);
}

.gt-hero__title {
    margin: 0 0 6px;
    color: var(--ef-ink);
    font-size: var(--text-xl);
    font-weight: 700;
}

.gt-hero__text {
    margin: 0;
    color: var(--ef-ink-secondary);
    font-size: var(--text-sm);
    line-height: 1.6;
}

.gt-card {
    position: relative;
    width: 320px;
    max-width: 100%;
    overflow: clip;
    border: 1px solid var(--ef-line);
    background-color: var(--ef-surface-sunken);
}

.gt-card__ghost {
    position: absolute;
    right: -0.06em;
    bottom: -0.16em;
}

.gt-card__body {
    position: relative;
    width: 78%;
    padding: 16px;
    background-color: var(--ef-surface-raised);
}

.gt-card__meta {
    margin: 0 0 4px;
    color: var(--ef-ink-tertiary);
    font-family: var(--font-tech);
    font-size: var(--text-micro);
    letter-spacing: var(--tracking-label);
}

.gt-card__title {
    margin: 0;
    color: var(--ef-ink);
    font-size: var(--text-base);
    font-weight: 700;
}
</style>
