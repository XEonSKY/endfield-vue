---
title: "页签 Tabs"
description: 三种外观的页签：直角格子、胶囊与楔形；漫游 tabindex、方向键循环切换、滑动指示器，未选面板保留空壳。
---

# 页签 Tabs

在同一块区域里切换几组内容。值用 `v-model:value` 绑定，键盘用方向键在页签之间移动。

<script setup>
import { ref } from "vue";

const tab = ref("overview");
const controlled = ref("first");
const filter = ref("all");
const many = ref("t1");
</script>

## 基础用法

默认的 `block` 变体：直角的格子，之间是不通顶的竖线；激活时文字左移，右侧让出箭头。切过来的面板只淡入、不位移。

<Demo label="直角格子">
    <EfTabs
        v-model:value="tab"
        style="width: 100%;"
    >
        <EfTabList>
            <EfTab value="overview">总览</EfTab>
            <EfTab value="records">记录</EfTab>
            <EfTab value="settings">设置</EfTab>
        </EfTabList>
        <EfTabPanel value="overview">
            荒原站 03 号机组的实时状态与近期读数。
        </EfTabPanel>
        <EfTabPanel value="records">
            近三十天的巡检记录，按时间倒序排列。
        </EfTabPanel>
        <EfTabPanel value="settings">
            阈值、告警与上报频率。
        </EfTabPanel>
    </EfTabs>
</Demo>

## 胶囊与楔形

`capsule` 适合筛选与类目切换，选中的墨底由整栏上滑动的一块画出来；`wedge` 是黄底墨字、右侧斜切的楔形，用在游戏风格界面的一级页签。

<Demo label="胶囊">
    <EfTabs
        value="all"
        variant="capsule"
    >
        <EfTabList>
            <EfTab value="all">全部</EfTab>
            <EfTab value="active">进行中</EfTab>
            <EfTab value="done">已完成</EfTab>
        </EfTabList>
    </EfTabs>
</Demo>

<Demo label="楔形">
    <EfTabs
        value="map"
        variant="wedge"
    >
        <EfTabList>
            <EfTab value="map">地图</EfTab>
            <EfTab value="archive">档案</EfTab>
            <EfTab value="log">日志</EfTab>
        </EfTabList>
    </EfTabs>
</Demo>

## 尺寸与禁用

`size="sm"` 收一档（高度、字号与内边距一起降）；禁用的页签是原生 `disabled`，不可聚焦，方向键也会跳过它。

<Demo label="小号与禁用">
    <EfTabs
        value="a"
        size="sm"
    >
        <EfTabList>
            <EfTab value="a">第一组</EfTab>
            <EfTab value="b">第二组</EfTab>
            <EfTab
                value="c"
                disabled
            >不可用</EfTab>
        </EfTabList>
    </EfTabs>
</Demo>

## 受控与外部切换

传了 `value` 之后页签不再自己记住选择，只发 `update:value` / `change`；外部按钮写回新值才会切换。适合"下一步"按钮或路由联动。

<Demo label="受控：外部按钮切换">
    <div style="display: flex; flex-direction: column; gap: 12px; width: 100%;">
        <EfTabs
            v-model:value="controlled"
            size="sm"
        >
            <EfTabList>
                <EfTab value="first">第一步</EfTab>
                <EfTab value="second">第二步</EfTab>
                <EfTab value="third">第三步</EfTab>
            </EfTabList>
            <EfTabPanel value="first">
                先确认批次与目的地。
            </EfTabPanel>
            <EfTabPanel value="second">
                再核对装载清单。
            </EfTabPanel>
            <EfTabPanel value="third">
                最后提交并生成运单。
            </EfTabPanel>
        </EfTabs>
        <div style="display: flex; gap: 8px;">
            <EfButton
                size="sm"
                variant="light"
                @click="controlled = 'first'"
            >
                回到第一步
            </EfButton>
            <EfButton
                size="sm"
                variant="control"
                @click="controlled = controlled === 'first' ? 'second' : 'third'"
            >
                前进
            </EfButton>
        </div>
    </div>
</Demo>

## 只做筛选的页签

页签不一定配面板：把 `EfTab` 放在 `EfTabList` 里当成一组筛选器，下面自己渲染列表。胶囊变体最适合这种用法，选中项靠整块墨底表达，而不是只改文字颜色。

