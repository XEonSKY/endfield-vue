import EfField from "./EfField.vue";

export { default as EfField } from "./EfField.vue";
export { useFieldContext, useFieldControl } from "./context";
export type { FieldContext, FieldControlProps, FieldControlState } from "./types";

/** EfField 的 props 类型；由组件实例推导，避免与 SFC 内的定义漂移 */
export type FieldProps = InstanceType<typeof EfField>["$props"];
