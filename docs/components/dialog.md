---
title: 弹窗 Dialog
description: 深色斜纹标题带 + 点阵内容区的模态弹窗：alert 确认、三档宽度、焦点锁定与滚动锁定。
---

<script setup lang="ts">
import { ref } from "vue";

const open = ref(false);
const confirmOpen = ref(false);
const formOpen = ref(false);
const controlledOpen = ref(false);
const callsign = ref("");
</script>

# 弹窗 Dialog

需要用户做决定、或者聚焦完成一件小事时，浮在页面上方的一块面板。

## 基础弹窗

打开后焦点移入正文里第一个可聚焦元素，背景锁定滚动。正文很短，标题带与行动区固定，只有正文滚动。

<Demo label="基础弹窗">
    <EfDialog
        v-model:open="open"
        title="调度权限"
        description="调整该终端对四级区域的调度权限，变更会立刻生效。"
    >
        <template #trigger>
            <EfButton variant="action">打开弹窗</EfButton>
        </template>
        <p>当前授权范围：荒原站全部终端。</p>
        <template #footer>
            <EfDialogClose>
                <EfButton variant="light">取消</EfButton>
            </EfDialogClose>
            <EfButton
                variant="control"
                @click="open = false"
            >
                保存
            </EfButton>
        </template>
    </EfDialog>
</Demo>

## 破坏性确认

`alert` 把角色改成 `alertdialog`，点遮罩不再关闭，必须从行动区或 `Esc` 离开。焦点先落在正文（或行动区第一个按钮）而不是确认按钮，避免一回车就删掉。

<Demo label="破坏性确认">
    <EfDialog
        v-model:open="confirmOpen"
        alert
        size="sm"
        title="删除 3 个条目？"
        description="删除后无法恢复，关联的调度记录会一并移除。"
    >
        <template #trigger>
            <EfButton variant="danger">删除条目</EfButton>
        </template>
        <template #footer>
            <EfDialogClose>
                <EfButton variant="light">取消</EfButton>
            </EfDialogClose>
            <EfButton
                variant="danger"
                @click="confirmOpen = false"
            >
                删除 3 个条目
            </EfButton>
        </template>
    </EfDialog>
</Demo>

## 大号弹窗里的表单

`size="lg"` 最宽 1040px，适合放两列表单；打开时焦点直接落在第一个输入框，行动区在底部不随内容滚动。

<Demo label="表单弹窗">
    <EfDialog
        v-model:open="formOpen"
        size="lg"
        title="新建终结点"
        description="登记一台接入调度网的终端，保存后立刻开始握手。"
    >
        <template #trigger>
            <EfButton variant="control">新建终结点</EfButton>
        </template>
        <div class="dg-form">
            <EfField
                label="呼号"
                help="四到十二个字符，用于无线电通讯。"
                required
            >
                <EfInput
                    v-model:value="callsign"
                    placeholder="例如 ENDFIELD-07"
                />
            </EfField>
            <EfField
                label="区域"
                help="决定它能调度哪些机组。"
                required
            >
                <EfInput placeholder="荒原站 · 北段" />
            </EfField>
        </div>
        <template #footer>
            <EfDialogClose>
                <EfButton variant="light">取消</EfButton>
            </EfDialogClose>
            <EfButton
                variant="action"
                @click="formOpen = false"
            >
                保存并握手
            </EfButton>
        </template>
    </EfDialog>
</Demo>

## 由外部状态打开

不传 `#trigger` 时用 `v-model:open` 自己控制。打开与关闭仍然走同一套焦点逻辑：关闭后焦点回到打开前所在的那个按钮。这一例还用 `#title` 换了富文本标题，并打开 `ornament` 的小方点。

<Demo label="受控打开">
    <div class="dg-inline">
        <EfButton
            variant="control"
            @click="controlledOpen = true"
        >
            从外部打开
        </EfButton>
        <span class="dg-state">
            状态：{{ controlledOpen ? "展开" : "收起" }}
        </span>
        <EfDialog
            v-model:open="controlledOpen"
            size="sm"
            ornament
        >
            <template #title>
                同步<span class="dg-accent">已完成</span>
            </template>
            <p>三条巡检记录与十二张照片已写入本地档案。</p>
            <template #footer>
                <EfDialogClose>
                    <EfButton variant="light">知道了</EfButton>
                </EfDialogClose>
            </template>
        </EfDialog>
    </div>
