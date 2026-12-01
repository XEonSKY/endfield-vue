<script setup lang="ts">
import { Lock, Plus, useToast } from "endfield-vue";

/**
 * 展厅第八组：媒体、日程与工具类组件。
 * @description 单独成文件，避免展厅主文件过长；所有状态都在组件内部。
 */
const toast = useToast();

function showToast() {
    toast({ message: "档案已同步到本地", tone: "success" });
}
</script>

<template>
    <section
        id="more"
        class="gblock"
    >
        <div class="gblock__head">
            <span class="gblock__index">08</span>
            <h2 class="gblock__title">
                媒体、日程与更多
            </h2>
            <span class="gblock__meta">MEDIA / SCHEDULE / TOOLBAR / TOAST</span>
        </div>

        <div class="demos">
            <article class="demo demo--wide">
                <span class="demo__label">Carousel</span>
                <div class="demo__stage demo__stage--column">
                    <EfCarousel
                        label="站点影像"
                        ratio="21/9"
                        dots
                        loop
                    >
                        <EfCarouselSlide
                            title="荒原站全景"
                            description="03 号机组与两座冷却塔。"
                        >
                            <div class="media-placeholder media-placeholder--wide">
                                <span>01 / PANORAMA</span>
                            </div>
                        </EfCarouselSlide>
                        <EfCarouselSlide
                            title="夜间巡检"
                            description="通信塔顶端的信标。"
                        >
                            <div class="media-placeholder media-placeholder--wide media-placeholder--dark">
                                <span>02 / NIGHT WATCH</span>
                            </div>
                        </EfCarouselSlide>
                        <EfCarouselSlide
                            title="排水系统"
                            description="主泵与备用泵的切换记录。"
                        >
                            <div class="media-placeholder media-placeholder--wide">
                                <span>03 / DRAINAGE</span>
                            </div>
                        </EfCarouselSlide>
                    </EfCarousel>
                </div>
            </article>

            <article class="demo">
                <span class="demo__label">MediaCard / PlayButton</span>
                <div class="demo__stage demo__stage--column">
                    <EfMediaCard
                        title="行动记录：荒原站"
                        category="影像档案"
                        date="2026.11.28"
                        video
                    >
                        <template #media>
                            <div class="media-placeholder">
                                <span>PV / 03</span>
                            </div>
                        </template>
                    </EfMediaCard>
                    <EfPlayButton aria-label="播放行动记录" />
                </div>
            </article>

            <article class="demo">
                <span class="demo__label">ItemGrid / ItemSlot</span>
                <div class="demo__stage">
                    <EfItemGrid :columns="4">
                        <EfItemSlot
                            name="冷却剂"
                            count="×2"
                            :rarity="3"
                            selected
                        >
                            <span class="item-glyph">冷</span>
                        </EfItemSlot>
                        <EfItemSlot
                            name="备用滤芯"
                            count="×1"
                            :rarity="2"
                        >
                            <span class="item-glyph">滤</span>
                        </EfItemSlot>
                        <EfItemSlot
                            name="源石碎片"
                            count="×12"
                            :rarity="4"
                            is-new
                        >
                            <span class="item-glyph">源</span>
                        </EfItemSlot>
                        <EfItemSlot
                            name="未知物品"
                            unowned
                        />
                    </EfItemGrid>
                </div>
            </article>

            <article class="demo">
                <span class="demo__label">Countdown / Toolbar</span>
                <div class="demo__stage demo__stage--column">
                    <EfCountdown
                        to="2026-12-05T12:00:00+08:00"
                        deadline-label="下次维护"
                    />
                    <EfToolbar aria-label="视图工具">
                        <EfToolbarButton aria-label="新增">
                            <Plus :size="16" />
                        </EfToolbarButton>
                        <EfToolbarToggle default-pressed>
                            加重线
                        </EfToolbarToggle>
                        <EfToolbarSeparator />
                        <EfToolbarButton>
                            打印
                        </EfToolbarButton>
                        <EfToolbarButton
                            aria-label="锁定"
                            disabled
                        >
                            <Lock :size="16" />
                        </EfToolbarButton>
                    </EfToolbar>
                </div>
            </article>

            <article class="demo demo--wide">
                <span class="demo__label">Schedule</span>
                <div class="demo__stage demo__stage--column">
                    <EfSchedule
                        label="荒原站排期"
                        start="2026-11-24"
                        end="2026-12-08"
                        today="2026-11-30"
                    >
                        <EfScheduleTrack label="维护">
                            <EfScheduleItem
                                start="2026-11-25"
                                end="2026-11-27"
                                title="冷却回路检修"
                                type="维护"
                            />
                            <EfScheduleItem
                                start="2026-12-02"
                                end="2026-12-04"
                                title="通信塔校准"
                                type="维护"
                            />
                        </EfScheduleTrack>
                        <EfScheduleTrack label="行动">
                            <EfScheduleItem
                                start="2026-11-28"
                                end="2026-12-01"
                                title="荒原勘察"
                                type="行动"
                                variant="system"
                            />
                        </EfScheduleTrack>
                    </EfSchedule>
                </div>
            </article>

            <article class="demo">
                <span class="demo__label">ScrollArea</span>
                <div class="demo__stage demo__stage--column">
                    <EfScrollArea
                        label="巡检记录"
                        style="height: 160px; max-width: 100%"
                    >
                        <div
                            v-for="i in 12"
                            :key="i"
                            class="scroll-row"
                        >
                            <span>记录 {{ String(i).padStart(2, "0") }}</span>
                            <span class="muted">冷却回路压力 61%</span>
                        </div>
                    </EfScrollArea>
                </div>
            </article>

            <article class="demo">
                <span class="demo__label">Toast</span>
                <div class="demo__stage">
                    <EfButton
                        variant="light"
                        @click="showToast"
                    >
                        弹出轻提示
                    </EfButton>
                </div>
            </article>
        </div>
    </section>
