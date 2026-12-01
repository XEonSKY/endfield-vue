<script setup lang="ts">
import { computed, onBeforeUnmount, onMounted, ref, watch } from "vue";
import { useTheme } from "../../composables/useTheme";
import type { ThemeColors, ThemeFonts, ThemeMotion, ThemeRadius } from "./types";

/**
 * 组件库根容器：统一主题、主题色、字体、圆角、动效与任意令牌覆盖。
 * @description 包裹应用后，子组件跟随亮 / 暗主题；单独放一块反色区域时传 theme="inverse"。
 * 传 accent 换行动色，colors / fonts / radius / motion 做细致调整，tokens 可以直接写任意 CSS 变量。
 * 不依赖任何第三方 UI 库，只向下提供配置，由组件自己消费。
 */
const props = withDefaults(defineProps<{
    /** 覆盖主题；不传则跟随 useTheme / <html data-theme> */
    theme?: "light" | "dark" | "inverse" | "system";
    /** 传了 theme 时，是否同步到 <html data-theme>；默认 false，只影响这一块 */
    manageGlobalTheme?: boolean;
    /** 主题色（行动色/强调色），任意 CSS 颜色；不传用默认信号黄 */
    accent?: string;
    /** 主题色上的文字色；不传按颜色亮度自动选黑或白 */
    onAccent?: string;
    /** 语义色覆盖，亮暗两套都生效 */
    colors?: ThemeColors;
    /** 暗色主题下的额外覆盖，优先级高于 colors */
    darkColors?: ThemeColors;
    /** 字体栈覆盖 */
    fonts?: ThemeFonts;
    /** 圆角覆盖，数字按 px 处理 */
    radius?: ThemeRadius;
    /** 动效时长覆盖，数字按 ms 处理 */
    motion?: ThemeMotion;
    /** 任意 CSS 变量，优先级最高；键名要带 --，例如 { "--ef-scrim": "rgb(0 0 0 / 0.8)" } */
    tokens?: Record<string, string>;
}>(), {
    theme: undefined,
    manageGlobalTheme: false,
    accent: undefined,
    onAccent: undefined,
    colors: undefined,
    darkColors: undefined,
    fonts: undefined,
    radius: undefined,
    motion: undefined,
    tokens: undefined
});

const { resolvedTheme, setTheme } = useTheme();

/** 没传 theme 时，跟随最近的 [data-theme] / .dark；这里监听根节点，外部工具（如文档站）切主题也能跟上 */
const inheritedDark = ref(false);
let observer: MutationObserver | null = null;

onMounted(() => {
    const element = document.documentElement;
    const read = () => {
        inheritedDark.value = element.classList.contains("dark") || element.dataset.theme === "dark";
    };
    read();
    observer = new MutationObserver(read);
    observer.observe(element, { attributes: true, attributeFilter: ["class", "data-theme"] });
});

onBeforeUnmount(() => {
    observer?.disconnect();
    observer = null;
});

const activeTheme = computed<"light" | "dark">(() => {
    if (props.theme === "light" || props.theme === "inverse") {
        return "light";
    }
    if (props.theme === "dark") {
        return "dark";
    }
    if (props.theme === undefined) {
        return inheritedDark.value ? "dark" : resolvedTheme.value;
    }
    return resolvedTheme.value;
});

/** 只有显式传了 theme 才写 data-theme，不传就继承外层，避免把暗色页面里的示例锁成亮色 */
const themeAttr = computed<string | undefined>(() => {
    if (props.theme === "inverse") {
        return "inverse";
    }
    if (props.theme === "light" || props.theme === "dark") {
        return props.theme;
    }
    if (props.theme === "system") {
        return activeTheme.value;
    }
    return undefined;
});

/**
 * 解析颜色，支持 #rgb / #rrggbb / rgb() / rgba()。
 * @param color 任意 CSS 颜色字符串
 * @returns 0–255 的三通道；解析失败返回 null
 */
