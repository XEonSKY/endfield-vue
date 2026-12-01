---
title: 提示条 Alert
description: 页面内的一条常驻消息：左缘 4px 色调色条 + 同色图标，可关闭，收起时先收拢高度再卸载，不影响后面的布局。
---

<script setup>
import { ref } from "vue";

const visible = ref(true);
const closeCount = ref(0);
</script>

# 提示条 Alert

页面内的一条**常驻**消息，用于需要用户处理或知晓的重要信息；会自己消失的轻提示请用 Toast。

## 四种色调

色调只点亮左缘色条与图标，底色保持中性。四种色调用了四种不同外形的图标（方框、圆、三角、菱形），不靠颜色也能分辨。

<Demo label="四种色调">
    <div style="display: grid; gap: 12px; width: 100%;">
        <EfAlert
            tone="info"
            title="已连接"
        >
            遥测链路建立完成，正在同步荒原站数据。
        </EfAlert>
        <EfAlert
            tone="success"
            title="保存成功"
        >
            配装方案已写入本地档案。
        </EfAlert>
        <EfAlert
            tone="warning"
            title="存档即将过期"
        >
            临时存档将在 10 分钟后清理，请及时归档。
        </EfAlert>
        <EfAlert
            tone="danger"
            title="供电中断"
        >
            03 号机组离线，备用电源已切换。
        </EfAlert>
    </div>
</Demo>

## 可关闭与操作

传 `closable` 出现关闭按钮；关闭按钮只发出事件，是否收起由使用方的 `v-model:open` 决定——收起时会先把高度、内边距与边线一起收拢，再卸载，后面的内容不会跳一下。

<Demo label="关闭按钮与右侧操作">
    <div style="display: grid; gap: 12px; width: 100%;">
        <EfAlert
            v-model:open="visible"
            tone="warning"
            closable
            title="检测到未同步的改动"
        >
            离开页面前建议先同步，否则本次调整只保留在内存里。
            <template #action>
                <EfButton
                    variant="text"
                    size="sm"
                >
                    立即同步
                </EfButton>
            </template>
        </EfAlert>
        <div v-if="!visible">
            <EfButton
                variant="control"
                size="sm"
                @click="visible = true"
            >
                重新显示提示条
            </EfButton>
        </div>
    </div>
</Demo>

关闭后提示条会在 200ms 内把高度、内边距、左边线与下外边距一起收到 0，然后从 DOM 移除；点"重新显示提示条"会重新挂载。

## 无标题与自定义图标

只有正文时标题行不渲染，正文用主墨色；有标题时正文降为次要色。`showIcon` 关掉图标，适合连排的多条提示；`#icon` 插槽可以换成更贴合语义的图标，但一屏里不要混用两种图标语言。

<Demo label="无标题、隐藏图标与自定义图标">
    <div style="display: grid; gap: 12px; width: 100%;">
        <EfAlert tone="info">
            仅正文的提示条，适合表单下方的说明。
        </EfAlert>
        <EfAlert
            tone="success"
            :show-icon="false"
        >
            不显示图标，靠左缘色条表达成功。
        </EfAlert>
        <EfAlert
            tone="danger"
            title="观测目标丢失"
            closable
        >
            目标离开视野超过 5 秒，请重新捕获。
            <template #icon>
                <Crosshair :size="20" />
            </template>
        </EfAlert>
    </div>
</Demo>

## 非受控：关闭按钮只发通知

没绑 `v-model:open` 时，`open` 保持默认的 `true`；点关闭只会发出 `close` 与 `update:open(false)`，组件不会自己消失。下面这条用它自己的计数说明这件事。

<Demo label="非受控：只发事件、不自行收起">
    <div style="display: grid; gap: 12px; width: 100%;">
        <EfAlert
            tone="info"
            closable
            title="关闭由你决定"
            @close="closeCount += 1"
        >
            已收到 {{ closeCount }} 次关闭请求；因为没有监听 open，提示条仍然在这里。
        </EfAlert>
        <EfAlert
            :open="false"
            tone="info"
            title="始终隐藏"
        >
            open 为 false 时不会挂载。
        </EfAlert>
    </div>
</Demo>

## 用法

```vue
<script setup lang="ts">
import { ref } from "vue";
import { EfAlert, EfButton } from "endfield-vue";

const open = ref(true);
</script>

<template>
    <EfAlert
        v-model:open="open"
        tone="warning"
        closable
        title="检测到未同步的改动"
    >
        离开页面前建议先同步。
        <template #action>
            <EfButton
                variant="text"
                size="sm"
            >
                立即同步
            </EfButton>
        </template>
    </EfAlert>
</template>
```

