import EfRadio from "./EfRadio.vue";
import EfRadioGroup from "./EfRadioGroup.vue";

export { default as EfRadio } from "./EfRadio.vue";
export { default as EfRadioGroup } from "./EfRadioGroup.vue";
export { RADIO_GROUP } from "./types";
export type { RadioGroupContext, RadioGroupOrientation } from "./types";

/** EfRadio 的 props 类型；由组件实例推导，避免与 SFC 内的定义漂移 */
export type RadioProps = InstanceType<typeof EfRadio>["$props"];

/** EfRadioGroup 的 props 类型；由组件实例推导，避免与 SFC 内的定义漂移 */
export type RadioGroupProps = InstanceType<typeof EfRadioGroup>["$props"];
