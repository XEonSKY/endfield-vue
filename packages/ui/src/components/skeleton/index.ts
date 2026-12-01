import EfSkeleton from "./EfSkeleton.vue";

export { default as EfSkeleton } from "./EfSkeleton.vue";
export type { SkeletonVariant } from "./types";

/** EfSkeleton 的 props 类型；由组件实例推导，避免与 SFC 内的定义漂移 */
export type SkeletonProps = InstanceType<typeof EfSkeleton>["$props"];
