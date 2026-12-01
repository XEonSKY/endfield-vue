import EfSwitch from "./EfSwitch.vue";

export { default as EfSwitch } from "./EfSwitch.vue";

/** EfSwitch 的 props 类型；由组件实例推导，避免与 SFC 内的定义漂移 */
export type SwitchProps = InstanceType<typeof EfSwitch>["$props"];
