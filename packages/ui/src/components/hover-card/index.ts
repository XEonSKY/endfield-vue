import EfHoverCard from "./EfHoverCard.vue";

export { default as EfHoverCard } from "./EfHoverCard.vue";
export type { HoverCardAlign, HoverCardSide } from "./types";

/** EfHoverCard 的 props 类型；由组件实例推导，避免与 SFC 内的定义漂移 */
export type HoverCardProps = InstanceType<typeof EfHoverCard>["$props"];
