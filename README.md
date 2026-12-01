# Endfield Vue

终末地风格的 Vue 3 组件库：86 个组件、一套设计令牌、亮暗双主题。

文档：<https://ef.xeonsky.com>
**完全独立**——不基于任何 UI 组件库，行为、无障碍与样式自己实现，只借助 VueUse 与 Floating UI。

- **设计成体系**：中性灰阶 + 一个信号黄，直角、切角、斜纹、角括号都有明确语义。
- **亮暗同一套**：语义变量驱动主题，`data-theme` 局部反转。
- **可组合**：按钮、面板、列表、数据行、页头、侧轨能拼出完整的终端界面。
- **键盘与读屏**：原生控件、可见焦点环、roving tabindex、浮层焦点锁定。
- **主题色可换**：一处 `accent` 就能换掉行动色，子组件不用改。

![组件展厅](docs/public/preview-gallery.png)

## 安装

```bash
npm i endfield-vue
# 或 pnpm add endfield-vue / bun add endfield-vue
```

## 快速开始

```ts
// main.ts
import { createApp } from "vue";
import EndfieldUI from "endfield-vue";
import "endfield-vue/styles.css";
import App from "./App.vue";

createApp(App).use(EndfieldUI).mount("#app");
```

也可以接自动导入，省掉每个文件的 import：

```ts
import Components from "unplugin-vue-components/vite";
import { EndfieldVueResolver } from "endfield-vue/resolver";

Components({ resolvers: [EndfieldVueResolver()] });
```

详见 [自动导入文档](docs/guide/auto-import.md)。

按需引入：

```vue
<script setup lang="ts">
import { ref } from "vue";
import { EfButton, EfField, EfInput, EfPanel } from "endfield-vue";

const codename = ref("");
</script>

<template>
    <EfPanel>
        <EfField label="代号" required help="两到十二个字母。">
            <EfInput v-model:value="codename" placeholder="例如 Amiya" />
        </EfField>
        <EfButton variant="action" block>确认登记</EfButton>
    </EfPanel>
</template>
```

运行时依赖只有 `vue`（peer）、`@vueuse/core`、`@floating-ui/dom` 与 `dayjs`。

## 主题

亮暗主题由 `<html data-theme>` 决定，也可以只作用在一块容器上：

```vue
<EfConfigProvider theme="dark">
    <EfButton variant="action">执行</EfButton>
</EfConfigProvider>
```

局部反色块用 `<div data-theme="inverse">`；组件会自动取反，不需要另写一套颜色。

### 主题色

传 `accent` 就能换掉行动色，文字色按亮度自动选黑或白：

```vue
<EfConfigProvider accent="#ff5c00">
    <EfButton variant="action">启动序列</EfButton>
</EfConfigProvider>
```

更细的个性化（语义色、字体、圆角、动效、任意变量）都挂在同一个组件上：

```vue
<EfConfigProvider
    accent="#3f6f4a"
    :colors="{ surface: '#f7f2e6', ink: '#1d1a14', line: '#d6cbb4' }"
    :dark-colors="{ surface: '#14120e', ink: '#f7f2e6', line: '#3a352b' }"
    :fonts="{ sans: 'Georgia, serif' }"
    :radius="{ sm: 10, md: 12 }"
    :motion="{ fast: 400 }"
    :tokens="{ '--ef-focus': '#7b3ff2' }"
>
    <App />
</EfConfigProvider>
```

全站换色则覆盖变量：

```css
:root {
    --ef-action: #ff5c00;
    --ef-action-pressed: #d94f00;
    --ef-on-action: #ffffff;
}
```

## 组件

| 分组 | 内容 |
| --- | --- |
| 基础 | 按钮、图标按钮、按钮组、工具栏、标签、徽标、按键、分节标题、面板、页签、胶囊、头像 |
| 表单 | 字段、输入框、验证码、多行文本、下拉选择、组合框、标签输入、日期选择、月历、上传、复选、单选、分段选择、开关、步进器、滑块 |
| 反馈 | 提示条、轻提示、进度、加载指示、骨架、空状态、加载页、开屏页、完成横幅 |
| 浮层 | 文字提示、气泡卡片、悬浮卡、弹窗、抽屉、下拉菜单、右键菜单、展开条 |
| 数据展示 | 表格、列表、数据行、折叠面板、统计值、滚动数字、迷你折线、时间线、日程、术语、倒计时、跑马灯、滚动区域、轮播、媒体卡、播放按钮、图片查看、物品格 |
| 导航 | 侧轨、顶栏、导航菜单、导航动作、页头、面包屑、分页、胶囊导航、回到顶部、步骤条、目录 |
| 母题 | 角括号、斜纹、底纹、警示条纹、镂空字、虚线指示、录制指示、注册色条、刻度环、取景框 |

完整文档、实时展厅与组合示例见仓库的 `docs/` 目录。

## 浏览器支持

Chrome 111+、Safari 16.4+、Firefox 128+（用到 `color-mix()`、`:has()` 与容器查询）。
系统开启「减少动态效果」时，过渡与动画自动收起。

## 许可

代码与文档以 [MIT](LICENSE) 发布。视觉语言参考自开源项目 endfield-ui（作者球球），实现按 Vue 3 重写并做了补充与调整；官方素材不在本仓库中，详见 [NOTICE](NOTICE.md)。
