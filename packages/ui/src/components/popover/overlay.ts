import {
    cloneVNode,
    computed,
    defineComponent,
    onScopeDispose,
    ref,
    shallowRef,
    watch,
    type Component,
    type Ref,
    type Slots,
    type VNode
} from "vue";
import { isClient, useScrollLock } from "@vueuse/core";

interface EscapeLayer {
    /** Esc 到达这一层时做什么 */
    handler: (event: KeyboardEvent) => void;
}

const escapeStack: EscapeLayer[] = [];
let escapeListening = false;

function syncEscapeListener() {
    if (!isClient) {
        return;
    }
    if (escapeStack.length > 0 && !escapeListening) {
        document.addEventListener("keydown", onEscapeKeydown, true);
        escapeListening = true;
        return;
    }
    if (escapeStack.length === 0 && escapeListening) {
        document.removeEventListener("keydown", onEscapeKeydown, true);
        escapeListening = false;
    }
}

/** 只有最上面那一层响应 Esc；下层的弹窗不会被一起关掉 */
function onEscapeKeydown(event: KeyboardEvent) {
    if (event.key !== "Escape") {
        return;
    }
    const top = escapeStack[escapeStack.length - 1];
    if (!top) {
        return;
    }
    event.preventDefault();
    event.stopImmediatePropagation();
    top.handler(event);
}

/**
 * 登记一层 Esc 处理。
 * @description 嵌套浮层（弹窗里的气泡卡片、下拉菜单）都要靠这个分层：
 * 只有最后打开的那一层响应 Esc，其余层等它关掉之后再轮到自己。
 * @param active 这一层是否处于打开状态
 * @param handler Esc 到达时执行的关闭逻辑
 */
export function useEscapeLayer(active: Ref<boolean>, handler: (event: KeyboardEvent) => void): void {
    const layer: EscapeLayer = { handler };

    watch(active, (value) => {
        const index = escapeStack.indexOf(layer);
        if (value && index === -1) {
            escapeStack.push(layer);
        } else if (!value && index !== -1) {
            escapeStack.splice(index, 1);
        }
        syncEscapeListener();
    }, { immediate: true });

    onScopeDispose(() => {
        const index = escapeStack.indexOf(layer);
        if (index !== -1) {
            escapeStack.splice(index, 1);
        }
        syncEscapeListener();
    });
}

/** 浮层里可以接收键盘焦点的元素。选择器与 useFocusTrap 保持一致 */
export const FOCUSABLE = [
    "a[href]",
    "button:not([disabled])",
    "input:not([disabled]):not([type='hidden'])",
    "select:not([disabled])",
    "textarea:not([disabled])",
    "[tabindex]:not([tabindex='-1'])"
].join(",");

/** 触发元素上要合并的属性工厂；每次渲染都会重新取值，因此能反映展开状态 */
export interface TriggerNodeOptions {
    /** @returns 要合并到触发元素上的属性，通常含 aria-* 与事件 */
    props: (node: VNode) => Record<string, unknown>;
}

/**
 * 把指定插槽里的第一个元素克隆成带交互属性的节点。
 * @description 组件用插槽接收元素（<EfButton>…</EfButton>），但 aria-expanded、
 * 点击与键盘事件必须落在真实的按钮上，所以这里用 cloneVNode 合并属性而不是再包一层 DOM。
 * 插槽内容为空时什么都不渲染。
 * @param slots 当前组件的插槽
 * @param slotName 插槽名，触发元素用 trigger
 * @param props 属性工厂，参数是被克隆的节点；每次渲染重新求值
 * @returns element（真实根元素）与 Slot（负责渲染克隆节点的函数式组件）
 */
export function useClonedSlot(
    slots: Slots,
    slotName: string,
    props: (node: VNode) => Record<string, unknown>
) {
    const element = shallowRef<HTMLElement | null>(null);

    /**
     * 接收模板 ref：插槽里可能是原生元素，也可能是组件（例如 EfButton），
     * 组件的 ref 给到的是组件实例，要再取它的根元素。
     * @param value 模板 ref 的值
     */
    const setElement = (value: unknown) => {
        if (value && typeof value === "object" && "$el" in value) {
            const root = (value as { $el?: unknown }).$el;
            element.value = root instanceof HTMLElement ? root : null;
            return;
        }
        element.value = value instanceof HTMLElement ? value : null;
    };

    const Slot: Component = defineComponent({
        name: "EfClonedSlot",
        setup() {
            return () => {
                const node = slots[slotName]?.()[0];
                if (!node) {
                    return null;
                }
                return cloneVNode(
                    node,
                    { ...props(node), ref: setElement },
                    true
                );
            };
        }
    });

    return { element, Slot };
}

/**
 * 把 trigger 插槽里的第一个元素克隆成触发元素。
 * @param slots 当前组件的插槽
 * @param options 属性工厂
 */
