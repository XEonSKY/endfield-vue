import { defineComponent, type Component, type ComputedRef, type InjectionKey, type VNodeChild } from "vue";
import type { ImageViewerRatio } from "./types";

/** 一张图交给 ImageViewer 的展示信息 */
export interface ImageViewerItemMeta {
    /** 大图下面的标题 */
    title?: Component;
    /** 标题下面的说明 */
    description?: Component;
    /** 大图层里的图 */
    media: Component;
    /** 缩略图里的内容，没给 thumbnail 时与 media 相同 */
    thumbnail: Component;
}

/** ImageViewer 与 ImageViewerItem 之间的约定 */
export interface ImageViewerContextValue {
    /** 注册一张图，返回内部标识 */
    register: (meta: ImageViewerItemMeta) => number;
    /** 注销一张图（卸载时） */
    unregister: (key: number) => void;
    /** 这个内部标识现在是第几张；找不到时是 -1 */
    positionOf: (key: number) => number;
    /** 缩略图宽高比 */
    ratio: ComputedRef<ImageViewerRatio>;
    /** 缩略图按钮名称的开头 */
    viewLabel: ComputedRef<string>;
    /** 打开大图层并停在第几张 */
    openAt: (position: number) => void;
    /** 一共几张 */
    count: ComputedRef<number>;
}

/** ImageViewer 上下文的注入键 */
export const IMAGE_VIEWER_CONTEXT: InjectionKey<ImageViewerContextValue> = Symbol("ef-image-viewer");

/**
 * 把渲染函数包成组件。
 * @description 同一张图要出现在缩略图和大图层两处，只能把插槽的渲染函数转发出去；
 * 包成组件后父级重渲染走正常更新流程。
 * @param name 组件名
 * @param render 渲染函数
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
