import EfSideRail from "./EfSideRail.vue";
import EfSideRailGroup from "./EfSideRailGroup.vue";
import EfSideRailItem from "./EfSideRailItem.vue";
import EfSideRailSub from "./EfSideRailSub.vue";
import EfSideRailSubItem from "./EfSideRailSubItem.vue";

export { default as EfSideRail } from "./EfSideRail.vue";
export { default as EfSideRailGroup } from "./EfSideRailGroup.vue";
export { default as EfSideRailItem } from "./EfSideRailItem.vue";
export { default as EfSideRailSub } from "./EfSideRailSub.vue";
export { default as EfSideRailSubItem } from "./EfSideRailSubItem.vue";

/** EfSideRail 的 props 类型；由组件实例推导，避免与 SFC 内的定义漂移 */
export type SideRailProps = InstanceType<typeof EfSideRail>["$props"];

/** EfSideRailGroup 的 props 类型；由组件实例推导，避免与 SFC 内的定义漂移 */
export type SideRailGroupProps = InstanceType<typeof EfSideRailGroup>["$props"];

/** EfSideRailItem 的 props 类型；由组件实例推导，避免与 SFC 内的定义漂移 */
export type SideRailItemProps = InstanceType<typeof EfSideRailItem>["$props"];

/** EfSideRailSub 的 props 类型；由组件实例推导，避免与 SFC 内的定义漂移 */
export type SideRailSubProps = InstanceType<typeof EfSideRailSub>["$props"];

/** EfSideRailSubItem 的 props 类型；由组件实例推导，避免与 SFC 内的定义漂移 */
export type SideRailSubItemProps = InstanceType<typeof EfSideRailSubItem>["$props"];
