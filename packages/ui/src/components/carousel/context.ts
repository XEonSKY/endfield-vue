import { defineComponent, type Component, type ComputedRef, type InjectionKey, type VNodeChild } from "vue";

/** 一张幻灯片交给 Carousel 的展示信息 */
export interface CarouselSlideMeta {
    /** 标题的渲染组件：由幻灯片按插槽或属性生成 */
    title?: Component;
    /** 说明的渲染组件 */
    description?: Component;
}

/** Carousel 与 CarouselSlide 之间的约定 */
export interface CarouselContextValue {
    /**
     * 注册一张幻灯片。
     * @param meta 标题与说明的渲染组件
     * @returns 这张幻灯片的内部标识
     */
    register: (meta: CarouselSlideMeta) => number;
    /** 注销一张幻灯片（卸载时） */
    unregister: (key: number) => void;
    /** 把幻灯片的根元素交给父级：父级按真实 DOM 顺序排，v-for 换序也不会错 */
    attach: (key: number, element: HTMLElement | null) => void;
    /** 这个内部标识现在是第几张；找不到时是 -1 */
    positionOf: (key: number) => number;
    /** 一共几张 */
    count: ComputedRef<number>;
    /** 当前是第几张 */
    index: ComputedRef<number>;
}

/** Carousel 上下文的注入键 */
export const CAROUSEL_CONTEXT: InjectionKey<CarouselContextValue> = Symbol("ef-carousel");

/**
 * 把一段渲染函数包成组件。
 * @description 标题、说明、大图这些内容由幻灯片或条目持有，却要由父级画到别的位置；
 * 只能把插槽的渲染函数转发出去。包成组件而不是直接调用，父级重新渲染时
 * 才会按正常的更新流程走，而不是每次重建一棵树。
 * @param name 组件名，方便调试
 * @param render 渲染函数，通常直接调用插槽
 * @returns 可挂到 <component :is> 上的组件
 */
export function createRenderView(name: string, render: () => unknown): Component {
    return defineComponent({
        name,
        setup() {
            return () => render() as VNodeChild;
        }
    });
}
