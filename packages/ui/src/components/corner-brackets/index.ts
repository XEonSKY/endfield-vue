import EfCornerBrackets from "./EfCornerBrackets.vue";

export { default as EfCornerBrackets } from "./EfCornerBrackets.vue";
export type { CornerBracketsSize } from "./types";

/** EfCornerBrackets 的 props 类型；由组件实例推导，避免与 SFC 内的定义漂移 */
export type CornerBracketsProps = InstanceType<typeof EfCornerBrackets>["$props"];
