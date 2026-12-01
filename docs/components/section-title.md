---
title: 分节标题 SectionTitle
description: 版块开头的标题：滑块与斜箭头的标准形态，另有色带、竖排侧签与简化版；带一次入场
---

# 分节标题 SectionTitle

版块开头的标题。四种形态分工明确：`standard` 是版块内的第一级标题，`band` 用在亮暗版块之间的过渡，`side` 给横向展开的版块让出宽度，`plain` 给文档、设置这类工具页面。

## 标准形态

灰色滑块 + 斜箭头 + 英文，下接中文。进入视口时播一次入场：滑块滑入 → 箭头转正 → 文字淡入，每步错开 100ms。

默认形态带一条 `// 系统　2026.10.08` 的微文字行；滚动到它进入视口时才会播入场，且只播一次。

<Demo label="标准形态">
    <div class="st-block">
        <EfSectionTitle
            latin="Gameplay"
            meta="// 系统　2026.10.08"
        >
            玩法介绍
        </EfSectionTitle>
    </div>
</Demo>

省掉 `meta` 时滑块与英文直接开始，标题组的上边距不变；适合版块内部不需要日期或分类的场合。

<Demo label="不带微文字行">
    <div class="st-block">
        <EfSectionTitle latin="Telemetry">
            遥测数据
        </EfSectionTitle>
    </div>
</Demo>

## 简化版与色带

`plain` 只留标题和左侧一条短竖条；`band` 是通栏信号黄，上方一行小号副题，主题字号按色带自身宽度分三档。

上面是 `plain`，没有滑块与入场；下面是 `band`，黄色带子会一直铺满它自己的容器。

<Demo label="简化版与色带" column>
    <EfSectionTitle
        variant="plain"
        class="st-plain"
    >
        接口设置
    </EfSectionTitle>
    <div class="st-band">
        <EfSectionTitle
            variant="band"
            subtitle="ARKNIGHTS: ENDFIELD"
        >
            Lore
        </EfSectionTitle>
    </div>
</Demo>

## 竖排侧签

贴在横向展开的版块左缘，文字旋转 90°；窄屏下自动回到横排。

`tone="accent"` 是信号黄底；用 `writing-mode` 竖排，容器宽度会自动贴合文字。

<Demo label="竖排侧签">
    <div class="st-side">
        <EfSectionTitle
            variant="side"
            latin="Archive"
            tone="accent"
        >
            档案
        </EfSectionTitle>
        <div class="st-side__body">
            横向展开的内容：轮播、宽表格、时间线。侧签把标题竖起来，给内容让出宽度。
        </div>
    </div>
</Demo>

浅灰底的侧签更安静，适合二级版块；`tone="muted"` 用 `--ef-surface-muted` 底，和 `accent` 版并排时能看出主次。

<Demo label="侧签 · 浅灰">
    <div class="st-side">
        <EfSectionTitle
            variant="side"
            latin="Index"
            tone="muted"
        >
            索引
        </EfSectionTitle>
        <div class="st-side__body">
            浅灰底的侧签更安静，适合二级版块。
        </div>
    </div>
</Demo>

## 色带宽度与插图

`band` 按自身宽度响应：≥320px 主题升到 32px，≥448px 换 40px 并加左右 40px 内边距，≥384px 才显示 `#illustration`。下面的色带只有 260px，插图自动收起。

<Demo label="窄色带">
    <div style="width: 260px; max-width: 100%;">
        <EfSectionTitle
            variant="band"
            subtitle="ENDFIELD"
        >
            档案
            <template #illustration>
                <div class="st-illus" />
            </template>
        </EfSectionTitle>
    </div>
</Demo>

## 关闭入场与朗读英文

`:animate="false"` 让 `standard` 静态呈现；`latin-hidden="false"` 让英文进入读屏名称，适合英文本身是栏目名、而不是中文翻译的情况。

<Demo label="静态与朗读英文">
    <div class="st-block">
        <EfSectionTitle
            latin="Telemetry"
            :animate="false"
            :latin-hidden="false"
        >
            遥测数据
        </EfSectionTitle>
    </div>
</Demo>

## 用法

```vue
<script setup lang="ts">
import { EfSectionTitle } from "endfield-vue";
</script>

<template>
    <EfSectionTitle
        latin="Gameplay"
        meta="// 新闻　2026.10.08"
    >
        玩法介绍
    </EfSectionTitle>
</template>
```

## API

### Props

| 属性 | 类型 | 默认值 | 说明 |
| --- | --- | --- | --- |
| `variant` | `'standard' \| 'plain' \| 'band' \| 'side'` | `'standard'` | 形态 |
| `latin` | `string` | `undefined` | 英文结构层：standard 的栏目名、side 的大字 |
| `subtitle` | `string` | `undefined` | band 主题上方的小号副题 |
| `meta` | `string` | `undefined` | standard 顶部的微文字行，如 `// 新闻　2026.10.08` |
| `level` | `1 \| 2 \| 3 \| 4 \| 5 \| 6` | `2` | 标题层级，渲染成对应的 `h1 – h6` |
| `animate` | `boolean` | `true` | standard 进入视口时播一次入场 |
| `latinHidden` | `boolean` | `true` | 英文只是标题的翻译时对读屏隐藏，避免重复朗读 |
| `tone` | `'accent' \| 'muted'` | `'accent'` | side 的底色：信号黄或浅灰 |

