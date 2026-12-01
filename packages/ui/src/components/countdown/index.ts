import EfCountdown from "./EfCountdown.vue";

export { default as EfCountdown } from "./EfCountdown.vue";
export type { CountdownSize, CountdownState } from "./types";

/** EfCountdown 的 props 类型；由组件实例推导，避免与 SFC 内的定义漂移 */
export type CountdownProps = InstanceType<typeof EfCountdown>["$props"];
