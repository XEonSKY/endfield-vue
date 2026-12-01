import EfTopBar from "./EfTopBar.vue";

export { default as EfTopBar } from "./EfTopBar.vue";

/** EfTopBar 的 props 类型；由组件实例推导，避免与 SFC 内的定义漂移 */
export type TopBarProps = InstanceType<typeof EfTopBar>["$props"];