</Demo>

## 长正文

正文超过视口时只有中间一段滚动，标题带与行动区钉住；整个弹窗四周至少留 16px。

<Demo label="长正文">
    <EfDialog
        title="作业规程"
        description="北段管廊 · 第 4 版"
    >
        <template #trigger>
            <EfButton variant="light">阅读规程</EfButton>
        </template>
        <div class="dg-prose">
            <p v-for="line in 8" :key="line">
                第 {{ line }} 条：进入管廊前确认通风与照明，双人同行；遇到未标注的支路先停下，回报地面站后再决定是否继续。任何情况下不要单独越过第三道闸门。
            </p>
        </div>
        <template #footer>
            <EfDialogClose>
                <EfButton variant="light">关闭</EfButton>
            </EfDialogClose>
            <EfButton>已阅读</EfButton>
        </template>
    </EfDialog>
</Demo>

## 用法

```vue
<script setup lang="ts">
import { ref } from "vue";

const open = ref(false);
</script>

<template>
    <EfDialog
        v-model:open="open"
        title="调度权限"
        description="变更会立刻生效。"
        size="md"
    >
        <template #trigger>
            <EfButton>打开弹窗</EfButton>
        </template>
        <p>弹窗正文。</p>
        <template #footer>
            <EfDialogClose>
                <EfButton variant="light">取消</EfButton>
            </EfDialogClose>
            <EfButton @click="open = false">保存</EfButton>
        </template>
    </EfDialog>
</template>
```

不传 `#trigger` 时用 `v-model:open` 自己控制；两者可以同时用。

## 尺寸

| `size` | 最大宽度 | 用在哪 | 不要用 |
| --- | --- | --- | --- |
| `sm` | 480px（`30rem`） | 确认、一句话说明、单字段 | 两列表单 |
| `md`（默认） | 640px（`40rem`） | 绝大多数表单与详情 | 一整页的密集表格 |
| `lg` | 1040px（`65rem`） | 两列表单、规程、图表 | 只有一句话的确认 |

窄屏上一律通宽，四周留 16px；高度不超过视口。

## API

### EfDialog

| 属性 | 类型 | 默认 | 说明 |
| --- | --- | --- | --- |
| `open` | `boolean` | `undefined` | 受控展开状态，支持 `v-model:open` |
| `defaultOpen` | `boolean` | `false` | 非受控时的初始状态 |
| `title` | `string` | — | 标题，深色标题带里居中，也是弹窗的可访问名称 |
| `description` | `string` | — | 标题下的一段说明，关联给读屏 |
| `size` | `"sm" \| "md" \| "lg"` | `"md"` | 最大宽度 480 / 640 / 1040px，窄屏通宽 |
| `alert` | `boolean` | `false` | 角色改为 `alertdialog`，点遮罩不关 |
| `ornament` | `boolean` | `false` | 标题下方一排 6 个 4px 小方点 |
| `closeLabel` | `string` | `"关闭"` | 关闭图标的可访问名称 |
| `showClose` | `boolean` | `true` | 是否显示右上角关闭图标 |
| `closeOnOverlay` | `boolean` | `true` | 点遮罩是否关闭；`alert` 下强制不关 |
| `closeOnEsc` | `boolean` | `true` | 是否响应 Esc；`alert` 下仍然可用 |
| `initialFocus` | `HTMLElement \| string \| false` | — | 打开后焦点落点：元素、面板内选择器，或 `false` 不抢焦点；不传按「正文 → 行动区 → 关闭钮」 |
| `finalFocus` | `HTMLElement \| string \| false` | — | 关闭后焦点落点：元素、面板内选择器，或 `false` 不恢复；不传回到触发元素 |
| `panelClass` | `string` | — | 追加到弹窗面板上的 class，只做局部覆盖，不改变默认样式 |

| 事件 | 参数 | 说明 |
| --- | --- | --- |
| `update:open` | `(open: boolean)` | 展开状态变化，配合 `v-model:open` |
| `open` | — | 打开之后 |
| `close` | — | 关闭之后 |

| 插槽 | 说明 |
| --- | --- |
| `trigger` | 触发按钮；点击后打开，并自动补上 `aria-haspopup` / `aria-expanded` |
| `default` | 正文 |
| `title` | 富文本标题，覆盖 `title` 属性 |
| `description` | 富文本说明，覆盖 `description` 属性 |
| `footer` | 行动区，按钮靠右，主要行动在最右；不传就没有这一段 |
| `corner-art` | 左下角线稿，纯装饰，跟着正文滚动 |