</template>

<style scoped>
.gblock {
    margin-top: 56px;
}

.gblock__head {
    display: flex;
    flex-wrap: wrap;
    gap: 8px 12px;
    align-items: baseline;
    padding-bottom: 10px;
    margin-bottom: 16px;
    border-bottom: 1px solid var(--ef-line);
}

.gblock__index {
    color: var(--ef-accent-ink);
    font-family: var(--font-tech);
    font-size: var(--text-xs);
    letter-spacing: 0.1em;
}

.gblock__title {
    margin: 0;
    font-size: var(--text-xl);
    line-height: 1.1;
}

.gblock__meta {
    margin-left: auto;
    color: var(--ef-ink-tertiary);
    font-family: var(--font-tech);
    font-size: var(--text-micro);
    letter-spacing: 0.1em;
}

.demos {
    display: grid;
    gap: 16px;
    grid-template-columns: repeat(auto-fill, minmax(320px, 1fr));
}

.demo {
    display: flex;
    flex-direction: column;
    overflow: hidden;
    background: var(--ef-surface);
    border: 1px solid var(--ef-line);
}

.demo--wide {
    grid-column: 1 / -1;
}

.demo__label {
    padding: 8px 12px;
    color: var(--ef-ink-tertiary);
    font-family: var(--font-tech);
    font-size: var(--text-micro);
    letter-spacing: 0.08em;
    text-transform: uppercase;
    border-bottom: 1px solid var(--ef-line);
}

.demo__stage {
    display: flex;
    flex-wrap: wrap;
    gap: 12px;
    align-items: center;
    padding: 16px;
    background-image: radial-gradient(
        circle,
        color-mix(in srgb, var(--ef-ink) 6%, transparent) 1px,
        transparent 1.5px
    );
    background-size: 16px 16px;
}

.demo__stage--column {
    flex-direction: column;
    align-items: stretch;
}

.muted {
    margin: 0;
    color: var(--ef-ink-secondary);
    font-size: var(--text-sm);
}

.media-placeholder {
    display: flex;
    align-items: flex-end;
    justify-content: flex-start;
    width: 100%;
    aspect-ratio: 16 / 9;
    padding: 12px;
    color: var(--ef-ink-tertiary);
    font-family: var(--font-tech);
    font-size: var(--text-micro);
    letter-spacing: 0.12em;
    background:
        linear-gradient(135deg, transparent 0 48%, color-mix(in srgb, var(--ef-ink) 8%, transparent) 48% 52%, transparent 52%),
        var(--ef-surface-muted);
    border: 1px solid var(--ef-line);
}

.media-placeholder--wide {
    aspect-ratio: 21 / 9;
}

.media-placeholder--dark {
    color: var(--ef-ink-inverse);
    background:
        linear-gradient(135deg, transparent 0 48%, rgb(255 255 255 / 0.08) 48% 52%, transparent 52%),
        var(--ef-surface-inverse);
}

.item-glyph {
    display: inline-flex;
    align-items: center;
    justify-content: center;
    width: 100%;
    height: 100%;
    color: var(--ef-ink);
    font-family: var(--font-display);
    font-size: var(--text-2xl);
    background: var(--ef-surface-muted);
}

.scroll-row {
    display: flex;
    gap: 12px;
    justify-content: space-between;
    padding: 10px 12px;
    font-size: var(--text-sm);
    border-bottom: 1px solid var(--ef-line);
}

@media (max-width: 720px) {
    .demos {
        grid-template-columns: minmax(0, 1fr);
    }

    .gblock__meta {
        display: none;
    }
}
</style>
