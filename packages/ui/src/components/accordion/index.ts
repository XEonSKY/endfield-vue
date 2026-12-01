import EfAccordion from "./EfAccordion.vue";
import EfAccordionItem from "./EfAccordionItem.vue";

export { default as EfAccordion } from "./EfAccordion.vue";
export { default as EfAccordionItem } from "./EfAccordionItem.vue";
export type { AccordionLevel, AccordionSize } from "./context";

/** EfAccordion 的 props 类型；由组件实例推导，避免与 SFC 内的定义漂移 */
export type AccordionProps = InstanceType<typeof EfAccordion>["$props"];

/** EfAccordionItem 的 props 类型；由组件实例推导，避免与 SFC 内的定义漂移 */
export type AccordionItemProps = InstanceType<typeof EfAccordionItem>["$props"];
