import EfSectionTitle from "./EfSectionTitle.vue";

export { default as EfSectionTitle } from "./EfSectionTitle.vue";
export type { SectionTitleLevel, SectionTitleTone, SectionTitleVariant } from "./types";

/** EfSectionTitle 的 props 类型；由组件实例推导，避免与 SFC 内的定义漂移 */
export type SectionTitleProps = InstanceType<typeof EfSectionTitle>["$props"];
