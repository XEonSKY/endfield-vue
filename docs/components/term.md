---
title: 术语 Term
description: 正文里着色的机制词：着色的同时加粗，不只靠颜色；同一产品内颜色映射唯一，图标是装饰。
---

# 术语 Term

正文里着色的机制词（技能、属性、数值）。着色的同时加粗，不只靠颜色。

## 五种色调

`accent`（默认）是数值与一般的强调，`info` 是中性机制，`success` 是增益，`warning` 是消耗，`danger` 是伤害。每个产品自己定一张"颜色 → 含义"的表，然后全产品只用这一张。

<Demo label="一段战报里的五种色调">
    <p style="max-width: 640px; margin: 0; font-size: var(--text-base); line-height: 1.9;">
        施放 <EfTerm tone="accent">过载脉冲</EfTerm>，对范围内的目标造成
        <EfTerm tone="danger">240 点</EfTerm> 伤害，并附加
        <EfTerm tone="warning">2 层</EfTerm> 灼烧；同时为自身回复
        <EfTerm tone="success">80 点</EfTerm> 护盾。消耗
        <EfTerm tone="info">1 格</EfTerm> 能量。
    </p>
</Demo>

## 带图标

词前可以放一个小图标，跟着文字的大小与颜色走；图标是装饰，对读屏隐藏。图标被约束为 `1em`，与文字基线对齐，换行时不会把行高撑开。

<Demo label="图标 + 文字">
    <p style="max-width: 640px; margin: 0; font-size: var(--text-base); line-height: 1.9;">
        拾取 <EfTerm tone="success">
            <template #icon>
                <svg
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    stroke-width="2"
                >
                    <path d="M4 12l6 6L20 6" />
                </svg>
            </template>
            冷却核心
        </EfTerm>，耐久 <EfTerm tone="accent">+12</EfTerm>。
    </p>
</Demo>

## 颜色映射表

同一个产品里"颜色 → 含义"必须唯一，并写成一张表；下面是一份可以直接抄的对照。给团队看时，把术语和含义并排放，比单独列色值更容易记住。

<Demo label="颜色 → 含义对照">
    <div style="display: grid; gap: 8px; width: 100%; max-width: 420px; font-size: var(--text-sm);">
        <div style="display: flex; align-items: baseline; gap: 12px;">
            <span style="width: 96px;"><EfTerm tone="accent">数值</EfTerm></span>
            <span style="color: var(--ef-ink-secondary);">伤害、增益等需要被看到的数</span>
        </div>
        <div style="display: flex; align-items: baseline; gap: 12px;">
            <span style="width: 96px;"><EfTerm tone="info">机制</EfTerm></span>
            <span style="color: var(--ef-ink-secondary);">状态、能量、冷却等中性词</span>
        </div>
        <div style="display: flex; align-items: baseline; gap: 12px;">
            <span style="width: 96px;"><EfTerm tone="success">增益</EfTerm></span>
            <span style="color: var(--ef-ink-secondary);">回复、护盾、正向上限</span>
        </div>
        <div style="display: flex; align-items: baseline; gap: 12px;">
            <span style="width: 96px;"><EfTerm tone="warning">代价</EfTerm></span>
            <span style="color: var(--ef-ink-secondary);">消耗、层数、负面叠层</span>
        </div>
        <div style="display: flex; align-items: baseline; gap: 12px;">
            <span style="width: 96px;"><EfTerm tone="danger">伤害</EfTerm></span>
            <span style="color: var(--ef-ink-secondary);">掉血、减益、失败结果</span>
        </div>
    </div>
</Demo>

## 数值区间与单位

术语只包住"会被读作一个值"的部分：数字、正负号、百分号都在术语里，单位放在外面或一起包住，但同一个页面里要统一。不要把整句都染上颜色，那会让重点消失。

