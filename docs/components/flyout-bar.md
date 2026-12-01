---
title: 展开条 FlyoutBar
description: 从图标按钮旁边拉开的一条横排操作：横向菜单语义、方向键移动，禁用的项也留在序列里。
---

<script setup lang="ts">
import { ref } from "vue";

const detail = ref("未选择");
const flyoutOpen = ref(false);
</script>

# 展开条 FlyoutBar

从一个图标按钮旁边"拉开"的一条横排操作，比如分享的几个去处。

## 右侧展开

展开在触发按钮右侧；每项只有图标时必须给 `aria-label`，读屏念的就是它。

<Demo label="右侧展开">
    <EfFlyoutBar>
        <template #trigger>
            <EfButton variant="control">分享</EfButton>
        </template>
        <EfFlyoutBarItem aria-label="复制链接">
            <ArrowRight />
        </EfFlyoutBarItem>
        <EfFlyoutBarItem aria-label="上传副本">
            <Upload />
        </EfFlyoutBarItem>
        <EfFlyoutBarItem aria-label="锁定分享">
            <Lock />
        </EfFlyoutBarItem>
    </EfFlyoutBar>
</Demo>

## 左侧展开与文字

`side="left"` 从触发按钮左侧拉开。带文字时不需要 `aria-label`，文字本身就是名称。

<Demo label="左侧展开">
    <EfFlyoutBar side="left">
        <template #trigger>
            <EfButton variant="light">导出</EfButton>
        </template>
        <EfFlyoutBarItem>CSV</EfFlyoutBarItem>
        <EfFlyoutBarItem>JSON</EfFlyoutBarItem>
        <EfFlyoutBarItem>PNG</EfFlyoutBarItem>
    </EfFlyoutBar>
</Demo>

## 禁用与链接项

禁用项仍在方向键序列里（读屏要能读到它），点了不关也不触发；`href` 项默认点了不关，让浏览器自己跳转。

<Demo label="禁用与链接">
    <EfFlyoutBar aria-label="记录操作">
        <template #trigger>
            <EfButton variant="light">操作</EfButton>
        </template>
        <EfFlyoutBarItem aria-label="复制链接">
            <ArrowRight />
        </EfFlyoutBarItem>
        <EfFlyoutBarItem
            aria-label="上传副本"
            disabled
        >
            <Upload />
        </EfFlyoutBarItem>
        <EfFlyoutBarItem
            aria-label="在档案中打开"
            href="#flyout-bar"
        >
            <Lock />
        </EfFlyoutBarItem>
    </EfFlyoutBar>
</Demo>

## 受控展开

`v-model:open` 让外部读得到展开状态；关闭时会自动把焦点还给触发按钮。选项多于六个、或者要文字才看得懂时，改用下拉菜单。

<Demo label="受控展开">
    <div class="fb-inline">
        <EfFlyoutBar
            v-model:open="flyoutOpen"
            aria-label="视图切换"
        >
            <template #trigger>
                <EfButton variant="control">视图</EfButton>
            </template>
            <EfFlyoutBarItem @click="detail = '列表视图'">
                列表
            </EfFlyoutBarItem>
            <EfFlyoutBarItem @click="detail = '网格视图'">
                网格
            </EfFlyoutBarItem>
            <EfFlyoutBarItem @click="detail = '地图视图'">
                地图
            </EfFlyoutBarItem>
        </EfFlyoutBar>
        <span class="fb-state">
            {{ flyoutOpen ? "展开中" : "已收起" }} · {{ detail }}
        </span>
    </div>
</Demo>

## 用法

```vue
<script setup lang="ts">
import { ArrowRight, Lock, Upload } from "endfield-vue";
</script>

<template>
    <EfFlyoutBar>
        <template #trigger>
            <EfButton aria-label="分享">分享</EfButton>
        </template>
        <EfFlyoutBarItem aria-label="复制链接">
            <ArrowRight />
        </EfFlyoutBarItem>
        <EfFlyoutBarItem aria-label="上传副本">
            <Upload />
        </EfFlyoutBarItem>
        <EfFlyoutBarItem aria-label="锁定分享">
            <Lock />
        </EfFlyoutBarItem>
    </EfFlyoutBar>
</template>
```

## API

### EfFlyoutBar

| 属性 | 类型 | 默认 | 说明 |
| --- | --- | --- | --- |
| `open` | `boolean` | `undefined` | 受控展开状态，支持 `v-model:open` |
| `defaultOpen` | `boolean` | `false` | 非受控时的初始状态 |
| `side` | `"right" \| "left"` | `"right"` | 展开在触发按钮的哪一侧，放不下自动翻边 |
| `ariaLabel` | `string` | — | 横条的可访问名称；不传时取触发按钮的名称 |

