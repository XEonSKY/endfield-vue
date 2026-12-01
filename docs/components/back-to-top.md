---
title: "回到顶部 BackToTop"
description: 滚过阈值才出现的悬浮钮，点击平滑回到顶部并把焦点交给容器；隐藏时不可聚焦、不被读屏读到。
---

# 回到顶部 BackToTop

页面或某个滚动容器里的悬浮钮：滚过阈值才出现，点了回到最上面，焦点也跟着回去。

<script setup>
import { ref } from "vue";

const box = ref(null);
const smallBox = ref(null);
const longBox = ref(null);
const blocked = ref(false);
const intercepted = ref(0);
const customBox = ref(null);

/** 把示例容器滚到中部，让按钮越过阈值出现 */
function scrollMiddle() {
    longBox.value?.scrollTo({ top: 600, behavior: "smooth" });
}

/** 拦下默认的回到顶部，只做记录 */
function onIntercept(event) {
    event.preventDefault();
    intercepted.value += 1;
}
</script>

## 基础用法

在滚动容器里用时传 `target`，按钮默认固定在视口右下角；示例里把定位改成 `static` 才放得进舞台。

<Demo label="滚动 50px 后出现" column>
    <div
        ref="box"
        style="height: 160px; overflow: auto; width: 100%; border: 1px solid var(--ef-line);"
    >
        <div style="height: 520px; padding: 16px; color: var(--ef-ink-secondary);">
            在这个框里向下滚动，右下角的按钮会出现。
        </div>
    </div>
    <EfBackToTop
        :target="box"
        :threshold="50"
        style="position: static;"
    />
</Demo>

## 尺寸

`size="sm"` 是 40px 见方；默认 48px。整个页面使用时不用传 `target`，按钮自己 `fixed` 在右下角。

<Demo label="小号：40px 见方" column>
    <div
        ref="smallBox"
        style="height: 140px; overflow: auto; width: 100%; border: 1px solid var(--ef-line);"
    >
        <div style="height: 400px; padding: 16px; color: var(--ef-ink-secondary);">
            滚一下。
        </div>
    </div>
    <EfBackToTop
        :target="smallBox"
        :threshold="40"
        size="sm"
        style="position: static;"
    />
</Demo>

## 阈值与程序化滚动

阈值决定"滚多远才出现"。滚过之后点按钮平滑回到顶部，按钮随即隐藏；焦点交给容器，下一次 Tab 从容器里的第一个可聚焦元素开始。

<Demo label="阈值 80px：先滚到中部，再点按钮回去" column>
    <div style="display: flex; gap: 8px; margin-bottom: 8px;">
        <EfButton
            size="sm"
            @click="scrollMiddle"
        >
            滚到中部
        </EfButton>
        <span style="color: var(--ef-ink-tertiary); font-size: var(--text-sm);">
            阈值 80px，按钮在容器外、保持 static 便于观察
        </span>
    </div>
    <div
        ref="longBox"
        style="height: 180px; overflow: auto; width: 100%; border: 1px solid var(--ef-line);"
    >
        <div style="height: 1000px; padding: 16px; color: var(--ef-ink-secondary);">
            长列表：滚过 80px 后下方按钮出现。点它，内容回到顶部，焦点落到这个滚动容器上。
        </div>
    </div>
    <EfBackToTop
        :target="longBox"
        :threshold="80"
        label="回到列表顶部"
        style="position: static; margin-top: 8px;"
    />
</Demo>

## 拦截点击

`click` 先于滚动发出；调用 `preventDefault()` 可以拦下默认的"回到顶部"，比如先弹确认、或者自己接管滚动。

<Demo label="拦截点击：只记录，不滚动" column>
    <div
        ref="customBox"
        style="height: 160px; overflow: auto; width: 100%; border: 1px solid var(--ef-line);"
    >
        <div style="height: 600px; padding: 16px; color: var(--ef-ink-secondary);">
            在框里向下滚，按钮出现；点它不会回到顶部，只把次数加一。
        </div>
    </div>
    <EfBackToTop
        :target="customBox"
        :threshold="60"
        style="position: static; margin-top: 8px;"
        @click="onIntercept"
    />
    <p style="margin: 0; color: var(--ef-ink-secondary); font-size: var(--text-sm);">
        已拦截 {{ intercepted }} 次；滚动位置保持不变。
    </p>
