---
title: 物品格 ItemSlot
description: 游戏背包里的一格：图标、数量、稀有度、选中与各种状态；放进 ItemGrid 后整组只占一个 Tab 停靠点。
---

<script setup lang="ts">
import { ref } from "vue";

const picked = ref("未选择");
const equip = ref("外骨骼");
</script>

# 物品格 ItemSlot

矩阵里的一个格子：图标、数量、稀有度。整格只有一个可点击元素，宽度跟着所在的网格走。

## 各种状态

稀有度 1 – 4 是底部一段向上消散的渐变，左缘另有同样个数的小菱形；4 档再叠一层细斜纹。选中时四角出现角括号。

<Demo label="稀有度、数量与状态">
    <div class="demo-grid">
        <EfItemSlot
            name="协议棱柱组"
            :rarity="4"
            count="12"
            is-new
        >
            <svg
                class="demo-item"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                stroke-width="1.5"
                aria-hidden="true"
            >
                <path d="M12 3l7 4v10l-7 4-7-4V7z" />
                <path d="M5 7l7 4 7-4M12 11v10" />
            </svg>
        </EfItemSlot>
        <EfItemSlot
            name="赤铜瓶"
            :rarity="3"
            count="8"
            selected
        >
            <svg
                class="demo-item"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                stroke-width="1.5"
                aria-hidden="true"
            >
                <path d="M9 3h6v4l3 5v8H6v-8l3-5z" />
            </svg>
        </EfItemSlot>
        <EfItemSlot
            name="基准晶体"
            :rarity="2"
            count="99"
            locked
        >
            <svg
                class="demo-item"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                stroke-width="1.5"
                aria-hidden="true"
            >
                <path d="M12 3l8 9-8 9-8-9z" />
            </svg>
        </EfItemSlot>
        <EfItemSlot
            name="未记录样本"
            unowned
        />
        <EfItemSlot
            name="应急口粮"
            :rarity="1"
            count="3"
            badge="A"
        >
            <svg
                class="demo-item"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                stroke-width="1.5"
                aria-hidden="true"
            >
                <rect
                    x="5"
                    y="5"
                    width="14"
                    height="14"
                />
                <path d="M9 9h6v6H9z" />
            </svg>
        </EfItemSlot>
        <EfItemSlot
            name="燃料补给"
            :rarity="3"
            count="0"
            unavailable="售罄"
        >
            <svg
                class="demo-item"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                stroke-width="1.5"
                aria-hidden="true"
            >
                <path d="M7 4h10v16H7zM10 8h4" />
            </svg>
        </EfItemSlot>
    </div>
</Demo>

## 4:5 与可点击

`ratio="4/5"` 给更高的格子。传 `clickable` 整格渲染成按钮（`aria-pressed` 跟 `selected` 走）；传 `href` 则渲染成链接。

<Demo label="高格、按钮与链接">
    <div class="demo-grid demo-grid--wide">
        <EfItemSlot
            name="装备：防护服"
            ratio="4/5"
            :rarity="4"
            clickable
            selected
        >
            <svg
                class="demo-item"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                stroke-width="1.5"
                aria-hidden="true"
            >
                <path d="M8 4l4 3 4-3 4 4-3 3v9H7v-9L4 8z" />
            </svg>
        </EfItemSlot>
        <EfItemSlot
            name="装备：护目镜"
            ratio="4/5"
            :rarity="2"
            clickable
        >
            <svg
                class="demo-item"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                stroke-width="1.5"
                aria-hidden="true"
            >
                <path d="M3 9h8v5H3zM13 9h8v5h-8zM11 11h2" />
            </svg>
        </EfItemSlot>
        <EfItemSlot
            name="装备：外骨骼"
            ratio="4/5"
            :rarity="3"
            href="#item-slot"
        >
            <svg
                class="demo-item"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                stroke-width="1.5"
                aria-hidden="true"
            >
                <path d="M9 3v6l-3 4v8M15 3v6l3 4v8M9 9h6" />
            </svg>
        </EfItemSlot>
    </div>
</Demo>

## 禁用与不可用的区别

`disabled` 是不可操作：按钮真的禁用、链接去掉地址；`unavailable` 是售罄这类业务状态，卡片压一层遮罩但仍留在 DOM 与读屏里。点一下下面的按钮格，看计数是否变化。

