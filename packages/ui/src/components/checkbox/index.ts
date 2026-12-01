import EfCheckbox from "./EfCheckbox.vue";

export { default as EfCheckbox } from "./EfCheckbox.vue";

/** EfCheckbox 的 props 类型；由组件实例推导，避免与 SFC 内的定义漂移 */
export type CheckboxProps = InstanceType<typeof EfCheckbox>["$props"];
