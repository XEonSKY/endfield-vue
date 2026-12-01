/** 轻提示的语气：决定文字前的小图形与颜色 */
export type ToastTone = "neutral" | "info" | "success" | "warning" | "danger";

/** 轻提示出现的位置 */
export type ToastPlacement =
    | "top-left"
    | "top-center"
    | "top-right"
    | "bottom-left"
    | "bottom-center"
    | "bottom-right";

/** 轻提示里的一个操作，例如"撤销" */
export interface ToastAction {
    /** 按钮文字 */
    label: string;
    /** 点了之后做什么；提示随即关掉 */
    onClick: () => void;
}

/** 弹出一条轻提示的参数 */
export interface ToastOptions {
    /** 一句话 */
    message: string;
    /** 语气，默认 neutral（没有小图形） */
    tone?: ToastTone;
    /** 一个操作；带操作的提示会多停一会儿 */
    action?: ToastAction;
    /** 停留多久，毫秒；0 表示一直留着直到被关掉 */
    duration?: number;
}

/** 命令式调用轻提示的接口 */
export interface ToastApi {
    /** 弹出一条，返回它的 id */
    (input: string | ToastOptions): string;
    /** 关掉指定的一条；不传 id 就关掉最近的一条 */
    dismiss: (id?: string) => void;
    /** 全部清掉（包含排队中的） */
    clear: () => void;
}

/** 队列里的一条提示 */
export interface ToastItem {
    id: string;
    message: string;
    tone: ToastTone;
    duration: number;
    action?: ToastAction;
}

/** 轻提示容器的参数 */
export interface ToastProviderProps {
    /** 出现在哪；本库保留上游没有的六向摆放，默认右下角 */
    placement?: ToastPlacement;
    /** 默认停留多久，毫秒；建议 2 – 4 秒 */
    duration?: number;
    /** 同时最多显示几条，其余排队；默认 1，与上游一致 */
    limit?: number;
    /** 提示区域的读屏名称 */
    label?: string;
    /** 关闭按钮的读屏名称 */
    closeLabel?: string;
}
