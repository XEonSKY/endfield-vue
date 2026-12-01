import type { InjectionKey } from "vue";

/** 气泡卡片向下提供的关闭能力，EfPopoverClose 用它包住"点了就关"的按钮 */
export interface PopoverContext {
    /** 关闭面板 */
    close: () => void;
}

export const POPOVER_KEY: InjectionKey<PopoverContext> = Symbol("ef-popover");
