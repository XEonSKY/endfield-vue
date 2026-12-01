import EfCalendar from "./EfCalendar.vue";

export { default as EfCalendar } from "./EfCalendar.vue";
export type { CalendarValue, DateRange, WeekStartsOn } from "./types";

/** EfCalendar 的 props 类型；由组件实例推导，避免与 SFC 内的定义漂移 */
export type CalendarProps = InstanceType<typeof EfCalendar>["$props"];
