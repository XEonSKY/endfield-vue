---
title: 胶囊 Chip
description: 可选中的筛选胶囊，与带图标和数量的资源胶囊；选中反转为墨底，资源数量等宽且不随主题翻转。
---

<script setup>
import { ref } from "vue";

const categories = ["新闻", "公告", "维护", "活动", "影像"];
const selected = ref(["新闻", "维护"]);

/** 受控筛选：外部按钮清空 */
function toggle(category, on) {
    selected.value = on
        ? [...selected.value, category]
        : selected.value.filter((item) => item !== category);
}

/** 单选：同一时刻只留一个 */
const only = ref("公告");
function pick(category) {
    only.value = only.value === category ? "" : category;
}
</script>

# 胶囊 Chip

**一句话定位**：胶囊形状留给"会变的状态"——可以开关的筛选条件，以及货币、材料的当前数量。

## 筛选：多选

每一项是独立的开关，读屏通过 `aria-pressed` 听到当前状态；几个并排就是多选筛选。外面套一个 `role="group"` 并给名称，读屏才知道这组按钮在筛什么。

<Demo label="多选筛选：每项独立开关">
    <div class="chip-demo">
        <EfFilterChip
            v-for="category in categories"
            :key="category"
            :selected="selected.includes(category)"
            @update:selected="toggle(category, $event)"
        >{{ category }}</EfFilterChip>
    </div>
    <p class="chip-demo__hint">// 已选 {{ selected.length }} 项</p>
</Demo>

## 状态与尺寸

`sm` 28px、`md` 32px 高。已选是反转底，未选是细边透明底；禁用项保留边线但整体变灰，已选且禁用换成统一的禁用底，避免看起来仍然可选。

<Demo label="未选 / 已选 / 禁用 / 已选且禁用 / 两档尺寸">
    <EfFilterChip>未选</EfFilterChip>
    <EfFilterChip :selected="true">已选</EfFilterChip>
    <EfFilterChip disabled>禁用</EfFilterChip>
    <EfFilterChip disabled :selected="true">已选且禁用</EfFilterChip>
    <EfFilterChip size="sm">sm 未选</EfFilterChip>
    <EfFilterChip size="sm" :selected="true">sm 已选</EfFilterChip>
</Demo>

## 资源胶囊

左端一个圆形底托放图标，右侧是等宽数字。`label` 给读屏完整说明（"燃料 1,280"），给了之后数字本身对读屏隐藏，避免读出孤零零的"1280"。

<Demo label="资源胶囊：图标、数量与读屏说明">
    <EfResourceChip label="燃料 1,280">
        <template #icon>
            <Plus />
        </template>
        1,280
    </EfResourceChip>
    <EfResourceChip label="矿样 64">
        <template #icon>
            <Lock />
        </template>
        64
    </EfResourceChip>
    <EfResourceChip>12,480</EfResourceChip>
    <EfResourceChip size="sm" label="补给箱 7">
        <template #icon>
            <Plus />
        </template>
        7
    </EfResourceChip>
</Demo>

第三个没有 `label`，读屏只念出"12,480"，不知道是什么资源；实际页面里应始终补上完整说明。资源胶囊的底色在亮暗两套令牌里取值相同，压在深色版块上仍然可读。

## 受控：单选与清空

筛选胶囊默认表达多选，但也可以由外部逻辑约束成单选：点新的就把旧的取消。`selected` 受控时组件只发事件，选中状态完全由外部决定。

<Demo label="受控单选：同时只留一个条件" column>
    <div class="chip-demo">
        <EfFilterChip
            v-for="category in categories"
            :key="category"
            :selected="only === category"
            @update:selected="pick(category)"
        >{{ category }}</EfFilterChip>
    </div>
    <div class="chip-demo chip-demo--row">
        <span class="chip-demo__hint">// 当前筛选：{{ only || "无" }}</span>
        <EfButton
            size="sm"
            variant="text"
            @click="only = ''"
        >
            清除筛选
        </EfButton>
    </div>
</Demo>

## 边界：长文本与窄容器

胶囊不换行（`white-space: nowrap`），文字过长时整颗会被撑宽；容器需要自己 `flex-wrap`，或给胶囊设置最大宽度并截断。不要把一整句话塞进筛选胶囊。

<Demo label="长文字：容器换行，不压扁胶囊" column>
    <div class="chip-demo chip-demo--narrow">
        <EfFilterChip>全部</EfFilterChip>
        <EfFilterChip :selected="true">仅看未同步且需要人工确认的批次</EfFilterChip>
        <EfFilterChip>最近 7 天</EfFilterChip>
    </div>
</Demo>

## 用法

```vue
<script setup lang="ts">
import { ref } from "vue";

const categories = ["新闻", "公告", "维护", "活动", "影像"];
const selected = ref<string[]>(["新闻"]);

function toggle(category: string, on: boolean) {
    selected.value = on
        ? [...selected.value, category]
        : selected.value.filter((item) => item !== category);
}
</script>

<template>
    <EfFilterChip
        v-for="category in categories"
        :key="category"
        :selected="selected.includes(category)"
        @update:selected="toggle(category, $event)"
    >{{ category }}</EfFilterChip>

    <!-- 非受控：只给初始值 -->
    <EfFilterChip default-selected>默认选中</EfFilterChip>

    <EfResourceChip label="燃料 1,280">
        <template #icon>
            <FuelIcon />
        </template>
        1,280
    </EfResourceChip>
</template>
```

