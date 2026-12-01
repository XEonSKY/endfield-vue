import EfSteps from "./EfSteps.vue";
import EfStep from "./EfStep.vue";

export { default as EfSteps } from "./EfSteps.vue";
export { default as EfStep } from "./EfStep.vue";
export type { StepStatus, StepStatusLabels, StepsOrientation, StepsSize } from "./types";

/** EfSteps 的 props 类型；由组件实例推导，避免与 SFC 内的定义漂移 */
export type StepsProps = InstanceType<typeof EfSteps>["$props"];

/** EfStep 的 props 类型；由组件实例推导，避免与 SFC 内的定义漂移 */
export type StepProps = InstanceType<typeof EfStep>["$props"];
