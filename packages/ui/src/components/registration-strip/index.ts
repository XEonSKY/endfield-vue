import EfRegistrationStrip from "./EfRegistrationStrip.vue";

export { default as EfRegistrationStrip } from "./EfRegistrationStrip.vue";
export type { RegistrationStripOrientation } from "./types";

/** EfRegistrationStrip 的 props 类型；由组件实例推导，避免与 SFC 内的定义漂移 */
export type RegistrationStripProps = InstanceType<typeof EfRegistrationStrip>["$props"];
