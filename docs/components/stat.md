---
title: 统计值 Stat
description: 一个需要被一眼看到的数字：左缘 4px 墨线、微标、单位与增量签；数字等宽，滚动时周边不跳。
---

<script setup>
import { ref } from "vue";

const total = ref(1280);
</script>

# 统计值 Stat

一个需要被一眼看到的数字。不装进卡片，只用左缘一条墨色竖线。

## 尺寸与增量

`md` 的数字是 `--text-4xl`，`lg` 是 `--text-5xl`：并排几个时，让最重要的那个明显更大。微标前的 `//` 由组件加，并对读屏隐藏；`delta` 连同正负号一起传，`trend="down"` 时换成危险色文字而不是增益签。

<Demo label="尺寸、单位与增量">
    <div style="display: flex; flex-wrap: wrap; gap: 32px; align-items: flex-start;">
        <EfStat
            label="TOTAL"
            :value="total"
            unit="件"
            delta="+6%"
        />
        <EfStat
            label="OUTPUT"
            value="1.28"
            unit="MW"
            delta="−2%"
            trend="down"
            size="lg"
        />
        <EfStat
            label="CREW"
            value="07"
            unit="人"
        />
    </div>
</Demo>

## 放进滚动数字

把 `EfRollingNumber` 放进 `value` 插槽，数字进入视口时从 0 滚到终值，单位与增量签不动。数字列宽由等宽字体与 `tabular-nums` 固定，滚动过程中旁边的字不会左右跳。

<Demo label="滚动数字">
    <div style="display: flex; flex-wrap: wrap; gap: 32px; align-items: flex-start;">
        <EfStat
            label="SUPPLY"
            unit="件"
            delta="+12%"
        >
            <template #value>
                <EfRollingNumber :value="4860" />
            </template>
        </EfStat>
        <EfStat
            label="EFFICIENCY"
            unit="%"
            size="lg"
        >
            <template #value>
                <EfRollingNumber :value="92.5" />
            </template>
        </EfStat>
    </div>
</Demo>

## 增量与微标插槽

`#delta` 可以放图标或更复杂的标记；`#label` 优先于 `label` 属性，适合加一个状态小点或英文缩写。注意增量签的底色固定为增益色，换上别的颜色会削弱"变好"的含义。

<Demo label="插槽：微标与增量">
    <div style="display: flex; flex-wrap: wrap; gap: 32px; align-items: flex-start;">
        <EfStat unit="t">
            <template #label>
                日产量 · 荒原站
            </template>
            <template #value>
                1 248
            </template>
            <template #delta>
                <EfTerm tone="success">+8.2%</EfTerm>
            </template>
        </EfStat>
        <EfStat
            label="待处理"
            value="3"
            unit="单"
            delta="−1"
            trend="down"
            size="lg"
        />
    </div>
</Demo>

## 并排与分隔

两个以上指标并排时，不要每个都套一张卡片；用列间距与一条细分隔线把组切开，让数字本身成为最重的东西。窄屏下用 `flex-wrap` 折行。

<Demo label="一行三个指标">
    <div style="display: flex; flex-wrap: wrap; gap: 24px 40px; width: 100%;">
        <EfStat
            label="在线设备"
            value="42"
            unit="台"
        />
        <div style="display: flex; flex-wrap: wrap; gap: 24px 40px; border-left: 1px solid var(--ef-line); padding-left: 40px;">
            <EfStat
                label="今日产出"
                value="1 248"
                unit="t"
                delta="+8%"
            />
            <EfStat
                label="故障"
                value="2"
                unit="起"
                delta="+1"
                trend="down"
            />
        </div>
    </div>
</Demo>

## 用法

```vue
<script setup lang="ts">
import { EfRollingNumber, EfStat } from "endfield-vue";
</script>

<template>
    <EfStat
        label="TOTAL"
        unit="件"
        delta="+6%"
    >
        <template #value>
            <EfRollingNumber :value="1280" />
        </template>
    </EfStat>
</template>
```

