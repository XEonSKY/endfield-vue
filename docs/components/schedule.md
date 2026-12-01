---
title: 日程 Schedule
description: 横向的时间轨图：按天分列，条目从起始日跨到结束日；支持日期锚、今天竖线、多条轨道与越界裁切
---

# 日程 Schedule

横向的时间轨图。条目从起始日的位置开始，长度就是持续时间，最小单位是天。

## 两条轨

`EfSchedule` 里放若干 `EfScheduleTrack`，每条轨里放 `EfScheduleItem`。时间重叠的条目会自动错到下一行；日期锚默认是第一天和范围内每个月的 1 号。

上面是两条轨：左边 48px 的竖轨写类目，日期锚压在轴条上并往下带虚线引线，10 月 8 日有一条今天的强调竖线。

<Demo label="两条轨与今天">
    <EfSchedule
        label="十月排期"
        start="2026-10-03"
        end="2026-10-16"
        today="2026-10-08"
        class="demo-schedule"
    >
        <EfScheduleTrack label="活动">
            <template #icon>
                <CalendarIcon :size="16" />
            </template>
            <EfScheduleItem
                start="2026-10-04"
                end="2026-10-07"
                title="联合行动"
                type="PV"
            />
            <EfScheduleItem
                start="2026-10-08"
                end="2026-10-11"
                title="物资回收"
                type="常驻"
            />
            <EfScheduleItem
                start="2026-10-12"
                end="2026-10-16"
                title="终局协议"
            />
        </EfScheduleTrack>
        <EfScheduleTrack label="系统">
            <template #icon>
                <Lock :size="16" />
            </template>
            <EfScheduleItem
                start="2026-10-05"
                end="2026-10-07"
                title="维护窗口"
                variant="system"
            />
            <EfScheduleItem
                start="2026-10-09"
                end="2026-10-12"
                title="数据迁移"
                variant="system"
            />
        </EfScheduleTrack>
    </EfSchedule>
</Demo>

## 自定义锚、列宽与轨道色

`anchors` 换成明确的日期；`dayWidth` 是一天至少多宽，容器够宽时各列平分多出来的宽度。条目可以垫一张图，也可以整条作为链接。轨道颜色用 `--ef-track-color` 与 `--ef-track-ink` 覆盖。

这里把锚改成三个明确日期、每天至少 40px，轨道换成浅黄底；条目垫了一张线稿图，整条是一个链接（悬停与聚焦时焦点环画在条目上）。

<Demo label="日期锚、垫图与轨道色">
    <EfSchedule
        label="行动排期"
        start="2026-10-03"
        end="2026-10-16"
        :anchors="['2026-10-03', '2026-10-09', '2026-10-13']"
        day-width="40"
        today="2026-10-09"
        class="demo-schedule"
    >
        <EfScheduleTrack
            label="行动"
            style="--ef-track-color: var(--color-notice); --ef-track-ink: var(--color-neutral-900);"
        >
            <EfScheduleItem
                start="2026-10-06"
                end="2026-10-12"
                title="回收低温样本"
                type="限时"
                href="#"
            >
                <template #media>
                    <svg
                        viewBox="0 0 16 9"
                        preserveAspectRatio="xMidYMid slice"
                        aria-hidden="true"
                    >
                        <rect
                            width="16"
                            height="9"
                            fill="var(--ef-surface-sunken)"
                        />
                        <path
                            d="M0 9L16 0M4 9V5h6V2"
                            fill="none"
                            stroke="var(--ef-line-strong)"
                            stroke-width="0.12"
                        />
                    </svg>
                </template>
            </EfScheduleItem>
            <EfScheduleItem
                start="2026-10-13"
                end="2026-10-15"
                title="交付"
                variant="system"
            />
        </EfScheduleTrack>
    </EfSchedule>
</Demo>

## 越界裁切与空轨

条目可以超出 `start` / `end`：整个在范围外的不画，跨边界的两头裁到范围内，并输出 `data-clipped-start` / `data-clipped-end`。没有条目的轨道仍然占一行高度，类目名称不会消失。

<Demo label="越界裁切与空轨">
    <EfSchedule
        label="裁切示例"
        start="2026-10-05"
        end="2026-10-12"
        today="2026-10-05"
        class="demo-schedule"
    >
        <EfScheduleTrack label="活动">
            <EfScheduleItem
                start="2026-10-01"
                end="2026-10-06"
                title="提前开始"
            />
            <EfScheduleItem
                start="2026-10-10"
                end="2026-10-20"
                title="延后结束"
                type="长线"
            />
            <EfScheduleItem
                start="2026-09-01"
                end="2026-09-10"
                title="范围之外"
            />
        </EfScheduleTrack>
        <EfScheduleTrack label="空轨" />
    </EfSchedule>
