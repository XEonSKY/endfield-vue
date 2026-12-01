import EfPlayButton from "./EfPlayButton.vue";
import EfPlayMark from "./EfPlayMark.vue";

export { default as EfPlayButton } from "./EfPlayButton.vue";
export { default as EfPlayMark } from "./EfPlayMark.vue";
export type { PlayMarkSize } from "./types";

/** EfPlayButton 的 props 类型；由组件实例推导，避免与 SFC 内的定义漂移 */
export type PlayButtonProps = InstanceType<typeof EfPlayButton>["$props"];

/** EfPlayMark 的 props 类型；由组件实例推导，避免与 SFC 内的定义漂移 */
export type PlayMarkProps = InstanceType<typeof EfPlayMark>["$props"];
