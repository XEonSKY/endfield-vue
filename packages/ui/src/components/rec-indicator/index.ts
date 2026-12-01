import EfRecIndicator from "./EfRecIndicator.vue";

export { default as EfRecIndicator } from "./EfRecIndicator.vue";

/** EfRecIndicator 的 props 类型；由组件实例推导，避免与 SFC 内的定义漂移 */
export type RecIndicatorProps = InstanceType<typeof EfRecIndicator>["$props"];
