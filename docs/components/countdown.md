---
title: 倒计时 Countdown
description: 限时内容的剩余时间：充裕绿、紧迫红并加 !，到点显示到期文字并发出一次事件；不会每秒播报。
---

<script setup>
import { ref } from "vue";

const now = Date.now();
const ample = new Date(now + 3 * 86400000 + 4 * 3600000 + 12 * 60000 + 9000);
const urgent = new Date(now + 2 * 3600000 + 30 * 1000);
const expired = new Date(now - 1000);
const soon = new Date(now + 15000);

const status = ref("等待中");
const target = ref(now + 8000);
const extended = ref(0);

function onExpire() {
    status.value = "倒计时已结束";
}

/** 把截止时间再往后推一分钟，观察倒计时重新开始 */
function extend() {
    target.value = Date.now() + 60000;
    extended.value += 1;
    status.value = "已延长，重新计时";
}
</script>

# 倒计时 Countdown

限时内容的剩余时间。充裕时是绿色胶囊，紧迫时变红并多一个 `!`；不会每秒播报。

## 三种状态

默认剩余不多于 24 小时进入紧迫态，`urgentWithin` 可以调。超过一天写成 `3天 04:12:09`，不到一天写成 `04:12:09`；到点换成 `expiredLabel`，胶囊退成中性灰。

<Demo label="充裕 / 紧迫 / 已结束">
    <div style="display: flex; flex-wrap: wrap; gap: 16px; align-items: center;">
        <EfCountdown :to="ample" />
        <EfCountdown :to="urgent" />
        <EfCountdown :to="expired" />
    </div>
</Demo>

## 尺寸与到期事件

`sm` 20px、`md` 28px 高。到点的那一刻发出一次 `expire`；挂载时就已过期的不发，避免页面一打开就触发"刚到期"的副作用。

<Demo label="两档尺寸与 expire">
    <div style="display: flex; flex-wrap: wrap; gap: 16px; align-items: center;">
        <EfCountdown
            :to="ample"
            size="sm"
        />
        <EfCountdown
            :to="ample"
            expired-label="已截止"
        />
        <EfCountdown
            :to="soon"
            expired-label="已截止"
            @expire="onExpire"
        />
        <span style="color: var(--ef-ink-secondary); font-size: var(--text-sm);">{{ status }}</span>
    </div>
</Demo>

第三个会在十几秒内走到 `0`，然后换成"已截止"，右侧文字同时变成"倒计时已结束"。

## 自定义阈值与单位

`urgentWithin` 决定"多近算紧迫"：活动还有一周结束但名额紧张时，可以把它调到 7 天。`dayUnit` 换掉"天"的写法，`expiredLabel` 换掉到期文字。

<Demo label="放宽紧迫阈值到七天">
    <div style="display: flex; flex-wrap: wrap; gap: 16px; align-items: center;">
        <EfCountdown
            :to="ample"
            :urgent-within="7 * 86400000"
            day-unit="日"
            expired-label="已截止"
        />
        <EfCountdown
            :to="ample"
            :urgent-within="0"
            day-unit="日"
        />
    </div>
</Demo>

左边因为阈值放宽到 7 天而进入紧迫态（红色 + `!`）；右边把阈值设成 0，于是永远停在充裕态，只有真正到点才变灰。

## 改截止时间：重新计时

`to` 变化时组件会重新读一次当前时间并重开秒表；已经停掉的计时器不会残留。下面点"延长一分钟"，胶囊从红色紧迫态回到充裕态并重新走秒。

<Demo label="改截止时间后重新计时" column>
    <div style="display: flex; flex-wrap: wrap; gap: 16px; align-items: center;">
        <EfCountdown
            :to="target"
            :urgent-within="30000"
            expired-label="已截止"
            @expire="onExpire"
        />
        <EfButton
            size="sm"
            variant="light"
            @click="extend"
        >
            延长一分钟
        </EfButton>
        <span style="color: var(--ef-ink-secondary); font-size: var(--text-sm);">
            已延长 {{ extended }} 次
        </span>
    </div>
</Demo>

## 边界：无法解析的时间

`to` 解析不出有效时间时按已过期处理：显示 `expiredLabel`、不启动计时器、不发 `expire`，也不输出给读屏的截止时间（因为没有可读的时间）。不要用它来兜底"数据还没到"——那种情况应该显示骨架或占位。

