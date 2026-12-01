import { autoUpdate, computePosition, flip, offset, shift, size } from "@floating-ui/dom";
import type { Middleware, Placement } from "@floating-ui/dom";
import { onBeforeUnmount, ref, watch, type Ref } from "vue";

/** 浮层定位参数 */
export interface UseFloatingOptions {
    /** 浮层相对触发元素的位置，默认 bottom-start */
    placement?: Placement;
    /** 与触发元素的间距，默认 8px */
    offset?: number;
    /** 贴边时翻转，默认开启 */
    flip?: boolean;
    /** 溢出视口时平移，默认开启 */
    shift?: boolean;
    /** 浮层最大高度不超过可视区域 */
    matchWidth?: boolean;
}

/**
 * 浮层定位。
 * @description 基于 @floating-ui/dom：自动跟随滚动与尺寸变化，贴边翻转、视口内平移。
 * 返回值直接绑到浮层的 style 上；arrow 元素可再调用 update 由使用方自行摆放。
 */
export function useFloating(
    reference: Ref<HTMLElement | null | undefined>,
    floating: Ref<HTMLElement | null | undefined>,
    options: UseFloatingOptions = {}
) {
    const {
        placement = "bottom-start",
        offset: offsetValue = 8,
        flip: flipEnabled = true,
        shift: shiftEnabled = true,
        matchWidth = false
    } = options;

    const x = ref(0);
    const y = ref(0);
    const strategy = ref<"absolute" | "fixed">("absolute");
    const actualPlacement = ref<Placement>(placement);
    const middlewareData = ref<Record<string, unknown>>({});

    const middleware: Middleware[] = [offset(offsetValue)];

    if (flipEnabled) {
        middleware.push(flip({ padding: 8 }));
    }
    if (shiftEnabled) {
        middleware.push(shift({ padding: 8 }));
    }
    // 可用尺寸统一在这里写：所有浮层都能从行内变量拿到"翻边之后还剩多少地方"，
    // 面板的 max-height / max-width 直接用它们，矮视口或贴近屏幕边缘时不至于溢出。
    middleware.push(size({
        padding: 8,
        apply({ rects, elements, availableHeight, availableWidth }) {
            const height = Math.max(0, Math.round(availableHeight));
            const width = Math.max(0, Math.round(availableWidth));
            const style = elements.floating.style;
            // 上游（base-ui）用的名字，同时保留本库 --ef- 前缀的习惯名
            style.setProperty("--available-height", `${height}px`);
            style.setProperty("--available-width", `${width}px`);
            style.setProperty("--ef-available-height", `${height}px`);
            style.setProperty("--ef-available-width", `${width}px`);
            if (matchWidth) {
                style.minWidth = `${rects.reference.width}px`;
            }
        }
    }));

    let stop: (() => void) | undefined;

    const update = async () => {
        const referenceElement = reference.value;
        const floatingElement = floating.value;
        if (!referenceElement || !floatingElement) {
            return;
        }
        const result = await computePosition(referenceElement, floatingElement, {
            placement,
            strategy: strategy.value,
            middleware
        });
        x.value = result.x;
        y.value = result.y;
        strategy.value = result.strategy;
        actualPlacement.value = result.placement;
        middlewareData.value = result.middlewareData as Record<string, unknown>;
    };

    watch(
        [reference, floating],
        ([referenceElement, floatingElement]) => {
            stop?.();
            stop = undefined;
            if (!referenceElement || !floatingElement) {
                return;
            }
            void update();
            stop = autoUpdate(referenceElement, floatingElement, update);
        },
        { immediate: true, flush: "post" }
    );

    onBeforeUnmount(() => {
        stop?.();
    });

    return {
        x,
        y,
        strategy,
        placement: actualPlacement,
        middlewareData,
        update
    };
}
