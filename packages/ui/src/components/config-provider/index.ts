import EfConfigProvider from "./EfConfigProvider.vue";

export { default as EfConfigProvider } from "./EfConfigProvider.vue";

/** EfConfigProvider 的 props 类型；由组件实例推导，避免与 SFC 内的定义漂移 */
export type ConfigProviderProps = InstanceType<typeof EfConfigProvider>["$props"];

export type { ThemeColors, ThemeFonts, ThemeMotion, ThemeRadius } from "./types";
