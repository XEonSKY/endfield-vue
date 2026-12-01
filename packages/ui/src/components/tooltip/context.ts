import type { InjectionKey } from "vue";

/** 一组相邻文字提示共享的延迟策略 */
export interface TooltipProviderContext {
    /** 统一延迟，毫秒 */
    delay: () => number;
    /** 是否落在"刚有一个提示消失"的免延迟窗口里 */
    isWarm: () => boolean;
    /** 记下一次消失，让旁边的提示不用再等 */
    warm: () => void;
}

export const TOOLTIP_PROVIDER_KEY: InjectionKey<TooltipProviderContext> = Symbol("ef-tooltip-provider");
