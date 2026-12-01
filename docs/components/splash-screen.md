---
title: 开屏页 SplashScreen
description: 首次载入的开屏页：贴边进度条、跟随条末端的读数、标志与微标插槽；按容器宽高比自动横竖排，就绪后走满、铺满再淡出。
---

<script setup>
import { onBeforeUnmount, onMounted, ref } from "vue";

const open = ref(true);
const progress = ref(0);
let tick;
let finish;

function replay() {
    clearInterval(tick);
    clearTimeout(finish);
    progress.value = 0;
    open.value = true;
    tick = setInterval(() => {
        progress.value = Math.min(100, progress.value + 4);
        if (progress.value >= 100) {
            clearInterval(tick);
            finish = setTimeout(() => {
                open.value = false;
            }, 500);
        }
    }, 120);
}

onMounted(replay);
onBeforeUnmount(() => {
    clearInterval(tick);
    clearTimeout(finish);
});
</script>

# 开屏页 SplashScreen

首次载入的那一页：近黑底、贴边的一根黄色进度条、跟着条末端走的读数，画面偏右是标志与一组微标。只用于应用启动；只要一块等待遮罩时用 `EfLoader`。

## 完整开屏

标志、微标、标语与底图都是插槽，库里不带任何图。尺寸按**所在容器**的宽度等比缩放，横竖两种排法由容器宽高比决定。

<Demo label="标志、微标与底图">
    <div style="position: relative; width: 100%; height: 380px; overflow: hidden; border: 1px solid var(--ef-line);">
        <EfSplashScreen
            :open="true"
            :value="64"
            caption="SEVENTH SURVEY TEAM"
            status="LOADING"
            tagline="正在接入荒原站遥测链路，请稍候。"
            :fullscreen="false"
        >
            <template #logo>
                <div style="display: flex; flex-direction: column; align-items: center; gap: 8px; color: var(--ef-ink);">
                    <span style="font-family: var(--font-display); font-size: clamp(20px, 4cqw, 44px); font-weight: 700; letter-spacing: 0.08em;">ENDFIELD</span>
                    <span style="font-family: var(--font-tech); font-size: 11px; letter-spacing: 0.2em; color: var(--ef-ink-tertiary);">INDUSTRIAL UI</span>
                </div>
            </template>
            <template #backdrop>
                <div style="background: radial-gradient(circle at 68% 34%, var(--color-neutral-700), var(--color-neutral-950) 62%);"></div>
            </template>
        </EfSplashScreen>
    </div>
</Demo>

## 退场

`open` 置为 `false` 后：进度条先走满，黄色从左铺满整屏，再整层淡出；`reveal` 在淡出开始时发出，页面自己的入场可以从这里起。点"重新播放"会重置进度再走一遍。

<Demo label="走满、铺满、淡出">
    <div style="display: grid; gap: 12px; width: 100%;">
        <div style="position: relative; width: 100%; height: 320px; overflow: hidden; border: 1px solid var(--ef-line);">
            <EfSplashScreen
                :open="open"
                :value="progress"
                status="LOADING"
                tagline="正在校准地形数据…"
                :fullscreen="false"
            >
                <template #logo>
                    <span style="font-family: var(--font-display); font-size: 32px; font-weight: 700; letter-spacing: 0.08em;">ENDFIELD</span>
                </template>
            </EfSplashScreen>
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

## 不确定进度

不传 `value`：进度条上一段黄色往返，读数与百分比不出现，状态字往下让一点。任务没有可靠进度（等网络、等构建）时用它。

<Demo label="不确定进度">
    <div style="position: relative; width: 100%; height: 300px; overflow: hidden; border: 1px solid var(--ef-line);">
        <EfSplashScreen
            :open="true"
            :fullscreen="false"
            status="CONNECTING"
            tagline="正在等待信号…"
        />
    </div>
</Demo>

## 竖排容器

容器宽小于高时自动换排法：标志居中，进度条横在底部，读数跟着右端走，微标与微文字隐藏。手机竖屏与小窗都用这一套，不需要额外传参。

