import type { ComputedRef, InjectionKey } from "vue";

/** 工具栏尺寸：带子高 32 / 40px（里面的钮 28 / 36px） */
export type ToolbarSize = "sm" | "md";

/** 工具栏的底：凹陷的底或四边描边 */
export type ToolbarVariant = "sunken" | "outline";

/** 工具栏方向：竖排时方向键换成上下 */
export type ToolbarOrientation = "horizontal" | "vertical";

/** 工具栏向下提供的尺寸、方向与整条禁用 */
export interface ToolbarContext {
    size: ComputedRef<ToolbarSize>;
    orientation: ComputedRef<ToolbarOrientation>;
    disabled: ComputedRef<boolean>;
}

/** ToolbarGroup 向下提供的整组禁用 */
export interface ToolbarGroupContext {
    disabled: ComputedRef<boolean>;
}

/** ToolbarToggleGroup 向下提供的选中值与切换方法 */
export interface ToolbarToggleGroupContext {
    selected: ComputedRef<string[]>;
    multiple: ComputedRef<boolean>;
    disabled: ComputedRef<boolean>;
    toggle: (value: string) => void;
}

export const TOOLBAR_KEY: InjectionKey<ToolbarContext> = Symbol("ef-toolbar");
export const TOOLBAR_GROUP_KEY: InjectionKey<ToolbarGroupContext> = Symbol("ef-toolbar-group");
export const TOOLBAR_TOGGLE_GROUP_KEY: InjectionKey<ToolbarToggleGroupContext> = Symbol("ef-toolbar-toggle-group");