</Demo>

## 重叠与单日条目

同一轨里时间重叠的条目自动错到下一行；起止日相同的条目占一列。系统类条目用炭灰底 + 行动色侧签，和活动条目在同一行里也能区分。

<Demo label="重叠与单日">
    <EfSchedule
        label="重叠示例"
        start="2026-10-06"
        end="2026-10-12"
        class="demo-schedule"
    >
        <EfScheduleTrack label="行动">
            <EfScheduleItem
                start="2026-10-06"
                end="2026-10-09"
                title="联合行动"
            />
            <EfScheduleItem
                start="2026-10-07"
                end="2026-10-10"
                title="物资回收"
            />
            <EfScheduleItem
                start="2026-10-08"
                end="2026-10-08"
                title="单日交付"
                variant="system"
            />
        </EfScheduleTrack>
    </EfSchedule>
</Demo>

## 用法

```vue
<script setup lang="ts">
import { EfSchedule, EfScheduleItem, EfScheduleTrack } from "endfield-vue";

const events = [
    { start: "2026-10-04", end: "2026-10-07", title: "联合行动", type: "PV" },
    { start: "2026-10-08", end: "2026-10-11", title: "物资回收", type: "常驻" }
];
</script>

<template>
    <EfSchedule
        label="十月排期"
        start="2026-10-03"
        end="2026-10-16"
        today="2026-10-08"
    >
        <EfScheduleTrack label="活动">
            <EfScheduleItem
                v-for="event in events"
                :key="event.title"
                :start="event.start"
                :end="event.end"
                :title="event.title"
                :type="event.type"
                href="/events"
            />
        </EfScheduleTrack>
        <EfScheduleTrack label="系统">
            <EfScheduleItem
                start="2026-10-05"
                end="2026-10-05"
                title="维护窗口"
                variant="system"
            />
        </EfScheduleTrack>
    </EfSchedule>
</template>
```

## API

### EfSchedule Props

| 属性 | 类型 | 默认值 | 说明 |
| --- | --- | --- | --- |
| `label` | `string` | 必填 | 这张排期的名称；横向能滚动时，滚动的那一块用它命名 |
| `start` | `string` | 必填 | 第一天，`YYYY-MM-DD` |
| `end` | `string` | 必填 | 最后一天（包含） |
| `anchors` | `readonly string[]` | — | 日期锚；默认第一天和范围内每个月的 1 号 |
| `today` | `string` | — | 今天：画一条竖线；不传就不画 |
| `dayWidth` | `number` | `32` | 一天至少多宽，像素；容器够宽时各列平分多出来的宽度 |
| `locale` | `string` | `"zh-CN"` | 读屏听到的日期按它写 |
| `describeRange` | `(start: string, end: string) => string` | — | 读屏听到的起止日期怎么说；默认"10月4日至10月7日" |

### EfSchedule Slots

| 插槽 | 说明 |
| --- | --- |
| `default` | 只放 `EfScheduleTrack` |

### EfScheduleTrack Props

| 属性 | 类型 | 默认值 | 说明 |
| --- | --- | --- | --- |
| `label` | `string` | `""`（应传） | 类目名称：竖轨上的字，也是这条轨的可访问名称 |

### EfScheduleTrack Slots

| 插槽 | 说明 |
| --- | --- |
| `default` | 只放 `EfScheduleItem` |
| `icon` | 竖轨上的图标 |

### EfScheduleItem Props

| 属性 | 类型 | 默认值 | 说明 |
| --- | --- | --- | --- |
| `start` | `string` | 必填 | 第一天，`YYYY-MM-DD` |
| `end` | `string` | 必填 | 最后一天（包含） |
| `title` | `string` | — | 名称 |
| `type` | `string` | — | 类型小标签，只有 `banner` 有 |
| `variant` | `"banner" \| "system"` | `"banner"` | 活动横幅 / 系统类 |
| `href` | `string` | — | 传了名称就是一个链接，点击范围铺满整个条目 |
| `target` | `string` | — | 链接的 `target` |
| `rel` | `string` | — | 链接的 `rel` |
| `linkComponent` | `string \| Component` | `"a"` | 用路由库的链接组件代替 `<a>` |

### EfScheduleItem Slots

| 插槽 | 说明 |
| --- | --- |
| `title` | 名称，优先于 `title` 属性 |
| `type` | 类型标签，优先于 `type` 属性 |
| `media` | 垫在条目下面的图，铺满并裁切；只有 `banner` 有 |

### Emits

