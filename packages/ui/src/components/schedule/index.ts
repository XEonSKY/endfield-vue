import EfSchedule from "./EfSchedule.vue";
import EfScheduleItem from "./EfScheduleItem.vue";
import EfScheduleTrack from "./EfScheduleTrack.vue";

export { default as EfSchedule } from "./EfSchedule.vue";
export { default as EfScheduleItem } from "./EfScheduleItem.vue";
export { default as EfScheduleTrack } from "./EfScheduleTrack.vue";
export type { ScheduleItemVariant } from "./types";

/** EfSchedule 的 props 类型；由组件实例推导，避免与 SFC 内的定义漂移 */
export type ScheduleProps = InstanceType<typeof EfSchedule>["$props"];

/** EfScheduleItem 的 props 类型；由组件实例推导，避免与 SFC 内的定义漂移 */
export type ScheduleItemProps = InstanceType<typeof EfScheduleItem>["$props"];

/** EfScheduleTrack 的 props 类型；由组件实例推导，避免与 SFC 内的定义漂移 */
export type ScheduleTrackProps = InstanceType<typeof EfScheduleTrack>["$props"];
