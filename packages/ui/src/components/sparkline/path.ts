/** 折线与面积的路径；坐标系固定 100 × 100，再由 SVG 拉伸到实际盒子 */
export interface SparklinePath {
    /** 折线路径 */
    line: string;
    /** 折线加上底边围出的面积 */
    area: string;
}

const SIZE = 100;

/** 保留两位小数：路径短一点，快照也稳定 */
const round = (value: number) => Math.round(value * 100) / 100;

/**
 * 把一串数值换算成折线与面积的路径（100 × 100 的坐标系，y 向下）。
 * @description 少于两个点时返回 null；所有值都一样时画在正中。
 * @param data 按先后顺序的数值
 * @param range 可选的纵向范围上下端
 * @returns 折线与面积路径，或 null
 */
export function sparklinePath(
    data: readonly number[],
    range: { min?: number; max?: number } = {}
): SparklinePath | null {
    if (data.length < 2) {
        return null;
    }

    const low = Math.min(...data);
    const high = Math.max(...data);
    const max = range.max ?? high;
    const min = range.min ?? low - (high - low) * 0.25;
    const span = max - min;

    const points = data.map((value, index) => {
        const x = (index / (data.length - 1)) * SIZE;
        const ratio = span > 0 ? (value - min) / span : 0.5;
        const y = SIZE - Math.min(Math.max(ratio, 0), 1) * SIZE;
        return `${round(x)} ${round(y)}`;
    });

    const line = `M${points.join("L")}`;
    return { line, area: `${line}L${SIZE} ${SIZE}L0 ${SIZE}Z` };
}
