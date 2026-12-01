import EfTexture from "./EfTexture.vue";

export { default as EfTexture } from "./EfTexture.vue";
export type { TextureVariant } from "./types";

/** EfTexture 的 props 类型；由组件实例推导，避免与 SFC 内的定义漂移 */
export type TextureProps = InstanceType<typeof EfTexture>["$props"];
