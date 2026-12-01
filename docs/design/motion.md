---
title: 动效
description: 短、硬、有因果；时长两档覆盖九成交互，戏剧性只留入场
---

# 动效

## 五条原则

1. **短。** 交互反馈在 0.2–0.3 秒内完成。
2. **硬。** 用位移、擦入、形变和明暗反转；不用弹跳、回弹、持续漂浮。
3. **有因果。** 动效解释"什么变了、从哪来"。
4. **戏剧性留给入场。** 闪烁点亮、加载页只在进入时出现一次。
5. **可以关。** 尊重"减少动态效果"。

## 时长与缓动

| 令牌 | 值 | 用途 |
| --- | --- | --- |
| `--duration-instant` | 50ms | 按下反馈 |
| `--duration-fast` | 200ms | 颜色、透明度——**常用** |
| `--duration-base` | 300ms | 位移、展开、形变——**默认** |
| `--duration-slow` | 400ms | 较大面积移动 |
| `--duration-slower` | 600ms | 入场 |
| `--ease-standard` | `ease` | 默认 |
| `--ease-emphasis` | `ease-in-out` | 往返位移、面板展开 |
| `--ease-exit` | `ease-out` | 入场、从屏幕外进入 |

**不要引入带过冲的贝塞尔曲线**（如 `cubic-bezier(0.34, 1.56, 0.64, 1)`），它会让界面显得"弹"。

## 交互反馈

### 悬停：换色，不上浮

| 控件 | 悬停时 |
| --- | --- |
| 深色按钮 | 底 `#383838` → `#484848`，字变白 |
| 浅色按钮 | 底 `#F2F2F2` → `#FAFAFA` |
| 导航项 | 底透明度上升，字变亮 |
| 页签 | 底透明 → 浅灰 |

没有任何控件在悬停时放大、上浮或加重阴影。

### 按下：深一档

底色降一档，时长 `--duration-instant` 到 `--duration-fast`，不做缩放。

### 聚焦：抹一条墨线

输入框的聚焦不是换边线颜色，而是**从左侧擦出一条 2px 墨线**：

```css
.ef-input--sunken::before {
    content: "";
    position: absolute;
    right: 0;
    bottom: -2px;
    left: 0;
    height: 2px;
    background: var(--ef-ink);
    transform: scaleX(0);
    transform-origin: left;
    transition: transform var(--duration-fast) var(--ease-standard);
}

.ef-input--sunken:focus-within::before {
    transform: scaleX(1);
    transition-duration: var(--duration-base);
    transition-timing-function: var(--ease-exit);
}
```

## 入场

| 组件 | 动效 |
| --- | --- |
| 弹窗 / 抽屉 | 遮罩淡入 + 面板从触发侧位移 4–8px 并淡入，300ms |
| 下拉 / 提示 | 从触发侧位移 `--motion-shift` 并淡入，200ms |
| 分节标题 | 滑块从左滑入 → 箭头转正 → 文字淡入 |
| 开屏页 | 进度条充填 → 黄底铺满 → 整层淡出，共 2.4s |
| 骨架 | 透明度 1 → 0.6 往返，不做扫光 |

## 循环

只有少数几种：加载方块匀速旋转、录制点的 1s 呼吸、跑马灯 20s 平移、滚动提示 1.4s 下坠。
其余状态变化都是一次性的。

## 减少动态效果

```css
@media (prefers-reduced-motion: reduce) {
    *,
    *::before,
    *::after {
        animation-duration: 0.01ms !important;
        animation-iteration-count: 1 !important;
        transition-duration: 0.01ms !important;
        animation-delay: 0s !important;
        transition-delay: 0s !important;
        scroll-behavior: auto !important;
    }
}
```

组件层面还要停成"静止形态"：加载方块转成 45° 菱形，避免一闪而过的动画造成不适。
