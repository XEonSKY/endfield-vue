import EfStepper from "./EfStepper.vue";

export { default as EfStepper } from "./EfStepper.vue";
export type { StepperSize } from "./types";

/** EfStepper 的 props 类型；由组件实例推导，避免与 SFC 内的定义漂移 */
export type StepperProps = InstanceType<typeof EfStepper>["$props"];
