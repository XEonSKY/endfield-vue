import EfFlyoutBar from "./EfFlyoutBar.vue";
import EfFlyoutBarItem from "./EfFlyoutBarItem.vue";

export { default as EfFlyoutBar } from "./EfFlyoutBar.vue";
export { default as EfFlyoutBarItem } from "./EfFlyoutBarItem.vue";
export type { FlyoutBarSide } from "./types";

/** EfFlyoutBar 的 props 类型；由组件实例推导，避免与 SFC 内的定义漂移 */
export type FlyoutBarProps = InstanceType<typeof EfFlyoutBar>["$props"];

/** EfFlyoutBarItem 的 props 类型；由组件实例推导，避免与 SFC 内的定义漂移 */
export type FlyoutBarItemProps = InstanceType<typeof EfFlyoutBarItem>["$props"];
