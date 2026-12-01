import EfHazardStripe from "./EfHazardStripe.vue";

export { default as EfHazardStripe } from "./EfHazardStripe.vue";
export type { HazardStripeSize } from "./types";

/** EfHazardStripe 的 props 类型；由组件实例推导，避免与 SFC 内的定义漂移 */
export type HazardStripeProps = InstanceType<typeof EfHazardStripe>["$props"];
