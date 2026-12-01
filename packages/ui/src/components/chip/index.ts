import EfFilterChip from "./EfFilterChip.vue";
import EfResourceChip from "./EfResourceChip.vue";

export { default as EfFilterChip } from "./EfFilterChip.vue";
export { default as EfResourceChip } from "./EfResourceChip.vue";
export type { ChipSize, ResourceChipSize } from "./types";

/** EfFilterChip 的 props 类型；由组件实例推导，避免与 SFC 内的定义漂移 */
export type FilterChipProps = InstanceType<typeof EfFilterChip>["$props"];

/** EfResourceChip 的 props 类型；由组件实例推导，避免与 SFC 内的定义漂移 */
export type ResourceChipProps = InstanceType<typeof EfResourceChip>["$props"];
