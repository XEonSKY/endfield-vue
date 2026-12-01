import EfTag from "./EfTag.vue";
import EfTagPair from "./EfTagPair.vue";

export { default as EfTag } from "./EfTag.vue";
export { default as EfTagPair } from "./EfTagPair.vue";
export type { TagSize, TagVariant } from "./types";

/** EfTag 的 props 类型；由组件实例推导，避免与 SFC 内的定义漂移 */
export type TagProps = InstanceType<typeof EfTag>["$props"];

/** EfTagPair 的 props 类型；由组件实例推导，避免与 SFC 内的定义漂移 */
export type TagPairProps = InstanceType<typeof EfTagPair>["$props"];