## API

### Props

| 属性 | 类型 | 默认值 | 说明 |
| --- | --- | --- | --- |
| label | `string` | — | 微标，说明这是什么数；`//` 由组件加 |
| value | `string \| number` | — | 主角数字；不传时该位置为空，可用 `#value` 插槽 |
| unit | `string` | — | 单位，小一号、与数字基线对齐 |
| delta | `string` | — | 增量，连同正负号一起传；也可用 `#delta` 插槽 |
| trend | `"up" \| "down"` | `"up"` | `up` 渲染为增益签；`down` 是危险色文字 |
| size | `"md" \| "lg"` | `"md"` | 数字字号两档 |

### Emits

无。

### Slots

| 插槽 | 说明 |
| --- | --- |
| label | 微标，优先于 `label` 属性；`//` 仍然由组件加 |
| value | 数字，可放 `EfRollingNumber` |
| unit | 单位，优先于 `unit` 属性 |
| delta | 增量；有内容时才输出对应的增益签或下降文字 |

## 状态与交互

| 状态 | 表现 |
| --- | --- |
| 默认 | 左缘 4px 墨线 + 16px 内边距，纯展示，无 hover / active |
| 有增量（up） | `--color-gain` 黄绿底 + 墨字，两个主题下取值相同 |
| 有增量（down） | 不用底色，改用 `--ef-danger` 的 14px 粗体文字 |
| 无增量 | 不占位：`delta` 为 `undefined` 且没有 `#delta` 插槽时不渲染 |
| 长数字 | `overflow-wrap: anywhere` 换行，不撑破容器 |
| 窄容器 | 数字、单位、增量在 `flex-wrap` 下折到下一行，基线仍对齐 |

指标是只读文本，不可聚焦、不可点击；需要下钻时把整个 Stat 包进链接或按钮，并给链接一个明确的名称，而不是给数字本身加点击。

## 无障碍

- 结构是两段 `<p>`：微标一段、数字与单位一段，读屏按正常语序念出"TOTAL，1280 件"。
- 微标前的 `//` 是 `aria-hidden` 的装饰，不会被读成"斜杠斜杠"。
- 增量只是文字，读屏念"+6%"；不要只靠颜色区分涨跌——正负号本身就是第二重编码。
- 数字与单位在同一个段落里，避免读屏把单位单独拎出来读；需要强调时用 `<strong>`，不要改成语义不明的 `aria-label`。
- 滚动数字进入视口才开始动；读屏读到的是最终值，不会逐帧播报。

## 设计说明

- **不装卡片**：多个统计块并排时用留白和竖线分隔；每个指标一张等大的卡片会让主角消失。
- **几何**：左缘 4px `--ef-ink` 竖线，左侧内边距 16px；微标 12px 字号、字距 `--tracking-label`；数字行上边距 8px，单位与增量间距 8px。
- **数字等宽**：`--font-tech` + `tabular-nums`，滚动时旁边的单位与增量签不跳。
- **增量签**：上下内边距 2px、左右 6px，直角、无圆角，与整体的直角语言一致；增益色只在令牌里定义，组件不写死品牌色。
- **令牌**：`--ef-ink`、`--ef-ink-secondary`、`--ef-danger`、`--color-gain`、`--color-neutral-900`、`--font-tech`、`--text-4xl` / `--text-5xl`、`--tracking-label`。
- **三件固定标记**：左缘 4px 竖线、`//` 微标与直角增益签；字号与间距全部由令牌表达。

## 相关

- [滚动数字 RollingNumber](/components/rolling-number)：Stat 的数字插槽里最常用的搭档。
- [迷你折线 Sparkline](/components/sparkline)：数字旁边再加一条趋势线，读起来更完整。
- [面板 Panel](/components/panel)：确实需要成一个区块时用 Panel 包住，而不是给每个指标套卡片。
