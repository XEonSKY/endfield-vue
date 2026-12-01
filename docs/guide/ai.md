---
title: 用 AI 助手搭界面
description: 让 AI 助手正确使用 endfield-vue 的提示词模板、约束与验收清单
---

# 用 AI 助手搭界面

这套库的规则比较硬（一屏一个行动色、只用令牌、不造 div 控件）。把下面这段提示词连同页面需求一起交给助手，产出的代码会稳定很多。

## 提示词模板

```text
你在用 Vue 3 + endfield-vue 组件库写界面。

规则：
1. 已安装 endfield-vue，入口引一次 endfield-vue/styles.css；组件用 Ef 前缀，按需 import。
2. 不要引入任何其它 UI 组件库，也不要自己写按钮/输入框等基础控件。
3. 颜色只用 var(--ef-*) / var(--color-*) 令牌，不要写死色值。
4. 一屏最多一个 EfButton variant="action"。
5. 表单用 EfField 包 EfInput / EfTextarea / EfSelect，控件保持原生元素。
6. 纯图标按钮必须带 aria-label；浮层用 EfDialog / EfDrawer / EfTooltip。
7. 不确定 API 时先查 docs/components/<组件名> 的 Props / Slots 表，不要猜。

现在实现：<你的页面需求>
```

## 三条硬约束

1. **不要引入 UI 组件库。** 需要新控件时，用现有 `Ef` 组件组合，或先用最接近的控件承接。
2. **不要硬编码颜色。** 只用令牌；主题与主题色切换才会自动成立。
3. **不要改组件内部 DOM 去适配业务。** 需要不同外观时换变体、换尺寸，或在业务侧包一层布局。

## 验收清单

- 亮色与暗色都看过，文字与边线都还清楚
- `Tab` 能走完所有可交互元素，焦点环可见
- 纯图标按钮有 `aria-label`，浮层关闭后焦点回到触发元素
- 没有写死的色值，也没有第二个 `action` 按钮
- 动效没有超过 300ms，系统开启「减少动态效果」时不再位移

## 常见坑

| 现象 | 原因 |
| --- | --- |
| 按钮点了没反应 | 用了 `variant="action"` 但没绑 `@click`，或传了 `disabled` |
| 表单值不更新 | 用了 `v-model` 而不是 `v-model:value` |
| 浮层被裁掉 | 外层写了 `overflow: hidden`；浮层会 Teleport 到 body，检查父级 transform |
| 暗色下看不见 | 写死了 `#fff` / `#000`，改用 `var(--ef-surface)` / `var(--ef-ink)` |
