/**
 * 斜纹的三档密度：
 * - `bold` 墨色 5% 的宽斜带，跟随主题，条带状表面用；
 * - `mid` 比底色亮一档的斜带，压在深色控件上，不随主题变；
 * - `fine` 很细的墨色斜带，填未探索的区域。
 */
export type HatchDensity = "fine" | "mid" | "bold";
