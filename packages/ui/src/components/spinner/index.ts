import EfSpinner from "./EfSpinner.vue";

export { default as EfSpinner } from "./EfSpinner.vue";
export type { SpinnerSize } from "./types";

/** EfSpinner 的 props 类型；由组件实例推导，避免与 SFC 内的定义漂移 */
export type SpinnerProps = InstanceType<typeof EfSpinner>["$props"];
