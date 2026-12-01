import EfRollingNumber from "./EfRollingNumber.vue";

export { default as EfRollingNumber } from "./EfRollingNumber.vue";

/** EfRollingNumber 的 props 类型；由组件实例推导，避免与 SFC 内的定义漂移 */
export type RollingNumberProps = InstanceType<typeof EfRollingNumber>["$props"];
