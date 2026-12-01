---
title: 折叠面板 Accordion
description: 一摞可以各自展开收起的小节，默认单开，可多开；标题是标题元素里的原生按钮，收起时按 0fr 到 1fr 收放高度。
---

<script setup>
import { ref } from "vue";

const single = ref(["route"]);
const many = ref(["route", "delay"]);
const empty = ref([]);
const all = ["route", "delay", "archive"];
</script>

# 折叠面板 Accordion

一摞可以各自展开收起的小节。先问能不能不折叠——藏起来的东西有人会找不到。

## 单开与多开

默认只开一个：开了这个，那个就收起来。`multiple` 打开后可以同时开几个。`v-model:value` 控制展开着的那几项；不传 `value` 时组件自己记着，用 `defaultValue` 给初始展开项。

<Demo label="单开：一次只展开一节">
    <div style="width: 100%; max-width: 620px;">
        <EfAccordion v-model:value="single">
            <EfAccordionItem
                value="route"
                title="怎么改派路线"
            >
                在调度台里选中批次，再选新的目的站；已经在途的批次会在下一个站点改派。
            </EfAccordionItem>
            <EfAccordionItem
                value="delay"
                title="延误了怎么办"
            >
                延误超过两小时的批次会自动上报，值班调度会收到一条确认。
            </EfAccordionItem>
            <EfAccordionItem
                value="archive"
                title="归档之后还能看吗"
            >
                可以，在档案里按批次号检索。
            </EfAccordionItem>
        </EfAccordion>
    </div>
</Demo>

点开第二节，第一节会自己收起；再点一次标题收起当前节。

## 尺寸、层级与禁用

标题行高有 40 / 48px 两档；`level` 决定标题是 `<h3>` 还是别的层级，按它在页面里的位置给。禁用的一节点不开，但仍然能被键盘聚焦、读屏读得到。

<Demo label="多开、紧凑尺寸与禁用项">
    <div style="width: 100%; max-width: 620px;">
        <EfAccordion
            v-model:value="many"
            multiple
            size="sm"
            :level="4"
        >
            <EfAccordionItem
                value="route"
                title="已同步的批次"
            >
                12 个批次已同步到荒原站，最后同步时间 18:40。
            </EfAccordionItem>
            <EfAccordionItem
                value="delay"
                title="等待确认的批次"
            >
                三个批次需要人工确认装载清单。
            </EfAccordionItem>
            <EfAccordionItem
                value="lock"
                title="归档记录"
                disabled
            >
                归档记录由系统维护，不可编辑。
            </EfAccordionItem>
        </EfAccordion>
    </div>
</Demo>

## 标题插槽与补充信息

标题优先用 `#title` 插槽，需要加粗、强调或塞一个小标签时用它；`#extra` 放在标题右侧、加减号之前，适合计数、状态这类只读信息——它整块在按钮里面，不要放入可聚焦的控件，否则一次 Tab 会落到两个目标上。

<Demo label="标题与补充信息插槽">
    <div style="width: 100%; max-width: 620px;">
        <EfAccordion :default-value="['risk']">
            <EfAccordionItem value="risk">
                <template #title>
                    高风险批次
                </template>
                <template #extra>
                    <EfBadge
                        :count="2"
                        label="2 条高风险"
                    />
                </template>
                两份装载清单的原产地标记缺失，需要人工核对后再放行。
            </EfAccordionItem>
            <EfAccordionItem
                value="normal"
                title="常规批次"
            >
                <template #extra>
                    18 条
                </template>
                按既定路线运输，无异常。
            </EfAccordionItem>
        </EfAccordion>
    </div>
</Demo>

注意：`extra` 是插槽而不是属性，写成 `extra="18 条"` 只会变成一个落在根元素上的普通 HTML 属性，不会显示在标题行里。

## 受控：由外部按钮统一展开

传了 `value` 之后组件不再自行修改，只发 `update:value`；外部把新数组写回去才真正展开。适合"全部展开 / 全部收起"这类批量操作。

<Demo label="受控：批量展开与收起">
    <div style="width: 100%; max-width: 620px;">
        <div style="display: flex; gap: 8px; margin-bottom: 12px;">
            <EfButton
                size="sm"
                @click="empty = [...all]"
            >
                全部展开
            </EfButton>
            <EfButton
                size="sm"
                variant="light"
                @click="empty = []"
            >
                全部收起
            </EfButton>
            <span style="color: var(--ef-ink-tertiary); font-size: var(--text-sm);">
                当前已展开 {{ empty.length }} 节
            </span>
        </div>
        <EfAccordion
            v-model:value="empty"
            multiple
        >
            <EfAccordionItem
                value="route"
                title="改派路线"
            >
                选中批次后选择新的目的站。
            </EfAccordionItem>
            <EfAccordionItem
                value="delay"
                title="延误上报"
            >
                超过两小时自动上报。
            </EfAccordionItem>
            <EfAccordionItem
                value="archive"
                title="归档检索"
            >
                在档案里按批次号检索。
            </EfAccordionItem>
        </EfAccordion>
    </div>
</Demo>

## 用法

```vue
<script setup lang="ts">
import { ref } from "vue";
import { EfAccordion, EfAccordionItem } from "endfield-vue";

const open = ref(["route"]);
</script>

<template>
    <EfAccordion v-model:value="open">
        <EfAccordionItem
            value="route"
            title="怎么改派路线"
        >
            在调度台里选中批次，再选新的目的站。
        </EfAccordionItem>
    </EfAccordion>
</template>
```

