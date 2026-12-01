---
title: 自动导入
description: 用 unplugin-vue-components 与 unplugin-auto-import 免写 import，组件与组合式函数按需引入
---

# 自动导入

每个页面都手写 `import { EfButton, EfField, EfInput } from "endfield-vue"` 很啰嗦。接上两个 unplugin，模板里写 `<EfButton>`、脚本里写 `useToast()`，打包器会自己补上 import。

## 安装

```bash
npm i -D unplugin-vue-components unplugin-auto-import
```

## Vite 配置

```ts
// vite.config.ts
import { defineConfig } from "vite";
import vue from "@vitejs/plugin-vue";
import AutoImport from "unplugin-auto-import/vite";
import Components from "unplugin-vue-components/vite";
import { EndfieldVueAutoImport, EndfieldVueResolver } from "endfield-vue/resolver";

export default defineConfig({
    plugins: [
        vue(),
        AutoImport({
            imports: [EndfieldVueAutoImport],
            dts: "src/auto-imports.d.ts"
        }),
        Components({
            resolvers: [EndfieldVueResolver()],
            dts: "src/components.d.ts"
        })
    ]
});
```

生成的 `auto-imports.d.ts` 与 `components.d.ts` 要放进 `tsconfig` 的 `include`，编辑器才知道这些名字存在。

## 用起来

```vue
<script setup lang="ts">
const toast = useToast();

function save() {
    toast({ message: "已保存", tone: "success" });
}
</script>

<template>
    <EfField label="代号">
        <EfInput placeholder="例如 Amiya" />
    </EfField>
    <EfButton variant="action" @click="save">
        保存
    </EfButton>
</template>
```

不用再写：

```ts
import { EfButton, EfField, EfInput, useToast } from "endfield-vue";
```

## 选项

`EndfieldVueResolver` 接受三个参数：

| 选项 | 默认 | 说明 |
| --- | --- | --- |
| `importStyle` | `true` | 顺带引入一次 `endfield-vue/styles.css`，省掉手动引样式 |
| `from` | `"endfield-vue"` | 组件来源包名，工作区里可以指向源码 |
| `prefix` | `"Ef"` | 组件名前缀；只解析以此开头的标签 |

如果已经在入口引过样式，关掉避免重复：

```ts
Components({
    resolvers: [EndfieldVueResolver({ importStyle: false })],
    dts: "src/components.d.ts"
});
```

`EndfieldVueAutoImport` 覆盖四个组合式函数：`useToast`、`useTheme`、`useFloating`、`useFocusTrap`；需要固定来源包时用工厂：

```ts
AutoImport({
    imports: [EndfieldVueAutoImportPreset({ from: "endfield-vue" })],
    dts: "src/auto-imports.d.ts"
});
```

## Nuxt

```ts
// nuxt.config.ts
import { EndfieldVueAutoImport, EndfieldVueResolver } from "endfield-vue/resolver";

export default defineNuxtConfig({
    modules: ["unplugin-vue-components/nuxt", "unplugin-auto-import/nuxt"],
    components: {
        resolvers: [EndfieldVueResolver()]
    },
    imports: {
        presets: [{ from: "endfield-vue", imports: EndfieldVueAutoImport.map((item) => item.name) }]
    }
});
```

## 注意

- **图标仍需显式引入**：`Check`、`Close` 这类名字没有 `Ef` 前缀，自动解析无法区分来源。
- **不要同时全局注册**：`app.use(EndfieldUI)` 与自动导入选一个，两者都开会让产物里出现重复注册。
- **样式只引一次**：`importStyle` 默认会在每个用到组件的文件里注入同一行 import，打包器会去重；介意的话在入口统一引样式并关掉它。
- **构建期能力**：自动导入是 Vite / Nuxt 插件，不适用于纯 CDN 或没有打包步骤的页面。
