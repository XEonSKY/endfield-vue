import EfProgress from "./EfProgress.vue";
import EfProgressRing from "./EfProgressRing.vue";

export { default as EfProgress } from "./EfProgress.vue";
export { default as EfProgressRing } from "./EfProgressRing.vue";
export type { ProgressSize } from "./types";

/** EfProgress 的 props 类型；由组件实例推导，避免与 SFC 内的定义漂移 */
export type ProgressProps = InstanceType<typeof EfProgress>["$props"];

/** EfProgressRing 的 props 类型；由组件实例推导，避免与 SFC 内的定义漂移 */
export type ProgressRingProps = InstanceType<typeof EfProgressRing>["$props"];