</Demo>

## 用法

```vue
<script setup lang="ts">
import { EfBackToTop } from "endfield-vue";
</script>

<template>
    <!-- 整个页面：默认固定在右下角 -->
    <EfBackToTop />

    <!-- 某个滚动容器：按钮自己 fixed，用样式把位置改成相对容器 -->
    <div class="scroller">
        <EfBackToTop :target="scroller" class="inside" />
    </div>
</template>
```

## API

### Props

| 属性 | 类型 | 默认值 | 说明 |
| --- | --- | --- | --- |
| `target` | `HTMLElement \| string \| null` | `null` | 看哪个滚动容器、回到谁的顶部；字符串按选择器查；不传就是整个页面 |
| `threshold` | `number` | `400` | 滚过多少像素才出现；滚回阈值以下立刻隐藏 |
| `size` | `"sm" \| "md"` | `"md"` | 40 或 48px 见方 |
| `label` | `string` | `"回到顶部"` | 可访问名称，纯图标按钮必填 |
| `type` | `"button" \| "submit" \| "reset"` | `"button"` | 原生按钮类型 |

### Emits

| 事件 | 参数 | 说明 |
| --- | --- | --- |
| `click` | `MouseEvent` | 点击；先于滚动发出，`preventDefault()` 可拦下默认滚动 |

### Slots

无；图标固定为右上方向的箭头，按下后整体旋转 90° 指向正上方。

## 状态与交互

| 状态 | 表现 |
| --- | --- |
| 隐藏 | `visibility: hidden` + `opacity: 0`；不可 Tab、不被读屏读到，不是只把透明度降到 0 |
| 出现 | 越过 `threshold` 时 `visibility: visible`、不透明度 1，200ms 过渡 |
| hover | 底色从反色填充换成信号黄，字色换成行动前景色 |
| active | 行动色的按下档 `--ef-action-pressed` |
| focus-visible | 2px `--ef-focus` 焦点环，偏移 2px |
| 减少了动态效果 | 滚动改为立即跳转，不做平滑动画 |

键盘：

- `Tab`：按钮可见时进入；隐藏时完全跳过。
- `Enter` / `Space`：触发回到顶部，效果与点击一致，`click` 事件同样发出。
- `Esc`：无行为；它不是一个可关闭的浮层。

## 无障碍

- 按钮是原生 `<button>`，可访问名称来自 `label`，默认"回到顶部"；纯图标按钮必须保留这个文案。
- 图标 `aria-hidden`，避免读屏重复念箭头。
- 滚到顶后按钮会消失，焦点不能留在它身上：组件把焦点交给 `target` 容器（临时加 `tabindex="-1"`、去掉轮廓，失焦后还原），或交给 `body`；下一次 Tab 从页面或容器开头继续。
- 隐藏用 `visibility` 而不是 `display: none`，过渡还能播；同时保证隐藏态不可交互。

## 设计说明

- **几何**：`md` 48px、`sm` 40px 见方，4px 圆角（`--radius-sm`），图标 24 / 20px，旋转 -90° 指向上方。
- **位置**：`position: fixed`，右下各 16px，并叠加 `env(safe-area-inset-*)` 避开手机圆角与手势区；`z-index: var(--z-float)`。
- **填充**：用反色底 `--ef-surface-inverse` + 反色字 `--ef-ink-inverse`，在亮暗两种主题、任意内容上都拉得开；阴影 `--shadow-md` 让它与内容分层。
- **动效**：只有 `opacity` 与 `visibility` 过渡，200ms `--ease-standard`；不做上浮或缩放。悬停换信号黄是唯一的颜色反转。
- **定位与容器**：放进滚动容器时组件仍 `fixed`，需要用样式把它挪到容器内；示例里的 `position: static` 只是为了让按钮留在文档流里便于观察。

## 相关

- [滚动区域 ScrollArea](/components/scroll-area)：自定义滚动条与滚动容器；回到顶部通常与它搭配。
- [滚动提示 ScrollHint](/components/scroll-hint)：提示"还有内容"，与"回到顶部"是相反方向的引导。
- [目录 Toc](/components/toc)：长文档里的章节跳转，和回到顶部一起解决长页面定位。
