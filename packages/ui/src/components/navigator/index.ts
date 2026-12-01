import EfNavigator from "./EfNavigator.vue";

export { default as EfNavigator } from "./EfNavigator.vue";
export type { NavigatorSize } from "./types";

/** EfNavigator 的 props 类型；由组件实例推导，避免与 SFC 内的定义漂移 */
export type NavigatorProps = InstanceType<typeof EfNavigator>["$props"];
