import EfTooltip from "./EfTooltip.vue";
import EfTooltipProvider from "./EfTooltipProvider.vue";

export { default as EfTooltip } from "./EfTooltip.vue";
export { default as EfTooltipProvider } from "./EfTooltipProvider.vue";
export type { TooltipProviderContext } from "./context";
export type { TooltipAlign, TooltipSide } from "./types";

/** EfTooltip 的 props 类型；由组件实例推导，避免与 SFC 内的定义漂移 */
export type TooltipProps = InstanceType<typeof EfTooltip>["$props"];

/** EfTooltipProvider 的 props 类型；由组件实例推导，避免与 SFC 内的定义漂移 */
export type TooltipProviderProps = InstanceType<typeof EfTooltipProvider>["$props"];
