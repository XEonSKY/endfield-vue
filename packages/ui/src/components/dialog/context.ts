import type { InjectionKey } from "vue";

/** 弹窗向下提供的关闭能力，EfDialogClose 用它包住"点了就关"的按钮 */
export interface DialogContext {
    /** 关闭弹窗 */
    close: () => void;
}

export const DIALOG_KEY: InjectionKey<DialogContext> = Symbol("ef-dialog");
