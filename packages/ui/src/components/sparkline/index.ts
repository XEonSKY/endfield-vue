import EfSparkline from "./EfSparkline.vue";

export { default as EfSparkline } from "./EfSparkline.vue";
export { sparklinePath } from "./path";
export type { SparklinePath } from "./path";
export type { SparklineTone, SparklineVariant } from "./types";

/** EfSparkline 的 props 类型；由组件实例推导，避免与 SFC 内的定义漂移 */
export type SparklineProps = InstanceType<typeof EfSparkline>["$props"];
