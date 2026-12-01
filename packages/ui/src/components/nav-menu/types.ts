import type { InjectionKey } from "vue";

/**
 * 菜单项点击后关掉整块菜单。
 * @description 由 NavMenu 提供；NavMenuItem 里没有菜单时拿到空函数，不会报错。
 */
export const NAV_MENU_CLOSE_KEY: InjectionKey<() => void> = Symbol("ef-nav-menu-close");
