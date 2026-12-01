import EfImageViewer from "./EfImageViewer.vue";
import EfImageViewerItem from "./EfImageViewerItem.vue";

export { default as EfImageViewer } from "./EfImageViewer.vue";
export { default as EfImageViewerItem } from "./EfImageViewerItem.vue";
export type { ImageViewerRatio } from "./types";

/** EfImageViewer 的 props 类型；由组件实例推导，避免与 SFC 内的定义漂移 */
export type ImageViewerProps = InstanceType<typeof EfImageViewer>["$props"];

/** EfImageViewerItem 的 props 类型；由组件实例推导，避免与 SFC 内的定义漂移 */
export type ImageViewerItemProps = InstanceType<typeof EfImageViewerItem>["$props"];
