import EfEmptyState from "./EfEmptyState.vue";

export { default as EfEmptyState } from "./EfEmptyState.vue";
export type { EmptyStateLevel } from "./types";

/** EfEmptyState 的 props 类型；由组件实例推导，避免与 SFC 内的定义漂移 */
export type EmptyStateProps = InstanceType<typeof EfEmptyState>["$props"];