<Demo label="数值、符号与单位">
    <div style="display: flex; flex-direction: column; gap: 10px; max-width: 560px; font-size: var(--text-base); line-height: 1.8;">
        <p style="margin: 0;">
            基础伤害 <EfTerm tone="danger">240 – 320</EfTerm> 点，暴击时
            <EfTerm tone="danger">×1.8</EfTerm>。
        </p>
        <p style="margin: 0;">
            冷却 <EfTerm tone="info">12 s</EfTerm>，消耗
            <EfTerm tone="warning">3 格</EfTerm> 能量，命中回复
            <EfTerm tone="success">+15%</EfTerm> 生命。
        </p>
        <p style="margin: 0;">
            未命中时损失 <EfTerm tone="danger">−1</EfTerm> 行动点，并进入
            <EfTerm tone="info">1 回合</EfTerm> 的硬直。
        </p>
    </div>
</Demo>

## 用法

```vue
<template>
    <p>
        施放 <EfTerm tone="accent">过载脉冲</EfTerm>，造成
        <EfTerm tone="danger">240 点</EfTerm> 伤害。
    </p>
</template>
```

## API

### Props

| 属性 | 类型 | 默认值 | 说明 |
| --- | --- | --- | --- |
| tone | `"accent" \| "info" \| "success" \| "warning" \| "danger"` | `"accent"` | 颜色代表的含义 |

### Emits

无。

### Slots

| 插槽 | 说明 |
| --- | --- |
| default | 词本身，渲染在 `<strong>` 里 |
| icon | 词前的小图标，尺寸被约束为 `1em`，整块 `aria-hidden` |

`class` 与 `style` 落在 `<strong>` 上；没有额外的属性透传约定，需要 `title` 之类的原生属性会原样落到 `<strong>`。

## 状态与交互

术语是纯文本，没有 hover、active、focus、disabled 这类状态，也不可点击。需要查看释义时：

- 不要给术语加点击弹层——它出现在句子里，误触会打断阅读；
- 把释义写在同页的说明区或术语表里，用锚点链接过去；
- 需要"点一下看解释"的机制词，改用带下划线的链接，而不是给 `EfTerm` 加 `@click`。

唯一例外是可访问性与主题：亮 / 暗主题下五个色调都由令牌切换，术语本身不写 `prefers-color-scheme` 分支。

## 无障碍

- 语义是 `<strong>`：读屏会加重语气，而不只是一段变色文字；这是"颜色之外的第二重编码"。
- 五个色调的对比度都对页面底色校验过；但色觉障碍下红绿难分，含义仍要靠词本身与上下文，不要只写"<红字>失败"。
- `icon` 插槽的容器是 `aria-hidden="true"`，图标不会被读成图片；不要在图标里放唯一的语义。
- 术语不改变朗读顺序，也不会被单独抽出来读；长句里的数字与单位要连在一起写（"240 点"），避免读屏把数字和单位拆到两段。
- 不使用 `aria-label` 覆盖可见文字——那会让读屏读到的与屏幕上看到的不一致。

## 设计说明

- **加粗是第二重编码**：色觉障碍下仍然认得出这是机制词。
- **只用文字档语义色**：不要用填充色；这些颜色是按页面表面切好的，压在反转块上不够亮，不要用在那里。
- **映射唯一**：同一个产品里"颜色 → 含义"的对应必须唯一并写成表，混用会让玩家读错。
- **几何**：字号继承正文，只改颜色与字重 700；图标 `1em`、右外边距 `0.2em`、垂直偏移 `-0.125em`，让图标与汉字视觉居中。
- **令牌**：`--ef-accent-ink`、`--ef-info`、`--ef-success`、`--ef-warning`、`--ef-danger`；没有新增颜色，全部来自语义色。
- **三点约定**：五种色调、`<strong>` 承载语义、图标只作装饰。

## 相关

- [提示 Alert](/components/alert)：整段说明与警告用 Alert，术语只标句子里的词。
- [数据行 DataRow](/components/data-row)：成组的名值对用 DataRow，不要把每个值都染成术语。
- [标签 Tag](/components/tag)：需要一个小色块强调分类时用 Tag，术语不承载块级强调。