三个组件都没有自定义事件；链接的点击是原生行为。

## 构成

| 组件 | 关键属性 | 说明 |
| --- | --- | --- |
| `EfSchedule` | `start` / `end` / `anchors` / `today` / `dayWidth` | 设日期范围、日期锚、今天与最小列宽；负责横向滚动与可访问名称 |
| `EfScheduleTrack` | `label` | 一条类目轨；竖轨写 `label`，可以用 `#icon` 加图标 |
| `EfScheduleItem` | `start` / `end` / `title` / `type` / `variant` / `href` | 一条目；`banner` 为活动，`system` 为系统类 |

## 状态与交互

| 状态 / 情况 | 表现 |
| --- | --- |
| 日期锚 | 墨色日期块压在轴条上，从这一格左缘开始，往下带虚线引线；被压住的那一格不再写日号 |
| 今天 | 2px `--ef-accent-ink` 竖线，画在条目之上；只在范围内出现 |
| 条目重叠 | 自动错到下一行，行高固定 48px，行间距 4px |
| 越界 | 整段在范围外不画；跨边界的两头裁到范围内 |
| 横向溢出 | 滚动层成为 `role="region"`、可 `Tab` 进入，焦点环画在滚动容器内侧 |
| 不溢出 | 退化成 `role="group"`，不占 `Tab` 停靠点 |
| 链接条目 | 名称是链接、点击范围铺满条目；悬停无位移，焦点环画在整条上 |
| 窄条目 | 容器查询把类型标签收掉，名称仍可读 |

## 键盘与无障碍

- 不溢出时整块是一组（`role="group"` + `aria-label`）；溢出时滚动层自己成为可聚焦区域，`Tab` 进入后可用方向键与 `PageUp` / `PageDown` 滚动。
- 条目里的链接照常 `Tab` 到达、`Enter` 跳转；没有自定义方向键导航，日期信息由读屏文字补足。
- 每条轨是 `<section aria-label="活动">`，竖轨与图标 `aria-hidden`，名称不会重复朗读。
- 条目在名称后补一句隐藏的"10月4日至10月7日"，视觉上看不出范围的读屏能听到；起止日期按 `locale` 与 `describeRange` 写。
- 今天竖线、日期锚、引线都是 `aria-hidden`：它们表达的时间信息必须同时出现在可见文字里。

## 设计说明

- **列宽是算出来的。** 内容宽度写死成"竖轨 + 天数 × 每天的宽度"，比容器窄时撑满容器；不能让它跟着条目走，名称长的条目会把自己那几列撑宽，位置就不准了。
- **日期锚与引线。** 日期块压在轴条上、从这一格左缘开始，往下带一条虚线引线；被日期块压住的那一格不再写日号。
- **今天是一条竖线。** 用强调色的文字档画 2px 竖线，画在条目之上；它不是装饰，所以没有走会被高对比模式去掉的装饰层。
- **只在真的溢出时可聚焦。** 横向滚动那一层溢出时才是 `role="region"`、可 Tab 进入；不溢出时是一组（`role="group"`），不白占停靠点。
- **越界裁切。** 条目整个在范围外时不画；超出范围的两头裁到范围内，并输出 `data-clipped-start` / `data-clipped-end` 供样式与调试使用。
- **窄条目收标签。** 条目是内联容器查询的容器，窄到放不下类型标签时自动收起标签，名称仍然可读。
- **读屏。** 条目名称后面补一句"10月4日至10月7日"，视觉上看不出来的起止范围读屏能听到。
- **轨道颜色。** 默认反转底 + 反转字；用 `--ef-track-color` / `--ef-track-ink` 换色时，竖轨仍然冻结在左边、底不透明。
- **几何。** 竖轨 48px 宽、行高 48px；轴条 32px 高；最小日宽默认 32px；行间距 4px；条目内边距 8px。
- **动效。** 没有入场动画：这是一张要对照时间的位置图，移动会让人读错列。今天竖线用 2px 实线，保证高对比模式下仍可见。
- **令牌。** 空档是 `--ef-surface-sunken` + `ef-hatch`；日期锚用反转底；活动条目 `--ef-surface-muted`、系统类 `--ef-control`；今天线 `--ef-accent-ink`。

## 相关

- [日历](/components/calendar)：要"按天看一整个月"时用日历，日程只负责一段范围内的横向对照。
- [时间线](/components/timeline)：纵向的事件顺序用它，横向的持续区间才用日程。
- [日期选择](/components/date-picker)：需要用户选一个起止范围时用日期选择，而不是在日程上拖。

<style scoped>
.demo-schedule {
    width: 100%;
    max-width: 720px;
}
</style>