## API

### Props（EfAccordion）

| 属性 | 类型 | 默认值 | 说明 |
| --- | --- | --- | --- |
| `multiple` | `boolean` | `false` | 可以同时展开几项；默认开了这个，那个就收起来 |
| `value` | `string[]` | — | 展开着的那几项的 `value`，受控，支持 `v-model:value` |
| `defaultValue` | `string[]` | `[]` | 非受控时一开始展开的那几项 |
| `size` | `"sm" \| "md"` | `"md"` | 标题行最小高度 40 / 48px |
| `level` | `2 \| 3 \| 4 \| 5 \| 6` | `3` | 标题元素的层级 |
| `searchable` | `boolean` | `false` | 收起的内容用 `hidden="until-found"` 留在 DOM 里，页内查找能命中并自动展开 |
| `disabled` | `boolean` | `false` | 整组禁用：所有标题都不可展开 |

`class` 与 `style` 落在折叠面板的根元素上，其余未声明的属性也原样透传。

### Props（EfAccordionItem）

| 属性 | 类型 | 默认值 | 说明 |
| --- | --- | --- | --- |
| `value` | `string` | — | 这一项的标识，必填 |
| `title` | `string` | — | 标题；也可用 `#title` 插槽 |
| `disabled` | `boolean` | `false` | 这一项单独禁用；与整组禁用取或 |

### Emits（EfAccordion）

| 事件 | 参数 | 说明 |
| --- | --- | --- |
| `update:value` | `value: string[]` | 配合 `v-model:value`，每次开关都发出新数组 |
| `value-change` | `value: string[]` | 展开项变化，受控与非受控都会发 |

### Slots

| 组件 | 插槽 | 说明 |
| --- | --- | --- |
| `EfAccordion` | `default` | 放 `EfAccordionItem` |
| `EfAccordionItem` | `title` | 标题，优先于 `title` 属性 |
| `EfAccordionItem` | `extra` | 标题右侧、加减号之前的补充信息，只读 |
| `EfAccordionItem` | `default` | 展开后的内容 |

## 状态与交互

| 状态 | 表现 |
| --- | --- |
| hover | 标题行底色叠一层墨色 5%，不在标题上放大或位移 |
| active | 无单独样式，按下反馈交给点击后的展开动效 |
| focus-visible | 2px `--ef-focus` 焦点环，`outline-offset: -2px`，贴在行的内缘 |
| disabled（单项或整组） | 字色 `--ef-ink-disabled`、光标 `not-allowed`、不响应点击，但仍可 Tab 聚焦 |
| open | 标题字重 500 → 700；内容网格行 `0fr` → `1fr` |
| searchable 命中 | 浏览器派发 `beforematch`，组件自动展开命中的那一节再滚过去 |

键盘：

- `Tab` / `Shift+Tab`：进入或离开一节标题（内容里若有可聚焦元素，展开后才进入 Tab 顺序）。
- `Enter` / `Space`：开关当前节；这是标题元素里的原生 `<button>`，不必自己模拟。
- `ArrowDown` / `ArrowUp`：移到下一节 / 上一节标题，循环。
- `Home` / `End`：跳到第一节 / 最后一节标题。

## 无障碍

- 每一节的结构是 `<h2>…<h6>` 包一个 `<button>`，读屏可以按标题层级跳转；`level` 要按页面大纲选，而不是按字号。
- 按钮带 `aria-expanded`；展开时同时给出 `aria-controls`，收起时省略。
- 内容区是 `role="region"`，用 `aria-labelledby` 指回标题按钮；收起时加 `aria-hidden` 与 `inert`，保证读屏与 Tab 都进不去。
- 禁用项用 `aria-disabled` 而不是 `disabled` 属性，读屏会读成"不可用"，同时保留在 Tab 序列里，用户能知道这里有一节但打不开。
- 加号 / 减号是 `aria-hidden` 的纯装饰，状态只由 `aria-expanded` 表达，避免重复播报。

## 设计说明

- **几何**：整组只有上边线，每节只有下边线，1px `--ef-line`；标题内边距 `8px 16px`，内容 `0 16px 16px`，标题与记号间距 12px。
- **高度**：`md` 标题最小 48px、`sm` 40px；内容不设固定高度，长文本自然撑开，`overflow-wrap: anywhere` 处理无空格的长串。
- **记号**：两枚 16px 的横线叠放，收起时竖线旋转 90° 组成加号，展开转回 0° 组成减号；旋转 200ms `--ease-standard`。
- **收放**：用 `grid-template-rows` 的 `0fr` → `1fr`，不测量内容高度，也就不需要监听尺寸变化；收起 200ms、展开 300ms。
- **令牌**：`--ef-line`、`--ef-ink`、`--ef-ink-secondary`、`--ef-ink-disabled`、`--ef-focus`、`--duration-fast` / `--duration-base`、`--ease-standard`、`--text-sm`。
- **标题结构**：标题始终是标题元素里的按钮；加号用旋转表达开合，而不是换成两个图标；收起时用 `aria-disabled` 保留焦点。

## 相关

- [面板 Panel](/components/panel)：需要常驻显示、不折叠的分组，用 Panel 而不是 Accordion。
- [页签 Tabs](/components/tabs)：同一块区域在几个视图间切换，且只允许看一个，用 Tabs。
- [列表 List](/components/list)：条目之间是并列关系而不是"展开看详情"时，用 List。