## API

### Props

| 属性 | 类型 | 默认值 | 说明 |
| --- | --- | --- | --- |
| `tone` | `"info" \| "success" \| "warning" \| "danger"` | `"info"` | 色调，只作用于左缘色条与图标 |
| `title` | `string` | — | 加粗的一行标题，也可用 `#title` 插槽 |
| `open` | `boolean` | `true` | 显示 / 收起，支持 `v-model:open` |
| `closable` | `boolean` | `false` | 显示右侧关闭按钮 |
| `closeLabel` | `string` | `"关闭"` | 关闭按钮的可访问名称 |
| `showIcon` | `boolean` | `true` | 是否显示色调图标；关掉后 `#icon` 插槽也不会渲染 |

### Emits

| 事件 | 参数 | 说明 |
| --- | --- | --- |
| `close` | — | 点了关闭按钮，此时还没有收起 |
| `update:open` | `open: boolean` | 配合 `v-model:open`，点关闭时发出 `false` |
| `exited` | — | 收起过渡结束、已从 DOM 移除 |

### Slots

| 插槽 | 说明 |
| --- | --- |
| `default` | 正文；没有 `default` 时正文区不渲染 |
| `title` | 标题，优先于 `title` 属性 |
| `icon` | 替换默认的色调图标；受 `showIcon` 控制 |
| `action` | 右侧操作，通常是一个 `text` 按钮 |

## 状态与交互

| 状态 | 表现 |
| --- | --- |
| 进入 | 整条淡入 200ms；不做位移 |
| hover | 提示条本身没有悬停态，只有关闭按钮的底色叠 5% 墨色 |
| active | 关闭按钮底色叠 10% 墨色 |
| focus-visible | 关闭按钮与 `action` 里的按钮各自带 2px `--ef-focus` 焦点环 |
| 收起中 | 整条加 `inert`，不可点、不可 Tab；高度与间距同步收拢 |
| 已收起 | 从 DOM 卸载，不发散残留的焦点 |

键盘：

- `Tab`：依次进入 `action` 里的控件与关闭按钮。
- `Enter` / `Space`：触发当前按钮；关闭按钮是原生 `<button>`。
- `Esc`：Alert **不响应**。它不是浮层，没有"按 Esc 关掉"的约定；需要这种行为的场景请用 Dialog / Toast。

## 无障碍

- `tone` 为 `warning` / `danger` 时根元素是 `role="alert"`，读屏在出现时立即播报；`info` / `success` 用 `role="status"`，等当前语句读完再播报，避免打断。
- 图标是 `aria-hidden` 的装饰，语义由 `role` 与文案承担。
- 关闭按钮必须有可读名称，默认取 `closeLabel`；改文案或多语言时记得一起换。
- 收起过程中 `inert`，确保读屏不会念到一条正在消失的消息。

## 设计说明

- **几何**：左缘 4px 实色条，内边距 12px，图标 20px，图标与正文间距 12px；没有圆角、没有整圈边框，与页面里的面板共用直角语言。
- **层级**：底色是 `--ef-surface-raised`，比页面底略亮一档；不投阴影，说明它在文档流里而不是浮层。
- **色调**：`--ef-info` / `--ef-success` / `--ef-warning` / `--ef-danger` 只出现在 4px 色条与图标上；正文始终用 `--ef-ink`，避免长段彩色文字。
- **动作**：进入淡入 200ms `--ease-exit`；收起 200ms `--ease-standard`，同时过渡 `height`、`padding`、`margin`、`border-width` 与 `opacity`。
- **不跳动**：父容器是纵向 flex / grid 时，收起前会读出 `row-gap`，把下外边距收到负的行距，卸载那一刻后面的内容不会平移。
- **兜底**：若过渡被"减少动态效果"或 `display: none` 吃掉，420ms 后强制卸载，不会留下一条高度为 0 的残影。

## 相关

- [轻提示 Toast](/components/toast)：会自动消失、不占页面流的反馈，用 Toast。
- [对话框 Dialog](/components/dialog)：需要用户在两个选项里做决定时，用 Dialog 打断，而不是贴一条 Alert。
- [字段 Field](/components/field)：表单里的校验错误优先贴近字段显示，整表级的问题再汇总成 Alert。
