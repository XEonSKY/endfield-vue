---
title: 底纹 Texture
description: 点阵、工程网格、等高线三种低对比底纹，铺在内容之下；支持用 CSS 变量调密度与颜色，装饰层不挡点击。
---

# 底纹 Texture

铺在内容之下的一层底纹，纯装饰：印刷感用点阵，图纸感用网格，地理感用等高线。

## 三种语气

`dots` 是 16px 间距的印刷网点，最安静，适合卡片与弹窗的底；`grid` 是 72px 的工程网格，给"图纸"的语境；`contour` 是从右下角向左上淡出的等高线，地理与测绘的语境。三块都铺满 `112px` 高的容器，可以直接比较密度。

<Demo label="点阵、网格与等高线">
    <div class="t-cell">
        <EfTexture variant="dots" />
        <div class="t-cell__content">
            dots · 印刷网点
        </div>
    </div>
    <div class="t-cell">
        <EfTexture variant="grid" />
        <div class="t-cell__content">
            grid · 工程网格
        </div>
    </div>
    <div class="t-cell">
        <EfTexture variant="contour" />
        <div class="t-cell__content">
            contour · 等高线
        </div>
    </div>
</Demo>

## 垫在卡片底上

底纹要垫在内容下面：给父容器 `position: relative`，再让内容自己带一层实色，别让纹理穿过正文。下面这张卡的正文压在 `--ef-surface-raised` 上，底纹只在留白里露出来。

<Demo label="卡片：内容压实色底">
    <div class="t-card">
        <EfTexture variant="dots" />
        <div class="t-card__body">
            <p class="t-card__meta">
                // FIELD NOTE 08
            </p>
            <p class="t-card__title">
                荒原站的供电记录
            </p>
            <p class="t-card__text">
                底纹只出现在留白里，正文压在自己的实色底上。
            </p>
        </div>
    </div>
</Demo>

## 调整密度与强度

三种底纹都读 CSS 变量，直接写在 `EfTexture` 的 `style` 上就能改：点阵用 `--dot-gap` 与 `--dot-color`，网格用 `--grid-gap` 与 `--grid-color`，等高线用 `--contour-size` 与 `--contour-position`。改强度要克制，底纹永远弱于界面里真实的线。

<Demo label="用变量改密度与颜色">
    <div style="display: grid; gap: 12px; width: 100%;">
        <div class="t-cell">
            <EfTexture
                variant="dots"
                style="--dot-gap: 8px; --dot-size: 1.5px;"
            />
            <div class="t-cell__content">
                点阵加密到 8px、点加大到 1.5px
            </div>
        </div>
        <div class="t-cell">
            <EfTexture
                variant="grid"
                style="--grid-gap: 32px;"
            />
            <div class="t-cell__content">
                网格收到 32px，坐标感更强
            </div>
        </div>
        <div class="t-cell">
            <EfTexture
                variant="contour"
                style="--contour-size: 22rem; --contour-position: 0% 100%;"
            />
            <div class="t-cell__content">
                等高线缩小并挪到左下角
            </div>
        </div>
    </div>
</Demo>

## 深色块上换色

底纹默认用"当前墨色"的 10% / 6% / 18%，在反转块上几乎看不见。这时把 `--dot-color` 一类变量换成浅色（例如 `--color-neutral-0` 的低透明度），并且仍然只用在一层空装饰上。

<Demo label="反转块：把点阵换成浅色">
    <div class="t-dark">
        <EfTexture
            variant="dots"
            style="--dot-color: color-mix(in srgb, var(--color-neutral-0) 16%, transparent); --dot-gap: 12px;"
        />
        <div class="t-dark__body">
            <p class="t-card__meta" style="color: var(--color-neutral-300);">
                // NIGHT SHIFT
            </p>
            <p class="t-card__title" style="color: var(--color-neutral-0);">
                夜间值班记录
            </p>
            <p class="t-card__text" style="color: var(--color-neutral-300);">
                深色底上的点阵要单独给颜色，默认的墨色会消失。
            </p>
        </div>
    </div>
</Demo>

## 用法

```vue
<script setup lang="ts">
import { EfTexture } from "endfield-vue";
</script>

<template>
    <section class="panel">
        <EfTexture variant="grid" />
        <div class="panel__content">
            垫了实色底的内容
        </div>
    </section>
</template>

<style scoped>
.panel {
    position: relative;
    overflow: clip;
}

.panel__content {
    position: relative;
    padding: 24px;
    background-color: var(--ef-surface-raised);
}
</style>
```

## API

### Props

| 属性 | 类型 | 默认值 | 说明 |
| --- | --- | --- | --- |
| variant | `"dots" \| "grid" \| "contour"` | `"dots"` | 底纹种类 |

### Emits

无。

### Slots

无。它是一层空的装饰层。

