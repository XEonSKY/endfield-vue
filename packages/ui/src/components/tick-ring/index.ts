import EfTickRing from "./EfTickRing.vue";

export { default as EfTickRing } from "./EfTickRing.vue";

/** EfTickRing 的 props 类型；由组件实例推导，避免与 SFC 内的定义漂移 */
export type TickRingProps = InstanceType<typeof EfTickRing>["$props"];
