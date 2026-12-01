import EfTextarea from "./EfTextarea.vue";

export { default as EfTextarea } from "./EfTextarea.vue";
export type { TextareaVariant } from "./types";

/** EfTextarea 的 props 类型；由组件实例推导，避免与 SFC 内的定义漂移 */
export type TextareaProps = InstanceType<typeof EfTextarea>["$props"];
