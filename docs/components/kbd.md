---
title: 键帽 Kbd
description: 一颗小键帽，贴在真正支持快捷键的控件旁；亮色下墨底、暗色下白键，组合键逐颗写。
---

# 键帽 Kbd

**一句话定位**：用来标注真实的键盘快捷键——只画一颗键，组合键由使用方用加号连接。

## 尺寸与宽键

两档高度：`sm` 20px、`md` 24px。宽度跟着内容走，`Esc`、`Ctrl`、`Space` 这类宽键不用另外设。

<Demo label="两档尺寸">
    <EfKbd>F</EfKbd>
    <EfKbd>Esc</EfKbd>
    <EfKbd>Ctrl</EfKbd>
    <EfKbd>Space</EfKbd>
    <EfKbd size="md">F</EfKbd>
    <EfKbd size="md">Esc</EfKbd>
    <EfKbd size="md">Ctrl</EfKbd>
    <EfKbd size="md">Space</EfKbd>
</Demo>

## 组合键

每颗键单独一个 `EfKbd`，中间的加号由使用方给，并对读屏隐藏——否则会读成"Ctrl 加 K"里多出来的一个符号。

<Demo label="组合键">
    <span class="kbd-demo">
        <EfKbd>Ctrl</EfKbd>
        <span aria-hidden="true">+</span>
        <EfKbd>K</EfKbd>
        <span class="kbd-demo__text">打开搜索</span>
    </span>
</Demo>

## 贴在控件旁

键帽说明这个按钮有键盘替代；它自己不可点，别做成一个能按的方块。

<Demo label="按钮旁">
    <span class="kbd-demo">
        <EfButton variant="control">确认</EfButton>
        <EfKbd size="md">F</EfKbd>
    </span>
</Demo>

## 快捷键表

一屏里键位不止一个时，用两列的小表把键和动作对齐：键在右、动作在左，扫读更快。

<Demo label="快捷键表">
    <dl class="kbd-table">
        <div class="kbd-table__row">
            <dt>打开搜索</dt>
            <dd>
                <EfKbd>Ctrl</EfKbd>
                <span aria-hidden="true">+</span>
                <EfKbd>K</EfKbd>
            </dd>
        </div>
        <div class="kbd-table__row">
            <dt>关闭当前面板</dt>
            <dd>
                <EfKbd>Esc</EfKbd>
            </dd>
        </div>
        <div class="kbd-table__row">
            <dt>切换网格</dt>
            <dd>
                <EfKbd>G</EfKbd>
            </dd>
        </div>
        <div class="kbd-table__row">
            <dt>保存草稿</dt>
            <dd>
                <EfKbd>Ctrl</EfKbd>
                <span aria-hidden="true">+</span>
                <EfKbd>S</EfKbd>
            </dd>
        </div>
    </dl>
</Demo>

## 深浅主题

键帽是反转块：亮色下墨底白字，暗色下白底墨字。放进 `data-theme="dark"` 的局部主题里会立刻翻转。

<Demo label="深浅主题">
    <div class="kbd-row">
        <EfKbd>K</EfKbd>
        <div
            class="kbd-row__dark"
            data-theme="dark"
        >
            <EfKbd>K</EfKbd>
        </div>
    </div>
</Demo>

## 用法

```vue
<template>
    <!-- 组合键：每颗键单独一个 Kbd -->
    <p class="hint">
        <EfKbd>Ctrl</EfKbd>
        <span aria-hidden="true">+</span>
        <EfKbd>K</EfKbd>
        <span>打开搜索</span>
    </p>

    <!-- 贴在按钮旁 -->
    <EfButton variant="control">确认</EfButton>
    <EfKbd size="md">F</EfKbd>
</template>
```

## API

### Props

| 属性 | 类型 | 默认值 | 说明 |
| --- | --- | --- | --- |
| `size` | `"sm" \| "md"` | `"sm"` | 20px / 24px 高；宽键随内容变宽 |

### Slots

| 插槽 | 说明 |
| --- | --- |
| `default` | 键名，如 `F`、`Esc`、`Ctrl` |

### Emits

无。

## 无障碍

- 渲染成原生 `<kbd>`，读屏会把里面的文字按普通文本念出来。
- 组合键逐颗写：`Ctrl` 与 `K` 分开，读屏才能逐个念；加号用 `aria-hidden="true"` 去掉。
- 只给真的支持键盘快捷键的地方用；它不可聚焦、不响应点击，不要拿它当按钮。
- 键帽不是唯一的说明：旁边要有一句文字说这个快捷键做什么。

## 设计说明

- **反转块。** 亮色主题下是墨色键帽配白字（`--ef-surface-inverse` / `--ef-ink-inverse`），暗色主题下是白键帽配墨字——和页面互为图底，始终能一眼看到。
- **几何。** `sm` 最小宽 1.25rem、高 1.25rem、横内边距 0.25rem；`md` 最小宽 1.5rem、高 1.5rem、横内边距 0.375rem；没有圆角。
- **等宽字体。** 用 `--font-tech`、字重 500、`line-height: 1`，单字符键与宽键的视觉重量一致。
- **不要伪造键帽。** 触屏界面和普通网页不需要键位提示；键盘用户看不到键帽也不会损失功能。

## 相关

- [下拉菜单 DropdownMenu](/components/dropdown-menu)：快捷键常写在菜单项的 `end` 插槽里。
- [按钮 Button](/components/button)：键帽紧挨着它所替代的按钮。
- [工具提示 Tooltip](/components/tooltip)：图标的名称放这里，不要把键位塞进 tooltip 当唯一说明。

<style scoped>
.kbd-demo {
    display: inline-flex;
    align-items: center;
    gap: 6px;
}

.kbd-demo__text {
    margin-left: 6px;
    color: var(--ef-ink-secondary);
    font-size: var(--text-sm);
}

.kbd-table {
    display: grid;
    gap: 1px;
    width: 360px;
    max-width: 100%;
    margin: 0;
    background-color: var(--ef-line);
    border: 1px solid var(--ef-line);
}

.kbd-table__row {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 16px;
    padding: 8px 12px;
    background-color: var(--ef-surface-raised);
}

.kbd-table dt {
    color: var(--ef-ink-secondary);
    font-size: var(--text-sm);
}

.kbd-table dd {
    display: inline-flex;
    align-items: center;
    gap: 4px;
    margin: 0;
    color: var(--ef-ink-tertiary);
    font-size: var(--text-sm);
}

.kbd-row {
    display: flex;
    align-items: center;
    gap: 8px;
}

.kbd-row__dark {
    display: flex;
    align-items: center;
    padding: 12px;
    background-color: var(--color-neutral-950);
}
</style>
