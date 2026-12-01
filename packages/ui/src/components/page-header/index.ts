import EfPageHeader from "./EfPageHeader.vue";
import EfPageHeaderBack from "./EfPageHeaderBack.vue";

export { default as EfPageHeader } from "./EfPageHeader.vue";
export { default as EfPageHeaderBack } from "./EfPageHeaderBack.vue";

/** EfPageHeader 的 props 类型；由组件实例推导，避免与 SFC 内的定义漂移 */
export type PageHeaderProps = InstanceType<typeof EfPageHeader>["$props"];

/** EfPageHeaderBack 的 props 类型；由组件实例推导，避免与 SFC 内的定义漂移 */
export type PageHeaderBackProps = InstanceType<typeof EfPageHeaderBack>["$props"];
