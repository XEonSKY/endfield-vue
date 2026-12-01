---
title: 取景框 Viewfinder
description: 框住一张图或一片区域，标的是“范围”而不是选中；取景角、准星与四角读数
---
<script setup lang="ts">
const readouts = {
    topLeft: "31°14′N",
    topRight: "118°22′E",
    bottomLeft: "ALT 1204M",
    bottomRight: "1:5000"
};

/** 边界演示：空字符串与缺失的键都不渲染，数字会被转成字符串 */
const partialReadouts = {
    topLeft: "",
    topRight: "LIVE",
    bottomLeft: 1204
};
</script>

# 取景框 Viewfinder

框住一张图、一片地图区域、一个焦点：它标的是“范围”，不是选中。取景角与准星是装饰，四角读数是真实信息。

## 带读数

`readouts` 的四个角放坐标、比例、版本、时间码这类真实数据；没有就不传对应的键。下面把四个角都填满，观察读数与取景角的位置关系。

<Demo label="取景角与读数">
    <EfViewfinder size="md" :readouts="readouts" style="width: 300px;">
        <div class="vf-image">
            <span class="vf-image__label">FIELD / 04</span>
        </div>
    </EfViewfinder>
</Demo>

## 准星与落位

`crosshair` 在正中标出焦点；`animate` 让八段短线在挂载时从角上伸出来播一次，之后保持静态。压在深色画面上时给外层加 `data-theme="dark"`，读数的次级文字色会跟着翻转。

<Demo label="准星与落位">
    <EfViewfinder size="md" crosshair animate :readouts="{ topRight: 'LIVE', bottomRight: '00:14:22' }" data-theme="dark" style="width: 300px;">
        <div class="vf-image vf-image--dark">
            <span class="vf-image__label">TARGET LOCK</span>
        </div>
    </EfViewfinder>
</Demo>

## 两档尺寸

`sm` 的臂长 16px、`md` 是 24px。尺寸只改括号，不改里面的内容；同一屏里只用一档，别把两种混在相邻的两张图上。

<Demo label="两档尺寸">
    <EfViewfinder size="sm" :readouts="{ topLeft: 'SM' }" style="width: 220px;">
        <div class="vf-image" style="height: 140px;">
            <span class="vf-image__label">SM / 16PX</span>
        </div>
    </EfViewfinder>
    <EfViewfinder size="md" :readouts="{ topLeft: 'MD' }" style="width: 220px;">
        <div class="vf-image" style="height: 140px;">
            <span class="vf-image__label">MD / 24PX</span>
        </div>
    </EfViewfinder>
</Demo>

## 部分读数

读数不是必填的四宫格：空字符串、`null`、`undefined` 都会被跳过，只画真正有值的那几个角。数字可以直接传，内部按字符串输出；可以用这一点放高度、编号、通道号。

<Demo label="部分读数">
    <EfViewfinder size="md" :readouts="partialReadouts" style="width: 260px;">
        <div class="vf-image" style="height: 160px;">
            <span class="vf-image__label">PARTIAL</span>
        </div>
    </EfViewfinder>
</Demo>

## 延后落位

`--bracket-delay` 把落位动画往后推，配合外层淡入时能让括号在画面出现之后再伸出来。这里是 300ms；动画本身仍是 200ms，且用 `both` 停在起点，延迟期间不会先以满长出现。

<Demo label="延后落位">
    <EfViewfinder size="md" animate :readouts="{ bottomRight: 'DELAY 300MS' }" style="width: 260px; --bracket-delay: 300ms;">
        <div class="vf-image" style="height: 160px;">
            <span class="vf-image__label">DELAYED</span>
        </div>
    </EfViewfinder>
</Demo>

## 用法

```vue
<script setup lang="ts">
import { EfViewfinder } from "endfield-vue";

const readouts = {
    topLeft: "31°14′N",
    topRight: "118°22′E",
    bottomLeft: "ALT 1204M",
    bottomRight: "1:5000"
};
</script>

<template>
    <EfViewfinder
        size="md"
        :readouts="readouts"
    >
        <img
            src="/map.webp"
            alt="荒原站北侧地形"
        >
    </EfViewfinder>
</template>
```

