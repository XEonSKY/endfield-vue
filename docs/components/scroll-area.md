---
title: 滚动区域 ScrollArea
description: 一块自己能滚的区域，滚动条是画出来的；横纵两个方向，支持滚轮、键盘、拖拽与程序化滚动。
---

<script setup>
import { ref } from "vue";

const lines = Array.from({ length: 14 }, (_, index) => index + 1);
const stops = ["荒原站", "北段管廊", "第七区", "旧城断面", "冷库 02", "码头"];

const areaRef = ref(null);

/** 把滚动区域推到底，演示 expose 出来的 viewport */
function scrollToEnd() {
    const element = areaRef.value?.viewport;
    element?.scrollTo({ top: element.scrollHeight, behavior: "smooth" });
}
</script>

# 滚动区域 ScrollArea

一块自己能滚的区域，滚动条是画出来的：12px 宽的可抓范围里，正中一条 1px 的轨，滑块是压在轨上的一段 3px 粗条。

## 纵向

高度或高度上限写在 class / style 上。只有真的溢出时才有滚动条，也才是一个能聚焦的区域；键盘方向键、`PageUp` / `PageDown`、`Home` / `End` 都能滚。

下面限高 180px、内容 14 行：右侧出现画出来的滚动条；把指针移到滚动条上，滑块从次级字色变到主字色。

<Demo label="纵向滚动">
    <div style="width: 100%; max-width: 420px;">
        <EfScrollArea
            label="站点列表"
            style="max-height: 180px; border: 1px solid var(--ef-line);"
        >
            <div style="padding: 12px 16px; display: grid; gap: 8px;">
                <div
                    v-for="line in lines"
                    :key="line"
                    style="display: flex; justify-content: space-between; gap: 16px;"
                >
                    <span>检查点 {{ String(line).padStart(2, "0") }}</span>
                    <span style="color: var(--ef-ink-secondary);">已通过</span>
                </div>
            </div>
        </EfScrollArea>
    </div>
</Demo>

## 横向

`orientation="horizontal"` 只让横向滚，纵向被关掉；用在站点条、时间轨这类一排卡片上。

六张站卡超出一屏宽度，底部出现横向滚动条；把指针按在滑块上左右拖，或点轨道空白处直接跳过去。

<Demo label="横向滚动">
    <div style="width: 100%; max-width: 420px; border: 1px solid var(--ef-line);">
        <EfScrollArea
            label="站点"
            orientation="horizontal"
        >
            <div style="display: flex; gap: 8px; padding: 12px 16px;">
                <div
                    v-for="stop in stops"
                    :key="stop"
                    style="min-width: 140px; padding: 16px; border: 1px solid var(--ef-line); background: var(--ef-surface-raised);"
                >
                    <div style="font-family: var(--font-tech); font-size: var(--text-xs); color: var(--ef-ink-secondary);">STOP</div>
                    <div style="font-weight: 700;">{{ stop }}</div>
                </div>
            </div>
        </EfScrollArea>
    </div>
</Demo>

## 两个方向与键盘

`orientation="both"` 两个方向各一条滚动条。可视区在溢出时带 `role="region"` 与名称，不溢出时不占 Tab 停靠点。

下面是一张 8 列 × 3 行的测绘图：右下角两条滚动条会互相让位，`Tab` 进入后可用方向键滚动。

<Demo label="两个方向">
    <div style="width: 100%; max-width: 420px; border: 1px solid var(--ef-line);">
        <EfScrollArea
            label="测绘图"
            orientation="both"
            style="max-height: 200px;"
        >
            <div style="display: grid; grid-template-columns: repeat(8, 120px); gap: 8px; padding: 16px;">
                <div
                    v-for="cell in 24"
                    :key="cell"
                    style="height: 72px; display: grid; place-items: center; font-family: var(--font-tech); border: 1px solid var(--ef-line); background: var(--ef-surface-raised);"
                >
                    {{ String(cell).padStart(2, "0") }}
                </div>
            </div>
        </EfScrollArea>
    </div>
</Demo>

## 不溢出与空内容

没有溢出时组件只画内容，没有滚动条、没有 `role="region"`，`tabindex` 为 `-1`，不会在 `Tab` 序列里多出一站。

<Demo label="不溢出与空内容">
    <div style="display: flex; flex-direction: column; gap: 12px; width: 100%; max-width: 420px;">
        <EfScrollArea
            label="短列表"
            style="max-height: 160px; border: 1px solid var(--ef-line);"
        >
            <div style="padding: 12px 16px;">
                只有一行，没有滚动条，也不可聚焦。
            </div>
        </EfScrollArea>
        <EfScrollArea
            label="空列表"
            style="height: 120px; border: 1px solid var(--ef-line);"
        />
    </div>
</Demo>

## 用 expose 控制滚动

组件暴露 `viewport`（真正在滚的元素）。需要"滚到末尾""定位到某一行"时，直接对它调用原生滚动方法。

