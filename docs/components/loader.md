---
title: 加载页 Loader
description: 整页或整块的加载遮罩：近黑底、大号百分比、一行标语与黄色进度条，退出时向上滑出。
---

<script setup lang="ts">
import { onBeforeUnmount, onMounted, ref } from "vue";

const open = ref(true);
const progress = ref(20);
let timer: ReturnType<typeof setTimeout> | undefined;

function replay(): void {
    clearTimeout(timer);
    open.value = true;
    timer = setTimeout(() => {
        open.value = false;
    }, 2400);
}

function advance(): void {
    progress.value = Math.min(100, progress.value + 20);
}

function reset(): void {
    progress.value = 0;
}

onMounted(replay);
onBeforeUnmount(() => clearTimeout(timer));
</script>

# 加载页 Loader

整页或整块的加载遮罩：近黑底、大号等宽百分比、一行标语、黄色进度条。只用于首次加载或不可中断的等待，进度要真实，别为了播完动效而等待。

## 局部加载

`:fullscreen="false"` 时铺满最近的定位容器，适合面板、图片区。宽度到 448px 之后内边距与字号会按容器查询放大一档。

<Demo label="局部遮罩">
    <div style="position: relative; width: 100%; height: 240px; overflow: hidden; border: 1px solid var(--ef-line);">
        <div style="padding: 24px; color: var(--ef-ink-secondary); font-size: 14px;">
            荒原站 · 03 号机组
        </div>
        <EfLoader
            :open="true"
            :value="62"
            :fullscreen="false"
            tagline="正在载入地形数据…"
        />
    </div>
</Demo>

## 不确定进度与退出

不知道进度时不传 `value`，也不显示数字；`open` 置为 `false` 后遮罩向上滑出再卸载。点"重新播放"看一遍退场。

<Demo label="不确定进度">
    <div style="display: grid; gap: 12px; width: 100%;">
        <div style="position: relative; width: 100%; height: 220px; overflow: hidden; border: 1px solid var(--ef-line);">
            <EfLoader
                :open="open"
                :fullscreen="false"
                tagline="正在校验完整性…"
            />
        </div>
        <div>
            <EfButton
                variant="control"
                size="sm"
                @click="replay"
            >
                重新播放
            </EfButton>
        </div>
    </div>
</Demo>

## 真实进度

进度条只反映真实的 `value`：点一下推进 20%，到 100 就停住。不要用定时器伪造百分比——读屏用户听到的 `aria-valuenow` 也会一起变假。

<Demo label="进度推进">
    <div class="ld-demo">
        <div class="ld-stage">
            <EfLoader
                :open="true"
                :value="progress"
                :fullscreen="false"
                tagline="正在写入巡检记录…"
            />
        </div>
        <div class="ld-actions">
            <EfButton
                variant="control"
                size="sm"
                @click="advance"
            >
                推进 20%
            </EfButton>
            <EfButton
                variant="light"
                size="sm"
                @click="reset"
            >
                归零
            </EfButton>
            <span class="ld-value">{{ progress }}%</span>
        </div>
    </div>
</Demo>

## 没有标语的极简遮罩

`tagline` 是可选的：只给进度条时，遮罩更安静，适合很短的等待。反过来，不确定进度又没有任何文字时，读者不知道在等什么——至少给一句标语。

<Demo label="无标语">
    <div style="position: relative; width: 100%; height: 160px; overflow: hidden; border: 1px solid var(--ef-line);">
        <EfLoader
            :open="true"
            :value="80"
            :fullscreen="false"
        />
    </div>
</Demo>

## 用法

```vue
<script setup lang="ts">
import { ref } from "vue";
import { EfLoader } from "endfield-vue";

const loading = ref(true);
const progress = ref(0);
</script>

<template>
    <!-- 整页：锁住滚动、焦点收进遮罩 -->
    <EfLoader
        :open="loading"
        :value="progress"
        tagline="正在载入荒原站数据…"
        @exited="onExited"
    />
</template>
```

整页模式只在"首次进入、页面还没内容"时用；数据刷新用骨架屏或按钮上的加载态，不要盖住整页。

## API

### Props