<Demo label="筛选：无面板">
    <div style="display: flex; flex-direction: column; gap: 12px; width: 100%;">
        <EfTabs
            v-model:value="filter"
            variant="capsule"
        >
            <EfTabList>
                <EfTab value="all">全部</EfTab>
                <EfTab value="moving">在途</EfTab>
                <EfTab value="done">已签收</EfTab>
            </EfTabList>
        </EfTabs>
        <p style="margin: 0; font-size: 13px; color: var(--ef-ink-secondary);">
            当前筛选：{{ filter === "all" ? "全部批次" : filter === "moving" ? "在途批次" : "已签收批次" }}
        </p>
    </div>
</Demo>

## 很多页签

页签不换行，栏内横向滚动。下面把容器收窄，可见的页签变少；滚动条很细，方向键仍然只在页签之间移动，不会把焦点丢到滚动容器上。

<Demo label="溢出：横向滚动">
    <div style="width: 320px;">
        <EfTabs
            v-model:value="many"
            size="sm"
        >
            <EfTabList>
                <EfTab value="t1">总览</EfTab>
                <EfTab value="t2">遥测</EfTab>
                <EfTab value="t3">配装</EfTab>
                <EfTab value="t4">档案</EfTab>
                <EfTab value="t5">日志</EfTab>
                <EfTab value="t6">告警</EfTab>
                <EfTab value="t7">设置</EfTab>
            </EfTabList>
            <EfTabPanel :value="many">
                {{ many }} 的内容
            </EfTabPanel>
        </EfTabs>
    </div>
</Demo>

## 用法

```vue
<script setup lang="ts">
import { ref } from "vue";
import { EfTab, EfTabList, EfTabPanel, EfTabs } from "endfield-vue";

const tab = ref("overview");
</script>

<template>
    <EfTabs v-model:value="tab">
        <EfTabList>
            <EfTab value="overview">总览</EfTab>
            <EfTab value="records">记录</EfTab>
        </EfTabList>
        <EfTabPanel value="overview">总览内容</EfTabPanel>
        <EfTabPanel value="records">记录内容</EfTabPanel>
    </EfTabs>
</template>
```

## API

### Props（EfTabs）

| 属性 | 类型 | 默认 | 说明 |
| --- | --- | --- | --- |
| value | `string` | — | 受控的当前页签，配合 `v-model:value` |
| defaultValue | `string` | `""` | 非受控时的初始页签 |
| variant | `"block" \| "capsule" \| "wedge"` | `"block"` | 外观变体 |
| size | `"sm" \| "md"` | `"md"` | 两档尺寸 |

### Emits（EfTabs）

| 事件 | 参数 | 说明 |
| --- | --- | --- |
| update:value | `string` | 页签变化，配合 `v-model:value` |
| change | `string` | 与 `update:value` 同一时刻发出 |

### Props（EfTab）

| 属性 | 类型 | 默认 | 说明 |
| --- | --- | --- | --- |
| value | `string` | — | 页签的值，与 `EfTabPanel` 对应（必填） |
| disabled | `boolean` | `false` | 禁用：原生禁用，不可聚焦、不可切换 |

### Emits（EfTab）

| 事件 | 参数 | 说明 |
| --- | --- | --- |
| click | `MouseEvent` | 点击页签；在外层 `preventDefault()` 可阻止这次切换 |

### Props（EfTabPanel）

| 属性 | 类型 | 默认 | 说明 |
| --- | --- | --- | --- |
| value | `string` | — | 与 `EfTab` 的 value 对应（必填） |

### Slots

| 组件 | 插槽 | 说明 |
| --- | --- | --- |
| EfTabs | default | `EfTabList` 与若干 `EfTabPanel` |
| EfTabList | default | 若干 `EfTab` |
| EfTab | default | 页签文字；可以放计数徽标，但不要再放可聚焦控件 |
| EfTabPanel | default | 面板内容 |

## 状态与交互

