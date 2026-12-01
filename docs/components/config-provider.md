---
title: 主题配置 ConfigProvider
description: 一处设置亮暗主题、主题色、语义色、字体、圆角与动效，子树里的组件自动跟随
---

<script setup lang="ts">
import { ref } from "vue";

const online = ref(true);
const level = ref(60);
</script>

# 主题配置 ConfigProvider

把一段界面包起来，统一它的亮暗主题与主题色。不包也可以——组件会跟随最近的 `[data-theme]` 或 `<html>`。

## 换主题色

传 `accent` 就能整块换掉行动色：按钮、开关、进度、焦点标记都会跟着变，子组件不用改。
文字色会按颜色亮度自动选黑或白；需要精确控制时再传 `onAccent`。

<Demo label="橙色主题" column>
    <EfConfigProvider accent="#ff5c00">
        <div style="display:flex;flex-wrap:wrap;gap:16px;align-items:center">
            <EfButton variant="action">启动序列</EfButton>
            <EfButton variant="control">取消</EfButton>
            <EfSwitch v-model:value="online">在线</EfSwitch>
            <EfTag variant="accent">当前</EfTag>
        </div>
        <div style="width:100%;max-width:320px">
            <EfProgress
                :value="level"
                show-value
                aria-label="冷却进度"
            />
        </div>
    </EfConfigProvider>
</Demo>

蓝色这类深色底，按亮度会自动换成白字：

<Demo label="蓝色主题">
    <EfConfigProvider accent="#2f6bff">
        <EfButton variant="action">确认提交</EfButton>
        <EfButton variant="text">查看详情</EfButton>
    </EfConfigProvider>
</Demo>

## 固定亮暗

`theme="dark"` / `"light"` 只影响这一块，不改变整页；`"inverse"` 表示与所在主题相反。

<Demo label="局部暗色块" column>
    <EfConfigProvider theme="dark">
        <div style="display:flex;flex-wrap:wrap;gap:16px;align-items:center;width:100%;padding:16px">
            <EfButton variant="action">执行</EfButton>
            <EfInput
                placeholder="在暗色块里输入"
                aria-label="示例输入"
            />
        </div>
    </EfConfigProvider>
</Demo>

## 细致调色

`colors` 逐个覆盖语义色：底色、正文、边线、控件、状态色都能改。`darkColors` 只在暗色主题下叠加，用来让同一套品牌色在暗底上也成立。

<Demo label="暖纸色 + 零圆角" column>
    <EfConfigProvider
        :colors="{
            surface: '#f7f2e6',
            surfaceRaised: '#fffaf0',
            surfaceSunken: '#ece4d2',
            surfaceMuted: '#e2d9c4',
            ink: '#1d1a14',
            inkSecondary: '#5c5546',
            line: '#d6cbb4',
            lineStrong: '#b3a58a',
            control: '#2c2820',
            onControl: '#f7f2e6'
        }"
        :radius="{ xs: 0, sm: 0, md: 0 }"
    >
        <div style="display:flex;flex-wrap:wrap;gap:16px;align-items:flex-start;width:100%">
            <div style="display:flex;flex-direction:column;gap:12px;min-width:260px;flex:1">
                <EfSectionTitle latin="Paper">纸质界面</EfSectionTitle>
                <EfField label="申报名称" help="会写进本次记录。">
                    <EfInput placeholder="例如：北岭气象站" />
                </EfField>
                <div style="display:flex;gap:8px">
                    <EfButton variant="action">提交</EfButton>
                    <EfButton variant="control">存草稿</EfButton>
                    <EfButton variant="danger">丢弃</EfButton>
                </div>
            </div>
            <EfPanel style="min-width:220px;flex:1">
                <EfPanelHeader>现场读数</EfPanelHeader>
                <EfPanelRows>
                    <EfPanelRow label="气温">-12 °C</EfPanelRow>
                    <EfPanelRow label="风速">8.4 m/s</EfPanelRow>
                </EfPanelRows>
            </EfPanel>
        </div>
    </EfConfigProvider>
</Demo>

暗色主题会沿用 `colors`，再用 `darkColors` 把需要提亮的项补上：

```vue
<EfConfigProvider
    :colors="{ surface: '#f7f2e6', ink: '#1d1a14', line: '#d6cbb4' }"
    :dark-colors="{ surface: '#14120e', ink: '#f7f2e6', line: '#3a352b' }"
>
    <EfButton variant="action">提交</EfButton>
</EfConfigProvider>
```

