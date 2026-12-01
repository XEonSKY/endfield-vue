import EfNavAction from "./EfNavAction.vue";

export { default as EfNavAction } from "./EfNavAction.vue";
export type { NavActionLayout } from "./types";

/** EfNavAction 的 props 类型；由组件实例推导，避免与 SFC 内的定义漂移 */
export type NavActionProps = InstanceType<typeof EfNavAction>["$props"];
