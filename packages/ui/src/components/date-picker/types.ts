import type { DateRange, WeekStartsOn } from "../calendar/types";

/** 三档尺寸，和输入框一致 */
export type DatePickerSize = "sm" | "md" | "lg";

/** 外框的画法，和输入框一致 */
export type DatePickerVariant = "sunken" | "outline";

/** 日期选择与日期范围共用的属性 */
export interface DateFieldSharedProps {
    /** 外框的画法，和输入框相同 */
    variant?: DatePickerVariant;
    /** 32 / 40 / 56px 高 */
    size?: DatePickerSize;
    /** 错误态：底边线变红，右侧出现菱形图标 */
    invalid?: boolean;
    disabled?: boolean;
    /** 必填：面板里没有"清除" */
    required?: boolean;
    /** 面板是否展开，受控 */
    open?: boolean;
    /** 非受控时的初始展开状态 */
    defaultOpen?: boolean;
    /** 面板的可访问名称 */
    panelLabel?: string;
    /** 能选的最早一天 */
    min?: string;
    /** 能选的最晚一天 */
    max?: string;
    /** 返回真的日子不可选 */
    isDateDisabled?: (date: string) => boolean;
    /** 一周从哪天开始：1 是星期一，0 是星期日 */
    weekStartsOn?: WeekStartsOn;
    /** 月份标题、星期、读屏名称按它走 */
    locale?: string;
    /** 哪一天算"今天" */
    today?: string;
    id?: string;
}

export type { DateRange, WeekStartsOn };