## API

### FilterChip Props

| 属性 | 类型 | 默认值 | 说明 |
| --- | --- | --- | --- |
| `selected` | `boolean` | `undefined` | 受控选中状态；不传时组件自己维护 |
| `defaultSelected` | `boolean` | `false` | 非受控时的初始状态 |
| `size` | `"sm" \| "md"` | `"md"` | 28px / 32px 高 |
| `disabled` | `boolean` | `false` | 禁用；原生 `disabled`，键盘跳过 |
| `type` | `"button" \| "submit" \| "reset"` | `"button"` | 原生按钮类型 |

### FilterChip Emits

| 事件 | 参数 | 说明 |
| --- | --- | --- |
| `update:selected` | `boolean` | 选中状态变化；可写 `v-model:selected`。在 `click` 里 `preventDefault()` 可拦下切换 |

### FilterChip Slots

| 插槽 | 说明 |
| --- | --- |
| `default` | 胶囊文字 |

### ResourceChip Props

| 属性 | 类型 | 默认值 | 说明 |
| --- | --- | --- | --- |
| `label` | `string` | `undefined` | 给读屏的完整说明，如"燃料 1,280"；提供后数字对读屏隐藏 |
| `size` | `"sm" \| "md"` | `"md"` | 24px / 28px 高 |

### ResourceChip Slots

| 插槽 | 说明 |
| --- | --- |
| `default` | 数量文字（等宽数字） |
| `icon` | 资源图标，放左端圆形底托；对读屏隐藏 |

### Emits

ResourceChip 无事件与交互；FilterChip 只有 `update:selected`。

## 状态与交互

| 状态 | 表现 |
| --- | --- |
| hover（未选） | 底色叠 5% 墨色，边线不变 |
| hover（已选） | 无变化——反转底已经很明确，不再提亮 |
| active | 无单独按下样式，切换在点击后一次性落定 |
| focus-visible | 2px `--ef-focus` 焦点环，偏移 2px |
| selected | 墨底反色字、边线透明；`aria-pressed="true"` |
| disabled | 字色 `--ef-ink-disabled`、边线降为 `--ef-line`、`cursor: not-allowed` |
| selected + disabled | 统一禁用底 `--ef-disabled` + `--ef-on-disabled` 字，不保留黄色 |
| 高对比模式 | 选中改用系统 `Highlight` / `HighlightText`，禁用改用 `GrayText` |

键盘：

- `Tab` / `Shift+Tab`：逐个经过筛选胶囊；禁用项跳过。
- `Enter` / `Space`：切换选中（原生 `<button>`）。
- 方向键、`Home` / `End`：无行为；这不是单选组，也不做 roving tabindex。需要"一组里只选一个"时，请用 `EfRadioGroup` 或 `EfSegmentedControl`。

## 无障碍

- FilterChip 是原生 `<button>` 并带 `aria-pressed`；读屏读作"新闻，切换按钮，已按下"。
- 多个筛选胶囊的外层建议加 `role="group"` 与 `aria-label`（如"按分类筛选"），否则读屏不知道这组按钮的共同主题。
- ResourceChip 是 `<span>`：图标与数字都 `aria-hidden`，语义完全来自 `label`；没有 `label` 时数字是唯一内容，务必保证它能被单独理解。
- 胶囊的文字就是可访问名称，不要把关键信息只放在图标里。

## 设计说明

- **形状即语义。** 胶囊表示"可变的状态"：筛选可以开关，资源数量会增减；标签表示"不变的信息"。
- **几何（筛选）**：`sm` 28px / `md` 32px 高，左右 12 / 16px 内边距，1px `--ef-line-strong` 边线，999px 圆角，字号 `--text-xs` / `--text-sm`。
- **几何（资源）**：`sm` 24px / `md` 28px 高，图标托 20px 圆形、底色是前景色的 15%，图标 12px；有图标时左内边距 2 / 4px，无图标时 10 / 12px；数字与图标间距 4 / 6px。
- **选中是反转。** 未选是细边透明底，选中反转为墨底；不靠颜色深浅表达，暗色主题下同样成立。
- **资源胶囊不随主题翻转。** `control` 系列在亮暗两套令牌里取值相同，保证压在图像或深色版块上仍可读。
- **数量永远等宽。** `--font-tech` + `tabular-nums`，数字跳动时宽度不抖。
- **动效**：只有底色、字色与边线在 200ms `--ease-standard` 内过渡，不缩放、不位移。

## 相关

- [标签 Tag](/components/tag)：不变的状态（"已完成""高风险"）用 Tag，可切换的筛选用 Chip。
- [分段控件 SegmentedControl](/components/segmented-control)：选项互斥、始终有一个选中时，用它而不是一组筛选胶囊。
- [标签输入 TagInput](/components/tag-input)：用户输入产生的多个标签，用 TagInput 管理增删。
