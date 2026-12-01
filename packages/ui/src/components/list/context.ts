import type { ComputedRef, InjectionKey } from "vue";

/** 列表两种变体：细线分隔 / 行带 */
export type ListVariant = "plain" | "band";

/** 列表行尺寸：40 / 48px */
export type ListRowSize = "sm" | "md";

/** 列表把变体下发给行：band 的行要自己换局部主题 */
export const LIST_VARIANT: InjectionKey<ComputedRef<ListVariant>> = Symbol("ef-list-variant");
