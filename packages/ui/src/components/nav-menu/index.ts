import EfNavMenu from "./EfNavMenu.vue";
import EfNavMenuItem from "./EfNavMenuItem.vue";

export { default as EfNavMenu } from "./EfNavMenu.vue";
export { default as EfNavMenuItem } from "./EfNavMenuItem.vue";

/** EfNavMenu 的 props 类型；由组件实例推导，避免与 SFC 内的定义漂移 */
export type NavMenuProps = InstanceType<typeof EfNavMenu>["$props"];

/** EfNavMenuItem 的 props 类型；由组件实例推导，避免与 SFC 内的定义漂移 */
export type NavMenuItemProps = InstanceType<typeof EfNavMenuItem>["$props"];
