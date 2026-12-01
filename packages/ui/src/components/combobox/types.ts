/** 三档尺寸，和输入框一致 */
export type ComboboxSize = "sm" | "md" | "lg";

/** 外框的画法，和输入框一致 */
export type ComboboxVariant = "sunken" | "outline";

/** 面板的画法：跟随主题，或固定的深色面板 */
export type ComboboxPanelVariant = "plain" | "strong";

/** 一个选项。label 是显示的文字，也是检索的对象 */
export interface ComboboxOption {
    value: string;
    label: string;
    /** 别名：检索时一并匹配，不显示。编号、缩写、旧称 */
    keywords?: readonly string[];
    disabled?: boolean;
}

/** 一组选项 */
export interface ComboboxOptionGroup {
    /** 分组的小标题 */
    label: string;
    items: readonly ComboboxOption[];
}

/** 平铺的选项，或者分组的选项 */
export type ComboboxItems = readonly ComboboxOption[] | readonly ComboboxOptionGroup[];
