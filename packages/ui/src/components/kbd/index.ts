import EfKbd from "./EfKbd.vue";

export { default as EfKbd } from "./EfKbd.vue";
export type { KbdSize } from "./types";

/** EfKbd 的 props 类型；由组件实例推导，避免与 SFC 内的定义漂移 */
export type KbdProps = InstanceType<typeof EfKbd>["$props"];
