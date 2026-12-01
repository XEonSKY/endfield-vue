<script setup lang="ts">
import { nextTick, onBeforeUnmount, onMounted, provide, ref, useId, watch } from "vue";
import { TOC_KEY } from "./types";

/**
 * 页内目录。对应 endfield-ui 的 Toc。
 * @description 这一页有哪几节、现在看到了哪一节；用 IntersectionObserver
 * 观察各小节的标题，滚到上沿之下就算"到了"。位置由使用方给，通常吸顶。
 */
const props = withDefaults(defineProps<{
    /** 列表上面的一行小标；有它时目录以它命名 */
    title?: string;
    /** 视口上沿往下让多少像素才算"到了"；页面有吸顶页头时传页头高度 */
    offset?: number;
    /** 内容在哪个滚动容器里；不传就是整个页面（元素或选择器） */
    target?: HTMLElement | string | null;
    /** 目录的名称；没有 title 时用它，都没有就退回"本页目录" */
    label?: string;
}>(), {
    title: undefined,
    offset: 0,
    target: null,
    label: undefined
});

const emit = defineEmits<{
    activeChange: [section: string | null];
}>();

const navRef = ref<HTMLElement | null>(null);
const titleId = useId();
const sections = ref<string[]>([]);
const active = ref<string | null>(null);

let observer: IntersectionObserver | null = null;
let root: Element | null = null;
/** 点了一项之后的一小段时间里不让观察结果改掉它 */
let pinnedUntil = 0;

/**
 * 把 target 解析成滚动容器。
 * @returns 容器元素；整个页面时是 null
 */
function resolveRoot(): Element | null {
    const target = props.target;
    if (!target || typeof document === "undefined") {
        return null;
    }
    return typeof target === "string"
        ? document.querySelector<HTMLElement>(target)
        : target;
}

/**
 * 换当前小节并通知外面；同一个值不重复播报。
 * @param next 小节 id
 */
function setActive(next: string | null) {
    if (active.value === next) {
        return;
    }
    active.value = next;
    emit("activeChange", next);
}

/**
 * 滚到页面（或容器）底部了没有。
 * @returns 到底时为 true
 */
function atBottom(): boolean {
    const element = resolveRoot();
    if (element) {
        return element.scrollHeight - element.scrollTop - element.clientHeight <= 1;
    }
    const doc = document.documentElement;
    return window.innerHeight + window.scrollY >= doc.scrollHeight - 1;
}

/**
 * 目录里的最后一节。
 * @returns 小节 id；一节都没有时是 null
 */
function lastSection(): string | null {
    return sections.value.length > 0
        ? sections.value[sections.value.length - 1] ?? null
        : null;
}

/**
 * 重新建立观察：先断开旧的，再把目录里登记过的各节接上。
 * @description 节的顶边进入视口上沿往下 offset 的那条线算可见；
 * 取目录顺序里第一个可见的，这样跨节时不会来回跳。
 */
function observeSections() {
    observer?.disconnect();
    observer = null;
    if (typeof IntersectionObserver === "undefined") {
        return;
    }
    root = resolveRoot();
    const visible = new Set<string>();

    observer = new IntersectionObserver(
        (entries) => {
            for (const entry of entries) {
                const id = (entry.target as HTMLElement).id;
                if (entry.isIntersecting) {
                    visible.add(id);
                } else {
                    visible.delete(id);
                }
            }
            if (Date.now() < pinnedUntil) {
                return;
            }
            // 最后一节往往很短，顶边永远进不了上沿那条带：到底时直接认它
            if (atBottom()) {
                setActive(lastSection());
                return;
            }
            const first = sections.value.find((id) => visible.has(id));
            setActive(first ?? null);
        },
        {
            root,
            rootMargin: `-${props.offset}px 0px -66% 0px`,
            threshold: 0
        }
    );

    for (const id of sections.value) {
        const element = document.getElementById(id);
        if (element) {
            observer.observe(element);
        }
    }
}

/**
 * 项挂上时登记小节；重复登记直接忽略。
 * @param section 小节 id
 */
function registerSection(section: string) {
    if (!section || sections.value.includes(section)) {
        return;
    }
    sections.value = [...sections.value, section];
}

