import type { InjectionKey, Ref } from "vue";

/** 主行动块的三种摆法 */
export type NavActionLayout = "inline" | "block" | "stacked";

/**
 * 容器告诉里面的 NavAction 该怎么摆。
 * @description 顶栏给 inline、展开的侧轨给 block、收起的侧轨给 stacked；
 * 使用方传了 layout 时以使用方为准。
 */
export const NAV_ACTION_LAYOUT_KEY: InjectionKey<Ref<NavActionLayout>> = Symbol("ef-nav-action-layout");