function parseColor(color: string): [number, number, number] | null {
    const value = color.trim().toLowerCase();
    const hex = value.match(/^#([0-9a-f]{3}|[0-9a-f]{6})$/);
    if (hex) {
        const raw = hex[1].length === 3
            ? hex[1].split("").map((part) => part + part).join("")
            : hex[1];
        return [
            Number.parseInt(raw.slice(0, 2), 16),
            Number.parseInt(raw.slice(2, 4), 16),
            Number.parseInt(raw.slice(4, 6), 16)
        ];
    }
    const rgb = value.match(/^rgba?\(\s*(\d+)\s*,\s*(\d+)\s*,\s*(\d+)/);
    if (rgb) {
        return [Number(rgb[1]), Number(rgb[2]), Number(rgb[3])];
    }
    return null;
}

/**
 * 按相对亮度挑一个能读的文字色。
 * @description 解析不了（CSS 变量、颜色名等）时沿用默认的墨色，调用方可以显式传 onAccent。
 * @param color 主题色
 * @returns 深色或白色
 */
function readableOn(color: string): string {
    const rgb = parseColor(color);
    if (!rgb) {
        return "#191919";
    }
    const [r, g, b] = rgb.map((channel) => {
        const value = channel / 255;
        return value <= 0.03928 ? value / 12.92 : ((value + 0.055) / 1.055) ** 2.4;
    });
    const luminance = 0.2126 * r + 0.7152 * g + 0.0722 * b;
    return luminance > 0.45 ? "#191919" : "#ffffff";
}

/** 语义色键名到 CSS 变量的映射 */
const COLOR_VARS: Record<keyof ThemeColors, string> = {
    surface: "--ef-surface",
    surfaceRaised: "--ef-surface-raised",
    surfaceSunken: "--ef-surface-sunken",
    surfaceMuted: "--ef-surface-muted",
    surfaceInverse: "--ef-surface-inverse",
    ink: "--ef-ink",
    inkSecondary: "--ef-ink-secondary",
    inkTertiary: "--ef-ink-tertiary",
    inkDisabled: "--ef-ink-disabled",
    inkInverse: "--ef-ink-inverse",
    line: "--ef-line",
    lineStrong: "--ef-line-strong",
    control: "--ef-control",
    controlHover: "--ef-control-hover",
    controlPressed: "--ef-control-pressed",
    onControl: "--ef-on-control",
    danger: "--ef-danger",
    success: "--ef-success",
    warning: "--ef-warning",
    info: "--ef-info",
    focus: "--ef-focus",
    scrim: "--ef-scrim"
};

/** 字体键名到 CSS 变量的映射 */
const FONT_VARS: Record<keyof ThemeFonts, string> = {
    sans: "--font-sans",
    display: "--font-display",
    latin: "--font-latin",
    tech: "--font-tech",
    mono: "--font-mono"
};

/**
 * 数字补单位，字符串原样返回。
 * @param value 用户传的值
 * @param unit 数字对应的单位
 * @returns CSS 值
 */
function withUnit(value: string | number, unit: string): string {
    return typeof value === "number" ? `${value}${unit}` : value;
}

/**
 * 把一组语义色写进样式表对象。
 * @param target 收集 CSS 变量的对象
 * @param colors 语义色覆盖
 */
function applyColors(target: Record<string, string>, colors?: ThemeColors): void {
    if (!colors) {
        return;
    }
    for (const [key, value] of Object.entries(colors)) {
        if (value === undefined || value === null || value === "") {
            continue;
        }
        target[COLOR_VARS[key as keyof ThemeColors]] = value;
    }
}

/**
 * 主题色要覆盖的一组变量。
 * @description action 是底色，on-action 是压在它上面的字；
 * accent-ink 是用作文字/描边的强调色，亮色主题压暗一档、暗色主题保持原色。
 */
const accentStyle = computed<Record<string, string>>(() => {
    if (!props.accent) {
        return {} as Record<string, string>;
    }
    const onAccent = props.onAccent ?? readableOn(props.accent);
    const isDark = activeTheme.value === "dark";
    const inkOnLight = `color-mix(in srgb, ${props.accent} 62%, #191919)`;
    return {
        "--ef-action": props.accent,
        "--ef-action-pressed": `color-mix(in srgb, ${props.accent} 86%, #000)`,
        "--ef-on-action": onAccent,
        "--ef-accent-ink": isDark ? props.accent : inkOnLight,
        "--ef-accent-ink-inverse": isDark ? inkOnLight : props.accent
    };
});

/**
 * 最终写到容器上的行内样式。
 * @description 顺序：主题色 → 语义色（暗色再叠 darkColors）→ 字体 → 圆角 → 动效 → 任意 tokens。
 */
const themeStyle = computed<Record<string, string> | undefined>(() => {
    const style: Record<string, string> = { ...accentStyle.value };

    applyColors(style, props.colors);
    if (activeTheme.value === "dark") {
        applyColors(style, props.darkColors);
    }

    if (props.fonts) {
        for (const [key, value] of Object.entries(props.fonts)) {
            if (value) {
                style[FONT_VARS[key as keyof ThemeFonts]] = value;
            }
        }
    }

    if (props.radius) {
        if (props.radius.xs !== undefined) style["--radius-xs"] = withUnit(props.radius.xs, "px");
        if (props.radius.sm !== undefined) style["--radius-sm"] = withUnit(props.radius.sm, "px");
        if (props.radius.md !== undefined) style["--radius-md"] = withUnit(props.radius.md, "px");
    }

    if (props.motion) {
        if (props.motion.instant !== undefined) style["--duration-instant"] = withUnit(props.motion.instant, "ms");
        if (props.motion.fast !== undefined) style["--duration-fast"] = withUnit(props.motion.fast, "ms");
        if (props.motion.base !== undefined) style["--duration-base"] = withUnit(props.motion.base, "ms");
        if (props.motion.slow !== undefined) style["--duration-slow"] = withUnit(props.motion.slow, "ms");
        if (props.motion.slower !== undefined) style["--duration-slower"] = withUnit(props.motion.slower, "ms");
    }

    Object.assign(style, props.tokens);

    return Object.keys(style).length ? style : undefined;
});

// theme 传了具体值时同步到 <html>，让库外的元素也跟上
watch(
    () => props.theme,
    (value) => {
        if (!props.manageGlobalTheme || !value) {
            return;
        }
        setTheme(value === "inverse" ? resolvedTheme.value : value);
    },
    { immediate: true }
);
</script>

<template>
    <div
        class="ef-config-provider"
        :data-theme="themeAttr"
        :style="themeStyle"
    >
        <slot />
    </div>
</template>

<style scoped>
.ef-config-provider {
    color: var(--ef-ink);
    font-family: var(--font-sans);
}
</style>
