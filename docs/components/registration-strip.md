---
title: 注册色条 RegistrationStrip
description: 品红、青、黄三段的微条，来自印刷校准的注册标记；纯装饰，一个版块最多一处
---

# 注册色条 RegistrationStrip

品红、青、黄三段的微条，来自印刷校准的注册标记；纯装饰，一个版块最多一处。

## 横条与分隔线

横条高 3px、每段 64px；加 `rule` 会在后面接一段灰线并撑满容器，用作名称下方的分隔线。

上面是裸横条，下面加了 `rule`：三段之后接一条 `--ef-line` 灰线，把剩余宽度撑满。

<Demo label="横条与分隔线">
    <div class="rs-stack">
        <EfRegistrationStrip />
        <EfRegistrationStrip rule />
    </div>
</Demo>

## 竖条

竖条是三段 6 × 14px 叠放，贴在标签或卡片的左缘。

这里放在一张小卡片的左边，与 `// FIELD NOTE` 微标、标题并排；`rule` 对竖条无效。

<Demo label="竖条">
    <div class="rs-label">
        <EfRegistrationStrip orientation="vertical" />
        <div class="rs-label__text">
            <p class="rs-label__meta">
                // FIELD NOTE
            </p>
            <p class="rs-label__title">
                采样记录 08
            </p>
        </div>
    </div>
</Demo>

## 窄容器下的收窄

横条每段 64px，但允许等比收窄；容器只有 160px 时三段仍并排，只是变短，不会换行或溢出。

<Demo label="窄容器收窄">
    <div style="width: 160px; max-width: 100%; padding: 12px; border: 1px solid var(--ef-line);">
        <EfRegistrationStrip rule />
    </div>
</Demo>

## 竖条上的 rule

竖条忽略 `rule`：竖排时没有「剩余宽度」可撑，也不会画那条灰线。

<Demo label="竖条与 rule">
    <div style="display: flex; gap: 16px; align-items: flex-start;">
        <EfRegistrationStrip
            orientation="vertical"
            rule
        />
        <span style="font-size: 12px; color: var(--ef-ink-secondary);">
            传入 rule 也不会画出灰线
        </span>
    </div>
</Demo>

## 用法

```vue
<script setup lang="ts">
import { EfRegistrationStrip } from "endfield-vue";
</script>

<template>
    <div>
        <h3>荒原站</h3>
        <EfRegistrationStrip rule />
    </div>
</template>
```

## API

### Props

| 属性 | 类型 | 默认值 | 说明 |
| --- | --- | --- | --- |
| `orientation` | `'horizontal' \| 'vertical'` | `'horizontal'` | 横条（名称下方）或竖条（标签末尾） |
| `rule` | `boolean` | `false` | 横条后面接一段 `--ef-line` 灰线并撑满容器；竖条忽略 |

### Emits

无。

### Slots

无。

## 方向对照

| `orientation` | 尺寸 | 用在哪 | `rule` |
| --- | --- | --- | --- |
| `horizontal` | 高 3px，每段 64px | 名称、标题下方作分隔 | 支持，灰线撑满剩余宽度 |
| `vertical` | 每段 6 × 14px，三段叠放 | 标签、卡片左缘 | 忽略 |

它不表达任何数据或状态：不要用它表示进度、占比或分类。

## 状态与交互

- 没有交互：`pointer-events: none`、`user-select: none`，不进入 `Tab` 序列，也没有 hover / focus / disabled。
- 两个主题下颜色相同，不随主题翻转；高对比模式下系统会替换颜色，此时它只剩三条色块，语义本就不依赖它。
- 横条的段可收缩（`min-width: 0`），竖条的段固定 6 × 14px 不收缩。

## 无障碍

- 根节点是 `aria-hidden="true"`：读屏不需要听到它，也不应让它成为命名的来源。
- 纯装饰，不承担任何数据含义；如果哪天它被用来「表示什么」，应改为有文字的正式组件。
- 一个版块最多一处；页面里有图表时离图表远一点，避免与数据色混淆。

## 设计说明

- **颜色。** `--color-reg-magenta` `#EC008C`、`--color-reg-cyan` `#00AEEF`、`--color-reg-yellow` `#FFF200`；两个主题下相同，有意不随主题变。
- **形态。** 横条 3px 高、每段 64px，放不下时等比收窄；竖条三段 6 × 14px 自上而下排列。
- **用量。** 纯装饰，不承担任何数据或状态含义。一个版块最多一处；页面里有图表时离图表远一点，也不要把这三个颜色用在别处（按钮、标签都不行）。
- **无障碍。** `aria-hidden="true"`：读屏不需要听到它。
- **几何。** 横条 3px 高、每段 64px，放不下时等比收窄；竖条每段 6 × 14px，三段共 42px 高；没有圆角。
- **动效。** 没有动效——它是一段静态印刷标记。
- **令牌。** 三段固定取 `--color-reg-magenta` / `--color-reg-cyan` / `--color-reg-yellow`，两个主题相同；`rule` 用 `--ef-line`。

## 相关

- [斜纹 HazardStripe](/components/hazard-stripe)：同样是纯装饰的色带，用在警示语境。
- [纹理 Texture](/components/texture)：需要一块有质感的底时用它，不要拿注册色条铺面积。
- [斜纹 Hatch](/components/hatch)：斜纹底母题；与色条一样，不承担语义时就保持 `aria-hidden`。

<style scoped>
.rs-stack {
    display: flex;
    flex-direction: column;
    gap: 16px;
    width: 320px;
    max-width: 100%;
}

.rs-label {
    display: flex;
    gap: 12px;
    align-items: flex-start;
    padding: 12px;
    background-color: var(--ef-surface-raised);
    border: 1px solid var(--ef-line);
}

.rs-label__meta {
    margin: 0 0 6px;
    color: var(--ef-ink-tertiary);
    font-family: var(--font-tech);
    font-size: var(--text-micro);
    letter-spacing: var(--tracking-label);
}

.rs-label__title {
    margin: 0;
    color: var(--ef-ink);
    font-size: var(--text-base);
    font-weight: 700;
}
</style>
