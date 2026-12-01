/**
 * 底纹的三种语气：
 * - `dots` 点阵，印刷网点，弹窗、卡片、面板的底；
 * - `grid` 工程网格，图纸与坐标；
 * - `contour` 等高线，测绘与地形，偏向一角并被容器边缘截断。
 */
export type TextureVariant = "dots" | "grid" | "contour";
