import { computed, ref } from "vue";

/** 实际生效的主题 */
export type Theme = "light" | "dark";

/** 用户的选择，可以是跟随系统 */
export type ThemePreference = Theme | "system";

const STORAGE_KEY = "ef-theme";
const DARK_QUERY = "(prefers-color-scheme: dark)";
const REDUCE_QUERY = "(prefers-reduced-motion: reduce)";

const preference = ref<ThemePreference>("light");
const systemDark = ref(false);
let initialized = false;
let media: MediaQueryList | null = null;

function isPreference(value: unknown): value is ThemePreference {
    return value === "light" || value === "dark" || value === "system";
}

function resolve(theme: ThemePreference): Theme {
    if (theme !== "system") {
        return theme;
    }
    return systemDark.value ? "dark" : "light";
}

/** 取值顺序：上次保存的选择 → <html data-theme> 现有的值 → 亮色 */
function readPreference(): ThemePreference {
    try {
        const stored = window.localStorage.getItem(STORAGE_KEY);
        if (isPreference(stored)) {
            return stored;
        }
    } catch {
        // 存储不可用（隐私模式等）时退回到下面的来源
    }
    return document.documentElement.dataset.theme === "dark" ? "dark" : "light";
}

function apply(theme: ThemePreference) {
    const element = document.documentElement;
    const next = resolve(theme);
    const commit = () => {
        element.dataset.theme = next;
        preference.value = theme;
    };
    if (
        element.dataset.theme === next ||
        typeof document.startViewTransition !== "function" ||
        window.matchMedia?.(REDUCE_QUERY).matches
    ) {
        commit();
        return;
    }
    element.dataset.themeSwitching = "";
    const transition = document.startViewTransition(commit);
    const done = () => {
        delete element.dataset.themeSwitching;
    };
    transition.finished.then(done, done);
    transition.ready.catch(() => {});
}

/**
 * 读写 <html data-theme>。
 * @description 返回用户选择、实际生效的主题与切换方法；切换会记到 localStorage，
 * 支持视图过渡的浏览器里整页交叉淡化一次。
 */
export function useTheme() {
    if (!initialized && typeof window !== "undefined") {
        initialized = true;
        media = window.matchMedia?.(DARK_QUERY) ?? null;
        systemDark.value = media?.matches ?? false;
        media?.addEventListener("change", (event) => {
            systemDark.value = event.matches;
            if (preference.value === "system") {
                apply("system");
            }
        });
        preference.value = readPreference();
        document.documentElement.dataset.theme = resolve(preference.value);
    }

    const resolvedTheme = computed<Theme>(() => resolve(preference.value));

    const setTheme = (theme: ThemePreference) => {
        try {
            window.localStorage.setItem(STORAGE_KEY, theme);
        } catch {
            // 存不下来也照常切换，只是刷新后不保留
        }
        apply(theme);
    };

    /** 在亮暗之间切换，并把选择固定下来 */
    const toggleTheme = () => {
        setTheme(resolvedTheme.value === "dark" ? "light" : "dark");
    };

    return {
        theme: preference,
        resolvedTheme,
        setTheme,
        toggleTheme
    };
}
