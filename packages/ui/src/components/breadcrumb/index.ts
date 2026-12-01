import EfBreadcrumb from "./EfBreadcrumb.vue";
import EfBreadcrumbItem from "./EfBreadcrumbItem.vue";

export { default as EfBreadcrumb } from "./EfBreadcrumb.vue";
export { default as EfBreadcrumbItem } from "./EfBreadcrumbItem.vue";

/** EfBreadcrumb 的 props 类型；由组件实例推导，避免与 SFC 内的定义漂移 */
export type BreadcrumbProps = InstanceType<typeof EfBreadcrumb>["$props"];

/** EfBreadcrumbItem 的 props 类型；由组件实例推导，避免与 SFC 内的定义漂移 */
export type BreadcrumbItemProps = InstanceType<typeof EfBreadcrumbItem>["$props"];
