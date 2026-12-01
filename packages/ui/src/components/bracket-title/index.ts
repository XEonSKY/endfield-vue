import EfBracketTitle from "./EfBracketTitle.vue";

export { default as EfBracketTitle } from "./EfBracketTitle.vue";
export type { BracketTitleLevel } from "./types";

/** EfBracketTitle 的 props 类型；由组件实例推导，避免与 SFC 内的定义漂移 */
export type BracketTitleProps = InstanceType<typeof EfBracketTitle>["$props"];
