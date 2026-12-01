import EfContextMenu from "./EfContextMenu.vue";

export { default as EfContextMenu } from "./EfContextMenu.vue";
export type { ContextMenuVariant } from "./types";

/** EfContextMenu 的 props 类型；由组件实例推导，避免与 SFC 内的定义漂移 */
export type ContextMenuProps = InstanceType<typeof EfContextMenu>["$props"];
