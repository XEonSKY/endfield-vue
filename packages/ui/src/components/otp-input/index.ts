import EfOtpInput from "./EfOtpInput.vue";

export { default as EfOtpInput } from "./EfOtpInput.vue";
export type { OtpInputSize, OtpInputType, OtpInputVariant, OtpSlotLabel } from "./types";

/** EfOtpInput 的 props 类型；由组件实例推导，避免与 SFC 内的定义漂移 */
export type OtpInputProps = InstanceType<typeof EfOtpInput>["$props"];