<Demo label="竖排：条在底部">
    <div style="position: relative; width: 260px; height: 420px; overflow: hidden; border: 1px solid var(--ef-line);">
        <EfSplashScreen
            :open="true"
            :value="38"
            :fullscreen="false"
            status="SYNCING"
            tagline="正在同步离线档案。"
        >
            <template #logo>
                <span style="font-family: var(--font-display); font-size: 26px; font-weight: 700; letter-spacing: 0.08em;">EF</span>
            </template>
        </EfSplashScreen>
    </div>
</Demo>

## 自定义微标与关闭装饰

`#decor` 整组替换标语上方的微标；`show-decor="false"` 则把它整块去掉，只留分隔线与标语。微标是纯氛围，始终对读屏隐藏。

<Demo label="自定义装饰与无装饰">
    <div style="display: flex; gap: 16px; width: 100%;">
        <div style="position: relative; flex: 1; height: 300px; overflow: hidden; border: 1px solid var(--ef-line);">
            <EfSplashScreen
                :open="true"
                :value="82"
                :fullscreen="false"
                status="READY"
                tagline="装备清单已就绪。"
            >
                <template #decor>
                    <span style="color: var(--ef-action); font-family: var(--font-tech); font-size: 11px; letter-spacing: 0.16em;">
                        // CHANNEL 07
                    </span>
                </template>
            </EfSplashScreen>
        </div>
        <div style="position: relative; flex: 1; height: 300px; overflow: hidden; border: 1px solid var(--ef-line);">
            <EfSplashScreen
                :open="true"
                :value="82"
                :fullscreen="false"
                :show-decor="false"
                status="READY"
                tagline="装备清单已就绪。"
            />
        </div>
    </div>
</Demo>

## 用法

```vue
<script setup lang="ts">
import { ref } from "vue";
import { EfSplashScreen } from "endfield-vue";

const booting = ref(true);
const progress = ref(0);
</script>

<template>
    <EfSplashScreen
        :open="booting"
        :value="progress"
        caption="SEVENTH SURVEY TEAM"
        tagline="正在接入荒原站遥测链路…"
        @reveal="onPageReveal"
        @exited="onSplashGone"
    >
        <template #logo>
            <img
                src="/logo.svg"
                alt=""
            >
        </template>
        <template #backdrop>
            <img
                src="/backdrop.jpg"
                alt=""
            >
        </template>
    </EfSplashScreen>
</template>
```

## API

### Props

| 属性 | 类型 | 默认值 | 说明 |
| --- | --- | --- | --- |
| value | `number` | — | 真实进度 0 – 100；不传即不确定进度，也不显示数字 |
| tagline | `string` | — | 标志下方的标语，也可用 `#tagline` 插槽 |
| caption | `string` | — | 微标里的微文字，纯氛围、对读屏隐藏 |
| status | `string` | `"LOADING"` | 读数下方的状态字 |
| open | `boolean` | `true` | 置为 `false` 开始退场：走满、铺满、淡出，结束后卸载 |
| fullscreen | `boolean` | `true` | 铺满视口并锁住页面；关掉则铺满所在定位容器 |
| label | `string` | `"加载中"` | 进度条的可访问名称 |
| showDecor | `boolean` | `true` | 显示标语上方的微标组；传 `false` 去掉 |

### Emits

| 事件 | 参数 | 说明 |
| --- | --- | --- |
| reveal | — | 开始淡出、页面露出来的那一刻；页面自己的入场从这里起 |
| exited | — | 淡出结束、已从 DOM 移除 |

### Slots

| 插槽 | 说明 |
| --- | --- |
| logo | 标志，放在画面偏右的盒子里，竖排时居中；尺寸被约束为 16.5 × 16.75 个单位 |
| backdrop | 底图，铺满整块并随进度从模糊变清晰 |
| decor | 替换标语上方的整组微标；默认是代码画的三角标 + 加号 + 点阵 |
| tagline | 标语，优先于 `tagline` 属性 |

## 状态与交互