### EfDialogClose

包住"点了就关"的按钮，把点击事件合并到插槽里的真实按钮上；弹窗与抽屉里都能用。

| 插槽 | 说明 |
| --- | --- |
| `default` | 一个按钮 |

## 状态与交互

| 状态 | 表现 |
| --- | --- |
| 关闭 | 不渲染面板与遮罩；`v-if` 卸载，DOM 里没有残留 |
| 打开 | 遮罩淡入 200ms；面板淡入 200ms，同时从下方上移 8px（300ms、`ease-exit`） |
| 关闭中 | 面板只淡出，不放大、不回弹；遮罩同步淡出 |
| 悬停关闭图标 | 图标旋转 90° |
| 按下关闭图标 | 颜色降到 `neutral-300` |
| `alert` | 点遮罩不关；关闭图标与 `Esc` 仍可用 |
| 背景 | 打开时锁定滚动；点遮罩的按下与抬起必须都发生在遮罩上才关闭 |

## 键盘

| 按键 | 行为 |
| --- | --- |
| `Tab` | 在弹窗内循环，走到最后一个后回到第一个 |
| `Shift + Tab` | 反向循环 |
| `Esc` | 关闭（`closeOnEsc` 为 `true` 时）；弹窗里的浮层先关，之后才轮到弹窗 |
| `Enter` / `Space` | 触发当前聚焦的按钮；表单字段里按原生行为 |

打开时焦点落到正文里第一个可聚焦元素，正文没有时落到行动区的第一个按钮，再没有才留在关闭图标上；关闭后回到触发元素。

## 无障碍

- 角色：`role="dialog"`，`alert` 时为 `role="alertdialog"`；两者都带 `aria-modal="true"`。
- 名称：有 `title` 或 `title` 插槽时用 `aria-labelledby` 指向标题；没有标题时读屏只会报"对话框"，所以**至少给一个标题**。
- 描述：`description` 用 `aria-describedby` 关联，读屏念完标题接着念它。
- 关闭图标是纯图标按钮，`aria-label` 取 `closeLabel`；默认"关闭"。
- 遮罩 `aria-hidden="true"`；焦点锁定保证 Tab 不会走到背后的页面。

## 设计说明

- **标题带是一块固定的深色**：它自己是一个 `data-theme="dark"` 的局部主题，底用 `surface-raised` 叠 `ef-hatch` 斜纹；标题 `--text-xl`、常规字重、居中，最小高 64px，左右各留 48px 给关闭按钮。
- **正文垫一层实色底**，点阵只在四周露出一圈（16px）；内容过长时只有正文滚动，标题带与行动区不动。整个弹窗不超出视口，四周留 16px。
- **行动区** 上边一条 1px 线，内边距 16px 20px，按钮间距 12px，靠右排列。
- **进场**：遮罩淡入 200ms；面板淡入 200ms，同时从下方上移 8px（300ms，`ease-exit`）。退场只淡出，不放大、不回弹。
- **和抽屉的分工**：需要用户停下来做决定用弹窗；只是查看一个条目、或筛选条件很多，用抽屉。

## 相关

- [抽屉 Drawer](/components/drawer)：同一套遮罩与焦点逻辑，但从侧边滑入，适合详情与筛选。
- [弹出层 Popover](/components/popover)：不需要模态、点外面就能关的小浮层。
- [按钮 Button](/components/button)：行动区的 `danger` / `light` / `action` 分工。

<style scoped>
.dg-form {
    display: grid;
    grid-template-columns: repeat(2, minmax(0, 1fr));
    gap: 16px;
}

@media (max-width: 640px) {
    .dg-form {
        grid-template-columns: minmax(0, 1fr);
    }
}

.dg-inline {
    display: flex;
    align-items: center;
    gap: 12px;
}

.dg-state {
    color: var(--ef-ink-tertiary);
    font-family: var(--font-tech);
    font-size: var(--text-xs);
    letter-spacing: var(--tracking-label);
}

.dg-accent {
    color: var(--ef-accent-ink);
}

.dg-prose p {
    margin: 0 0 12px;
    color: var(--ef-ink-secondary);
    font-size: var(--text-sm);
    line-height: 1.7;
}

.dg-prose p:last-child {
    margin-bottom: 0;
}
</style>
