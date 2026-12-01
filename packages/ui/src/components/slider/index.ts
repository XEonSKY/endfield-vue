import EfSlider from "./EfSlider.vue";

export { default as EfSlider } from "./EfSlider.vue";
export type { SliderMark, SliderSize, SliderValue } from "./types";

/** EfSlider 的 props 类型；由组件实例推导，避免与 SFC 内的定义漂移 */
export type SliderProps = InstanceType<typeof EfSlider>["$props"];