| 状态 | 表现 |
| --- | --- |
| 确定进度 | 黄色细条从顶往下充填，读数与百分比骑在条的末端 |
| 不确定进度 | 40% 高的一段黄色在条里上下往返，1.2s 一轮；读数与百分号不出现 |
| 退场中（`open=false`） | 条先补到 100%，随后黄色从左铺满整屏（0.6s），停一下再整层淡出 1s |
| 页面已露出 | 根元素移除阻塞类，`pointer-events: none`，不再拦截点击 |
| 全屏模式 | 固定定位、`z-index: var(--z-loader)`、锁住页面滚动，焦点收进开屏页 |
| 容器变化 | 按 `container-type: size` 重排，横竖两套布局切换 |
| 减少动态效果 | 往返色块停住，铺满层隐藏，淡出仍由定时器兜底完成 |

键盘与焦点：

- 全屏模式下打开时焦点落在开屏页容器（`tabindex="-1"`），`Tab` 被拦下，走不到被盖住的页面内容。
- 开始淡出（`reveal`）时放开焦点，并把焦点还给打开前所在的元素。
- 开屏页本身没有可操作控件；若要加"跳过"按钮，放在 `#logo` 之外的固定位置并确保它在 `Tab` 顺序里。

## 无障碍

- 进度条是 `role="progressbar"`，带 `aria-valuemin` / `aria-valuemax`；确定进度时给 `aria-valuenow`，不确定进度时省略，读屏会读成"不确定进度"。
- 进度条用 `label` 命名，默认"加载中"；有多条加载时改成具体名称。
- 读数、百分比、状态字、微标与点阵全部 `aria-hidden`，避免与 `progressbar` 重复播报。
- 底图与标志来自插槽，图片请写 `alt=""`（纯装饰）或提供与产品相关的替代文本；开屏页只是等待，不应该承载必须阅读的信息。
- 遮罩期间锁滚动、锁 Tab；这是有意为之——放开早了用户会点到还没就绪的内容。
- 减少动态效果下仍有"完成"信号：过渡事件可能被吞掉，组件用 1.4s / 3.2s 的定时器兜底触发 `reveal` / `exited`。

## 设计说明

- **按容器而不是视口排版**：`container-type: size` 让横竖、尺寸都由这一块自己的宽高比决定；整页使用时它就是视口。
- **几何**：以容器宽度的 `1/160` 为一个单位（竖排是 `1/67.5`），标志放在 64.45% 处、16.5 × 16.75 个单位；进度条宽 1.25 个单位，距左缘 3.125 个单位放读数。
- **读数跟着条的末端**：数字定位在进度条的末端，横排时条在左缘竖向走，竖排时条横在底部；数字用 CSS 计数器跟补间的整数变量走，脚本不必逐帧改 DOM。
- **退场分两拍**：先把条走满（500ms `--ease-exit`），再从左往右铺满（`--duration-slower` + `cubic-bezier(1, 0, 0.7, 1)`，延迟 500ms），停一下之后整层淡出 1s；`reveal` 对准淡出开始的那一刻。
- **阻塞到 reveal 为止**：铺满阶段页面还完全被盖着，滚动与 Tab 依旧被锁住，直到开始淡出才放开——放开早了会点到看不见的东西。
- **令牌**：`--ef-surface`、`--ef-action`、`--ef-ink`、`--ef-ink-tertiary`、`--z-loader`、`--duration-slower`、`--ease-exit`、`--font-display`、`--font-tech`。
- **不带素材**：贴边竖条、读数骑在条末端、铺满再淡出的两拍节奏全部由 CSS 与令牌画出，库本身不带任何图片资源。

## 相关

- [加载遮罩 Loader](/components/loader)：只要一块盖住整页的等待、不要标志与排场时用它。
- [加载指示 Spinner](/components/spinner)：局部等待、放在按钮或文字旁，比开屏页轻得多。
- [骨架 Skeleton](/components/skeleton)：已经知道版式、只等内容到达时，用骨架比开屏页更不打断阅读。
