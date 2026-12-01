import EfInput from "./EfInput.vue";

export { default as EfInput } from "./EfInput.vue";
export type { InputSize, InputVariant } from "./types";

/** EfInput 的 props 类型；由组件实例推导，避免与 SFC 内的定义漂移 */
export type InputProps = InstanceType<typeof EfInput>["$props"];
