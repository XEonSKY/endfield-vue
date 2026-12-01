import type { ComputedRef, InjectionKey } from "vue";

/** Field 向下提供、供内部控件读取的关联信息 */
export interface FieldContext {
    /** 单个控件的 id；`group` 字段里有多个控件，不提供 */
    controlId: ComputedRef<string | undefined>;
    /** 标签元素的 id，成组控件用它作可访问名称 */
    labelId: string;
    /** 帮助与错误文字拼成的 aria-describedby */
    describedBy: ComputedRef<string | undefined>;
    /** 有错误说明时为真 */
    invalid: ComputedRef<boolean>;
    disabled: ComputedRef<boolean>;
    required: ComputedRef<boolean>;
    /** 字段里是一组控件（渲染成 fieldset + legend） */
    group: boolean;
}

/** 控件自己的关联属性；显式传的值优先于 Field */
export interface FieldControlProps {
    id?: string;
    disabled?: boolean;
    required?: boolean;
    invalid?: boolean;
    "aria-describedby"?: string;
}

/** 合并 Field 之后最终落在控件上的关联状态 */
export interface FieldControlState {
    id: ComputedRef<string | undefined>;
    disabled: ComputedRef<boolean>;
    required: ComputedRef<boolean>;
    invalid: ComputedRef<boolean>;
    describedBy: ComputedRef<string | undefined>;
}

/** 注入键：用 Symbol 避免与其他库的 provide 撞名 */
export const FIELD_CONTEXT: InjectionKey<FieldContext> = Symbol("ef-field");
