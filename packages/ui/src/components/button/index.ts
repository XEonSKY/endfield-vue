import EfButton from "./EfButton.vue";

export { default as EfButton } from "./EfButton.vue";
export type { ButtonSize, ButtonVariant } from "./types";

/** EfButton 的 props 类型；由组件实例推导，避免与 SFC 内的定义漂移 */
export type ButtonProps = InstanceType<typeof EfButton>["$props"];
