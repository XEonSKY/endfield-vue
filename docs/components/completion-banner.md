---
title: 完成横幅 CompletionBanner
description: 里程碑完成时的明暗反转横幅：底色反转、巨型描边词，进入视口时色带从左擦入；窄容器自动隐藏描边词。
---

# 完成横幅 CompletionBanner

一个阶段全部完成时，头部区域做一次**明暗反转**：亮色主题下是深底黄字，暗色主题下是浅底深字。只在真正的里程碑上用；日常的"保存成功"用 `EfAlert` 就够了。

## 基础

右侧放一个行动，通常是领取奖励或进入下一阶段。整块是 `role="status"`，出现时读屏会播报标题与说明；它不抢焦点。

<Demo label="完成：标题、说明与行动">
    <div style="width: 100%;">
        <EfCompletionBanner
            title="第三阶段已完成"
            description="荒原站供电系统全部恢复，可继续推进主线。"
        >
            <template #action>
                <EfButton variant="action">
                    领取奖励
                </EfButton>
            </template>
        </EfCompletionBanner>
    </div>
</Demo>

## 自定义描边词与层级

背后的 `word` 是纯装饰；容器窄到放不下时会自动隐藏，避免从标题后面穿过去。`level` 控制标题层级，按页面大纲选。

<Demo label="描边词与二级标题">
    <div style="width: 100%;">
        <EfCompletionBanner
            title="档案归档完毕"
            description="本次行动的 12 条记录已写入长期档案。"
            word="ARCHIVED"
            :level="2"
        />
    </div>
</Demo>

## 没有描边词

`word` 传 `null` 去掉右下角的巨型词，留一块干净的色带。适合窄于 448px 的容器，或标题本身已经很长的情况。

<Demo label="去掉描边词：只留色带">
    <div style="width: 100%;">
        <EfCompletionBanner
            :word="null"
            title="校准完成"
        />
    </div>
</Demo>

## 窄容器

描边词由容器宽度决定显隐（`@container (min-width: 28rem)`），与视口无关。把横幅放进 320px 的侧栏时，巨型词自动让位，标题与说明仍然完整。

<Demo label="320px 容器：描边词隐藏" column>
    <div style="width: 320px; max-width: 100%; border: 1px dashed var(--ef-line);">
        <EfCompletionBanner
            title="模块迁移完成"
            description="三个组件已通过类型检查。"
            word="MIGRATED"
        />
    </div>
</Demo>

## 关闭入场

`animate=false` 时不观察视口，直接以完整形态出现，也不再有擦入与延迟。适合打印视图、被父级动画带进来的场景，或同一块区域反复重挂载。

<Demo label="关掉入场：直接出现" column>
    <div style="width: 100%;">
        <EfCompletionBanner
            :animate="false"
            word="READY"
            title="静态横幅"
            description="没有色带擦入，也没有 200ms 的延迟。"
        />
    </div>
</Demo>

## 插槽组合

`#title` 与 `#description` 可以放行内强调；`#word` 换掉描边词的内容；默认插槽在说明下方追加补充内容（如统计数字），仍然在左侧竖条之内。

<Demo label="插槽：标题、说明、补充内容">
    <div style="width: 100%;">
        <EfCompletionBanner :word="null">
            <template #title>
                回收 <strong>12 / 12</strong> 份样本
            </template>
            <template #description>
                其中 3 份来自北段管廊，已单独标记。
            </template>
            <p style="margin: 8px 0 0; color: var(--ef-ink-secondary); font-size: var(--text-sm);">
                用时 2 小时 14 分，无损耗。
            </p>
        </EfCompletionBanner>
    </div>
</Demo>

## 用法

```vue
<script setup lang="ts">
import { EfButton, EfCompletionBanner } from "endfield-vue";
</script>

<template>
    <EfCompletionBanner
        title="第三阶段已完成"
        description="荒原站供电系统全部恢复。"
    >
        <template #action>
            <EfButton variant="action">领取奖励</EfButton>
        </template>
    </EfCompletionBanner>
</template>
```

## API

### Props

