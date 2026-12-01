import EfTagInput from "./EfTagInput.vue";

export { default as EfTagInput } from "./EfTagInput.vue";
export type { TagInputLabels, TagInputRejectReason, TagInputSize, TagInputVariant } from "./types";

/** EfTagInput 的 props 类型；由组件实例推导，避免与 SFC 内的定义漂移 */
export type TagInputProps = InstanceType<typeof EfTagInput>["$props"];