<Demo label="禁用与售罄">
    <div class="demo-stack">
        <div class="demo-grid demo-grid--wide">
            <EfItemSlot
                name="可点击的样本"
                :rarity="3"
                count="5"
                clickable
                @click="picked = '样本'"
            >
                <svg
                    class="demo-item"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    stroke-width="1.5"
                    aria-hidden="true"
                >
                    <path d="M12 3l8 9-8 9-8-9z" />
                </svg>
            </EfItemSlot>
            <EfItemSlot
                name="已停用的样本"
                :rarity="3"
                count="5"
                clickable
                disabled
                @click="picked = '不应触发'"
            >
                <svg
                    class="demo-item"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    stroke-width="1.5"
                    aria-hidden="true"
                >
                    <path d="M12 3l8 9-8 9-8-9z" />
                </svg>
            </EfItemSlot>
            <EfItemSlot
                name="补给箱"
                :rarity="2"
                unavailable
                clickable
            >
                <svg
                    class="demo-item"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    stroke-width="1.5"
                    aria-hidden="true"
                >
                    <path d="M4 7h16v12H4zM9 7V4h6v3" />
                </svg>
            </EfItemSlot>
        </div>
        <p class="demo-note">
            最近点击：{{ picked }}
        </p>
    </div>
</Demo>

## 角标插槽与中文标签

`#badge` 覆盖右上角小圆位，适合放负责人头像或简称；`newLabel` 可以把 `NEW` 换成中文，但标签本身对读屏隐藏，语义由 `name` 拼出的整句承担。

<Demo label="角标与标签">
    <div class="demo-grid demo-grid--wide">
        <EfItemSlot
            name="配装：外骨骼"
            :rarity="4"
            :selected="equip === '外骨骼'"
            clickable
            new-label="新"
            is-new
            @click="equip = '外骨骼'"
        >
            <template #badge>
                <span class="demo-badge">七</span>
            </template>
            <svg
                class="demo-item"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                stroke-width="1.5"
                aria-hidden="true"
            >
                <path d="M9 3v6l-3 4v8M15 3v6l3 4v8M9 9h6" />
            </svg>
        </EfItemSlot>
        <EfItemSlot
            name="配装：防护服"
            :rarity="3"
            :selected="equip === '防护服'"
            clickable
            @click="equip = '防护服'"
        >
            <template #badge>
                <span class="demo-badge">三</span>
            </template>
            <svg
                class="demo-item"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                stroke-width="1.5"
                aria-hidden="true"
            >
                <path d="M8 4l4 3 4-3 4 4-3 3v9H7v-9L4 8z" />
            </svg>
        </EfItemSlot>
    </div>
</Demo>

## 用法

```vue
<script setup lang="ts">
import { ref } from "vue";

const selected = ref("prism");
</script>

<template>
    <EfItemGrid aria-label="背包">
        <EfItemSlot
            v-for="item in items"
            :key="item.id"
            :name="item.name"
            :rarity="item.rarity"
            :count="item.count"
            :selected="selected === item.id"
            clickable
            @click="selected = item.id"
        >
            <img
                :src="item.icon"
                alt=""
            />
        </EfItemSlot>
    </EfItemGrid>
</template>
```

## API

### EfItemSlot Props

| 属性 | 类型 | 默认值 | 说明 |
| --- | --- | --- | --- |
| `name` | `string` | 必填 | 物品名称；格子里只有图标，名称是给读屏的 |
| `label` | `string` | — | 完整的读屏文字；缺省由名称、数量、稀有度与各状态拼出来 |
| `count` | `string \| number` | — | 右下角的数量；不传不显示（`0` 会显示） |
| `rarity` | `1 \| 2 \| 3 \| 4` | — | 稀有度：底部渐变 + 左缘菱形个数 |
| `ratio` | `"1/1" \| "4/5"` | `"1/1"` | 格子的宽高比 |
| `selected` | `boolean` | `false` | 选中：四角出现角括号 |
| `locked` | `boolean` | `false` | 锁定：左下角一个锁，卡面不变灰 |
| `unowned` | `boolean` | `false` | 未获得：内容换成准星占位符 |
| `isNew` | `boolean` | `false` | 新获得：左上角的黄签 |
| `newLabel` | `string` | `"NEW"` | 黄签上的字 |
| `badge` | `string` | — | 右上角小圆位里的内容（如已装备者） |
| `unavailable` | `boolean \| string` | `false` | 售罄 / 不可用：整卡压一层遮罩；传文字会写在遮罩上 |
| `href` | `string` | — | 传了就整格渲染成链接 |
| `target` | `string` | — | 链接的 `target` |
| `rel` | `string` | — | 链接的 `rel` |
| `clickable` | `boolean` | `false` | 没有 `href` 时整格渲染成按钮 |
| `disabled` | `boolean` | `false` | 禁用；按钮用原生 `disabled`，链接去掉地址但保留"不可用"的语义 |
| `linkComponent` | `string \| Component` | `"a"` | 用路由库的链接组件代替 `<a>` |

