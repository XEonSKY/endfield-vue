import EfGhostText from "./EfGhostText.vue";

export { default as EfGhostText } from "./EfGhostText.vue";
export type { GhostTextVariant } from "./types";

/** EfGhostText 的 props 类型；由组件实例推导，避免与 SFC 内的定义漂移 */
export type GhostTextProps = InstanceType<typeof EfGhostText>["$props"];
