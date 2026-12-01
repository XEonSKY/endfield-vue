import EfDialog from "./EfDialog.vue";
import EfDialogClose from "./EfDialogClose.vue";

export { default as EfDialog } from "./EfDialog.vue";
export { default as EfDialogClose } from "./EfDialogClose.vue";
export type { DialogContext } from "./context";
export type { DialogSize } from "./types";

/** EfDialog 的 props 类型；由组件实例推导，避免与 SFC 内的定义漂移 */
export type DialogProps = InstanceType<typeof EfDialog>["$props"];

/** EfDialogClose 的 props 类型；由组件实例推导，避免与 SFC 内的定义漂移 */
export type DialogCloseProps = InstanceType<typeof EfDialogClose>["$props"];
