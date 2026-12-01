import type { InjectionKey } from "vue";

/** 头像尺寸：32 / 40 / 56 / 80px */
export type AvatarSize = "sm" | "md" | "lg" | "xl";

/** 头像右下角的状态点 */
export type AvatarStatus = "online" | "away" | "busy" | "offline";

/** 头像切换器的排布方向 */
export type AvatarSwitcherOrientation = "vertical" | "horizontal";

/** 一个已注册的头像项；isDisabled 用函数读取，跟随 prop 变化 */
export interface AvatarSwitcherItemRegistration {
    /** 这一项提交的值 */
    value: string;
    /** 是否禁用；由父级在翻页时实时读取 */
    isDisabled: () => boolean;
}

/**
 * 头像切换的内部上下文。
 * @description 切换器需要知道所有项的 value 才能算出"上一个 / 下一个"，
 * 而项是通过默认插槽自由排列的，所以用 provide/inject 做一次注册，
 * 避免解析插槽 VNode 这种脆弱做法。
 */
export interface AvatarSwitcherContext {
    /** 单选组的表单字段名 */
    name: string;
    /** 当前选中值 */
    value: string | null;
    /** 所有项共用的头像尺寸 */
    size: AvatarSize;
    /** 注册一个项，返回注销函数 */
    register: (registration: AvatarSwitcherItemRegistration) => () => void;
    /** 选中某一项 */
    select: (value: string) => void;
}

/** 头像切换的注入键 */
export const AVATAR_SWITCHER_KEY: InjectionKey<AvatarSwitcherContext> =
    Symbol("ef-avatar-switcher");
