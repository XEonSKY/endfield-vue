import EfTimeline from "./EfTimeline.vue";
import EfTimelineItem from "./EfTimelineItem.vue";

export { default as EfTimeline } from "./EfTimeline.vue";
export { default as EfTimelineItem } from "./EfTimelineItem.vue";
export type { TimelineStatus } from "./types";

/** EfTimeline 的 props 类型；由组件实例推导，避免与 SFC 内的定义漂移 */
export type TimelineProps = InstanceType<typeof EfTimeline>["$props"];

/** EfTimelineItem 的 props 类型；由组件实例推导，避免与 SFC 内的定义漂移 */
export type TimelineItemProps = InstanceType<typeof EfTimelineItem>["$props"];
