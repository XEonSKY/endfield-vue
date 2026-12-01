import type { ComputedRef, InjectionKey, Ref } from "vue";

/** 三档尺寸，和输入框一致 */
export type SelectSize = "sm" | "md" | "lg";

/** 触发器外框的画法，和输入框一致 */
export type SelectVariant = "sunken" | "outline";

/** 面板的画法：跟随主题，或固定的深色面板 */
export type SelectPanelVariant = "plain" | "strong";

/** 一个选项。label 同时也用于触发器的显示 */
export interface SelectOption {
    value: string;
    label: string;
    disabled?: boolean;
}

/** 子元素登记到父组件的信息：键盘导航要知道它能不能选 */
export interface SelectRegistration {
    value: string;
    isDisabled: () => boolean;
}

/** 下拉选择向下提供的能力：选中态、键盘位置、面板画法 */
export interface SelectContext {
    multiple: ComputedRef<boolean>;
    panelVariant: ComputedRef<SelectPanelVariant>;
    activeValue: Ref<string | null>;
    optionId: (value: string) => string;
    isSelected: (value: string) => boolean;
    select: (value: string) => void;
    hover: (value: string) => void;
    register: (entry: SelectRegistration) => void;
    unregister: (value: string) => void;
}

/** 注入键：EfSelectItem / EfSelectGroup 靠它找到所在的下拉 */
export const SELECT_CONTEXT: InjectionKey<SelectContext> = Symbol("ef-select");