### EfItemSlot Emits

| 事件 | 参数 | 说明 |
| --- | --- | --- |
| `click` | `event: MouseEvent` | 点击格子；只有链接或按钮模式、且未禁用时触发 |

### EfItemSlot Slots

| 插槽 | 说明 |
| --- | --- |
| `default` | 图标或缩略图；`unowned` 时换成准星，不渲染 |
| `badge` | 右上角小圆位里的内容，优先于 `badge` 属性 |

### EfItemGrid

没有自己的 props；`aria-label`、`class`、`style` 等属性直接落在容器上。容器是 `role="group"`，默认每格最小 72px、间距 8px、四周留 4px。

| 插槽 | 说明 |
| --- | --- |
| `default` | 只放 `EfItemSlot` |

`EfItemGrid` 没有事件与其它插槽。

## 状态与交互

| 状态 | 表现 |
| --- | --- |
| 悬停（可点） | 1px 边线加深到 `line-strong`，不上浮 |
| 键盘聚焦 | 2px 焦点环；选中格把环外推到 6px，避免和角括号重叠 |
| 选中 | 四角角括号画在格子外 4px；按钮模式同时 `aria-pressed="true"`，链接模式 `aria-current="true"` |
| `unavailable` | 整卡压一层遮罩；传字符串时遮罩上写字 |
| `disabled`（按钮） | 原生 `disabled`，不可聚焦、不触发 `click` |
| `disabled`（链接） | 去掉 `href`，保留 `role="link"` 与 `aria-disabled`，读屏仍能读出"不可用" |
| `locked` | 左下角一个 14px 锁，卡面不变灰 |
| `unowned` | 内容换成准星占位符，图标插槽不渲染 |

## 无障碍

- **一个 Tab 停靠点。** `EfItemGrid` 用漫游 `tabindex`：整个矩阵只占一个 Tab 停靠点，进去后用方向键走。`←` / `→` 在同一行里移动、到头不折行；`↑` / `↓` 到上下行里水平位置最近的一格；`Home` / `End` 到行首行尾，按住 Ctrl 是第一格和最后一格。一行几格随宽度变，所以按格子此刻的实际位置算。
- **整格只有一个可点击元素。** 图标、数量、角标都是给眼睛看的（`aria-hidden`），读屏听到的是一句完整的话（名称、数量、稀有度、新获得、锁定、不可用…）。
- 角括号画在格子外面 4px。网格容器要留出这一圈，否则选中时括号会被裁掉；`EfItemGrid` 默认四周留 4px。
- 格子是 `div`（纯展示）/`button` / `a` 三种之一；纯展示时仍然可聚焦，方便方向键浏览与读屏逐格浏览。
- 读屏文字可以整体覆盖：传 `label` 时不再拼接，适合本地化或需要补充上下文（"第 3 格，共 12 格"）的场合。

## 设计说明

- **稀有度不靠颜色单独表意。** 渐变之外还有左缘菱形个数；最高一档多了斜纹质感。
- **渐变** 从底部 40% 高度向上消散，色值取固定的 `--color-rarity-*`，只在卡面内裁切。
- **禁用与不可用不同。** `disabled` 是不可操作（去掉 `href`、按钮原生禁用）；`unavailable` 是售罄这类业务状态，卡面压遮罩但仍可在 DOM 里读到。
- **高对比模式。** 选中从背景画的角括号换成一圈 `Highlight` 描边；菱形改用 `CanvasText`。
- 卡片边线 1px `--ef-line`；悬停只改边线，过渡 `--duration-fast`。

## 相关

- [列表 List](/components/list)：线性排列、需要描述与行尾状态时用它。
- [徽标 Badge](/components/badge)：数量、状态的小标记，和物品格的角标不是同一层信息。
- [虚线指示 DashIndicator](/components/dash-indicator)：分页式背包里表示"第几页"，别拿它当稀有度。

<style scoped>
.demo-grid {
    display: grid;
    grid-template-columns: repeat(6, 96px);
    gap: 12px;
    width: 100%;
}

.demo-grid--wide {
    grid-template-columns: repeat(3, 120px);
}

.demo-item {
    width: 64%;
    height: 64%;
}

.demo-stack {
    display: grid;
    gap: 12px;
}

.demo-note {
    margin: 0;
    color: var(--ef-ink-tertiary);
    font-family: var(--font-tech);
    font-size: var(--text-xs);
    letter-spacing: var(--tracking-label);
}

.demo-badge {
    display: inline-flex;
    width: 18px;
    height: 18px;
    align-items: center;
    justify-content: center;
    color: var(--ef-ink-inverse);
    font-size: 10px;
    background-color: var(--ef-surface-inverse);
}
</style>
