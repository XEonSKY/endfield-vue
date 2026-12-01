import EfDashIndicator from "./EfDashIndicator.vue";

export { default as EfDashIndicator } from "./EfDashIndicator.vue";

/** EfDashIndicator 的 props 类型；由组件实例推导，避免与 SFC 内的定义漂移 */
export type DashIndicatorProps = InstanceType<typeof EfDashIndicator>["$props"];
