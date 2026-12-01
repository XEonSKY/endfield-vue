---
title: 滑块 Slider
description: 在一个范围里拖着选一个数：单值与范围、刻度、数值显示、键盘微调，并在无效态与禁用态给出明确反馈。
---

<script setup lang="ts">
import { ref } from "vue";

const volume = ref(40);
const zoom = ref(100);
const zoomMarks = [
    { value: 50, label: "50%" },
    { value: 100, label: "100%" },
    { value: 150, label: "150%" },
    { value: 200, label: "200%" }
];
const band = ref<[number, number]>([20, 60]);
const gain = ref(0.42);
const level = ref(35);
const load = ref(180);
</script>

# 滑块 Slider

要的是「大概的位置」时用它（音量、缩放、透明度）；要确切的数时用步进器。

## 单值

拖动滑块或点轨道上任意位置，最近的滑块会跳过去并可以接着拖。`show-value` 在右侧显示当前值；`format` 决定这个数怎么写，传的是 `Intl.NumberFormat` 的选项。

<Demo label="单值与刻度">
    <div style="width: 360px; display: flex; flex-direction: column; gap: 24px">
        <EfSlider
            v-model:value="volume"
            show-value
            aria-label="音量"
        />
        <EfSlider
            v-model:value="zoom"
            :min="50"
            :max="200"
            :step="10"
            :marks="zoomMarks"
            show-value
            aria-label="缩放"
        />
    </div>
</Demo>

## 范围

`value` 传两个数就是范围滑块，两个滑块互相推不过去；`min-steps-between-values` 规定两者之间至少隔几步。

<Demo label="范围与最小间隔">
    <div style="width: 360px">
        <EfSlider
            v-model:value="band"
            :min="0"
            :max="100"
            :step="5"
            :min-steps-between-values="2"
            show-value
            aria-label="有效频段"
        />
        <p style="margin: 8px 0 0; font-size: 13px; color: var(--ef-ink-secondary)">
            频段：{{ band[0] }} – {{ band[1] }}
        </p>
    </div>
</Demo>

## 百分比与尺寸

`size="sm"` 是 32px 高，贴合紧凑的表单行；`format` 用百分比时右侧仍然按最宽的值留宽，拖动时轨道不会伸缩。

<Demo label="百分比与紧凑尺寸">
    <div style="width: 360px; display: flex; flex-direction: column; gap: 24px">
        <EfSlider
            v-model:value="gain"
            :min="0"
            :max="1"
            :step="0.01"
            :format="{ style: 'percent', maximumFractionDigits: 0 }"
            show-value
            size="sm"
            aria-label="增益"
        />
        <EfSlider
            :value="75"
            disabled
            aria-label="固定输出"
        />
    </div>
</Demo>

## 外部改值与边界

受控用法下组件只发 `update:value`，值由外部写回；超出 `min` / `max` 的数会被夹回范围，并按 `step` 对齐到最近的刻度。下面三个按钮把值直接推到底、到顶、到中间。

<Demo label="受控：按钮推值">
    <div style="width: 380px; display: flex; flex-direction: column; gap: 16px">
        <EfSlider
            v-model:value="level"
            :min="0"
            :max="100"
            :step="5"
            show-value
            aria-label="输出功率"
        />
        <div style="display: flex; gap: 8px; align-items: center;">
            <EfButton
                size="sm"
                variant="light"
                @click="level = 0"
            >
                归零
            </EfButton>
            <EfButton
                size="sm"
                variant="light"
                @click="level = 50"
            >
                中位
            </EfButton>
            <EfButton
                size="sm"
                variant="light"
                @click="level = 100"
            >
                拉满
            </EfButton>
            <span style="color: var(--ef-ink-tertiary); font-size: var(--text-sm);">
                {{ level }}%
            </span>
        </div>
    </div>
</Demo>

## 错误态

`invalid` 把滑块与数值换成危险色，并输出 `aria-invalid`；它不会自己写说明文字，错误原因请用一段文字（或 `EfField` 的 `error`）并在 `aria-describedby` 里指过去。这里演示一个超出载荷上限的值。

<Demo label="错误态">
    <div style="width: 380px; display: flex; flex-direction: column; gap: 8px">
        <EfSlider
            v-model:value="load"
            :min="0"
            :max="300"
            :step="10"
            invalid
            show-value
            aria-label="载荷"
            aria-describedby="slider-load-error"
        />
        <p
            id="slider-load-error"
            style="margin: 0; color: var(--ef-danger); font-size: 13px;"
        >
            载荷 180 吨，超过当前航线的 150 吨上限。
        </p>
    </div>
</Demo>

## 用法

```vue
<script setup lang="ts">
import { ref } from "vue";

const volume = ref(40);
</script>

<template>
    <EfSlider
        v-model:value="volume"
        show-value
        aria-label="音量"
    />
</template>
```

## API

### Props

