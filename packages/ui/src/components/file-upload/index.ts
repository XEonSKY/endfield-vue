import EfFileUpload from "./EfFileUpload.vue";
import EfFileItem from "./EfFileItem.vue";

export { default as EfFileUpload } from "./EfFileUpload.vue";
export { default as EfFileItem } from "./EfFileItem.vue";
export type {
    FileItemStatus,
    FileRejectReason,
    FileRejection,
    FileUploadLabels,
    FileUploadSize
} from "./types";

/** EfFileUpload 的 props 类型；由组件实例推导，避免与 SFC 内的定义漂移 */
export type FileUploadProps = InstanceType<typeof EfFileUpload>["$props"];

/** EfFileItem 的 props 类型；由组件实例推导，避免与 SFC 内的定义漂移 */
export type FileItemProps = InstanceType<typeof EfFileItem>["$props"];
