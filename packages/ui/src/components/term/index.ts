import EfTerm from "./EfTerm.vue";

export { default as EfTerm } from "./EfTerm.vue";
export type { TermTone } from "./types";

/** EfTerm 的 props 类型；由组件实例推导，避免与 SFC 内的定义漂移 */
export type TermProps = InstanceType<typeof EfTerm>["$props"];
