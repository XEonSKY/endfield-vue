import type { ComputedRef, InjectionKey } from "vue";

/**
 * 面包屑与各项之间的小协议。
 * @description 项在 setup 里按顺序登记自己，父级才知道总项数与每项的位置，
 * 折叠时才能保留首项与靠后的几项。
 */
export interface BreadcrumbContext {
    /** 登记一项，返回它的位置索引 */
    register: (id: symbol) => void;
    /** 项卸载时注销 */
    unregister: (id: symbol) => void;
    /** 当前项的位置，未知时是 -1 */
    indexOf: (id: symbol) => number;
    /** 总项数 */
    total: ComputedRef<number>;
    /** 是否折叠了中间项 */
    collapsed: ComputedRef<boolean>;
    /** 展开完整路径 */
    expand: () => void;
    /** 折叠按钮的可访问名称 */
    expandLabel: string;
    /** 最多显示几项 */
    maxItems: number | undefined;
}

export const BREADCRUMB_KEY: InjectionKey<BreadcrumbContext> = Symbol("ef-breadcrumb");
