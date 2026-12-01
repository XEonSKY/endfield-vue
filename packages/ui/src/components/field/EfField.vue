<script setup lang="ts">
import { computed, provide, useId, useSlots } from "vue";
import { StatusDanger } from "../../icons";
import { FIELD_CONTEXT, type FieldContext } from "./types";

/**
 * 表单字段：标签在上、控件在下，下面是帮助与错误文字。
 * @description 对应 endfield-ui 的 Field。标签、说明与控件的关联自动完成：
 * 单个控件用 label[for] + aria-describedby；一组控件用 fieldset + legend。
 * 通过 provide 把 id、错误态、禁用、必填交给内部表单控件，它们不必重复声明。
 */
defineOptions({ inheritAttrs: false });

const props = withDefaults(defineProps<{
    /** 标签文字，不要用占位文字代替它 */
    label?: string;
    /** 帮助文字，在控件下方 */
    help?: string;
    /** 错误说明：写"哪里不对、怎么改"。有值即为错误态 */
    error?: string;
    /** 必填：标签后加一个小菱形，并交给里面的控件 */
    required?: boolean;
    /** 禁用：标签变浅，并交给里面的控件 */
    disabled?: boolean;
    /** 里面是一组控件而不是单个输入框时打开：渲染成 fieldset + legend */
    group?: boolean;
    /** 单个控件的 id，缺省自动生成 */
    controlId?: string;
}>(), {
    label: undefined,
    help: undefined,
    error: undefined,
    required: false,
    disabled: false,
    group: false,
    controlId: undefined
});

const slots = useSlots();

const baseId = useId();
const labelId = `${baseId}-label`;
const helpId = `${baseId}-help`;
const errorId = `${baseId}-error`;
const controlId = computed<string>(() => props.controlId ?? `${baseId}-control`);

/** 与上游一致：undefined / null / false 都不算错误（false 只是调用方图省事） */
const hasError = computed(() => Boolean(slots.error)
    || (props.error !== undefined && props.error !== null));
const hasHelp = computed(() => Boolean(slots.help)
    || (props.help !== undefined && props.help !== null));

/** 错误说明撤掉后容器会收起，收的过程中还要有字可画，所以留一份最后的值 */
const lastError = computed(() => props.error ?? "");

const describedBy = computed<string | undefined>(() => {
    const ids = [hasError.value ? errorId : undefined, hasHelp.value ? helpId : undefined];
    return ids.filter(Boolean).join(" ") || undefined;
});

const context: FieldContext = {
    controlId: computed(() => (props.group ? undefined : controlId.value)),
    labelId,
    describedBy,
    invalid: hasError,
    disabled: computed(() => props.disabled),
    required: computed(() => props.required),
    group: props.group
};

provide(FIELD_CONTEXT, context);
</script>

