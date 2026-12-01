import EfDrawer from "./EfDrawer.vue";

export { default as EfDrawer } from "./EfDrawer.vue";
export type { DrawerSide, DrawerSize } from "./types";

/** EfDrawer 的 props 类型；由组件实例推导，避免与 SFC 内的定义漂移 */
export type DrawerProps = InstanceType<typeof EfDrawer>["$props"];
