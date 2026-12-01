import EfDropdownMenu from "./EfDropdownMenu.vue";
import EfDropdownMenuItem from "./EfDropdownMenuItem.vue";
import EfDropdownMenuGroup from "./EfDropdownMenuGroup.vue";
import EfDropdownMenuSeparator from "./EfDropdownMenuSeparator.vue";
import EfDropdownMenuCheckboxItem from "./EfDropdownMenuCheckboxItem.vue";
import EfDropdownMenuRadioGroup from "./EfDropdownMenuRadioGroup.vue";
import EfDropdownMenuRadioItem from "./EfDropdownMenuRadioItem.vue";
import EfDropdownMenuSub from "./EfDropdownMenuSub.vue";

export { default as EfDropdownMenu } from "./EfDropdownMenu.vue";
export { default as EfDropdownMenuItem } from "./EfDropdownMenuItem.vue";
export { default as EfDropdownMenuGroup } from "./EfDropdownMenuGroup.vue";
export { default as EfDropdownMenuSeparator } from "./EfDropdownMenuSeparator.vue";
export { default as EfDropdownMenuCheckboxItem } from "./EfDropdownMenuCheckboxItem.vue";
export { default as EfDropdownMenuRadioGroup } from "./EfDropdownMenuRadioGroup.vue";
export { default as EfDropdownMenuRadioItem } from "./EfDropdownMenuRadioItem.vue";
export { default as EfDropdownMenuSub } from "./EfDropdownMenuSub.vue";
export type {
    DropdownMenuAlign,
    DropdownMenuItemTone,
    DropdownMenuSide,
    DropdownMenuVariant,
    MenuContext,
    MenuVariant,
    MenuRadioGroupContext
} from "./menu";

/** EfDropdownMenu 的 props 类型；由组件实例推导，避免与 SFC 内的定义漂移 */
export type DropdownMenuProps = InstanceType<typeof EfDropdownMenu>["$props"];

/** EfDropdownMenuItem 的 props 类型；由组件实例推导，避免与 SFC 内的定义漂移 */
export type DropdownMenuItemProps = InstanceType<typeof EfDropdownMenuItem>["$props"];

/** EfDropdownMenuGroup 的 props 类型；由组件实例推导，避免与 SFC 内的定义漂移 */
export type DropdownMenuGroupProps = InstanceType<typeof EfDropdownMenuGroup>["$props"];

/** EfDropdownMenuSeparator 的 props 类型；由组件实例推导，避免与 SFC 内的定义漂移 */
export type DropdownMenuSeparatorProps = InstanceType<typeof EfDropdownMenuSeparator>["$props"];

/** EfDropdownMenuCheckboxItem 的 props 类型；由组件实例推导，避免与 SFC 内的定义漂移 */
export type DropdownMenuCheckboxItemProps = InstanceType<typeof EfDropdownMenuCheckboxItem>["$props"];

/** EfDropdownMenuRadioGroup 的 props 类型；由组件实例推导，避免与 SFC 内的定义漂移 */
export type DropdownMenuRadioGroupProps = InstanceType<typeof EfDropdownMenuRadioGroup>["$props"];

/** EfDropdownMenuRadioItem 的 props 类型；由组件实例推导，避免与 SFC 内的定义漂移 */
export type DropdownMenuRadioItemProps = InstanceType<typeof EfDropdownMenuRadioItem>["$props"];

/** EfDropdownMenuSub 的 props 类型；由组件实例推导，避免与 SFC 内的定义漂移 */
export type DropdownMenuSubProps = InstanceType<typeof EfDropdownMenuSub>["$props"];