<Demo label="无效时间：按已结束处理">
    <div style="display: flex; flex-wrap: wrap; gap: 16px; align-items: center;">
        <EfCountdown
            to="not-a-date"
            expired-label="时间未知"
        />
        <EfCountdown
            :to="expired"
            deadline-label="活动已于上周五结束"
        />
    </div>
</Demo>

## 用法

```vue
<script setup lang="ts">
import { EfCountdown } from "endfield-vue";

const deadline = new Date(Date.now() + 2 * 3600 * 1000);
</script>

<template>
    <EfCountdown
        :to="deadline"
        expired-label="已截止"
        @expire="refresh"
    />
</template>
```

## API

### Props

| 属性 | 类型 | 默认值 | 说明 |
| --- | --- | --- | --- |
| `to` | `Date \| number \| string` | —（必填） | 截止时间：`Date`、时间戳或能被 `new Date()` 解析的字符串 |
| `urgentWithin` | `number` | `86400000` | 剩余不多于这个毫秒数时进入紧迫态（默认 24 小时） |
| `expiredLabel` | `string` | `"已结束"` | 到期后显示的文字 |
| `dayUnit` | `string` | `"天"` | 超过一天时"天"的写法 |
| `deadlineLabel` | `string` | `undefined` | 给读屏的静态截止说明；提供后不再输出本地格式的 `<time>` |
| `size` | `"sm" \| "md"` | `"md"` | 胶囊高度 20 / 28px |

### Emits

| 事件 | 参数 | 说明 |
| --- | --- | --- |
| `expire` | — | 从"未到期"走到"到期"的那一刻调用一次；挂载时就已过期则不调用 |

### Slots

无。

## 状态与交互

| 状态 | 表现 |
| --- | --- |
| ample（充裕） | `--ef-success` 底 + `--ef-ink-inverse` 字，无前缀 |
| urgent（紧迫） | `--ef-danger` 底 + 反色字，数字前多一个 `!`（`aria-hidden`） |
| expired（到期） | 中性底 `--ef-surface-muted` + `--ef-ink-secondary` 字，显示 `expiredLabel` |
| 跳秒 | 每秒整秒更新，数字等宽，宽度不抖；没有过渡动画 |
| hover / active / focus | 纯展示，不进入 Tab 顺序，没有任何交互样式 |
| 已卸载 | 清掉 `setInterval`，不留下后台计时器 |

键盘：不可聚焦，没有按键行为。

## 无障碍

- 数字是 `role="timer"` 且 `aria-live="off"`：读屏**不会**每秒被打断，用户想读时再读当前剩余。
- 额外的视觉隐藏说明给出静态截止时间（"截止 2026/12/1 18:40:00"），并带 `<time datetime="ISO">`；传 `deadlineLabel` 时用这句话替代。
- `!` 是 `aria-hidden` 的装饰，紧迫语义同时由颜色和这个符号表达，不单靠颜色。
- 到期时只换文字，不弹窗、不抢焦点；需要提醒时由使用方监听 `expire` 再决定用 Toast 还是 Alert。

## 设计说明

- **形状**：胶囊 999px 圆角，与"会变的状态"这一语义一致；不描边，靠底色区分状态。
- **几何**：`sm` 20px 高 / 左右 8px 内边距，`md` 28px 高 / 左右 12px，`!` 与数字间距 4–6px；字号 `--text-xs` / `--text-sm`，字重 700。
- **数字排版**：`--font-tech` + `tabular-nums`，秒数变化时胶囊宽度不变，旁边的元素不会被推来推去。
- **配色**：充裕用 `--ef-success`，紧迫用 `--ef-danger`，到期退回 `--ef-surface-muted`。`--ef-success` / `--ef-danger` 是按主题切好的语义色，浅色下偏深、暗色下偏亮，配 `--ef-ink-inverse` 的反色字在两套主题里都够对比。
- **时间格式**：超过 24 小时才带天数，天数与时钟之间一个空格；不足 24 小时只显示 `HH:MM:SS`，位数固定。
- **到点停表**：显示到期文字、发一次事件、清掉定时器；截止时间无法解析时同样按已过期处理，但不发事件。

## 相关

- [日程 Schedule](/components/schedule)：把截止时间排进时间轴，倒计时只负责"还剩多久"。
- [进度 Progress](/components/progress)：有总量、能算出百分比的等待用 Progress；只有截止时刻才用 Countdown。
- [标签 Tag](/components/tag)：静态的"限时""即将结束"状态用 Tag，不要让它每秒变化。
