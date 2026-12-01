---
title: 角括号 CornerBrackets
description: 四角各一个 L 形短线，把矩阵里被选中的格子框起来
---
<script setup lang="ts">
import { ref } from "vue";

const selected = ref(1);
</script>

# 角括号 CornerBrackets

用四角 L 形短线把一块内容框出来的选中态母题：用于矩阵里的单选（物品格、名册卡、图鉴），不是分节装饰。

## 选中态

括号只是给眼睛看的，选中态同时要有 `aria-selected` / `aria-pressed`，这样读屏才听得到。

<Demo label="点选格子">
    <div class="cb-row">
        <EfCornerBrackets
            v-for="index in 3"
            :key="index"
            :visible="selected === index - 1"
            size="md"
        >
            <button
                class="cb-cell"
                type="button"
                :aria-pressed="selected === index - 1"
                @click="selected = index - 1"
            >
                0{{ index }}
            </button>
        </EfCornerBrackets>
    </div>
</Demo>

## 三档臂长

`sm` 12px、`md` 16px、`lg` 20px。臂长只改括号，不改里面的内容尺寸；同一组格子要用同一档，混用会让选中环看起来在跳。

<Demo label="三档臂长">
    <div class="cb-row">
        <EfCornerBrackets size="sm">
            <span class="cb-box cb-box--tall">sm</span>
        </EfCornerBrackets>
        <EfCornerBrackets size="md">
            <span class="cb-box cb-box--tall">md</span>
        </EfCornerBrackets>
        <EfCornerBrackets size="lg">
            <span class="cb-box cb-box--tall">lg</span>
        </EfCornerBrackets>
    </div>
</Demo>

括号默认取 `currentColor`，压在深色底上时由 `data-theme="dark"` 换掉内容与括号的颜色，不需要单独传色。

<Demo label="深色底：颜色跟随当前文字">
    <div
        class="cb-dark"
        data-theme="dark"
    >
        <EfCornerBrackets size="md">
            <span class="cb-box">INVERSE</span>
        </EfCornerBrackets>
    </div>
</Demo>

## 自定义括号

括号的四个量都是 CSS 变量：颜色、线宽、臂长、外扩距离。需要更重的选中感时才调线宽或外扩，不要四种一起改。

<Demo label="自定义颜色、线宽与外扩">
    <div class="cb-row cb-row--roomy">
        <EfCornerBrackets
            :animate="false"
            style="--bracket-color: var(--ef-action); --bracket-width: 3px; --bracket-offset: 8px;"
        >
            <span class="cb-box">行动色</span>
        </EfCornerBrackets>
        <EfCornerBrackets
            :animate="false"
            style="--bracket-color: var(--ef-danger); --bracket-width: 2px;"
        >
            <span class="cb-box">危险色</span>
        </EfCornerBrackets>
        <EfCornerBrackets
            :animate="false"
            style="--bracket-color: var(--ef-ink-tertiary); --bracket-width: 1px; --bracket-offset: 2px;"
        >
            <span class="cb-box">细括号</span>
        </EfCornerBrackets>
    </div>
</Demo>

外扩 8px 时，宿主的祖先要有至少 8px 的内边距，否则括号会被裁切；这也是选择 `overflow: visible` 容器的原因。

## 静态：关闭入场

`animate=false` 时括号直接以完整形态出现。列表里一次渲染几十个格子时关掉它，避免几十段 200ms 动画同时起跑。

<Demo label="关掉动效：批量格子静态显示">
    <div class="cb-row">
        <EfCornerBrackets
            v-for="index in 6"
            :key="index"
            :visible="selected === (index % 3)"
            :animate="false"
        >
            <span class="cb-box">0{{ index }}</span>
        </EfCornerBrackets>
    </div>
</Demo>

## 用法

```vue
<script setup lang="ts">
import { ref } from "vue";
import { EfCornerBrackets } from "endfield-vue";

const selectedIndex = ref(0);
</script>

<template>
    <EfCornerBrackets :visible="selectedIndex === 0">
        <button
            type="button"
            aria-pressed="selectedIndex === 0"
            @click="selectedIndex = 0"
        >
            01
        </button>
    </EfCornerBrackets>
</template>
```

## API

### Props

