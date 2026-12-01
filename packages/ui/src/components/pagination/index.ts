import EfPagination from "./EfPagination.vue";

export { default as EfPagination } from "./EfPagination.vue";
export type { PaginationSize } from "./types";

/** EfPagination 的 props 类型；由组件实例推导，避免与 SFC 内的定义漂移 */
export type PaginationProps = InstanceType<typeof EfPagination>["$props"];
