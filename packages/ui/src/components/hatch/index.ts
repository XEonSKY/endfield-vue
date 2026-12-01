import EfHatch from "./EfHatch.vue";

export { default as EfHatch } from "./EfHatch.vue";
export type { HatchDensity } from "./types";

/** EfHatch 的 props 类型；由组件实例推导，避免与 SFC 内的定义漂移 */
export type HatchProps = InstanceType<typeof EfHatch>["$props"];
