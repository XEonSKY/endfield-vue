---
title: "步骤条 Steps"
description: 横向或纵向的步骤条，当前、已完成与有误状态由位置算出；可点击回到做过的步骤，支持自定义读屏文案。
---

<script setup>
import { ref } from "vue";

const reachable = ref(1);
const lastVisited = ref("");
</script>

# 步骤条 Steps

一件事分几步做，一共几步、走到了哪一步。每一步的状态由 `current` 和它的位置算出来，不需要逐项手写。

## 基础用法

横排在容器窄于 28rem 时自动退回竖排。已完成是墨底黄勾，当前是黄底墨字并描一圈字色，未到是空心框——颜色之外还有形状。

<Demo label="横排：建站流程">
    <EfSteps
        :current="1"
        label="建站流程"
        style="width: 100%;"
    >
        <EfStep
            title="选址"
            description="确认地块与供电条件。"
        />
        <EfStep
            title="布设"
            description="铺设主线路与中继。"
        />
        <EfStep
            title="通电"
            description="校准输出并记录读数。"
        />
    </EfSteps>
</Demo>

## 纵向

`orientation="vertical"` 一直竖排；说明文字跟在标题下面。步骤多、标题长时竖排更好读，横向空间不够时也会自动落到这一套。

<Demo label="纵向：交接流程">
    <EfSteps
        :current="2"
        orientation="vertical"
        label="交接流程"
        style="max-width: 320px;"
    >
        <EfStep
            title="登记"
            description="核对物资清单。"
        />
        <EfStep
            title="复核"
            description="第二人确认。"
        />
        <EfStep
            title="入库"
            description="写入仓储系统。"
        />
    </EfSteps>
</Demo>

## 有误与可点击

`invalid` 把节点换成警示图标；传 `href` 或是挂 `@click`，整步就是可点的，方便回到做过的步骤。点击范围铺满整步，但焦点环只画在整步的外缘。

<Demo label="有误与可点击">
    <EfSteps
        :current="reachable"
        label="表单步骤"
        style="width: 100%;"
    >
        <EfStep
            title="填写"
            @click="lastVisited = '填写'"
        />
        <EfStep
            title="校验"
            invalid
            description="编号与登记表不一致。"
            @click="lastVisited = '校验'"
        />
        <EfStep
            title="提交"
            @click="lastVisited = '提交'"
        />
    </EfSteps>
    <p style="margin: 12px 0 0; font-size: 13px; color: var(--ef-ink-secondary);">
        最近点击：{{ lastVisited || "还没有" }}。要真正跳回某一步，请在 `@click` 里改 `current`。
    </p>
</Demo>

## 边界：全部完成与尚未开始

`current` 从 0 起。等于步数时所有节点都是已完成、没有当前项；等于 0 时只有第一步是当前。往回走时线自己收回去。

<Demo label="边界：全部完成 / 尚未开始">
    <div style="display: grid; gap: 32px; width: 100%;">
        <div>
            <p style="margin: 0 0 8px; font-size: 13px; color: var(--ef-ink-secondary);">
                current = 3（全部完成）
            </p>
            <EfSteps
                :current="3"
                label="已完成的流程"
            >
                <EfStep title="选址" />
                <EfStep title="布设" />
                <EfStep title="通电" />
            </EfSteps>
        </div>
        <div>
            <p style="margin: 0 0 8px; font-size: 13px; color: var(--ef-ink-secondary);">
                current = 0（停在第一步）
            </p>
            <EfSteps
                :current="0"
                label="尚未开始的流程"
            >
                <EfStep title="选址" />
                <EfStep title="布设" />
                <EfStep title="通电" />
            </EfSteps>
        </div>
    </div>
</Demo>

## 紧凑尺寸与状态文案

`size="sm"` 把节点收到 20px、标题降到 12px，适合放在面板角落里。`statusLabels` 只替换读屏听到的状态词，视觉不变；产品有自己的术语时用它。

<Demo label="紧凑尺寸与自定义状态词">
    <EfSteps
        :current="1"
        size="sm"
        label="巡检流程"
        :status-labels="{ done: '已检查', current: '检查中', invalid: '需复检' }"
        style="width: 100%;"
    >
        <EfStep
            title="外观"
            description="外壳与接口。"
        />
        <EfStep
            title="读数"
            description="压力与温度。"
        />
        <EfStep
            title="记录"
            description="写入巡检表。"
        />
    </EfSteps>
</Demo>

## 用法

```vue
<script setup lang="ts">
import { EfStep, EfSteps } from "endfield-vue";
</script>

<template>
    <EfSteps
        :current="1"
        label="建站流程"
    >
        <EfStep
            title="选址"
            description="确认地块与供电条件。"
        />
        <EfStep
            title="布设"
            description="铺设主线路与中继。"
        />
        <EfStep
            title="通电"
            description="校准输出并记录读数。"
        />
    </EfSteps>
</template>
```

## API

### Props（EfSteps）

