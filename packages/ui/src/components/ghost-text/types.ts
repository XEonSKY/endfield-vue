/**
 * 镂空字的三种画法：
 * - `hatch` 字形透明，用细斜纹填充；
 * - `outline` 字形透明，只有一圈浅色描边；
 * - `solid` 纯墨色，越过容器边界被截断。
 */
export type GhostTextVariant = "hatch" | "outline" | "solid";
