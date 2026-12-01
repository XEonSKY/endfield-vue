import EfCombobox from "./EfCombobox.vue";

export { default as EfCombobox } from "./EfCombobox.vue";
export type {
    ComboboxItems,
    ComboboxOption,
    ComboboxOptionGroup,
    ComboboxPanelVariant,
    ComboboxSize,
    ComboboxVariant
} from "./types";

/** EfCombobox 的 props 类型；由组件实例推导，避免与 SFC 内的定义漂移 */
export type ComboboxProps = InstanceType<typeof EfCombobox>["$props"];
