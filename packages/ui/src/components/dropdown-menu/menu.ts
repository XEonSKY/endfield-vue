import { inject, type InjectionKey, type Ref } from "vue";

/** 面板的两种画法：plain 跟随主题，strong 固定深色、当前项整行黄底 */
export type MenuVariant = "plain" | "strong";

/** 下拉菜单面板的画法，与 MenuVariant 同一套取值 */
export type DropdownMenuVariant = MenuVariant;

/** 下拉菜单出现在触发元素的哪一侧 */
export type DropdownMenuSide = "top" | "bottom" | "left" | "right";

/** 下拉菜单与触发元素的对齐方式 */
export type DropdownMenuAlign = "start" | "center" | "end";

/** 菜单项的语气：danger 用危险色，放在菜单最后 */
export type DropdownMenuItemTone = "neutral" | "danger";

/** 菜单向下提供的能力，选项、子菜单都从这里取 */
export interface MenuContext {
    /** 当前面板画法 */
    variant: Ref<MenuVariant>;
    /** 主菜单与子菜单共用的分组 id，用来判断"点在外面" */
    group: string;
    /** 关闭整个菜单；restoreFocus 为真时把焦点还给打开前的元素 */
    close: (restoreFocus?: boolean) => void;
}

export const MENU_KEY: InjectionKey<MenuContext> = Symbol("ef-menu");

/**
 * 取最近的菜单上下文。选项在菜单外单独用时为 null。
 * @returns 菜单上下文或 null
 */
export function useMenuContext(): MenuContext | null {
    return inject(MENU_KEY, null);
}

/** 单选菜单组向下提供的状态 */
export interface MenuRadioGroupContext {
    /** 当前选中的值 */
    value: Ref<string | undefined>;
    /** 选中一个值 */
    select: (value: string) => void;
    /** 整组是否禁用 */
    disabled: Ref<boolean>;
}

export const MENU_RADIO_GROUP_KEY: InjectionKey<MenuRadioGroupContext> = Symbol("ef-menu-radio-group");

/**
 * 取单选菜单组上下文。
 * @returns 组上下文或 null（不在组里）
 */
export function useMenuRadioGroup(): MenuRadioGroupContext | null {
    return inject(MENU_RADIO_GROUP_KEY, null);
}

/** 兼容的焦点元素选择器：三种菜单项角色 */
const MENU_ITEM_SELECTOR = "[role='menuitem'], [role='menuitemcheckbox'], [role='menuitemradio']";

/**
 * 取面板里所有可聚焦的菜单项。
 * @description 禁用项也留在序列里（读屏要能读到它），用 aria-disabled 挡住选择。
 * @param panel 菜单面板
 * @returns 菜单项元素数组
 */
export function getMenuItems(panel: HTMLElement | null): HTMLElement[] {
    if (!panel) {
        return [];
    }
    return Array.from(panel.querySelectorAll<HTMLElement>(MENU_ITEM_SELECTOR));
}

let typeaheadBuffer = "";
let typeaheadTimer: ReturnType<typeof setTimeout> | undefined;

/**
 * 按首字母跳转。
 * @param items 菜单项
 * @param current 当前项下标，-1 表示焦点在面板上
 * @param key 按下的字符
 * @returns 是否找到了目标
 */
function typeahead(items: HTMLElement[], current: number, key: string) {
    if (key.length !== 1 || key === " ") {
        return false;
    }
    typeaheadBuffer += key.toLowerCase();
    if (typeaheadTimer !== undefined) {
        clearTimeout(typeaheadTimer);
    }
    typeaheadTimer = setTimeout(() => {
        typeaheadBuffer = "";
    }, 500);
    const start = current + 1;
    const ordered = [...items.slice(start), ...items.slice(0, start)];
    const target = ordered.find((element) => (
        (element.textContent ?? "").trim().toLowerCase().startsWith(typeaheadBuffer)
    ));
    if (target) {
        target.focus();
        return true;
    }
    return false;
}

/** 菜单键盘导航的选项 */
export interface MenuKeyboardOptions {
    /** 竖向菜单（下拉、右键）还是横向菜单（展开条），默认竖向 */
    orientation?: "vertical" | "horizontal";
    /** Esc：通常关闭菜单并把焦点还回去 */
    onEscape?: () => void;
    /** Tab：关闭菜单（不阻止默认行为，焦点照常离开） */
    onTab?: () => void;
    /** 子菜单面板里的 ←：收起子面板 */
    onArrowLeft?: () => void;
    /** 竖向菜单里某一项上的 →：展开子菜单 */
    onArrowRight?: () => void;
}

/**
 * 菜单的键盘导航。
 * @description 方向键循环移动、Home / End、按首字母跳转、Esc 关闭、Tab 关闭。
 * 焦点先在面板本身，第一次按下方向键时落到第一项（或最后一项）。
 * @param event 键盘事件
 * @param panel 菜单面板
 * @param options 行为选项
 */
export function handleMenuKeydown(
    event: KeyboardEvent,
    panel: HTMLElement | null,
    options: MenuKeyboardOptions = {}
): void {
    if (event.altKey || event.ctrlKey || event.metaKey) {
        return;
    }
    const items = getMenuItems(panel);
    const active = document.activeElement as HTMLElement | null;
    const index = active ? items.indexOf(active) : -1;
    const move = (step: number) => {
        if (items.length === 0) {
            return;
        }
        const next = index < 0
            ? (step > 0 ? 0 : items.length - 1)
            : (index + step + items.length) % items.length;
        items[next]?.focus();
    };
    const horizontal = options.orientation === "horizontal";

    switch (event.key) {
        case "Escape":
            event.preventDefault();
            // 不要再冒泡到文档级 Esc 层：菜单关掉时外层弹窗要留着
            event.stopPropagation();
            options.onEscape?.();
            return;
        case "Tab":
            options.onTab?.();
            return;
        case "ArrowDown":
            if (!horizontal) {
                event.preventDefault();
                move(1);
            }
            return;
        case "ArrowUp":
            if (!horizontal) {
                event.preventDefault();
                move(-1);
            }
            return;
        case "ArrowRight":
            if (horizontal) {
                event.preventDefault();
                move(1);
            } else if (options.onArrowRight) {
                event.preventDefault();
                options.onArrowRight();
            }
            return;
        case "ArrowLeft":
            if (horizontal) {
                event.preventDefault();
                move(-1);
            } else if (options.onArrowLeft) {
                event.preventDefault();
                options.onArrowLeft();
            }
            return;
        case "Home":
            event.preventDefault();
            items[0]?.focus();
            return;
        case "End":
            event.preventDefault();
            items[items.length - 1]?.focus();
            return;
        default:
            typeahead(items, index, event.key);
    }
}
