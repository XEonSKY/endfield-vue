import type { ComputedRef, InjectionKey } from "vue";

/** 标题行高：40 / 48px */
export type AccordionSize = "sm" | "md";

/** 标题的层级，按它在页面里的位置给 */
export type AccordionLevel = 2 | 3 | 4 | 5 | 6;

/** 折叠面板下发给每一节的状态 */
export interface AccordionContextValue {
    /** 标题行高 */
    size: AccordionSize;
    /** 标题层级 */
    level: AccordionLevel;
    /** 整组禁用 */
    disabled: boolean;
    /** 收起的内容是否留给页内查找 */
    searchable: boolean;
    /** 这一项开着没有 */
    isOpen: (value: string) => boolean;
    /** 开关这一项 */
    toggle: (value: string) => void;
}

/** 折叠面板上下文的注入键 */
export const ACCORDION_CONTEXT: InjectionKey<ComputedRef<AccordionContextValue>> = Symbol("ef-accordion");
