import EfMarquee from "./EfMarquee.vue";

export { default as EfMarquee } from "./EfMarquee.vue";

/** EfMarquee 的 props 类型；由组件实例推导，避免与 SFC 内的定义漂移 */
export type MarqueeProps = InstanceType<typeof EfMarquee>["$props"];
