/** 滑块两档高度：32 / 40px */
export type SliderSize = "sm" | "md";

/** 轨道下方的刻度：value 决定位置，label 可选 */
export interface SliderMark {
    value: number;
    label?: string;
}

/** 单值或范围（两个数） */
export type SliderValue = number | readonly [number, number];
