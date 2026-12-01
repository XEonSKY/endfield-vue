---
title: 迷你折线 Sparkline
description: 没有坐标轴、网格与图例的行内小图：一块面积或一条折线，随视口擦入一次；旁边的数字才是主角。
---

<script setup>
const output = [12, 14, 13, 16, 15, 19, 22, 20, 24];
const drain = [22, 20, 18, 16, 14, 15, 12, 9, 6];
const flat = [8, 8, 9, 8, 8, 9, 8, 8];
const single = [14];
</script>

# 迷你折线 Sparkline

行内的小型图表。没有坐标轴、网格和图例，只有一块面积或一条折线；它旁边应该有数字，图只是帮着看趋势。

## 两种形状与四种色调

`area` 是 75% 不透明的一块面积，`line` 是 1.5px 的折线；折点不做平滑。`info` 是量值蓝，`danger` 是异常红，`accent` 是强调色，`neutral` 是次要墨色。四张图默认撑满给它的盒子。

<Demo label="形状与色调">
    <div style="display: grid; gap: 20px; width: 100%; max-width: 420px;">
        <EfSparkline
            :data="output"
            label="产出走势"
        />
        <EfSparkline
            :data="drain"
            variant="line"
            tone="danger"
            label="库存走势"
        />
        <EfSparkline
            :data="flat"
            variant="line"
            tone="neutral"
            label="备用走势"
        />
        <EfSparkline
            :data="output"
            tone="accent"
        />
    </div>
</Demo>

## 固定纵向范围

默认把数据的最小值再往下留出跨度的四分之一，让最低的一点也有厚度；要比较几张图时用 `min` / `max` 钉死同一段范围，否则每张图各按各的数据缩放，看起来一样高，实际量级不同。

<Demo label="统一 min / max">
    <div style="display: grid; gap: 16px; width: 100%; max-width: 420px;">
        <EfSparkline
            :data="output"
            :min="0"
            :max="30"
            label="产出（0 – 30）"
        />
        <EfSparkline
            :data="drain"
            :min="0"
            :max="30"
            tone="danger"
            label="库存（0 – 30）"
        />
    </div>
</Demo>

## 数据不足与全平

少于两个点什么都不画（只剩占位的空盒子，不报错）；所有值都一样时线画在正中，不会因为跨度为 0 而消失。用一张对照最直观。

<Demo label="单点、全平与固定范围">
    <div style="display: grid; gap: 20px; width: 100%; max-width: 420px;">
        <div>
            <EfSparkline
                :data="single"
                label="只有一个点：不画"
            />
            <p style="margin: 4px 0 0; color: var(--ef-ink-tertiary); font-size: var(--text-xs);">
                一个点：不画
            </p>
        </div>
        <div>
            <EfSparkline
                :data="flat"
                variant="line"
                label="全平：画在正中"
            />
            <p style="margin: 4px 0 0; color: var(--ef-ink-tertiary); font-size: var(--text-xs);">
                全平：线落在中线
            </p>
        </div>
        <div>
            <EfSparkline
                :data="output"
                :min="0"
                :max="30"
                tone="neutral"
                label="固定 0 – 30"
            />
            <p style="margin: 4px 0 0; color: var(--ef-ink-tertiary); font-size: var(--text-xs);">
                固定范围后留白变小，波动看起来更陡
            </p>
        </div>
    </div>
</Demo>

## 放进指标卡

图不独自承担含义：左边是数字与单位，右边是趋势图，图对读屏隐藏（不传 `label`）。这种组合比单独一张无标签的图更可读。

<Demo label="指标卡组合">
    <div style="display: grid; gap: 12px; width: 100%; max-width: 380px;">
        <div style="display: flex; align-items: flex-end; gap: 16px;">
            <div style="flex: 1;">
                <p style="margin: 0; color: var(--ef-ink-tertiary); font-size: var(--text-xs); letter-spacing: 0.06em;">
                    日产出
                </p>
                <p style="margin: 2px 0 0; font-family: var(--font-tech); font-size: 28px; font-weight: 700; font-variant-numeric: tabular-nums;">
                    1 248
                    <span style="font-size: var(--text-sm); font-weight: 500; color: var(--ef-ink-secondary);">
                        t
                    </span>
                </p>
            </div>
            <div style="width: 120px;">
                <EfSparkline
                    :data="output"
                    :animate="false"
                />
            </div>
        </div>
        <div style="display: flex; align-items: flex-end; gap: 16px; border-top: 1px solid var(--ef-line); padding-top: 12px;">
            <div style="flex: 1;">
                <p style="margin: 0; color: var(--ef-ink-tertiary); font-size: var(--text-xs); letter-spacing: 0.06em;">
                    库存
                </p>
                <p style="margin: 2px 0 0; font-family: var(--font-tech); font-size: 28px; font-weight: 700; font-variant-numeric: tabular-nums;">
                    612
                    <span style="font-size: var(--text-sm); font-weight: 500; color: var(--ef-ink-secondary);">
                        t
                    </span>
                </p>
            </div>
            <div style="width: 120px;">
                <EfSparkline
                    :data="drain"
                    variant="line"
                    tone="danger"
                    :animate="false"
                />
            </div>
        </div>
    </div>