| 事件 | 参数 | 说明 |
| --- | --- | --- |
| `update:open` | `(open: boolean)` | 展开状态变化 |
| `open` | — | 打开之后 |
| `close` | — | 关闭之后 |

| 插槽 | 说明 |
| --- | --- |
| `trigger` | 触发按钮，通常是图标按钮；它的名称就是这一条的名称 |
| `default` | 若干 `EfFlyoutBarItem` |

### EfFlyoutBarItem

| 属性 | 类型 | 默认 | 说明 |
| --- | --- | --- | --- |
| `ariaLabel` | `string` | — | 只有图标时的可访问名称 |
| `disabled` | `boolean` | `false` | 禁用；仍在方向键序列里 |
| `closeOnClick` | `boolean` | 操作项 `true`，链接项 `false` | 点了之后是否关掉 |
| `href` | `string` | — | 传了就渲染成 `<a>` |
| `target` | `string` | — | 链接的 target |
| `rel` | `string` | — | 链接的 rel |

| 事件 | 参数 | 说明 |
| --- | --- | --- |
| `click` | `(event: MouseEvent)` | 点击（禁用时不触发） |

| 插槽 | 说明 |
| --- | --- |
| `default` | 图标（20px），可以再带文字 |

## 状态与交互

| 状态 | 表现 |
| --- | --- |
| 打开 | 从触发侧整条拉开（裁切，不是横向缩放），300ms、`ease-exit` |
| 悬停项 | 字色从 `ink-secondary` 变 `ink` |
| 键盘聚焦项 | 同上变亮 + 2px 焦点环，环向内收 2px |
| 禁用项 | 禁用字色、`not-allowed`，点了不关也不触发 `click` |
| 点外部 | 关闭，焦点不强制拉回 |
| 选完操作项 | 关闭并把焦点还给触发按钮 |

## 键盘

| 按键 | 行为 |
| --- | --- |
| `Enter` / `Space` | 在触发按钮上打开并进入第一项 |
| `ArrowRight` / `ArrowLeft` | 在触发按钮上打开；打开后在项之间左右循环 |
| `Home` / `End` | 到第一项 / 最后一项 |
| 首字母 | 跳到以该字母开头的项 |
| `Esc` | 关闭并回到触发按钮 |
| `Tab` | 关闭，焦点按页面顺序前进 |

## 无障碍

- 面板是 `role="menu"` + `aria-orientation="horizontal"`；每一项 `role="menuitem"`。
- 横条的名称优先取 `ariaLabel`，否则用 `aria-labelledby` 指向触发按钮——触发按钮必须自己有一个清楚的名字。
- 只有图标的项必须传 `ariaLabel`，否则读屏只能念出一个空按钮。
- 禁用用 `aria-disabled` 而不是原生 `disabled`，禁用项仍能被方向键走到、被读屏读到。
- 打开时鼠标点击只把焦点放在面板上，键盘打开才直接进第一项。

## 设计说明

- **长得像一条机械拉出的横杆**：固定的深色局部主题、1px 外框，靠触发按钮的一侧一条 4px 行动色竖条；项高与触发按钮齐平（最小 40px），图标 20px，悬停或键盘经过时由 `ink-secondary` 变 `ink`。
- **拉开用裁切**，不是横向缩放——缩放会把图标压扁；300ms、`ease-exit`。
- **语义是横向菜单**：回车 / 空格打开并进入，`←` `→` 在选项间移动，`Esc` 关闭并回到触发按钮；点外面关闭。
- 用在"一个按钮背后有三五个并列的去处"：分享、导出、切换视图。选项多于六个、或者要文字才看得懂时，用 [下拉菜单](/components/dropdown-menu)。

## 相关

- [下拉菜单 DropdownMenu](/components/dropdown-menu)：竖向菜单，项多、需要分组或子菜单时用它。
- [图标按钮 IconButton](/components/icon-button)：常见的触发按钮；只有图标，必须给它 `aria-label`。
- [工具栏 Toolbar](/components/toolbar)：一排常驻的操作，不需要先展开。

<style scoped>
.fb-inline {
    display: flex;
    align-items: center;
    gap: 12px;
}

.fb-state {
    color: var(--ef-ink-tertiary);
    font-family: var(--font-tech);
    font-size: var(--text-xs);
    letter-spacing: var(--tracking-label);
}
</style>