/**
 * 项卸载时摘掉小节。
 * @param section 小节 id
 */
function unregisterSection(section: string) {
    sections.value = sections.value.filter((id) => id !== section);
}

/**
 * 点了一项：立刻亮起它，直到用户自己再滚。
 * @param section 小节 id
 */
function pick(section: string) {
    pinnedUntil = Date.now() + 700;
    setActive(section);

    const element = document.getElementById(section);
    if (!element) {
        return;
    }
    const reduce = typeof window.matchMedia === "function"
        && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const behavior: ScrollBehavior = reduce ? "auto" : "smooth";
    const container = resolveRoot();

    if (container) {
        const top = element.getBoundingClientRect().top
            - container.getBoundingClientRect().top
            + container.scrollTop
            - props.offset;
        container.scrollTo({ top, behavior });
        return;
    }
    const top = element.getBoundingClientRect().top + window.scrollY - props.offset;
    window.scrollTo({ top, behavior });
}

provide(TOC_KEY, {
    active,
    pick,
    registerSection,
    unregisterSection
});

watch(sections, () => {
    void nextTick(observeSections);
});

watch(
    () => [props.offset, props.target],
    () => {
        void nextTick(observeSections);
    }
);

/**
 * 滚动时补一次"到底"的判断。
 * @description 观察结果只在可见性变化时来，最后一节进不了那条带就一直不会有回调；
 * 这里在滚到底时主动把当前项定到最后一节，和上游"滚到底认最后一节"一致。
 */
function onScroll() {
    if (Date.now() < pinnedUntil || !atBottom()) {
        return;
    }
    setActive(lastSection());
}

onMounted(() => {
    // 容器里的滚动不冒泡，用捕获阶段在 document 上一次收齐；页面的滚动也在这里
    document.addEventListener("scroll", onScroll, { capture: true, passive: true });
    void nextTick(observeSections);
});

onBeforeUnmount(() => {
    document.removeEventListener("scroll", onScroll, { capture: true });
    observer?.disconnect();
    observer = null;
});

/* 目录自己能滚的时候，当前项保持在看得见的范围里 */
watch(active, () => {
    const nav = navRef.value;
    if (!nav || nav.scrollHeight <= nav.clientHeight + 1) {
        return;
    }
    const link = nav.querySelector<HTMLElement>("[aria-current]");
    if (!link) {
        return;
    }
    const box = nav.getBoundingClientRect();
    const rect = link.getBoundingClientRect();
    if (rect.top < box.top) {
        nav.scrollTop -= box.top - rect.top + 8;
    } else if (rect.bottom > box.bottom) {
        nav.scrollTop += rect.bottom - box.bottom + 8;
    }
});
</script>

<template>
    <nav
        ref="navRef"
        class="ef-toc"
        :aria-label="label ?? (title ? undefined : '本页目录')"
        :aria-labelledby="!label && title ? titleId : undefined"
    >
        <p
            v-if="title"
            :id="titleId"
            class="ef-toc__title"
        >
            {{ title }}
        </p>
        <ul class="ef-toc__list">
            <slot />
        </ul>
    </nav>
</template>

<style scoped>
.ef-toc {
    color: var(--ef-ink);
    font-size: var(--text-sm);
}

.ef-toc__title {
    padding-left: 1rem;
    margin: 0 0 0.5rem;
    color: var(--ef-ink-secondary);
    font-family: var(--font-tech);
    font-size: var(--text-xs);
}

/* 引线：从头贯到尾的一条细线；当前项那一段是压在它上面的粗条 */
.ef-toc__list {
    position: relative;
    padding: 0;
    margin: 0;
    list-style: none;
}

.ef-toc__list::before {
    position: absolute;
    top: 0;
    bottom: 0;
    left: 0;
    z-index: 0;
    width: 1px;
    background-color: var(--ef-line);
    content: "";
}

/* 高对比模式下引线的浅灰会被系统换成画布色：改画正文色，才看得出目录是连着的 */
@media (forced-colors: active) {
    .ef-toc__list::before {
        background-color: CanvasText;
    }
}
</style>