### Emits

无。

### Slots

| 插槽 | 说明 |
| --- | --- |
| `default` | 真正的标题文字 |
| `illustration` | band 与 side 的线稿插图位，纯装饰（窄色带里自动隐藏） |

## 形态对照

| `variant` | 构成 | 用在哪 | 不要用在哪 |
| --- | --- | --- | --- |
| `standard` | 104 × 32px 滑块 + 斜箭头 + 英文 + 中文 | 版块内的第一级标题 | 已经很窄的侧栏（滑块占 104px） |
| `plain` | 4px 短竖条 + 标题 | 文档、设置页等工具界面 | 需要强视觉分节的营销版块 |
| `band` | 通栏信号黄色带 + 副题 + 主题 | 亮暗版块之间的过渡、整页分章 | 一页放两条以上 |
| `side` | 竖排色块 + 标题 + 英文 | 横向展开的版块，给内容让宽度 | 宽度不足 768px 时（会自动转横排） |

## 状态与交互

| 状态 / 属性 | 表现 |
| --- | --- |
| `standard` 进入视口 | 滑块从左侧滑入、箭头从 −45° 转正、文字淡入，各 300ms，依次错开 100ms |
| 已播过 | 只播一次；再次滚回不再播 |
| `animate=false` | 直接呈现，没有待播状态 |
| 不支持 `IntersectionObserver` | 视为已进入，标题不会一直藏着 |
| `band` / `side` / `plain` | 静态，没有入场 |
| 悬停 / 焦点 / 禁用 | 没有：标题不可交互 |

## 无障碍

- 中文是真正的标题，按 `level` 输出 `h1`–`h6`，默认 `h2`；英文是装饰性副题。
- `latinHidden` 默认 `true`，英文对读屏隐藏，避免同一句话读两遍；`false` 时英文进入标题的可读内容。
- 滑块、箭头、竖轨、插图全部 `aria-hidden`，不参与命名。
- `band` 的宽度必须由外部给定：它靠容器查询换档，宽度为 0 或撑满整页时要确认所在的栅格给对了。

## 设计说明

- **结构。** 中文是真正的标题（默认 `h2`），英文是它的装饰性副题；`latinHidden` 默认把英文对读屏隐藏，避免同一句话读两遍。
- **滑块。** 6.5rem × 2rem，亮暗两个主题下都是浅灰，所以里面的斜箭头固定用近黑；箭头贴右端。
- **入场。** 只播一次：滑块从左侧滑入、箭头从 −45° 转正、文字淡入，各 300ms，依次错开 100ms。没有 `IntersectionObserver` 时直接视为已进入，标题不会永远藏着。
- **色带。** 按自身宽度（容器查询）分三档：≥320px 主题到 `text-2xl`，≥448px 换到 `text-3xl`、左右 40px 内边距，≥384px 显示插图。所以色带的宽度必须由外部给定。
- **竖排。** 用 `writing-mode: vertical-rl` 而不是旋转：它参与布局，容器宽度会自动贴合文字。
- **用量。** 一页最多一到两条色带；不要每个标题都带滑块和入场。
- **几何。** 滑块 104 × 32px，箭头贴右端、右侧留 6px；`plain` 竖条 4 × 24px；`side` 内边距 12px 16px，宽屏转成竖排后上下 24px。
- **动效。** `standard` 的滑块、箭头、文字都是 `--duration-base`（300ms）+ `--ease-exit`，延迟 0 / 100 / 200ms；没有循环。
- **令牌。** 滑块固定 `--color-neutral-300`、箭头固定 `--color-neutral-900`（亮暗主题下都是浅灰块，所以箭头不能跟主题翻）；`band` 用 `--ef-action` / `--ef-on-action`；`side.muted` 用 `--ef-surface-muted`。

## 相关

- [括号标题](/components/bracket-title)：更轻的分节记号，适合面板内部。
- [页头](/components/page-header)：页面级标题与返回、行动区放在那里，不要用分节标题代替。
- [面板](/components/panel)：分节标题下面常接一块面板，两者的标题层级要错开。

<style scoped>
.st-illus {
    width: 56px;
    height: 40px;
    background:
        repeating-linear-gradient(-45deg, color-mix(in srgb, currentColor 12%, transparent) 0 5px, transparent 5px 10px);
}

.st-block {
    width: 420px;
    max-width: 100%;
}

.st-plain {
    width: 100%;
}

.st-band {
    width: 100%;
    min-width: 0;
}

.st-side {
    display: flex;
    width: 100%;
    align-items: stretch;
    border: 1px solid var(--ef-line);
}

.st-side__body {
    flex: 1;
    min-width: 0;
    padding: 16px;
    color: var(--ef-ink-secondary);
    font-size: var(--text-sm);
    line-height: 1.7;
    background-color: var(--ef-surface-raised);
}
</style>
