import EfSegmentedControl from "./EfSegmentedControl.vue";
import EfSegment from "./EfSegment.vue";

export { default as EfSegmentedControl } from "./EfSegmentedControl.vue";
export { default as EfSegment } from "./EfSegment.vue";
export type { SegmentedContext, SegmentedControlSize, SegmentedControlVariant } from "./types";

/** EfSegmentedControl 的 props 类型；由组件实例推导，避免与 SFC 内的定义漂移 */
export type SegmentedControlProps = InstanceType<typeof EfSegmentedControl>["$props"];

/** EfSegment 的 props 类型；由组件实例推导，避免与 SFC 内的定义漂移 */
export type SegmentProps = InstanceType<typeof EfSegment>["$props"];
