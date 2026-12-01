---
title: 字体
description: 中文阅读层 + 英文技术层；四种字体角色与跨度大的字阶
---

# 字体

## 四种角色

| 令牌 | 角色 | 替代字体 | 来源 |
| --- | --- | --- | --- |
| `--font-sans` | 中文与通用正文 | HarmonyOS Sans SC → Noto Sans SC → 系统黑体 | 字族实测 |
| `--font-display` | 巨型英文、分页数字 | Archivo（宽度轴 125）→ Montserrat | 替代 |
| `--font-latin` | 英文标题、标签、代号 | Outfit → Urbanist | 替代 |
| `--font-tech` | 数字、技术微标 | Space Grotesk | 同款 |
| `--font-mono` | 代码、严格等宽 | JetBrains Mono → 系统等宽 | 推断 |

Novecento Sans Wide 与 Gilroy 是商业字体，本库不分发、也不在令牌里引用。

## 字阶

| 令牌 | 尺寸 | 行高 | 用途 |
| --- | --- | --- | --- |
| `--text-ghost` | `clamp(5rem, 10.4vw, 12.5rem)` | 1 | 镂空巨字 |
| `--text-6xl` | 96px | 1 | 主视觉大字 |
| `--text-5xl` | 72px | 1 | 代号 |
| `--text-4xl` | 52px | 1 | 页面标题 |
| `--text-3xl` | 40px | 1 | 色带标题 |
| `--text-2xl` | 32px | 1.1 | 中文分节标题 |
| `--text-xl` | 24px | 1.1 | 英文分节标题 |
| `--text-lg` | 20px | 1.2 | 按钮、页签 |
| `--text-base` | 16px | 1.6 | 正文 |
| `--text-sm` | 14px | 1.4 | 标签、导航 |
| `--text-xs` | 12px | 1.25 | 英文小标、页码 |
| `--text-micro` | 10px | 1 | 技术微标签 |

特点是**跨度大、中间档少**：正文到分节标题直接翻倍。不要在 16px 与 32px 之间塞很多档。

## 字重

| 字重 | 用在哪 |
| --- | --- |
| 400 | 正文、说明 |
| 500 | 按钮、页签、导航、标签、英文分节名 |
| 700 | 中文分节标题、页面标题 |
| 300 | 只用于 `--font-latin` 的大号代号 |
| 800 | 只用于 `--font-display` 的巨型字 |

## 字距

| 令牌 | 值 | 用途 |
| --- | --- | --- |
| `--tracking-ghost` | -0.04em | 镂空巨字 |
| `--tracking-label` | 0.05em | 竖排按钮文字、短标签 |

**字越大，字距越紧。** 中文正文不加字距。

## 数字等宽

百分比、页码、日期、计数在变化时不能左右抖动：用 `.ef-tech`（`font-variant-numeric: tabular-nums`）
或 `--font-tech`。`EfRollingNumber`、`EfStat`、`EfSchedule` 已经内置。

## 加载

令牌只声明字体栈，不负责加载：

```css
@import url("https://fonts.googleapis.com/css2?family=Archivo:wdth,wght@125,500..800&family=Outfit:wght@300;500&family=Space+Grotesk:wght@400;500&display=swap");
```

中文字体体积大，建议按需自托管子集；不加载时回退到系统黑体，层级关系仍然成立。
