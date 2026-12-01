<script setup lang="ts">
import { computed, ref } from "vue";
import { useTheme } from "endfield-vue";

/**
 * 主题实验室：色板、字阶、控件在不同主题下的样子。
 * @description 直接读令牌渲染，方便复制对比；顶部的编辑器可以实时改主题色、
 * 底色、文字色、圆角与动效，并把结果复制成一段 CSS。
 */
const { resolvedTheme, setTheme } = useTheme();

/** 编辑器状态 */
const accent = ref("#ff5c00");
const surface = ref("#f7f2e6");
const ink = ref("#1d1a14");
const line = ref("#d6cbb4");
const radius = ref(2);
const fast = ref(300);
const copied = ref(false);
const syncOn = ref(true);

/** 编辑器预览用的语义色 */
const editorColors = computed(() => ({
    surface: surface.value,
    surfaceRaised: surface.value,
    surfaceSunken: `color-mix(in srgb, ${surface.value} 92%, ${ink.value})`,
    surfaceMuted: `color-mix(in srgb, ${surface.value} 86%, ${ink.value})`,
    ink: ink.value,
    line: line.value,
    lineStrong: `color-mix(in srgb, ${line.value} 70%, ${ink.value})`,
    control: ink.value,
    onControl: surface.value
}));

/** 编辑器结果对应的 CSS，复制给用户贴到自己的 :root 里 */
const cssSnippet = computed(() => [
    ":root {",
    `    --ef-action: ${accent.value};`,
    `    --ef-action-pressed: color-mix(in srgb, ${accent.value} 86%, #000);`,
    `    --ef-surface: ${surface.value};`,
    `    --ef-ink: ${ink.value};`,
    `    --ef-line: ${line.value};`,
    `    --radius-xs: ${Math.max(radius.value - 2, 0)}px;`,
    `    --radius-sm: ${radius.value}px;`,
    `    --radius-md: ${radius.value + 2}px;`,
    `    --duration-fast: ${fast.value}ms;`,
    `    --duration-base: ${fast.value + 100}ms;`,
    "}"
].join("\n"));

/**
 * 复制生成的 CSS。
 * @description 剪贴板不可用时静默失败，不打断浏览。
 */
async function copyCss(): Promise<void> {
    try {
        await navigator.clipboard.writeText(cssSnippet.value);
        copied.value = true;
        window.setTimeout(() => {
            copied.value = false;
        }, 1600);
    } catch {
        copied.value = false;
    }
}

const surfaces = [
    { name: "--ef-surface", label: "页面" },
    { name: "--ef-surface-raised", label: "抬起" },
    { name: "--ef-surface-sunken", label: "凹陷" },
    { name: "--ef-surface-muted", label: "选中" }
];

const inks = [
    { name: "--ef-ink", label: "正文" },
    { name: "--ef-ink-secondary", label: "次要" },
    { name: "--ef-ink-tertiary", label: "弱化" },
    { name: "--ef-ink-disabled", label: "禁用" }
];

const accents = [
    { name: "--ef-action", label: "行动" },
    { name: "--ef-danger", label: "危险" },
    { name: "--ef-success", label: "成功" },
    { name: "--ef-warning", label: "警告" },
    { name: "--ef-info", label: "信息" }
];

const scale = [
    { token: "--text-4xl", label: "4xl / 52" },
    { token: "--text-2xl", label: "2xl / 32" },
    { token: "--text-xl", label: "xl / 24" },
    { token: "--text-lg", label: "lg / 20" },
    { token: "--text-base", label: "base / 16" },
    { token: "--text-sm", label: "sm / 14" },
    { token: "--text-xs", label: "xs / 12" },
    { token: "--text-micro", label: "micro / 10" }
];
</script>

