import EfIconButton from "./EfIconButton.vue";

export { default as EfIconButton } from "./EfIconButton.vue";
export type { IconButtonSize, IconButtonVariant } from "./types";

/** EfIconButton 的 props 类型；由组件实例推导，避免与 SFC 内的定义漂移 */
export type IconButtonProps = InstanceType<typeof EfIconButton>["$props"];
