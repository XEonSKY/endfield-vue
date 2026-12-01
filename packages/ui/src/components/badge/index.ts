import EfBadge from "./EfBadge.vue";

export { default as EfBadge } from "./EfBadge.vue";
export type { BadgePosition } from "./types";

/** EfBadge 的 props 类型；由组件实例推导，避免与 SFC 内的定义漂移 */
export type BadgeProps = InstanceType<typeof EfBadge>["$props"];
