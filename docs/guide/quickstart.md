---
title: 快速开始
description: 安装、引入样式、注册组件，十分钟做出第一个终末地风格界面
---

# 快速开始

## 环境

- Node.js >= 22（npm / pnpm / bun 都可以）
- Vue >= 3.5
- 浏览器：Chrome 111 / Safari 16.4 / Firefox 128 起（用到 `color-mix()`、`:has()` 与容器查询）

## 安装

```bash
bun add endfield-vue
# 或 pnpm add endfield-vue
```

## 引入样式

```ts
// main.ts
import "endfield-vue/styles.css";
```

字体只声明字体栈，不负责加载。想拿到完整观感，把 Archivo / Outfit / Space Grotesk / HarmonyOS Sans SC 放进页面：

```html
<link rel="preconnect" href="https://fonts.googleapis.com" />
<link
    rel="stylesheet"
    href="https://fonts.googleapis.com/css2?family=Archivo:wght@400;600&family=Outfit:wght@300;400;500&family=Space+Grotesk:wght@400;500&display=swap"
/>
```

## 注册组件

全量注册（适合内部后台与演示页）：

```ts
import { createApp } from "vue";
import EndfieldUI from "endfield-vue";
import "endfield-vue/styles.css";
import App from "./App.vue";

createApp(App).use(EndfieldUI).mount("#app");
```

按需引入（推荐，打包器会做 tree-shaking）：

```vue
<script setup lang="ts">
import { EfButton, EfInput, EfPanel } from "endfield-vue";
</script>
```

## 自动导入（可选）

不想每页手写 import，可以接 `unplugin-vue-components` 与 `unplugin-auto-import`，模板里直接写 `<EfButton>`、脚本里直接写 `useToast()`：

```ts
import Components from "unplugin-vue-components/vite";
import { EndfieldVueResolver } from "endfield-vue/resolver";

Components({ resolvers: [EndfieldVueResolver()] });
```

完整配置（含 Nuxt 与选项）见[自动导入](/guide/auto-import)。

## 主题

组件读取 `<html data-theme>` 或最近的 `[data-theme]` 容器。默认亮色；切换暗色只需改一个属性：

```ts
document.documentElement.dataset.theme = "dark";
```

或者用库里的组合式函数，它会记住选择、跟随系统、并在支持的浏览器里做一次整页交叉淡化：

```vue
<script setup lang="ts">
import { EfButton, useTheme } from "endfield-vue";

const { resolvedTheme, toggleTheme } = useTheme();
</script>

<template>
    <EfButton @click="toggleTheme">
        切换到{{ resolvedTheme === "dark" ? "亮色" : "暗色" }}
    </EfButton>
</template>
```

## 第一个界面

```vue
<script setup lang="ts">
import { ref } from "vue";
import {
    EfButton,
    EfConfigProvider,
    EfField,
    EfInput,
    EfPanel,
    EfSectionTitle
} from "endfield-vue";

const codename = ref("");

function submit() {
    console.log({ codename: codename.value });
}
</script>

<template>
    <EfConfigProvider theme="light">
        <EfSectionTitle latin="Registration">干员登记</EfSectionTitle>
        <EfPanel>
            <EfField
                label="代号"
                required
                help="两到十二个字母。"
            >
                <EfInput
                    v-model:value="codename"
                    placeholder="例如 Amiya"
                />
            </EfField>
            <EfButton
                variant="action"
                block
                @click="submit"
            >
                确认登记
            </EfButton>
        </EfPanel>
    </EfConfigProvider>
</template>
```

## 包内容

发布产物只包含组件库本身，样式在同一个包里：

| 入口 | 内容 |
| --- | --- |
| `endfield-vue` | 全部组件、图标、组合式函数与类型 |
| `endfield-vue/styles.css` | 设计令牌 + 基础样式 + 工具类（必须引一次） |
| `endfield-vue/theme.css` | 只要令牌变量 |
| `endfield-vue/utilities.css` | 只要 `ef-*` 工具类 |

运行时依赖只有 `vue`（peer）、`@vueuse/core`、`@floating-ui/dom` 与 `dayjs`；没有 UI 框架。

## 下一步

- [组件总览](/components/)：86 个组件按用途分组，一页找到该用哪个。
- [组件展厅](/gallery)：所有组件的实时渲染，可以直接点击、输入、切换主题。
- [设计令牌与主题](/guide/theme)：颜色、字号、圆角、动效从哪里来，怎么接管。
- [组合示例](/playground)：一屏完整的监控界面，直接抄结构。

::: tip 文档怎么读
每个示例都是「预览 + 代码」一张卡片：点「查看代码」看这段示例怎么写，点「复制代码」直接拿走。
页面上方还有搜索与分组侧栏，按 `⌘K` / `Ctrl K` 打开。
:::
