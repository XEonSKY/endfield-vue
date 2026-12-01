import type { InjectionKey, Ref } from "vue";

/** 页签的三种外观 */
export type TabsVariant = "block" | "capsule" | "wedge";

/** 页签的两档尺寸 */
export type TabsSize = "sm" | "md";

/** Tabs 与其余部件之间的小协议 */
export interface TabsContext {
    /** 当前页签的值 */
    value: Ref<string>;
    /** 选中一个页签 */
    select: (value: string) => void;
    /** 生成 id 用的前缀，保证 aria-controls 与面板对得上 */
    baseId: string;
    variant: TabsVariant;
    size: TabsSize;
    /** 切换过没有：一开始选中的面板静止，切过来的才淡入 */
    switched: Ref<boolean>;
}

export const TABS_KEY: InjectionKey<TabsContext> = Symbol("ef-tabs");
