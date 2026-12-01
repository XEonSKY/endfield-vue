import EfMediaCard from "./EfMediaCard.vue";

export { default as EfMediaCard } from "./EfMediaCard.vue";
export type { MediaCardRatio } from "./types";

/** EfMediaCard 的 props 类型；由组件实例推导，避免与 SFC 内的定义漂移 */
export type MediaCardProps = InstanceType<typeof EfMediaCard>["$props"];
