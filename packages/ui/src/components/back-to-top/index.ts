import EfBackToTop from "./EfBackToTop.vue";

export { default as EfBackToTop } from "./EfBackToTop.vue";
export type { BackToTopSize } from "./types";

/** EfBackToTop 的 props 类型；由组件实例推导，避免与 SFC 内的定义漂移 */
export type BackToTopProps = InstanceType<typeof EfBackToTop>["$props"];
