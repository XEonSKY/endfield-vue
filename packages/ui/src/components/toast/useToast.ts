import { inject, type InjectionKey } from "vue";
import type { ToastApi } from "./types";

export const TOAST_KEY: InjectionKey<ToastApi> = Symbol("ef-toast");

/** 默认停留 3 秒，和上游 endfield-ui 的 ToastProvider 一致 */
export const DEFAULT_TOAST_DURATION = 3000;

/** 默认同时只显示 1 条，和上游一致；多出来的排队 */
export const DEFAULT_TOAST_LIMIT = 1;

/**
 * 弹出轻提示。
 * @description 要在 EfToastProvider 里用；不在里面时抛错，方便尽早发现用错了位置。
 * @returns 可调用的 toast：toast("已保存")、toast({ message, tone, action })
 */
export function useToast(): ToastApi {
    const api = inject(TOAST_KEY, null);
    if (!api) {
        throw new Error("useToast 要在 <EfToastProvider> 里面用");
    }
    return api;
}
