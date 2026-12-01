import EfScrollArea from "./EfScrollArea.vue";

export { default as EfScrollArea } from "./EfScrollArea.vue";
export type { ScrollAreaOrientation } from "./types";

/** EfScrollArea 的 props 类型；由组件实例推导，避免与 SFC 内的定义漂移 */
export type ScrollAreaProps = InstanceType<typeof EfScrollArea>["$props"];
