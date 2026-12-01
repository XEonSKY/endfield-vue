import { computed, inject } from "vue";
import type { FieldContext, FieldControlProps, FieldControlState } from "./types";
import { FIELD_CONTEXT } from "./types";

/**
 * 读取所在 Field 的关联信息。
 * @description 不在 Field 里时返回 null，控件照常独立工作。
 * @returns Field 上下文或 null
 */
export function useFieldContext(): FieldContext | null {
    return inject(FIELD_CONTEXT, null);
}

/**
 * 把 Field 的 id、说明文字、错误态、禁用、必填并进控件自己的属性。
 * @description 控件上显式传的值优先；自定义控件通过它接入 Field。
 * @param get 返回控件自身属性的取值函数（参数用函数是为了保持响应性）
 * @returns 合并后的一组计算属性，直接绑到原生控件上
 */
export function useFieldControl(get: () => FieldControlProps): FieldControlState {
    const field = useFieldContext();

    const id = computed(() => get().id ?? field?.controlId.value);

    const describedBy = computed(() => {
        const own = get()["aria-describedby"];
        const merged = [own, field?.describedBy.value].filter(Boolean).join(" ");
        return merged || undefined;
    });

    return {
        id,
        disabled: computed(() => get().disabled ?? field?.disabled.value ?? false),
        required: computed(() => get().required ?? field?.required.value ?? false),
        invalid: computed(() => get().invalid ?? field?.invalid.value ?? false),
        describedBy
    };
}
