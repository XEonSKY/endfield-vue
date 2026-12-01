import EfCompletionBanner from "./EfCompletionBanner.vue";

export { default as EfCompletionBanner } from "./EfCompletionBanner.vue";
export type { CompletionBannerLevel } from "./types";

/** EfCompletionBanner 的 props 类型；由组件实例推导，避免与 SFC 内的定义漂移 */
export type CompletionBannerProps = InstanceType<typeof EfCompletionBanner>["$props"];