</Demo>

## 用法

```vue
<template>
    <div class="metric">
        <span>+24.8</span>
        <EfSparkline
            :data="[12, 14, 13, 16, 15, 19]"
            tone="info"
            label="产出走势"
        />
    </div>
</template>
```

## API

### Props

| 属性 | 类型 | 默认值 | 说明 |
| --- | --- | --- | --- |
| data | `readonly number[]` | — | 按先后顺序的数值；少于两个点什么都不画 |
| variant | `"area" \| "line"` | `"area"` | 填充面积 / 折线 |
| tone | `"info" \| "danger" \| "accent" \| "neutral"` | `"info"` | 颜色角色 |
| min | `number` | 数据最小值 − 跨度的 25% | 纵向范围下端 |
| max | `number` | 数据最大值 | 纵向范围上端 |
| label | `string` | — | 传了才是以名称命名的图，否则对读屏隐藏 |
| animate | `boolean` | `true` | 进入视口时从左擦出一次；只在首次进入时播放 |

### Emits

无。

### Slots

无。

`class` 与 `style` 落在 `<svg>` 上，宽高默认 `100% × 2rem`。

### 导出

| 名称 | 类型 | 说明 |
| --- | --- | --- |
| `sparklinePath` | `(data, range) => { line, area } \| null` | 把数值换算成 100 × 100 坐标系的路径；少于两个点返回 `null` |
| `SparklinePath` | `{ line: string; area: string }` | 路径对象类型 |

## 状态与交互

| 状态 | 表现 |
| --- | --- |
| 首次进入视口 | 从左向右擦出一次，时长 `--duration-slower`，缓动 `--ease-exit` |
| 已在视口内 | 不再重播；改数据只是路径变化，不做补间 |
| animate=false | 直接显示，不裁切也不播放 |
| 减少动态效果 | 仍会擦入（这是揭示而非循环动效），需要完全静止时传 `:animate="false"` |
| 高对比模式 | 四档颜色统一换成 `CanvasText`，含义由旁边的数字承担 |
| 鼠标 | 没有任何交互：不显示 tooltip、不聚焦、不响应 hover |

图表不可聚焦，也不接受点击；需要查看具体数值时，请在旁边把关键数字写出来，而不是依赖悬停提示。

## 无障碍

- 传了 `label` 才有 `role="img"` 与 `aria-label`，读屏会读成"图：产出走势"；不传则整张 `aria-hidden="true"`。
- SVG 带 `focusable="false"`，避免旧版 IE / Edge 把它拉进 Tab 顺序。
- 图本身没有数据表语义；如果要让读屏获得趋势，建议在旁边的文字里写出"较上周 +12%"这类结论，或另配一张真正的数据表。
- 颜色不能是唯一编码：`danger` 的红色要配合旁边的数字与文字说明"异常"。
- 高对比模式下颜色被系统替换，靠形状（面积 / 折线）与数字仍然能区分。

## 设计说明

- **极简**：没有坐标轴、网格、图例；面积与折线都不做平滑，这套语言里线是直的。
- **坐标系**：统一在 100 × 100 的 `viewBox` 里算路径，再由 SVG 拉伸到实际盒子；折线用 `vector-effect="non-scaling-stroke"` 保证线宽不随拉伸变粗。
- **几何**：默认高 2rem，宽撑满容器；`overflow: visible` 让贴边的线宽不被裁掉一半；面积填充 75% 不透明。
- **纵向留白**：默认下限比数据最小值再低跨度的 25%，避免最低点贴底；固定 `min` / `max` 时按给定范围夹取，超出范围的点会被压在边上。
- **动效**：进入视口后用 `clip-path` 从左擦出一次，用 IntersectionObserver 触发，不逐张错开。
- **令牌**：`--color-data`、`--color-alert`、`--ef-accent-ink`、`--ef-ink-secondary`、`--duration-slower`、`--ease-exit`。
- **不做平滑**：折线直接连数据点，不插值；`animate` 可以关掉擦出，高对比模式下保留折线形状。

## 相关

- [统计数值 Stat](/components/stat)：数字加单位加趋势的组合，Sparkline 通常作为它的配件。
- [进度条 Progress](/components/progress)：表达"占目标的多少"而不是"随时间怎么变"时用它。
- [刻度环 TickRing](/components/tick-ring)：需要一个带刻度的环形量值指示时用它。
