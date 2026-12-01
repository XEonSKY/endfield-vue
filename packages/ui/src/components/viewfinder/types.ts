/** 取景角的臂长档位：16 / 24px */
export type ViewfinderSize = "sm" | "md";

/** 四角读数：坐标、比例、版本、时间码；必须是真实的数据，没有就不放 */
export interface ViewfinderReadouts {
    topLeft?: string | number;
    topRight?: string | number;
    bottomLeft?: string | number;
    bottomRight?: string | number;
}
