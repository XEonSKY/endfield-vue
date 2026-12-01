import EfViewfinder from "./EfViewfinder.vue";

export { default as EfViewfinder } from "./EfViewfinder.vue";
export type { ViewfinderReadouts, ViewfinderSize } from "./types";

/** EfViewfinder 的 props 类型；由组件实例推导，避免与 SFC 内的定义漂移 */
export type ViewfinderProps = InstanceType<typeof EfViewfinder>["$props"];