| 状态 | 表现 |
| --- | --- |
| hover（未选中） | 叠 5% 墨色；block 连格子一起变，capsule 底与描边不变，wedge 的斜切块变浅灰 |
| active | 不单独做按下样式；点击立即切换，指示器随之移动 |
| focus-visible | 2px `--ef-focus` 环，offset 2px；胶囊画在外侧，block / wedge 画在内侧，楔形被选中时改用 `--ef-on-action` 并再收 2px |
| selected（block） | 浅灰底，文字左移 12px（sm 为 10px），右侧 24px 箭头块淡入 |
| selected（capsule） | 整栏上的一块墨底滑过来，页面文字切成 `--ef-ink-inverse`，描边转透明 |
| selected（wedge） | 黄底 `--ef-action` 墨字，右侧 10px 斜切；底部有 2px 墨线托住 |
| disabled | 字色 `--ef-ink-disabled`、光标 `not-allowed`，原生 `disabled`，方向键跳过 |
| panel 进入 | 只淡入 150ms，不位移；一开始选中的面板不播动画 |
| 未选面板 | 保留 `hidden` 的空容器，`aria-controls` 始终有所指 |

键盘：

- `Tab`：整组页签只有一个停靠点（选中项 `tabindex="0"`，其余 `-1`）；之后落在面板上（面板 `tabindex="0"`）。
- `→` / `←`：移到下一个 / 上一个页签，到头循环，并直接切换，不等 `Enter`。
- `Home` / `End`：跳到第一个 / 最后一个可用页签。
- `Enter` / `Space`：点击当前聚焦的页签（原生按钮行为）；方向键已经切换过时通常不再需要。
- 禁用的页签被排除在方向键序列之外，不会"卡"在它上面。

## 无障碍

- `EfTabList` 是 `role="tablist"` + `aria-orientation="horizontal"`；每个页签是原生 `<button role="tab">`，带 `aria-selected`、`aria-controls` 与漫游 `tabindex`。
- 面板是 `role="tabpanel"`，用 `aria-labelledby` 指回对应的页签，并保留 `tabindex="0"`，方便键盘用户从页签直接进入内容。
- 未选中的面板容器保留在 DOM 里，但内容用 `v-if` 只在选中时渲染——隐藏面板里的输入框不会出现在 Tab 顺序里。
- 页签文字就是可访问名称；纯图标页签没有插槽文字时必须补 `aria-label`（通过属性透传到按钮）。
- 选中状态同时由底色、文字位移 / 箭头、`aria-selected` 表达，不只靠颜色。
- 楔形的焦点环在选中时改用反色，避免在黄底上看不见。

## 设计说明

- **漫游 tabindex**：选中的页签 `tabindex="0"`，其余是 `-1`；左右方向键循环移动焦点并直接切换，Home / End 到头。
- **指示器是同一块**：capsule 的墨底画在整栏上，换页签时滑过去并随宽度伸缩；block 的"让位"是文字左移加箭头淡入；wedge 的斜切画在伪元素上，焦点环不被裁掉。
- **几何**：block 高 40px（sm 36px）、内边距 `0 32px`；capsule 高 32px（sm 28px）、圆角 999px、栏内边距 4px；wedge 高 40px、斜切 10px、底部 2px 墨线。
- **动效**：指示器与文字位移 150ms `--duration-fast` + `--ease-standard`；面板淡入 150ms。
- **滚动**：页签不换行，栏内 `overflow-x: auto`，滚动条用 `scrollbar-width: thin`；胶囊的底块按 `offsetLeft` 定位，列表滚动时跟着内容走。
- **令牌**：`--ef-surface-muted`、`--ef-surface-inverse`、`--ef-surface-raised`、`--ef-action`、`--ef-on-action`、`--ef-ink`、`--ef-ink-inverse`、`--ef-ink-disabled`、`--ef-line`、`--ef-line-strong`、`--ef-focus`。
- **三种变体各有位移方式**：block 的文字左移并淡入箭头，capsule 用整栏滑动底，wedge 的斜切画在伪元素上。

## 相关

- [分段控件 SegmentedControl](/components/segmented-control)：选项少、按钮等宽、更强调"当前选择"时用它。
- [手风琴 Accordion](/components/accordion)：内容需要同时展开几段、或需要按标题跳转时用它。
- [步骤条 Steps](/components/steps)：有先后顺序、只能往前走的流程用 Steps，页签是可自由切换的。