| 属性 | 类型 | 默认值 | 说明 |
| --- | --- | --- | --- |
| `value` | `number` | `undefined` | 真实进度 0 – 100；不传即不确定进度 |
| `tagline` | `string` | — | 进度下方的一行标语，也可用 `#tagline` 插槽 |
| `open` | `boolean` | `true` | 置为 `false` 时向上滑出并卸载 |
| `fullscreen` | `boolean` | `true` | 铺满视口并锁住页面；否则铺满所在定位容器 |
| `label` | `string` | `"加载中"` | 进度条的 `aria-label` |

### Emits

| 事件 | 参数 | 说明 |
| --- | --- | --- |
| `exited` | — | 滑出结束、已从 DOM 移除；可用于清理或接下一段流程 |

### Slots

| 插槽 | 说明 |
| --- | --- |
| `tagline` | 标语，优先于 `tagline` 属性 |
| `default` | 进度条下方的补充内容（例如"第 2 / 5 步"），放在面板里 |

## 状态与交互

| 状态 | 表现 |
| --- | --- |
| 打开（有进度） | 大号等宽数字 + `%`，进度条按 `value` 缩放到对应比例 |
| 打开（不确定） | 不显示数字；一条 40% 宽的高亮块 1.2s 来回走 |
| 关闭中 | 整块向上滑出（`--duration-slower` / `--ease-emphasis`），`pointer-events: none` |
| 关闭完成 | 从 DOM 卸载，触发 `exited` |
| 整页模式 | 锁定页面滚动，拦截 `Tab`，退出时把焦点还给原来的元素 |
| 局部模式 | 不锁滚动、不抢焦点，只盖住最近的定位容器 |
| 减少动态效果 | 不确定进度的块停在 75% 位置；进度条不做过渡 |

## 键盘

| 按键 | 行为 |
| --- | --- |
| `Tab`（整页模式） | 被拦下，焦点留在遮罩上，不会走到背后的页面 |
| `Tab`（局部模式） | 不拦截，页面照常可操作 |
| 任意键 | 不响应；加载页不是对话框，不能按 `Esc` 关掉 |

## 无障碍

- 整页遮罩 `tabindex="-1"` 且可获得焦点；`aria-busy="true"` 告诉读屏这里在忙。
- 进度条是 `role="progressbar"`，带 `aria-valuemin="0"` / `aria-valuemax="100"` 与 `label`。
- 不确定进度时**不输出 `aria-valuenow`**：读屏不会听到一个假的百分比。
- 大号数字本身 `aria-hidden="true"`，避免和进度条重复播报；要播报的文字放在 `tagline` 里。
- 退出时恢复焦点，避免用户被留在已卸载的元素上。

## 设计说明

- **固定近黑底**：加载页有意不跟随亮暗主题，用中性阶（`--color-neutral-950` / `neutral-0`）而不是语义令牌；它是"幕布"，不是页面的一部分。
- **不伪造进度**：不确定时不显示数字，也不把动画进度当百分比播报；`aria-valuenow` 同时省略。
- **几何**：面板内边距 24px、块间距 16px；数字 `--text-4xl`、标语 `--text-base`、进度条高 6px、圆角 4px。容器宽过 448px 后内边距 40px、数字 `--text-5xl`。
- **整页模式的代价要自觉**：锁滚动、把焦点收进遮罩、拦截 Tab，退出时把焦点还给原来的元素——只有整页加载才需要这些。
- **退出动效**：`open` 置 `false` 立刻开始上滑，不会延迟内容露出；600ms 内没等到 `transitionend` 也会兜底卸载并触发 `exited`。

## 相关

- [骨架屏 Skeleton](/components/skeleton)：页面已经有结构、只是数据没到时的占位。
- [旋转指示 Spinner](/components/spinner)：按钮里、行内的小加载态。
- [进度条 Progress](/components/progress)：页面里常驻的进度，不是遮罩。

<style scoped>
.ld-demo {
    display: grid;
    gap: 12px;
    width: 100%;
}

.ld-stage {
    position: relative;
    width: 100%;
    height: 220px;
    overflow: hidden;
    border: 1px solid var(--ef-line);
}

.ld-actions {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: 8px;
}

.ld-value {
    color: var(--ef-ink-tertiary);
    font-family: var(--font-tech);
    font-size: var(--text-xs);
    letter-spacing: var(--tracking-label);
}
</style>
