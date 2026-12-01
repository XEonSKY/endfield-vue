import { nextTick, onBeforeUnmount, watch, type Ref } from "vue";

const FOCUSABLE = [
    "a[href]",
    "button:not([disabled])",
    "input:not([disabled])",
    "select:not([disabled])",
    "textarea:not([disabled])",
    "[tabindex]:not([tabindex='-1'])"
].join(",");

/** 焦点锁的可选落点；不传时保持"容器里第一个可聚焦元素 / 打开前的元素" */
export interface FocusTrapOptions {
    /** 打开后焦点落在哪；返回 false 表示不抢焦点 */
    initialFocus?: () => HTMLElement | null | false | undefined;
    /** 关闭后焦点回到哪；返回 false 表示不恢复 */
    finalFocus?: () => HTMLElement | null | false | undefined;
}

/**
 * 把键盘焦点锁在容器里。
 * @description 打开时记住原来的焦点并移入容器，Tab / Shift+Tab 在容器内循环；
 * 关闭时恢复原来的焦点。Esc 不在这里处理，交给调用方决定是否关闭。
 * @param container 容器元素
 * @param active 是否处于打开状态
 * @param options 初始 / 关闭后的焦点落点，用于弹窗与抽屉的 initialFocus / finalFocus
 */
export function useFocusTrap(
    container: Ref<HTMLElement | null | undefined>,
    active: Ref<boolean>,
    options: FocusTrapOptions = {}
) {
    let previous: HTMLElement | null = null;
    let listening = false;

    const focusables = () => {
        const root = container.value;
        if (!root) {
            return [] as HTMLElement[];
        }
        return Array.from(root.querySelectorAll<HTMLElement>(FOCUSABLE)).filter(
            (element) => element.offsetParent !== null || element === document.activeElement
        );
    };

    const onKeydown = (event: KeyboardEvent) => {
        if (event.key !== "Tab") {
            return;
        }
        const items = focusables();
        if (items.length === 0) {
            event.preventDefault();
            return;
        }
        const first = items[0];
        const last = items[items.length - 1];
        if (!first || !last) {
            return;
        }
        if (event.shiftKey && document.activeElement === first) {
            event.preventDefault();
            last.focus();
        } else if (!event.shiftKey && document.activeElement === last) {
            event.preventDefault();
            first.focus();
        }
    };

    watch(active, async (open) => {
        if (open) {
            previous = document.activeElement as HTMLElement | null;
            await nextTick();
            const items = focusables();
            const target = options.initialFocus?.();
            // false 是调用方明确要求"不抢焦点"，不能退回到默认落点
            if (target !== false) {
                (target ?? items[0] ?? container.value)?.focus();
            }
            if (!listening) {
                document.addEventListener("keydown", onKeydown);
                listening = true;
            }
        } else {
            if (listening) {
                document.removeEventListener("keydown", onKeydown);
                listening = false;
            }
            const target = options.finalFocus?.();
            if (target !== false) {
                (target ?? previous)?.focus?.();
            }
            previous = null;
        }
    });

    onBeforeUnmount(() => {
        if (listening) {
            document.removeEventListener("keydown", onKeydown);
        }
    });
}