<template>
    <main class="site-main">
        <p class="site-kicker">
            THEME LAB
        </p>
        <h1 class="site-title">
            主题令牌
        </h1>
        <p class="site-lead">
            亮暗两套取值来自同一组语义变量。切主题只换属性，不换组件。
        </p>

        <div class="switch-row">
            <EfButton
                :variant="resolvedTheme === 'light' ? 'action' : 'control'"
                size="sm"
                @click="setTheme('light')"
            >
                亮色
            </EfButton>
            <EfButton
                :variant="resolvedTheme === 'dark' ? 'action' : 'control'"
                size="sm"
                @click="setTheme('dark')"
            >
                暗色
            </EfButton>
        </div>

        <section class="site-section">
            <h2 class="block-title">
                主题编辑器
            </h2>
            <div class="editor">
                <div class="editor__controls">
                    <label class="editor__field">
                        <span>主题色 <code>{{ accent }}</code></span>
                        <input
                            v-model="accent"
                            type="color"
                        >
                    </label>
                    <label class="editor__field">
                        <span>页面底色 <code>{{ surface }}</code></span>
                        <input
                            v-model="surface"
                            type="color"
                        >
                    </label>
                    <label class="editor__field">
                        <span>正文色 <code>{{ ink }}</code></span>
                        <input
                            v-model="ink"
                            type="color"
                        >
                    </label>
                    <label class="editor__field">
                        <span>边线色 <code>{{ line }}</code></span>
                        <input
                            v-model="line"
                            type="color"
                        >
                    </label>
                    <label class="editor__field editor__field--range">
                        <span>圆角 {{ radius }}px</span>
                        <input
                            v-model.number="radius"
                            type="range"
                            min="0"
                            max="16"
                            step="1"
                        >
                    </label>
                    <label class="editor__field editor__field--range">
                        <span>过渡 {{ fast }}ms</span>
                        <input
                            v-model.number="fast"
                            type="range"
                            min="100"
                            max="600"
                            step="50"
                        >
                    </label>
                    <EfButton
                        size="sm"
                        variant="control"
                        @click="copyCss"
                    >
                        {{ copied ? "已复制" : "复制 CSS" }}
                    </EfButton>
                </div>

                <div class="editor__preview">
                    <EfConfigProvider
                        :accent="accent"
                        :colors="editorColors"
                        :radius="{ xs: Math.max(radius - 2, 0), sm: radius, md: radius + 2 }"
                        :motion="{ fast, base: fast + 100 }"
                    >
                        <div class="editor__canvas">
                            <EfSectionTitle latin="Preview">
                                样式预览
                            </EfSectionTitle>
                            <EfField
                                label="站点名称"
                                help="改动会实时生效。"
                            >
                                <EfInput placeholder="例如：北岭气象站" />
                            </EfField>
                            <div class="editor__row">
                                <EfButton variant="action">
                                    提交
                                </EfButton>
                                <EfButton variant="control">
                                    取消
                                </EfButton>
                                <EfButton variant="danger">
                                    删除
                                </EfButton>
                            </div>
                            <div class="editor__row">
                                <EfSwitch v-model:value="syncOn">
                                    自动同步
                                </EfSwitch>
                                <EfTag variant="accent">
                                    当前
                                </EfTag>
                                <div style="width:160px">
                                    <EfProgress
                                        :value="64"
                                        show-value
                                        aria-label="示例进度"
                                    />
                                </div>
                            </div>
                        </div>
                    </EfConfigProvider>
                </div>
            </div>
            <pre class="editor__code">{{ cssSnippet }}</pre>
        </section>

        <section class="site-section">
            <h2 class="block-title">
                表面
            </h2>
            <div class="swatches">
                <div
                    v-for="item in surfaces"
                    :key="item.name"
                    class="swatch swatch--surface"
                    :style="{ background: `var(${item.name})` }"
                >
                    <span>{{ item.label }}</span>
                    <code>{{ item.name }}</code>
                </div>
            </div>
        </section>

        <section class="site-section">
            <h2 class="block-title">
                文字
            </h2>
            <div class="swatches">
                <div
                    v-for="item in inks"
                    :key="item.name"
                    class="swatch"
                >
                    <span
                        class="swatch__ink"
                        :style="{ color: `var(${item.name})` }"
                    >Aa 终末地</span>
                    <code>{{ item.name }}</code>
                </div>
            </div>
        </section>

        <section class="site-section">
            <h2 class="block-title">
                信号与状态
            </h2>
            <div class="swatches">
                <div
                    v-for="item in accents"
                    :key="item.name"
                    class="swatch swatch--surface"
                    :style="{ background: `var(${item.name})` }"
                >
                    <span class="swatch__on-fill">{{ item.label }}</span>
                    <code>{{ item.name }}</code>
                </div>
            </div>
        </section>

        <section class="site-section">
            <h2 class="block-title">
                字阶
            </h2>
            <div class="scale">
                <div
                    v-for="item in scale"
                    :key="item.token"
                    class="scale__row"
                >
                    <span
                        class="scale__sample"
                        :style="{ fontSize: `var(${item.token})` }"
                    >Endfield 终末地</span>
                    <code>{{ item.label }}</code>
                </div>
            </div>
        </section>

        <section class="site-section">
            <h2 class="block-title">
                控件
            </h2>
            <div class="controls">
                <EfButton>控制</EfButton>
                <EfButton variant="action">
                    行动
                </EfButton>
                <EfButton variant="light">
                    浅色
                </EfButton>
                <EfButton variant="back">
                    返回
                </EfButton>
                <EfButton variant="text">
                    详情
                </EfButton>
                <EfButton variant="danger">
                    销毁
                </EfButton>
                <EfButton disabled>
                    禁用
                </EfButton>
            </div>
            <div class="controls">
                <EfInput
                    placeholder="输入代号"
                    style="max-width: 280px"
                />
                <EfInput
                    variant="outline"
                    invalid
                    placeholder="错误态"
                    style="max-width: 280px"
                />
            </div>
        </section>
    </main>
