import EfAlert from "./EfAlert.vue";

export { default as EfAlert } from "./EfAlert.vue";
export type { AlertTone } from "./types";

/** EfAlert 的 props 类型；由组件实例推导，避免与 SFC 内的定义漂移 */
export type AlertProps = InstanceType<typeof EfAlert>["$props"];
