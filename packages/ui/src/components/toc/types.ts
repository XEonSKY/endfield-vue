import type { InjectionKey, Ref } from "vue";

/** 目录项的层级，只影响缩进 1 – 3 级 */
export type TocLevel = 1 | 2 | 3;

/** 目录与各项之间的小协议 */
export interface TocContext {
    /** 当前小节 id；一节都还没到时是 null */
    active: Ref<string | null>;
    /** 点了某一项：记录当前项并滚过去 */
    pick: (section: string) => void;
    /** 项挂上时把小节 id 交上来，目录据此建立观察 */
    registerSection: (section: string) => void;
    /** 项卸载时注销 */
    unregisterSection: (section: string) => void;
}

export const TOC_KEY: InjectionKey<TocContext> = Symbol("ef-toc");