</template>

<style scoped>
.switch-row {
    display: flex;
    gap: 8px;
    margin-top: 24px;
}

.editor {
    display: grid;
    gap: 16px;
    grid-template-columns: minmax(220px, 300px) minmax(0, 1fr);
    padding: 16px;
    border: 1px solid var(--ef-line);
}

.editor__controls {
    display: flex;
    flex-direction: column;
    gap: 12px;
}

.editor__field {
    display: grid;
    gap: 6px;
    color: var(--ef-ink-secondary);
    font-family: var(--font-tech);
    font-size: var(--text-xs);
    letter-spacing: 0.04em;
}

.editor__field code {
    color: var(--ef-ink-tertiary);
    font-family: var(--font-mono);
    font-size: 10px;
}

.editor__field input[type="color"] {
    width: 100%;
    height: 32px;
    padding: 2px;
    cursor: pointer;
    background: var(--ef-surface);
    border: 1px solid var(--ef-line-strong);
}

.editor__field input[type="color"]::-webkit-color-swatch-wrapper {
    padding: 0;
}

.editor__field input[type="color"]::-webkit-color-swatch {
    border: 0;
}

.editor__field--range {
    grid-template-columns: 1fr;
}

.editor__field input[type="range"] {
    width: 100%;
    accent-color: var(--ef-action);
}

.editor__preview {
    padding: 16px;
    background: var(--ef-surface-sunken);
    border: 1px solid var(--ef-line);
}

.editor__canvas {
    display: flex;
    flex-direction: column;
    gap: 16px;
}

.editor__row {
    display: flex;
    flex-wrap: wrap;
    gap: 12px;
    align-items: center;
}

.editor__code {
    padding: 16px;
    margin: 16px 0 0;
    overflow-x: auto;
    color: var(--ef-ink-secondary);
    font-family: var(--font-mono);
    font-size: var(--text-xs);
    line-height: 1.6;
    background: var(--ef-surface-sunken);
    border: 1px solid var(--ef-line);
}

@media (max-width: 720px) {
    .editor {
        grid-template-columns: minmax(0, 1fr);
    }
}

.block-title {
    margin: 0 0 12px;
    color: var(--ef-ink-secondary);
    font-family: var(--font-tech);
    font-size: var(--text-micro);
    letter-spacing: 0.12em;
    text-transform: uppercase;
}

.swatches {
    display: grid;
    gap: 1px;
    background: var(--ef-line);
    border: 1px solid var(--ef-line);
    grid-template-columns: repeat(auto-fill, minmax(180px, 1fr));
}

.swatch {
    display: flex;
    flex-direction: column;
    gap: 8px;
    min-height: 96px;
    padding: 16px;
    background: var(--ef-surface);
}

.swatch--surface span {
    color: var(--ef-ink);
}

.swatch code {
    margin-top: auto;
    color: var(--ef-ink-tertiary);
    font-family: var(--font-mono);
    font-size: var(--text-micro);
}

.swatch__ink {
    font-size: var(--text-2xl);
    line-height: 1;
}

.swatch__on-fill {
    color: var(--ef-ink-inverse);
    font-size: var(--text-lg);
}

.scale {
    border-top: 1px solid var(--ef-line);
}

.scale__row {
    display: flex;
    gap: 24px;
    align-items: baseline;
    justify-content: space-between;
    padding: 10px 0;
    overflow: hidden;
    border-bottom: 1px solid var(--ef-line);
}

.scale__sample {
    overflow: hidden;
    font-family: var(--font-display);
    line-height: 1.1;
    white-space: nowrap;
    text-overflow: ellipsis;
}

.scale__row code {
    flex-shrink: 0;
    color: var(--ef-ink-tertiary);
    font-family: var(--font-mono);
    font-size: var(--text-micro);
}

.controls {
    display: flex;
    flex-wrap: wrap;
    gap: 12px;
    align-items: center;
    margin-bottom: 16px;
}
</style>