export function useTriggerNode(slots: Slots, options: TriggerNodeOptions) {
    const { element, Slot } = useClonedSlot(slots, "trigger", options.props);
    return { triggerRef: element, TriggerSlot: Slot };
}

/**
 * 受控 / 非受控开关。
 * @description open 传了值就以外部为准（只抛 update:open），没传时自己记状态，
 * 两种写法都能用；组件永远抛 update:open，v-model:open 因此照常工作。
 * @param getOpen 读取 open 属性，undefined 表示非受控
 * @param emit 抛出 update:open
 * @param defaultOpen 非受控时的初始状态
 */
export function useControllableOpen(
    getOpen: () => boolean | undefined,
    emit: (value: boolean) => void,
    defaultOpen = false
) {
    const inner = ref(defaultOpen);
    const isOpen = computed<boolean>(() => getOpen() ?? inner.value);

    /** @param value 目标状态 */
    const setOpen = (value: boolean) => {
        if (getOpen() === undefined) {
            inner.value = value;
        }
        emit(value);
    };

    const toggle = () => setOpen(!isOpen.value);

    return { isOpen, setOpen, toggle };
}

/**
 * 取容器里第一个可聚焦的元素。
 * @param root 容器
 * @returns 找到的元素，找不到时为 null
 */
export function focusFirstIn(root: HTMLElement | null): HTMLElement | null {
    if (!root) {
        return null;
    }
    return root.querySelector<HTMLElement>(FOCUSABLE);
}

/** 浮层打开 / 关闭时焦点的落点：元素、面板内的选择器，或 false 表示不处理 */
export type OverlayFocusTarget = HTMLElement | string | false;

/**
 * 把 focusOnOpen / restoreFocus 用的目标写法解析成真实元素。
 * @description 选择器只在浮层内部查，避免调用方的字符串意外命中页面别处；
 * 目标失效或查不到时交给调用方给的默认落点，默认行为因此不会被覆盖掉。
 * @param root 浮层面板
 * @param target 调用方给的 initialFocus / finalFocus
 * @param fallback 选择器查不到或元素已断开时的默认落点
 * @returns 解析出的元素；false 表示调用方明确要求不动焦点；null 表示没有落点
 */
export function resolveFocusTarget(
    root: HTMLElement | null,
    target: OverlayFocusTarget | undefined,
    fallback: HTMLElement | null = null
): HTMLElement | null | false {
    if (target === false) {
        return false;
    }
    if (typeof HTMLElement !== "undefined" && target instanceof HTMLElement) {
        return target.isConnected ? target : fallback;
    }
    if (typeof target === "string" && target.length > 0) {
        return root?.querySelector<HTMLElement>(target) ?? fallback;
    }
    return fallback;
}

/**
 * 从触发元素往上找最近的局部主题。
 * @description 浮层挂在 <body> 下，拿不到触发元素所在块的 data-theme；
 * 最近的就是 <html> 时不抄（抄了切全站主题时浮层不会跟着变）。
 * @param element 触发元素
 * @returns light / dark；没有局部主题时为 null
 */
export function findScopeTheme(element: HTMLElement | null): "light" | "dark" | null {
    if (!isClient || !(element instanceof HTMLElement)) {
        return null;
    }
    const host = element.closest<HTMLElement>("[data-theme]");
    if (!host || host === document.documentElement) {
        return null;
    }
    const value = host.dataset.theme;
    if (value === "light" || value === "dark") {
        return value;
    }
    if (value === "inverse") {
        return getComputedStyle(host).colorScheme.includes("dark") ? "dark" : "light";
    }
    return null;
}

/**
 * 把正在退场、但还留在 DOM 里的浮层挡在焦点与读屏之外。
 * @description Vue 的 <Transition> 在离开阶段不会移除元素，这 200–300ms 里它
 * 仍然可以被 Tab 到；给离开钩子接上这个函数，退场中的面板就成了 inert。
 * @param element 正在离开的元素（由 Transition 的 before-leave 钩子传入）
 */
export function markLeavingInert(element: Element): void {
    element.setAttribute("inert", "");
    element.setAttribute("aria-hidden", "true");
}

/**
 * 页面滚动锁定。
 * @description 包一层 useScrollLock：SSR 时没有 <html>，目标留空且不碰 document；
 * 锁定状态直接跟随 active。只在模态浮层（弹窗、抽屉）里用。
 * @param active 是否锁定
 */
export function useOverlayScrollLock(active: Ref<boolean>): void {
    const target = computed<HTMLElement | undefined>(() => (
        isClient ? document.documentElement : undefined
    ));
    const lock = useScrollLock(target);

    watch(active, (value) => {
        lock.value = value;
    }, { immediate: true });

    onScopeDispose(() => {
        lock.value = false;
    });
}