| 属性 | 类型 | 默认值 | 说明 |
| --- | --- | --- | --- |
| `visible` | `boolean` | `true` | 是否画括号；用作选中态时传选中状态 |
| `size` | `'sm' \| 'md' \| 'lg'` | `'sm'` | 臂长 12 / 16 / 20px |
| `animate` | `boolean` | `true` | 出现时八段短线从角上伸到满长；静态装饰可以关掉 |

### Emits

无自定义事件，点击等原生事件由里面的内容自己处理。

### Slots

| 插槽 | 说明 |
| --- | --- |
| `default` | 被括号框住的内容 |

### CSS 变量

| 变量 | 默认 | 含义 |
| --- | --- | --- |
| `--bracket-color` | `currentColor`（未设时工具类兜底取 `--ef-ink`） | 括号颜色 |
| `--bracket-width` | `2px` | 线宽 |
| `--bracket-arm` | 由 `size` 决定 | 臂长 |
| `--bracket-offset` | `4px` | 画在宿主之外多远 |

## 状态与交互

| 状态 | 表现 |
| --- | --- |
| visible | 四角各画一段 L，八段线；不改变布局，也不占额外空间 |
| 隐藏 | 连 `::after` 一起不渲染，宿主恢复原样 |
| 出现 | 八段短线从角的顶点伸到满长，200ms `--ease-exit` |
| 消失 | 直接消失，不做收起动画——视线已经跟着新选中的格子走了 |
| hover / active / focus | 括号自身没有这些状态；被框住的内容按自己的控件规则处理 |
| 减少动态效果 | `@media (prefers-reduced-motion: reduce)` 下 `animation: none`，直接显示最终形态 |

键盘：括号不是控件，不进入 Tab 顺序；是否可选中由里面的按钮或格子决定。

## 无障碍

- 根节点没有角色、没有 `aria-*`，括号纯粹是视觉装饰；读屏完全不感知。
- 选中态必须由内容自己表达：格子加 `aria-pressed`（按钮）或 `aria-selected`（选项 / 页签），不要只画括号。
- 括号颜色如果用来区分状态（如行动色 / 危险色），必须同时有文字或图标说明，不能只靠颜色。

## 设计说明

- **几何。** 八段背景渐变分列四角，横竖各一段，拼成 L；边框画在 `::after` 上，宿主只负责定位。括号比格子外扩 4px，所以宿主的裁切祖先和它之间要留出这 4px，否则括号会被切掉。
- **动效。** 出现时只改背景的尺寸：八段短线从角的顶点伸到满长，200ms。没有做成"从外面收进来"——括号本来就画在宿主之外，再往外会顶到裁切边缘。取消选中时直接消失，视线已经跟着新选中的格子走了。
- **语义。** 括号是纯视觉的，组件的根节点不声明任何角色。选中的格子必须另配 `aria-selected` 或 `aria-pressed`。
- **用在哪。** 矩阵里的单选：物品格、名册卡、图鉴。列表行用左缘色条，页签用底色，按钮不用它。

## 相关

- [物品格 ItemSlot](/components/item-slot)：物品格选中时内部就是用角括号，尺寸与槽位对齐。
- [取景框 Viewfinder](/components/viewfinder)：同一套角括号母题用在屏幕四角，语气是"正在观察"。
- [文件上传 FileUpload](/components/file-upload)：投放区的角括号随拖入状态出现，和这里的选中态同源。

<style scoped>
.cb-row {
    display: flex;
    flex-wrap: wrap;
    gap: 20px;
    align-items: center;
}

/* 外扩 8px 的括号需要更多留白，否则会被示例舞台裁掉 */
.cb-row--roomy {
    gap: 32px;
    padding: 12px;
}

.cb-cell {
    display: flex;
    width: 96px;
    height: 96px;
    align-items: center;
    justify-content: center;
    color: var(--ef-ink-secondary);
    font-family: var(--font-tech);
    font-size: var(--text-xl);
    background-color: var(--ef-surface-sunken);
    border: 0;
    cursor: pointer;
}

.cb-box {
    display: flex;
    width: 96px;
    height: 64px;
    align-items: center;
    justify-content: center;
    color: var(--ef-ink-tertiary);
    font-family: var(--font-tech);
    font-size: var(--text-sm);
    background-color: var(--ef-surface-sunken);
}

.cb-box--tall {
    height: 80px;
}

.cb-dark {
    padding: 16px;
    background-color: var(--ef-surface-inverse);
}
</style>