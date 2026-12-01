---
title: 时间线 Timeline
description: 竖向时间线：菱形节点、轴只画在节点之间，过去 / 当前 / 未到三种状态；可由数据驱动，也可只当过程记录。
---

# 时间线 Timeline

竖向时间线，按时间顺序排。轴只画在节点之间，不从节点后面穿过。

<script setup>
import { computed, ref } from "vue";

const events = [
    { date: "10.07 09:12", title: "批次离开荒原站", text: "装载清单已核对，共 12 件低温样本。" },
    { date: "10.08 18:40", title: "通过北段管廊", text: "正在通过第三检查点，预计 20 分钟后到达。" },
    { date: "10.09 08:00", title: "抵达第七区", text: "抵达后转入 02 号冷库，等待签收。" }
];

const step = ref(1);
const driven = computed(() => events.map((event, index) => ({
    ...event,
    status: index < step.value ? "past" : index === step.value ? "current" : "upcoming"
})));
</script>

## 三种状态

`past` 是实心墨色菱形，`current` 是黄底墨线描边、标题加粗并带 `aria-current`，`upcoming` 是空心菱形、文字降为次级色。

<Demo label="三种状态">
    <div style="width: 100%; max-width: 520px;">
        <EfTimeline>
            <EfTimelineItem
                status="past"
                date="10.07 09:12"
                title="批次离开荒原站"
            >
                装载清单已核对，共 12 件低温样本。
            </EfTimelineItem>
            <EfTimelineItem
                status="current"
                date="10.08 18:40"
                title="通过北段管廊"
            >
                正在通过第三检查点，预计 20 分钟后到达。
            </EfTimelineItem>
            <EfTimelineItem
                status="upcoming"
                date="10.09 08:00"
                title="抵达第七区"
            >
                抵达后转入 02 号冷库，等待签收。
            </EfTimelineItem>
        </EfTimeline>
    </div>
</Demo>

## 无日期

没有日期时节点对齐标题的第一行；标题换行时节点不跟着居中。适合只有先后顺序、没有时间戳的流程。

<Demo label="无日期">
    <div style="width: 100%; max-width: 520px;">
        <EfTimeline>
            <EfTimelineItem title="方案提交" />
            <EfTimelineItem
                status="current"
                title="现场勘测"
            >
                勘测队已进场，预计两天完成。
            </EfTimelineItem>
            <EfTimelineItem
                status="upcoming"
                title="报告归档"
            />
        </EfTimeline>
    </div>
</Demo>

## 由数据推进

`status` 只是每一帧的属性，可以直接由数据算出来。下面把三条事件映射成状态，按钮推进"当前"那一步——不需要在模板里逐条改。

<Demo label="跟着当前步推进">
    <div style="display: flex; flex-direction: column; gap: 16px; width: 100%; max-width: 520px;">
        <EfTimeline>
            <EfTimelineItem
                v-for="item in driven"
                :key="item.title"
                :status="item.status"
                :date="item.date"
                :title="item.title"
            >
                {{ item.text }}
            </EfTimelineItem>
        </EfTimeline>
        <div style="display: flex; gap: 8px;">
            <EfButton
                size="sm"
                variant="light"
                :disabled="step === 0"
                @click="step -= 1"
            >
                上一步
            </EfButton>
            <EfButton
                size="sm"
                variant="control"
                :disabled="step === events.length - 1"
                @click="step += 1"
            >
                下一步
            </EfButton>
            <span style="align-self: center; font-size: var(--text-sm); color: var(--ef-ink-secondary);">
                当前：{{ events[step].title }}
            </span>
        </div>
    </div>
</Demo>

## 长说明与换行

说明文字长时在正文列里自然换行，轴跟着整项的高度延伸，不会在标题下面断掉。两侧的间距与节点列宽固定，换行后仍对齐。

<Demo label="长说明：轴跟着变长">
    <div style="width: 100%; max-width: 520px;">
        <EfTimeline>
            <EfTimelineItem
                status="past"
                date="11.26 07:00"
                title="第一阶段：线路复检"
            >
                复检覆盖北段管廊全部 14 个接点，其中 3 个接点存在轻微渗水，已记录并更换密封圈；其余接点读数正常。
                现场温度 4 °C，作业时间比计划多用了 40 分钟。
            </EfTimelineItem>
            <EfTimelineItem
                status="current"
                date="11.27 14:30"
                title="第二阶段：加压测试"
            >
                按 1.5 倍工作压力保持 30 分钟，观察压降是否在允许范围内。
            </EfTimelineItem>
            <EfTimelineItem
                status="upcoming"
                date="11.28 09:00"
                title="第三阶段：并网"
            />
        </EfTimeline>
    </div>
