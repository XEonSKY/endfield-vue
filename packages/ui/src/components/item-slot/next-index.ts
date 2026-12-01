/** 一个格子在页面上的位置，只需要左上角 */
export interface SlotPosition {
    top: number;
    left: number;
}

/** 同一行的格子顶边应该一样高，留 2px 给小数像素 */
const ROW_TOLERANCE = 2;

/**
 * 按下一个键之后该到哪一格。
 * @description 网格是自动填充的，一行几格随宽度变，所以按格子此刻的实际位置算：
 * ← → 在同一行里移动，到头不折行；↑ ↓ 到上下一行里水平位置最近的那一格；
 * Home / End 到行首行尾，带 ctrl 是第一格和最后一格。
 * @param positions 各格子的位置（文档顺序）
 * @param current 当前焦点所在的下标
 * @param key 键名
 * @param ctrl 是否按着 Ctrl
 * @returns 目标下标；不该动的时候返回 current
 */
export function nextSlotIndex(
    positions: readonly SlotPosition[],
    current: number,
    key: string,
    ctrl = false
): number {
    const here = positions[current];
    if (!here) {
        return current;
    }

    // 按顶边把格子分成行；行内按左边排，左边一样时按文档顺序
    const order = positions
        .map((_position, index) => index)
        .sort((a, b) => (
            positions[a]!.top - positions[b]!.top ||
            positions[a]!.left - positions[b]!.left ||
            a - b
        ));
    const rows: number[][] = [];
    for (const index of order) {
        const row = rows[rows.length - 1];
        if (row && positions[index]!.top - positions[row[0]!]!.top <= ROW_TOLERANCE) {
            row.push(index);
        } else {
            rows.push([index]);
        }
    }
    for (const row of rows) {
        row.sort((a, b) => positions[a]!.left - positions[b]!.left || a - b);
    }

    const rowIndex = rows.findIndex((row) => row.includes(current));
    const row = rows[rowIndex]!;
    const column = row.indexOf(current);

    /** 在目标行里找离当前列水平位置最近的那一格 */
    const nearestIn = (target: number[] | undefined) => {
        if (!target) {
            return current;
        }
        let best = target[0]!;
        for (const index of target) {
            if (
                Math.abs(positions[index]!.left - here.left) <
                Math.abs(positions[best]!.left - here.left)
            ) {
                best = index;
            }
        }
        return best;
    };

    switch (key) {
        case "ArrowRight":
            return row[column + 1] ?? current;
        case "ArrowLeft":
            return row[column - 1] ?? current;
        case "ArrowDown":
            return nearestIn(rows[rowIndex + 1]);
        case "ArrowUp":
            return nearestIn(rows[rowIndex - 1]);
        case "Home":
            return ctrl ? rows[0]![0]! : row[0]!;
        case "End":
            return ctrl ? rows[rows.length - 1]!.at(-1)! : row.at(-1)!;
        default:
            return current;
    }
}
