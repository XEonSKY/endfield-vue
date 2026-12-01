import EfScrollHint from "./EfScrollHint.vue";

export { default as EfScrollHint } from "./EfScrollHint.vue";
export type { ScrollHintVariant } from "./types";

/** EfScrollHint 的 props 类型；由组件实例推导，避免与 SFC 内的定义漂移 */
export type ScrollHintProps = InstanceType<typeof EfScrollHint>["$props"];
