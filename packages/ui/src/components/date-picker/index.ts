import EfDatePicker from "./EfDatePicker.vue";
import EfDateRangePicker from "./EfDateRangePicker.vue";

export { default as EfDatePicker } from "./EfDatePicker.vue";
export { default as EfDateRangePicker } from "./EfDateRangePicker.vue";
export type { DatePickerSize, DatePickerVariant, DateRange, WeekStartsOn } from "./types";

/** EfDatePicker 的 props 类型；由组件实例推导，避免与 SFC 内的定义漂移 */
export type DatePickerProps = InstanceType<typeof EfDatePicker>["$props"];

/** EfDateRangePicker 的 props 类型；由组件实例推导，避免与 SFC 内的定义漂移 */
export type DateRangePickerProps = InstanceType<typeof EfDateRangePicker>["$props"];
