import EfAvatar from "./EfAvatar.vue";
import EfAvatarSwitcher from "./EfAvatarSwitcher.vue";
import EfAvatarSwitcherItem from "./EfAvatarSwitcherItem.vue";

export { default as EfAvatar } from "./EfAvatar.vue";
export { default as EfAvatarSwitcher } from "./EfAvatarSwitcher.vue";
export { default as EfAvatarSwitcherItem } from "./EfAvatarSwitcherItem.vue";
export type {
    AvatarSize,
    AvatarStatus,
    AvatarSwitcherContext,
    AvatarSwitcherItemRegistration,
    AvatarSwitcherOrientation
} from "./types";

/** EfAvatar 的 props 类型；由组件实例推导，避免与 SFC 内的定义漂移 */
export type AvatarProps = InstanceType<typeof EfAvatar>["$props"];

/** EfAvatarSwitcher 的 props 类型；由组件实例推导，避免与 SFC 内的定义漂移 */
export type AvatarSwitcherProps = InstanceType<typeof EfAvatarSwitcher>["$props"];

/** EfAvatarSwitcherItem 的 props 类型；由组件实例推导，避免与 SFC 内的定义漂移 */
export type AvatarSwitcherItemProps = InstanceType<typeof EfAvatarSwitcherItem>["$props"];
