import { onBeforeUnmount, onMounted, ref, watch, type Ref } from "vue";

/** 滚动停下之后多久算"停稳了"。没有 scrollend 事件的浏览器靠它 */
const SETTLE_MS = 120;

/** useSnapTrack 的入参 */
export interface SnapTrackOptions {
    /** 当前是第几张，从 0 起 */
    getIndex: () => number;
    /** 一共几张 */
    getCount: () => number;
    /** 用户自己滑、停稳在了第几张 */
    onSettle: (index: number) => void;
}

/** useSnapTrack 的返回值 */
export interface SnapTrack {
    /** 交给滚动容器 */
    trackRef: Ref<HTMLDivElement | null>;
    /** 交给滚动容器的 scroll 事件 */
    onScroll: () => void;
}

/**
 * 一条横向滚动加滚动吸附的轨道，每一张和轨道一样宽。下标和滚动位置互相跟：
 * 下标变了轨道滚过去；用户自己滑的时候反过来，等滚动停稳，由停下的位置定下标。
 * 手势、惯性、吸附都是浏览器的。媒体轮播和图片查看共用这份逻辑。
 * @param options 下标、总数与停稳后的回调
 * @returns 轨道引用与滚动处理
 */
export function useSnapTrack(options: SnapTrackOptions): SnapTrack {
    const trackRef = ref<HTMLDivElement | null>(null);
    let settleTimer: ReturnType<typeof setTimeout> | undefined;
    let observer: ResizeObserver | undefined;
    let placed = false;

    /** 滚到当前下标那一张；宽度还是 0（还没布局）时什么也不做 */
    function place() {
        const track = trackRef.value;
        const index = options.getIndex();
        if (!track || track.clientWidth === 0) {
            return;
        }
        if (Math.round(track.scrollLeft / track.clientWidth) === index) {
            return;
        }
        const first = !placed;
        placed = true;
        track.scrollTo({
            left: index * track.clientWidth,
            behavior: first ? "auto" : "smooth"
        });
    }

    watch(() => options.getIndex(), place, { immediate: true, flush: "post" });

    onMounted(() => {
        const track = trackRef.value;
        if (!track || typeof ResizeObserver === "undefined") {
            return;
        }
        // 宽度变了：轨道的滚动位置是像素，会错开，重新对到当前这一张（不要动画）
        observer = new ResizeObserver(() => {
            const element = trackRef.value;
            if (!element || element.clientWidth === 0) {
                return;
            }
            element.scrollTo({
                left: options.getIndex() * element.clientWidth,
                behavior: "auto"
            });
        });
        observer.observe(track);
    });

    onBeforeUnmount(() => {
        clearTimeout(settleTimer);
        observer?.disconnect();
    });

    // 用户自己滑：等滚动停稳，由停下的位置定下标。滚动途中不改——
    // 翻页钮触发的滚动会路过中间那几张
    function onScroll() {
        clearTimeout(settleTimer);
        settleTimer = setTimeout(() => {
            const track = trackRef.value;
            if (!track || track.clientWidth === 0) {
                return;
            }
            const stopped = Math.round(track.scrollLeft / track.clientWidth);
            const last = Math.max(0, options.getCount() - 1);
            options.onSettle(Math.min(Math.max(stopped, 0), last));
        }, SETTLE_MS);
    }

    return { trackRef, onScroll };
}