| 属性 | 类型 | 默认 | 说明 |
| --- | --- | --- | --- |
| current | `number` | — | 走到了第几步，从 0 起；等于步数时全部已完成（必填） |
| orientation | `"horizontal" \| "vertical"` | `"horizontal"` | 横排（容器窄于 28rem 时自动竖排）或一直竖排 |
| size | `"sm" \| "md"` | `"md"` | 节点 20 / 24px 与标题 12 / 14px |
| statusLabels | `Partial<StepStatusLabels>` | — | 换掉读屏听到的"已完成 / 当前步骤 / 有误"，可只覆盖其中几个 |
| label | `string` | `"步骤"` | 这组步骤的名称，输出到 `<ol aria-label>` |

`StepStatusLabels` 为 `{ done: string; current: string; invalid: string }`。

### Slots（EfSteps）

| 插槽 | 说明 |
| --- | --- |
| default | 若干 `EfStep`，顺序即步骤顺序 |

### Props（EfStep）

| 属性 | 类型 | 默认 | 说明 |
| --- | --- | --- | --- |
| title | `string` | — | 标题；也可用默认插槽 |
| description | `string` | — | 标题下的说明；也可用 `#description` |
| invalid | `boolean` | `false` | 有东西没填对：节点换成警示图标，读屏多听到一句"有误" |
| href | `string` | — | 传了就渲染成链接，整步可点 |
| target / rel | `string` | — | 链接属性 |

### Slots（EfStep）

| 插槽 | 说明 |
| --- | --- |
| default | 标题，优先于 `title` 属性 |
| description | 说明文字，优先于 `description` 属性 |

### Events（EfStep）

| 事件 | 参数 | 说明 |
| --- | --- | --- |
| click | `MouseEvent` | 挂上之后这一步变成按钮，整步可点；有 `href` 时仍然是链接 |

## 状态与交互

| 状态 | 表现 |
| --- | --- |
| done | 墨底 `--ef-surface-inverse` + 黄勾，标题 500 字重；线已充到下一段 |
| current | 黄底 `--ef-action` 墨字 + 一圈 `--ef-ink` 细线，标题 700；输出 `aria-current="step"` |
| upcoming | 空心框、字色 `--ef-ink-secondary`，标题 500 |
| invalid | 节点换成 `StatusDanger`，改用 `--ef-danger` 描边；即使状态是 done / current 也以有误优先 |
| hover（可点击） | 标题加下划线，`text-underline-offset: 4px` |
| active | 不单独做按下样式，点击立即跳转或触发回调 |
| focus-visible | 2px `--ef-focus` 环画在整步外缘（`:has(:focus-visible)`），offset 2px |
| 不可点击 | 标题是 `<span>`，没有 hover 与焦点，读屏只读状态文案 |

键盘：

- `Tab`：只在可点击的步骤之间移动；静态步骤不进 Tab 顺序。
- `Enter`：激活链接或按钮形态的步骤。
- `Space`：按钮形态的步骤可激活；链接形态交给浏览器默认行为。
- 步骤条本身不接管方向键，避免与读屏的浏览键冲突。

## 无障碍

- 整体是 `<ol>`，用 `label` 命名，读屏会先报"建站流程，列表，3 项"。
- 当前步骤输出 `aria-current="step"`；节点里的数字、勾与警示图标都是装饰，状态由隐藏文字"已完成：""当前步骤："补在标题前。
- 未到的步骤不播报状态（只报标题），避免每项都念一句"未完成"。
- `invalid` 的有误状态会与当前状态一起播报，例如"当前步骤，有误："。
- 可点击时用真实的 `<a>` 或 `<button>`，键盘可聚焦、可激活；点击区域铺满整步，触屏不必精确点标题。
- `statusLabels` 只改读屏文案，不改视觉；改文案时要保证三个词之间的区别仍然清楚。

## 设计说明

- **状态由位置算**：`current` 之前的都是已完成，正好等于的是当前，后面的未到；往回走时线自己收回去。
- **线不从节点后面穿过**：线和节点之间留 8px，走完的那一段用墨色充到下一段（竖排用 `background-size` 的 0 → 100% 充填）。
- **几何**：节点 24 / 20px 直角方块，边框 1px；标题行高 24 / 20px；竖排时每步下方留 16px，横排时改为右侧留 16px。
- **动效**：节点底色与边框 150ms；进度线的充填用 `--duration-base` + `--ease-exit`，一次到位而不是逐帧动画。
- **容器查询**：`container-type: inline-size` + `@container (min-width: 28rem)` 决定横竖，不用监听窗口宽度，嵌在侧栏里也能正确退回竖排。
- **令牌**：`--ef-surface-inverse`、`--ef-accent-ink-inverse`、`--ef-action`、`--ef-on-action`、`--ef-ink`、`--ef-ink-secondary`、`--ef-line-strong`、`--ef-danger`、`--ef-focus`、`--font-tech`。
- **三步状态用墨底黄勾表示完成**，线不穿过节点；横竖切换由容器查询决定，嵌在侧栏里会退回竖排。

## 相关

- [时间线 Timeline](/components/timeline)：步骤是"要做什么"，时间线是"已经发生了什么"，后者不需要 current。
- [页签 Tabs](/components/tabs)：步骤不可回头、只能前进时用 Steps；可以自由切换视图时用 Tabs。
- [进度条 Progress](/components/progress)：只关心完成百分比、不关心每一步时用它。
