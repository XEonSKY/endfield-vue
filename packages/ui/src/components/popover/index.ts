import EfPopover from "./EfPopover.vue";
import EfPopoverClose from "./EfPopoverClose.vue";

export { default as EfPopover } from "./EfPopover.vue";
export { default as EfPopoverClose } from "./EfPopoverClose.vue";
export type { PopoverContext } from "./context";
export type { PopoverAlign, PopoverSide } from "./types";

/** EfPopover 的 props 类型；由组件实例推导，避免与 SFC 内的定义漂移 */
export type PopoverProps = InstanceType<typeof EfPopover>["$props"];

/** EfPopoverClose 的 props 类型；由组件实例推导，避免与 SFC 内的定义漂移 */
export type PopoverCloseProps = InstanceType<typeof EfPopoverClose>["$props"];