<Demo label="程序化滚动">
    <div style="display: flex; flex-direction: column; gap: 12px; width: 100%; max-width: 420px;">
        <EfScrollArea
            ref="areaRef"
            label="站点列表"
            style="max-height: 160px; border: 1px solid var(--ef-line);"
        >
            <div style="padding: 12px 16px; display: grid; gap: 8px;">
                <div
                    v-for="line in lines"
                    :key="line"
                    style="display: flex; justify-content: space-between; gap: 16px;"
                >
                    <span>检查点 {{ String(line).padStart(2, "0") }}</span>
                    <span style="color: var(--ef-ink-secondary);">已通过</span>
                </div>
            </div>
        </EfScrollArea>
        <EfButton
            size="sm"
            style="align-self: flex-start;"
            @click="scrollToEnd"
        >
            滚到底
        </EfButton>
    </div>
</Demo>

## 用法

```vue
<script setup lang="ts">
import { EfScrollArea } from "endfield-vue";
</script>

<template>
    <EfScrollArea
        label="站点列表"
        style="max-height: 240px;"
    >
        <div class="list">
            <p v-for="stop in stops" :key="stop">{{ stop }}</p>
        </div>
    </EfScrollArea>
</template>
```

## API

### Props

| 属性 | 类型 | 默认值 | 说明 |
| --- | --- | --- | --- |
| `label` | `string` | — | 这一块是什么；能滚时是区域的名称，也接受原生 `aria-label` |
| `orientation` | `"vertical" \| "horizontal" \| "both"` | `"vertical"` | 哪个方向能滚；不管的方向被关掉 |

### Expose

| 名称 | 类型 | 说明 |
| --- | --- | --- |
| `viewport` | `HTMLElement \| null` | 真正在滚的那个元素，给页内目录、回到顶部用 |

### Slots

| 插槽 | 说明 |
| --- | --- |
| `default` | 内容 |

## 方向对照

| `orientation` | 能滚的方向 | 滚动条 | 适合 |
| --- | --- | --- | --- |
| `vertical` | 纵向 | 右侧一条 | 日志、站点列表、长属性 |
| `horizontal` | 横向 | 底部一条 | 一排卡片、时间轨、站点条 |
| `both` | 两个方向 | 右侧 + 底部，互相让位 | 测绘图、宽表 |

整页滚动交给浏览器，不要把页面主体包进来；内容明显不会溢出时也不需要它。

## 状态与交互

| 状态 | 表现 |
| --- | --- |
| 不溢出 | 没有滚动条、不可聚焦、无 `region` 角色 |
| 溢出 | 出现 12px 可抓范围里的 1px 轨与 3px 滑块；可视区可聚焦 |
| 悬停滚动条 | 滑块从 `--ef-ink-secondary` 变 `--ef-ink` |
| 按住滑块 | 滑块保持主字色，指针移动即滚动 |
| 点轨道 | 直接跳到点击位置对应的比例 |
| 聚焦-可见 | 焦点环 `2px var(--ef-focus)`，`offset: -2px`，画在可视区里侧 |
| 内容变短 | 下一次量测后滚动条消失，`tabindex` 回到 `-1` |

## 键盘

| 按键 | 行为 |
| --- | --- |
| `Tab` / `Shift+Tab` | 只有溢出时才停一站；不溢出时直接跳过 |
| `↑` / `↓` / `←` / `→` | 逐行 / 逐列滚动 |
| `PageUp` / `PageDown` | 翻一屏 |
| `Home` / `End` | 到顶部 / 底部（横向时到最左 / 最右） |
| `Space` / `Shift+Space` | 向下 / 向上翻一屏 |

滚动条本身是 `aria-hidden` 的装饰，不进入焦点；拖动只服务指针用户。

## 无障碍

- 溢出时可视区是 `role="region"`，名称取 `label`（也接受原生 `aria-label`）；不溢出时角色与名称一起撤掉，避免空区域。
- 可视区有 `tabindex="0"`（溢出时）或 `-1`（不溢出时），键盘滚动由原生滚动容器负责。
- 两条滚动条都是 `aria-hidden="true"`，读屏不播报；滚动位置由内容本身表达。
- 高对比模式下滑块改用 `CanvasText`，保证在系统色下仍看得见。

## 设计说明

- **滚动条自己画**：原生滚动条用 `scrollbar-width: none` 藏掉，轨与滑块按 1px + 3px 画，和页内目录、侧轨二级的引线同一个画法。
- **只溢出时才有**：没有溢出就没有滚动条，也不占 Tab 停靠点；溢出时可视区才成为 `role="region"`。
- **整页滚动留给浏览器**：不要把页面主体包进来。
- **无障碍**：可视区可聚焦、有名称；两条滚动条是纯装饰（`aria-hidden`），键盘滚动由原生滚动容器负责。
- **几何。** 滚动条占 12px；轨 1px 居中，滑块 3px；滑块最短为轨道长度的 8%；内容与滚动条之间留 12px，避免被压住。
- **动效。** 滑块只过渡 `background-color`，`--duration-fast`（200ms）；滚动本身不用动画，跟随指针与键盘。
- **令牌。** 轨 `--ef-line`、滑块 `--ef-ink-secondary`（悬停 `--ef-ink`）；焦点环 `--ef-focus`。

## 相关

- [滚动提示](/components/scroll-hint)：区域还能往下滚时给一个一次性的提示，和它成对使用。
- [页内目录](/components/toc)：侧栏目录自己也用画出来的滚动条，两者是同一套画法。
- [图片查看器](/components/image-viewer)：大图区域需要拖动查看时用它，不要用滚动区硬撑。