| 属性 | 类型 | 默认值 | 说明 |
| --- | --- | --- | --- |
| `title` | `string` | `undefined` | 一句话说明完成了什么，也可用 `#title` 插槽 |
| `word` | `string \| null` | `"COMPLETED"` | 背后的巨型描边词；传 `null` 去掉 |
| `description` | `string` | `undefined` | 标题下的一行说明，也可用 `#description` 插槽 |
| `level` | `2 \| 3 \| 4 \| 5 \| 6` | `3` | 标题层级，渲染成对应的 `h2`–`h6` |
| `animate` | `boolean` | `true` | 进入视口时播放一次入场；关掉后直接显示 |

### Emits

无。

### Slots

| 插槽 | 说明 |
| --- | --- |
| `title` | 标题，优先于 `title` 属性 |
| `description` | 说明，优先于 `description` 属性 |
| `word` | 自定义描边词内容，替代 `word` 属性 |
| `default` | 标题与说明下方的补充内容，仍在左侧强调竖条之内 |
| `action` | 右侧行动，通常是一个 `action` 按钮 |

## 状态与交互

| 状态 | 表现 |
| --- | --- |
| 未进入视口（`animate`） | `clip-path: inset(0 100% 0 0)`，整块被裁成不可见；不播动画、不占过渡时间 |
| 进入视口 | 整块从左向右擦入 300ms `--ease-exit`；标题区延迟 200ms 位移淡入，行动区延迟 200ms 淡入 |
| 播完 | 保持最终形态，不重播；`IntersectionObserver` 随即断开 |
| hover / active | 横幅本身没有悬停或按下态；只有 `action` 里按钮自己的状态 |
| focus-visible | 焦点只落到 `action` 里的控件上，按各自的组件规则画焦点环 |
| 窄容器 | 少于 448px 时描边词 `display: none`，内边距与标题字号同时收一档 |
| 减少动态效果 | 全局规则把动画压到接近 0，直接停在最终形态；内容不会消失 |

键盘：横幅本身不可聚焦，没有按键行为；`Tab` 进入 `action` 里的按钮，`Enter` / `Space` 触发它。

## 无障碍

- 整块是 `role="status"`（礼貌的 live region），出现时读屏播报标题与说明，不打断当前操作，也不移动焦点。
- 标题是真实的 `h2`–`h6`，`level` 要与页面大纲一致。
- 巨型描边词 `aria-hidden`，且不接收指针事件；它只是背景纹理。
- `action` 里的按钮自带名称；如果只放图标按钮，记得补 `aria-label`。
- 底色反转由 `data-theme="inverse"` 局部完成，读屏与对比度不受影响；行动色与正文色的对比由反转令牌保证。

## 设计说明

- **整块是局部反转主题**：`data-theme="inverse"` 让 `#action` 里的按钮、强调色都按这块底色取值，不需要额外传主题。
- **一次明暗反转就够**：完成是稀有的，横幅才成立；如果每个操作都反转，页面的层级就失灵了。
- **几何**：内边距 16px，容器达到 448px 后升到 20px 24px；左侧 4px 强调竖条、内容再缩进 12px；标题 `--text-lg`（宽容器 `--text-xl`）、说明 `--text-sm`；行动与正文间距 12–24px。
- **入场是"色带擦入"**：整块 `clip-path` 从左展开 300ms，标题与按钮延后 200ms 淡入并从左侧位移归位；只看一次，进入视口后不重播。
- **描边词是背景层**：`z-index: -1`、贴右下角、`mask-image` 向左淡出（右侧 45% 实心），不与标题争读；字号 `--text-5xl`、字重 800、`--font-display`。
- **容器查询而不是视口查询**：`container-type: inline-size` + `@container`，横幅放进侧栏或页头时按自身宽度排版。
- **令牌**：`--ef-surface`、`--ef-ink`、`--ef-accent-ink`、`--motion-shift-lg`、`--duration-base`、`--ease-exit`、`--text-5xl`、`--tracking-ghost`。

## 相关

- [提示条 Alert](/components/alert)：日常的成功、警告与错误用 Alert，不要每次都用反转横幅。
- [对话框 Dialog](/components/dialog)：领取奖励需要确认或填写时，用 Dialog 接在行动之后。
- [轻提示 Toast](/components/toast)：不需要占位的短暂反馈用 Toast；完成横幅留在页面里，直到用户离开。