</Demo>

## 用法

```vue
<template>
    <EfTimeline>
        <EfTimelineItem
            status="past"
            date="10.07 09:12"
            title="批次离开荒原站"
        >
            装载清单已核对。
        </EfTimelineItem>
        <EfTimelineItem
            status="current"
            date="10.08 18:40"
            title="通过北段管廊"
        />
        <EfTimelineItem
            status="upcoming"
            date="10.09 08:00"
            title="抵达第七区"
        />
    </EfTimeline>
</template>
```

## API

### Props（EfTimeline）

无。容器只负责渲染 `<ol>` 与提供间距。

### Props（EfTimelineItem）

| 属性 | 类型 | 默认值 | 说明 |
| --- | --- | --- | --- |
| status | `"past" \| "current" \| "upcoming"` | `"past"` | 节点与文字的状态 |
| date | `string` | — | 节点旁的日期或时间，等宽小字 |
| title | `string` | — | 标题 |

### Emits

无。时间线是只读展示，没有交互事件。

### Slots

| 组件 | 插槽 | 说明 |
| --- | --- | --- |
| EfTimeline | default | `EfTimelineItem`，顺序即时间顺序 |
| EfTimelineItem | date | 日期，优先于 `date` 属性；有内容时节点按日期行对齐 |
| EfTimelineItem | title | 标题，优先于 `title` 属性 |
| EfTimelineItem | default | 标题下的说明 |

`class` 与 `style` 落在各层根元素上；其余属性会透传到 `<li>`。

## 状态与交互

| 状态 | 表现 |
| --- | --- |
| past | 11 × 11px 实心墨色菱形，标题 `--ef-ink` |
| current | 黄底 `--ef-action` 菱形 + 1px `--ef-ink` 描边；标题 700 加粗，输出 `aria-current="step"` |
| upcoming | 空心菱形（2px `--ef-ink-tertiary` 描边），标题 `--ef-ink-secondary` |
| 轴 | 2px `--ef-line-strong`，只出现在节点之间；最后一项不画 |
| 有日期 | 节点与日期行对齐（节点列字号 12px） |
| 无日期 | 节点与标题第一行对齐（节点列字号 16px） |
| hover / active / focus | 都没有：时间线是静态内容，不接收焦点 |
| 长说明 | 正文列换行，轴随整项高度延伸，不会断开 |

如果时间线需要点击跳转，请把标题写成链接或按钮，而不是给整项加点击——轴与节点是装饰，不该成为点击目标。

## 无障碍

- 容器是 `<ol>`、每项是 `<li>`，读屏会报"列表，3 项"，顺序就是时间顺序；不需要额外 `role`。
- 当前项输出 `aria-current="step"`，读屏会读出"当前步骤"；不要只靠黄色节点与加粗。
- 节点列整块 `aria-hidden="true"`：菱形与轴都是画给眼睛看的，不携带文字。
- 日期使用等宽数字（`tabular-nums`），但语义上仍是普通文本；需要机器可读的时间戳时，在说明里写完整的 ISO 时间。
- 未到的项文字降为次级色，但仍保持可读对比度；不要把整项设成 `aria-disabled`，它不是控件。

## 设计说明

- **轴不穿过节点**：空心菱形才是空的，放在哪种表面上都成立；节点列宽 16px，轴宽 2px 居中。
- **"当前"不只靠颜色**：标题同时加粗，读屏另有 `aria-current="step"`。
- **节点的字号跟第一行文字走**：有日期时对齐日期，没有日期时对齐标题；节点盒高 `1lh`，与第一行同高。
- **几何**：菱形 11 × 11px（对角线约 15.6px），节点列与正文间距 12px；每项正文下留 24px，最后一项不留；日期 12px、说明 14px。
- **动效**：无。时间线不做进入动画——它是记录，不是加载过程。
- **令牌**：`--ef-ink`、`--ef-ink-secondary`、`--ef-ink-tertiary`、`--ef-action`、`--ef-line-strong`、`--ef-focus`、`--font-tech`。
- **画法**：菱形节点；轴只画在节点之间，不穿过节点；有日期时对齐日期行，没有日期时对齐标题。
- **高对比模式**：实心的"已过"节点与轴用 `CanvasText`，"当前"节点用 `Highlight`，空心节点不变。

## 相关

- [步骤条 Steps](/components/steps)：步骤有"要做什么"的含义、需要可点击回到某一步时用它；时间线是记录。
- [列表 List](/components/list)：只关心条目、不需要时间轴与状态时用 List。
- [数据行 DataRow](/components/data-row)：每条记录内部有多个名值对时，用 DataRow 组织内容。
