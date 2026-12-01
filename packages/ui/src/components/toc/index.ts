import EfToc from "./EfToc.vue";
import EfTocItem from "./EfTocItem.vue";

export { default as EfToc } from "./EfToc.vue";
export { default as EfTocItem } from "./EfTocItem.vue";
export type { TocContext, TocLevel } from "./types";

/** EfToc 的 props 类型；由组件实例推导，避免与 SFC 内的定义漂移 */
export type TocProps = InstanceType<typeof EfToc>["$props"];

/** EfTocItem 的 props 类型；由组件实例推导，避免与 SFC 内的定义漂移 */
export type TocItemProps = InstanceType<typeof EfTocItem>["$props"];