## API

### Props

| 属性 | 类型 | 默认值 | 说明 |
| --- | --- | --- | --- |
| `size` | `"sm" \| "md"` | `"sm"` | 取景角臂长 16px / 24px |
| `crosshair` | `boolean` | `false` | 正中放一个小准星，标出焦点 |
| `animate` | `boolean` | `false` | 挂载时取景角落位一次；默认不动 |
| `readouts` | `ViewfinderReadouts` | `undefined` | 四角读数；四个键都可选，值可以是字符串或数字 |

```ts
interface ViewfinderReadouts {
    topLeft?: string | number;
    topRight?: string | number;
    bottomLeft?: string | number;
    bottomRight?: string | number;
}
```

### Emits

无。

### Slots

| 插槽 | 说明 |
| --- | --- |
| `default` | 被框住的内容（图片、地图、焦点）；尺寸由内容自己决定 |

### CSS 变量

| 变量 | 默认 | 含义 |
| --- | --- | --- |
| `--bracket-delay` | `0s` | 落位动画的延迟，只在 `animate` 时生效 |

## 状态与交互

| 状态 | 表现 |
| --- | --- |
| 静态 | 取景角、准星、读数都不响应指针；没有 hover / active / focus 态 |
| animate | 挂载时八段短线从角的顶点伸到满长，200ms，播一次；之后保持静态 |
| 读数变化 | `readouts` 是响应式的，键值变化时对应角即时更新或消失 |
| 空值 | `""`、`null`、`undefined` 都不渲染；数字转成字符串 |
| disabled / invalid / loading | 不适用：取景框是非交互的展示组件 |
| 减少动态效果 | 遵循全局 `prefers-reduced-motion`，落位动画被压成静止的最终形态 |

## 无障碍

- 取景角与准星都是 `aria-hidden="true"`，准星 SVG 另有 `focusable="false"`；装饰不会被读屏念出来。
- 四角读数不在 `aria-hidden` 里，读屏按 DOM 顺序读到：左上、右上、左下、右下。读数只写真实数据，不要拿它当装饰文案。
- 被框住的内容要自己提供替代文本：图片给 `alt`，地图区域给一句位置说明；读数不能代替 `alt`。
- 取景框本身不可聚焦、没有角色；不要给它绑点击或键盘事件，需要选择的场景用[角括号](/components/corner-brackets)或其他可交互容器。

## 设计说明

- **和角括号的区别。** 形状相同，含义不同：角括号标记“选中”，取景框标记“范围”。所以取景角的臂更长（16 / 24px）、线更细（1.5px），并且平时是静态的。
- **几何。** 括号贴内容内侧 12px，四角各两段 1.5px 短线；颜色走 `currentColor`，由根节点的 `--ef-ink` 决定。读数贴在四角 20px 处，字号 `--text-xs`、`--font-tech`、`tabular-nums`，右侧两个角右对齐。
- **准星。** 12 × 12px，颜色 `--ef-accent-ink`，1.5px 描边，绝对居中；它只标焦点，不跟随鼠标。
- **动效。** `ef-bracket-in` 200ms、`--ease-exit`，加 `both` 填充，所以 `--bracket-delay` 期间停在“还没伸出来”的起点。没有循环，也不随滚动重播。
- **颜色。** 括号用根节点的 `--ef-ink`，读数用 `--ef-ink-secondary`，准星用强调墨色；压在照片上时给外层加深色底或 `data-theme="dark"`，保证读数对比度。
- **用量。** 只用在展示性的画面上，一屏一处。每张图都加取景角会显得刻意，只在“正在查看 / 正在瞄准”的语境里用。

## 相关

- [角括号 CornerBrackets](/components/corner-brackets)：语义是“选中”，用于物品格、名册卡、图鉴里的单选。
- [媒体卡 MediaCard](/components/media-card)：带标题与说明的图片容器，取景框可以作为它上面的状态覆盖层。
- [图片查看 ImageViewer](/components/image-viewer)：需要放大、切换图片时用查看器，取景框只负责框住静止画面。
