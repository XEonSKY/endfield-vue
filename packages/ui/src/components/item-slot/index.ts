import EfItemGrid from "./EfItemGrid.vue";
import EfItemSlot from "./EfItemSlot.vue";

export { default as EfItemGrid } from "./EfItemGrid.vue";
export { default as EfItemSlot } from "./EfItemSlot.vue";
export type { ItemSlotRarity, ItemSlotRatio } from "./types";

/** EfItemGrid 的 props 类型；由组件实例推导，避免与 SFC 内的定义漂移 */
export type ItemGridProps = InstanceType<typeof EfItemGrid>["$props"];

/** EfItemSlot 的 props 类型；由组件实例推导，避免与 SFC 内的定义漂移 */
export type ItemSlotProps = InstanceType<typeof EfItemSlot>["$props"];
