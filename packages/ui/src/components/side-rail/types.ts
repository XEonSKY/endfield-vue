import type { ComputedRef, InjectionKey, Ref } from "vue";

/** 侧轨是否收起成只有图标的窄轨 */
export const SIDE_RAIL_COLLAPSED_KEY: InjectionKey<Ref<boolean>> = Symbol("ef-side-rail-collapsed");

/** 二级项当前排在就地展开的列表里，还是收起时弹出的菜单里 */
export type SideRailSubPlacement = "list" | "menu";

/** 二级栏目和它里面各项之间的小协议 */
export interface SideRailSubContext {
    placement: ComputedRef<SideRailSubPlacement>;
    /** 收起侧轨时，点完一项把弹出的菜单关掉 */
    close: () => void;
    /** 子项把自己的 current 交上来，父项据此判断要不要自动展开 */
    registerCurrent: (flag: Ref<boolean>) => void;
    unregisterCurrent: (flag: Ref<boolean>) => void;
}

export const SIDE_RAIL_SUB_KEY: InjectionKey<SideRailSubContext> = Symbol("ef-side-rail-sub");