## 字体、圆角与动效

- `fonts`：`sans` / `display` / `latin` / `tech` / `mono`，传完整字体栈。
- `radius`：`xs` / `sm` / `md`，数字按 px。
- `motion`：`instant` / `fast` / `base` / `slow` / `slower`，数字按 ms。

<Demo label="换字体与节奏" column>
    <EfConfigProvider
        :fonts="{ sans: 'Georgia, \'Songti SC\', serif' }"
        :radius="{ sm: 10, md: 12 }"
        :motion="{ fast: 400, base: 500 }"
        accent="#3f6f4a"
    >
        <div style="display:flex;flex-wrap:wrap;gap:16px;align-items:center">
            <EfButton variant="action">保存并关闭</EfButton>
            <EfButton variant="control">取消</EfButton>
            <EfSwitch v-model:value="online">自动同步</EfSwitch>
        </div>
    </EfConfigProvider>
</Demo>

## 任意变量

`tokens` 直接写 CSS 变量，键名带 `--`，优先级最高；令牌里没有的、或者某个组件特有的变量也能覆盖。

<Demo label="直接写变量">
    <EfConfigProvider
        :tokens="{
            '--ef-danger': '#7b3ff2',
            '--ef-focus': '#7b3ff2',
            '--shadow-sm': '0 0 12px rgb(123 63 242 / 0.25)'
        }"
    >
        <EfButton variant="danger">不可逆操作</EfButton>
        <EfButton variant="control">对照</EfButton>
    </EfConfigProvider>
</Demo>

## 只覆盖令牌

不想包一层容器时，可以直接改 CSS 变量。主题色对应的变量是 `--ef-action`、`--ef-action-pressed`、`--ef-on-action`：

```css
:root {
    --ef-action: #ff5c00;
    --ef-action-pressed: #d94f00;
    --ef-on-action: #ffffff;
}
```

## API

### Props

| 属性 | 类型 | 默认 | 说明 |
| --- | --- | --- | --- |
| `theme` | `"light" \| "dark" \| "inverse" \| "system"` | — | 覆盖这一块的主题；不传则继承外层 |
| `manageGlobalTheme` | `boolean` | `false` | 传了 `theme` 时，是否同步到 `<html data-theme>`，让库外元素也跟上；默认只影响这一块 |
| `accent` | `string` | — | 主题色（任意 CSS 颜色），不传用默认信号黄 |
| `onAccent` | `string` | — | 主题色上的文字色；不传按亮度自动选黑或白 |
| `colors` | `ThemeColors` | — | 语义色覆盖：`surface`、`ink`、`line`、`control`、`danger`、`focus` 等 22 项 |
| `darkColors` | `ThemeColors` | — | 暗色主题下的额外覆盖，优先级高于 `colors` |
| `fonts` | `ThemeFonts` | — | 字体栈：`sans` / `display` / `latin` / `tech` / `mono` |
| `radius` | `ThemeRadius` | — | 圆角：`xs` / `sm` / `md`，数字按 px |
| `motion` | `ThemeMotion` | — | 动效时长：`instant` / `fast` / `base` / `slow` / `slower`，数字按 ms |
| `tokens` | `Record<string, string>` | — | 任意 CSS 变量，键名带 `--`，优先级最高 |

### Slots

| 插槽 | 说明 |
| --- | --- |
| `default` | 需要跟随主题与主题色的内容 |

## 设计说明

- **只改语义，不改形状。** 换主题色只动 `--ef-action` 一组变量，按钮的切角、线宽、间距都不变，深浅两套主题各自成立。
- **文字自动选色。** 解析 `#rgb` / `#rrggbb` / `rgb()` 后按相对亮度判断；CSS 变量或颜色名解析不了时退回墨色，建议这时显式传 `onAccent`。
- **不污染全局。** 所有覆盖都写在这一块容器的行内样式上，离开这个子树就恢复默认；全局换色请改 `:root` 的变量。
- **覆盖顺序固定。** 主题色 → `colors` → `darkColors`（仅暗色）→ 字体 → 圆角 → 动效 → `tokens`；后面的赢，遇到“为什么没生效”先看是不是被 `tokens` 覆盖了。
- **只换皮，不换结构。** 所有覆盖都是 CSS 变量，组件的 DOM、间距、键盘行为不受影响；换掉字体或圆角也不会让布局错位。
