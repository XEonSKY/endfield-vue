import EfButtonGroup from "./EfButtonGroup.vue";

export { default as EfButtonGroup } from "./EfButtonGroup.vue";
export type { ButtonGroupAlign, ButtonGroupGap, ButtonGroupOrientation } from "./types";

/** EfButtonGroup 的 props 类型；由组件实例推导，避免与 SFC 内的定义漂移 */
export type ButtonGroupProps = InstanceType<typeof EfButtonGroup>["$props"];