| 属性 | 类型 | 默认值 | 说明 |
| --- | --- | --- | --- |
| value | `number \| readonly [number, number]` | — | 受控值；两个数即为范围 |
| defaultValue | `number \| readonly [number, number]` | `min` | 非受控时的初始值；没给时取 `min` |
| min | `number` | `0` | 下限 |
| max | `number` | `100` | 上限 |
| step | `number` | `1` | 每一步；决定取整精度与刻度对齐 |
| largeStep | `number` | `10` | PageUp / PageDown、Shift + 方向键一次走多少 |
| size | `"sm" \| "md"` | `"md"` | 整体 32 / 40px 高 |
| showValue | `boolean` | `false` | 右侧显示当前值；范围显示为 `a – b` |
| format | `Intl.NumberFormatOptions` | — | 数值怎么写（百分比、单位、小数位） |
| marks | `readonly SliderMark[]` | — | 轨道下方的刻度，不改变步长 |
| name | `string` | — | 表单字段名；范围提交两个同名值 |
| disabled | `boolean` | — | 禁用；不传时跟随所在的 `EfField` |
| invalid | `boolean` | — | 错误态；不传时跟随所在的 `EfField` |
| thumbLabels | `readonly [string, string]` | `["最小值", "最大值"]` | 范围滑块两个滑块各自的名称 |
| minStepsBetweenValues | `number` | `0` | 两个滑块之间至少隔几步 |

`SliderMark` 为 `{ value: number; label?: string }`。`class` 与 `style` 落在根元素上，`aria-label` 等未声明属性透传给滑块本身（范围时作为分组名称，两个滑块改用 `thumbLabels`）。

### Emits

| 事件 | 参数 | 说明 |
| --- | --- | --- |
| update:value | `number \| [number, number]` | 拖动的每一步都触发 |
| change | `number \| [number, number]` | 松手或一次按键之后触发 |

### Slots

无。

## 状态与交互

| 状态 | 表现 |
| --- | --- |
| hover | 无单独样式；光标为 `grab`，提示这里可以拖 |
| active | 按住时滑块正中亮一条 2px `--ef-accent-ink-inverse` 细线，光标变 `grabbing` |
| focus-visible | 滑块用 `.ef-focus-ring`：2px `--ef-focus`、offset 2px |
| disabled | 走过的一段与滑块降到 `--ef-ink-disabled`，光标 `not-allowed`，滑块 `tabindex="-1"` |
| invalid | 滑块与数值换成 `--ef-danger`，并输出 `aria-invalid="true"` |
| dragging | 去掉 left / width 的过渡，位置严格贴着指针 |
| 外部改值 | 滑块与走过的一段在 150ms 内滑到新位置，不瞬移 |
| 键盘调整 | 数值立刻更新并发 `change`，与拖动结束的语义一致 |

键盘（焦点在某个滑块上时）：

- `←` / `↓`：减一个 `step`；`→` / `↑`：加一个 `step`。
- `PageUp` / `PageDown`：加减一个 `largeStep`；按住 `Shift` 再按方向键同样走 `largeStep`。
- `Home` / `End`：跳到 `min` / `max`。
- 范围滑块：两个滑块各自是一个 Tab 停靠点，`Tab` 在两者之间移动，各自独立调整。

## 无障碍

- 每个滑块是 `role="slider"`，带 `aria-valuemin` / `aria-valuemax` / `aria-valuenow` / `aria-valuetext` / `aria-orientation="horizontal"`；`aria-valuetext` 用格式化后的文本，读屏读"42%"，而不是裸数字。
- 范围滑块的外层是 `role="group"`，组名来自 `aria-label` 或 `EfField` 的标签；两个滑块分别用 `thumbLabels` 命名，读屏能分清"最小值 / 最大值"。
- `invalid` 同时输出 `aria-invalid`；错误原因必须由外部文字提供，并通过 `aria-describedby` 关联，不能只靠颜色。
- 拖动的元素本身不靠 div 承担键盘：指针按下时组件会把焦点补到对应滑块上，松手后可以直接按方向键。
- 禁用时滑块保留在 DOM 里但 `tabindex="-1"`，读屏仍能读到 `aria-disabled` 与当前值。

## 设计说明

- **视觉**：轨道 4px `--ef-line`，走过的一段 `--ef-ink`，滑块是 12 × 20px 的直角墨块（`--ef-surface-inverse`）外面一圈 2px 页面色把它和轨道分开；按住时正中亮一条强调色细线。
- **几何**：控件高 32 / 40px，横向内边距 6px（半个滑块），使滑块到头时外缘与其他字段对齐；刻度短线 6px，标注 12px 字。
- **动效**：位置过渡 150ms `--duration-fast` + `--ease-standard`；拖动时过渡置空。按住细线用同档时长淡入。
- **令牌**：`--ef-line`、`--ef-line-strong`、`--ef-ink`、`--ef-ink-disabled`、`--ef-surface-inverse`、`--ef-surface`、`--ef-danger`、`--ef-focus`、`--font-tech`。
- **高对比模式**：轨道剩一圈空心 `ButtonText`，走过的一段是 `Highlight` 实心条，滑块是 `ButtonText` 实心块；禁用时都降到 `GrayText`。
- **刻度对位**：滑块两端各缩进半个滑块宽，刻度按滑块中心的落点摆放，标注与滑块中心对得上。

## 相关

- [步进器 Stepper](/components/stepper)：需要输入确切的数、或者要能直接键入时用它。
- [字段 Field](/components/field)：把滑块和标签、说明、错误文字组成一行表单时用它，`disabled` / `invalid` 会自动跟随。
- [进度条 Progress](/components/progress)：只表达"完成了多少"、不接受输入时用它。
