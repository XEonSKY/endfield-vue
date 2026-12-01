import EfLoader from "./EfLoader.vue";

export { default as EfLoader } from "./EfLoader.vue";

/** EfLoader 的 props 类型；由组件实例推导，避免与 SFC 内的定义漂移 */
export type LoaderProps = InstanceType<typeof EfLoader>["$props"];