`class` 与 `style` 落在这一层 `<div>` 上，所以可以直接用 `style` 覆写下面的 CSS 变量。

### CSS 变量

| 变量 | 适用 | 默认 |
| --- | --- | --- |
| `--dot-color`、`--dot-size`、`--dot-gap` | dots | 墨色 10%、1px、16px |
| `--grid-color`、`--grid-gap` | grid | 墨色 6%、72px |
| `--contour-color`、`--contour-size`、`--contour-position` | contour | 墨色 18%、30rem、右下角 |

## 使用规则

底纹没有 hover、focus、disabled 这些状态，也永远不该有：它不可点击、不可聚焦、不可选中。

| 情形 | 建议 |
| --- | --- |
| 一个视口里 | 只选一种底纹，混排会让页面像两种风格拼起来 |
| 界面里已经有真实坐标系（图表、地图） | 不要再铺装饰网格，会与真网格混淆 |
| 正文很长 | 内容自带实色底，或把底纹限制在页边与留白里 |
| 深色 / 反转块 | 用 CSS 变量换成浅色，不要沿用默认墨色 |
| 大面积 | 降低强度而不是加密，密到一定程度会变成噪点 |
| 打印 | 自动隐藏；高对比模式下也隐藏 |

## 无障碍

- 根元素固定 `aria-hidden="true"`，读屏完全跳过；不要在这层里放任何有意义的文字或图片。
- `pointer-events: none` + `user-select: none`：它不会挡住下面内容的点击与选择，也不会被拖选进复制内容。
- 底纹不携带信息：如果纹理在表达"这里可以放东西"或"这是图纸"，请用文字或带名称的区域补上同样的含义。
- 高对比模式（`forced-colors: active`）与打印时整层隐藏，避免装饰线与系统强调色、纸张墨色打架。
- 底纹与文字的对比度不做保证——正文必须压在自己的实色底上，不能直接落在点阵上。

## 设计说明

- **定位**：组件自身是 `position: absolute; inset: 0`，铺满最近的定位祖先。父容器要自己写 `position: relative`，需要裁切时再加 `overflow: clip`。
- **等高线是遮罩**：曲线是 `mask-image`、颜色由 `background-color` 给，这样颜色能跟着主题变；代价是它会把元素自己的内容一起遮掉，所以只能用在这层空装饰上。
- **对比度**：三种底纹都必须在最暗和最亮的屏幕上"看得见但不抢眼"。网格线要弱于界面里任何真实的线：表格线、分隔线、连接线。
- **几何**：点阵 1px 点、16px 间距；网格 1px 线、72px 间距；两者都是无缝平铺。等高线是 30rem 一张的遮罩、不重复，锚在右下角随容器边缘被裁断。
- **令牌**：颜色默认由 `--ef-ink` 派生（`color-mix`），所以亮暗主题自动适配；覆写时用 `--color-neutral-*` 这类原始色。
- **三种语气**：点阵、网格与等高线，变量命名统一；高对比与打印时整体隐藏。

## 相关

- [斜纹 Hatch](/components/hatch)：需要更明确的"禁区 / 施工"含义时用斜纹，底纹只负责质感。
- [危险条纹 HazardStripe](/components/hazard-stripe)：警示性的重复条纹用它，不要拿底纹代替。
- [面板 Panel](/components/panel)：底纹最常见的落点，放进 Panel 的留白里。

<style scoped>
.t-cell {
    position: relative;
    width: 100%;
    min-height: 112px;
    overflow: clip;
}

.t-cell__content {
    position: relative;
    display: flex;
    height: 112px;
    align-items: center;
    justify-content: center;
    color: var(--ef-ink-secondary);
    font-family: var(--font-tech);
    font-size: var(--text-xs);
    letter-spacing: var(--tracking-label);
    background-color: color-mix(in srgb, var(--ef-surface) 72%, transparent);
}

.t-card {
    position: relative;
    width: 360px;
    max-width: 100%;
    overflow: clip;
}

.t-card__body {
    position: relative;
    padding: 20px;
    background-color: var(--ef-surface-raised);
}

.t-card__meta {
    margin: 0 0 8px;
    color: var(--ef-ink-tertiary);
    font-family: var(--font-tech);
    font-size: var(--text-micro);
    letter-spacing: var(--tracking-label);
}

.t-card__title {
    margin: 0 0 6px;
    color: var(--ef-ink);
    font-size: var(--text-lg);
    font-weight: 700;
}

.t-card__text {
    margin: 0;
    color: var(--ef-ink-secondary);
    font-size: var(--text-sm);
    line-height: 1.6;
}

.t-dark {
    position: relative;
    width: 360px;
    max-width: 100%;
    overflow: clip;
    background-color: var(--color-neutral-950);
}

.t-dark__body {
    position: relative;
    padding: 20px;
    background-color: color-mix(in srgb, var(--color-neutral-950) 88%, transparent);
}
</style>
