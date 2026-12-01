---
layout: home

hero:
  name: Endfield UI · Vue
  text: 终末地风格的 Vue 3 组件库
  tagline: 独立实现、无 UI 框架依赖；亮暗双主题、信号黄行动色、工程感母题，一套令牌贯穿到底
  image:
    src: /logo.svg
    alt: Endfield UI
  actions:
    - theme: brand
      text: 快速开始
      link: /guide/quickstart
    - theme: alt
      text: 组件展厅
      link: /gallery
    - theme: alt
      text: 组合示例
      link: /playground

features:
  - title: 完全独立
    details: 不依赖任何 UI 组件库，行为、无障碍与样式全部自己实现，只借助 VueUse 与 Floating UI。
  - title: 设计成体系
    details: 令牌、几何、斜纹与切角各有语义；信号黄只给唯一的行动按钮，其余交给中性阶。
  - title: 亮暗同一套
    details: 语义变量驱动主题，组件内不写颜色分支；反色块用 data-theme="inverse" 局部翻转。
  - title: 可组合
    details: 控件是积木：面板、列表、数据行、页头、侧轨可以拼出完整的终端界面，而不是只做单点控件。
  - title: 键盘与读屏
    details: 真实原生控件、可见焦点环、roving tabindex 与菜单语义；浮层负责焦点锁定与恢复。
  - title: 文档即展厅
    details: 文档里就是实时渲染；每个示例卡片都是「预览 + 代码」，一键展开、一键复制。
---

## 一段最小示例

```vue
<script setup lang="ts">
import { ref } from "vue";

const codename = ref("");

function launch() {
    // 提交
}
</script>

<template>
    <EfConfigProvider theme="light">
        <EfSectionTitle latin="Briefing">行动简报</EfSectionTitle>
        <EfField label="代号" help="两到十二个字母。">
            <EfInput
                v-model:value="codename"
                placeholder="输入代号"
            />
        </EfField>
        <EfButton
            variant="action"
            @click="launch"
        >
            开始任务
        </EfButton>
    </EfConfigProvider>
</template>
```

## 实时展厅

文档站内置展厅：86 个组件的真实渲染都在同一页，可以直接点击、输入、切换主题。
每个组件的示例卡片都是「预览 + 代码」一体，代码与上面的预览一一对应。

[![组件展厅](/preview-gallery.png)](/gallery)

## 设计原则

- **一屏一个行动色。** 信号黄 `#fffa00` 只用来标出当前最重要的那个操作；其余按钮是深灰控件。
- **形状说语义。** 切角表示"被截断/不可逆"，斜纹表示"未探索"，角括号表示"锁定/选中"。
- **阴影是环境光。** 零偏移、低透明度，只用来把浮层从页面上托起来。
- **动效短而克制。** 200ms 的底色变化、300ms 的擦出；系统开启"减少动态效果"时全部让路。