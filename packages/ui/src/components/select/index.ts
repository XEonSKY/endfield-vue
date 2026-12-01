import EfSelect from "./EfSelect.vue";
import EfSelectItem from "./EfSelectItem.vue";
import EfSelectGroup from "./EfSelectGroup.vue";
import EfSelectSeparator from "./EfSelectSeparator.vue";

export { default as EfSelect } from "./EfSelect.vue";
export { default as EfSelectItem } from "./EfSelectItem.vue";
export { default as EfSelectGroup } from "./EfSelectGroup.vue";
export { default as EfSelectSeparator } from "./EfSelectSeparator.vue";
export type {
    SelectOption,
    SelectPanelVariant,
    SelectSize,
    SelectVariant
} from "./types";

/** EfSelect 的 props 类型；由组件实例推导，避免与 SFC 内的定义漂移 */
export type SelectProps = InstanceType<typeof EfSelect>["$props"];

/** EfSelectItem 的 props 类型；由组件实例推导，避免与 SFC 内的定义漂移 */
export type SelectItemProps = InstanceType<typeof EfSelectItem>["$props"];

/** EfSelectGroup 的 props 类型；由组件实例推导，避免与 SFC 内的定义漂移 */
export type SelectGroupProps = InstanceType<typeof EfSelectGroup>["$props"];

/** EfSelectSeparator 的 props 类型；由组件实例推导，避免与 SFC 内的定义漂移 */
export type SelectSeparatorProps = InstanceType<typeof EfSelectSeparator>["$props"];