<template>
    <fieldset
        v-if="group"
        v-bind="$attrs"
        class="ef-field ef-field--group"
        :disabled="disabled"
        :aria-describedby="describedBy"
        :data-invalid="hasError ? '' : undefined"
        :data-disabled="disabled ? '' : undefined"
    >
        <legend
            :id="labelId"
            class="ef-field__label"
        >
            <slot name="label">
                {{ label }}
            </slot>
            <span
                v-if="required"
                class="ef-field__required"
                aria-hidden="true"
                data-required=""
            />
        </legend>
        <div class="ef-field__body">
            <slot />
        </div>
        <div
            class="ef-field__collapse"
            :class="{ 'is-open': hasError }"
            :aria-hidden="hasError ? undefined : 'true'"
        >
            <div class="ef-field__collapse-inner">
                <p
                    :id="errorId"
                    class="ef-field__error"
                >
                    <StatusDanger
                        :size="16"
                        class="ef-field__error-icon"
                    />
                    <span class="ef-field__error-text">
                        <slot name="error">{{ hasError ? error : lastError }}</slot>
                    </span>
                </p>
            </div>
        </div>
        <p
            v-if="hasHelp"
            :id="helpId"
            class="ef-field__help"
        >
            <slot name="help">
                {{ help }}
            </slot>
        </p>
    </fieldset>

    <div
        v-else
        v-bind="$attrs"
        class="ef-field"
        :data-invalid="hasError ? '' : undefined"
        :data-disabled="disabled ? '' : undefined"
    >
        <label
            :id="labelId"
            class="ef-field__label"
            :for="controlId"
        >
            <slot name="label">{{ label }}</slot>
            <span
                v-if="required"
                class="ef-field__required"
                aria-hidden="true"
                data-required=""
            />
        </label>
        <slot />
        <div
            class="ef-field__collapse"
            :class="{ 'is-open': hasError }"
            :aria-hidden="hasError ? undefined : 'true'"
        >
            <div class="ef-field__collapse-inner">
                <p
                    :id="errorId"
                    class="ef-field__error"
                >
                    <StatusDanger
                        :size="16"
                        class="ef-field__error-icon"
                    />
                    <span class="ef-field__error-text">
                        <slot name="error">{{ hasError ? error : lastError }}</slot>
                    </span>
                </p>
            </div>
        </div>
        <p
            v-if="hasHelp"
            :id="helpId"
            class="ef-field__help"
        >
            <slot name="help">
                {{ help }}
            </slot>
        </p>
    </div>
</template>

<style scoped>
.ef-field {
    min-width: 0;
    border: 0;
    padding: 0;
    margin: 0;
}

.ef-field__label {
    display: block;
    padding: 0;
    margin-bottom: 0.375rem;
    color: var(--ef-ink);
    font-size: var(--text-sm);
    font-weight: 500;
    line-height: 1.4;
}

.ef-field[data-disabled] .ef-field__label {
    color: var(--ef-ink-disabled);
}

/* 行动色在亮色表面上几乎看不见，必填记号用强调色的文字档 */
.ef-field__required {
    display: inline-block;
    width: 0.375rem;
    height: 0.375rem;
    margin-left: 0.375rem;
    vertical-align: middle;
    background-color: var(--ef-accent-ink);
    transform: rotate(45deg);
}

.ef-field[data-disabled] .ef-field__required {
    background-color: var(--ef-ink-disabled);
}

.ef-field--group .ef-field__label {
    margin-bottom: 0.375rem;
}

.ef-field__body {
    display: flex;
    min-width: 0;
    flex-direction: column;
    align-items: flex-start;
}

/* 错误说明现身时按高度把下面的内容顶开并淡入，撤掉时反过来 */
.ef-field__collapse {
    display: grid;
    grid-template-rows: 0fr;
    opacity: 0;
    transition:
        grid-template-rows var(--duration-fast) var(--ease-standard),
        opacity var(--duration-fast) var(--ease-standard);
}

.ef-field__collapse.is-open {
    grid-template-rows: 1fr;
    opacity: 1;
}

.ef-field__collapse-inner {
    min-height: 0;
    overflow: hidden;
}

.ef-field__error {
    display: flex;
    align-items: flex-start;
    gap: 0.375rem;
    margin: 0;
    padding-top: 0.375rem;
    color: var(--ef-danger);
    font-size: var(--text-sm);
    line-height: 1.5;
}

.ef-field__error-icon {
    flex-shrink: 0;
    margin-top: 0.125rem;
}

.ef-field__error-text {
    min-width: 0;
    overflow-wrap: anywhere;
}

.ef-field__help {
    margin: 0.375rem 0 0;
    color: var(--ef-ink-secondary);
    font-size: var(--text-sm);
    line-height: 1.5;
}

.ef-field[data-disabled] .ef-field__help {
    color: var(--ef-ink-disabled);
}

@media (forced-colors: active) {
    .ef-field[data-disabled] .ef-field__help,
    .ef-field__required {
        color: GrayText;
        background-color: GrayText;
    }
}
</style>
