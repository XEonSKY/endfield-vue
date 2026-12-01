<script setup lang="ts">
import { computed, ref } from "vue";
import MoreShowcase from "./MoreShowcase.vue";
import {
    ChevronDown,
    Lock,
    Plus,
    Upload
} from "endfield-vue";

/**
 * 实时组件展厅。
 * @description 顶部清单扫描组件目录，随文件变化刷新；下方是各组件的真实渲染。
 * 新增组件目录（带 index.ts）后，进度条与待完成清单会一起更新。
 */

/** 计划移植的全部组件（与文档侧栏一致） */
const ALL_SLUGS = [
    "accordion", "alert", "avatar", "back-to-top", "badge", "bracket-title", "breadcrumb",
    "button", "button-group", "calendar", "carousel", "checkbox", "chip", "combobox",
    "completion-banner", "context-menu", "corner-brackets", "countdown", "data-row",
    "date-picker", "dash-indicator", "dialog", "drawer", "dropdown-menu", "empty-state",
    "field", "file-upload", "flyout-bar", "ghost-text", "hatch", "hazard-stripe",
    "hover-card", "icon-button", "image-viewer", "input", "item-slot", "kbd", "list",
    "loader", "marquee", "media-card", "nav-action", "nav-menu", "navigator", "otp-input",
    "page-header", "pagination", "panel", "play-button", "popover", "progress", "radio",
    "rec-indicator", "registration-strip", "rolling-number", "schedule", "scroll-area",
    "scroll-hint", "section-title", "segmented-control", "select", "side-rail", "skeleton",
    "slider", "sparkline", "spinner", "splash-screen", "stat", "stepper", "steps", "switch",
    "table", "tabs", "tag", "tag-input", "term", "textarea", "texture", "tick-ring",
    "timeline", "toast", "toc", "toolbar", "tooltip", "top-bar", "viewfinder"
];

/** 扫描组件目录：新增一个带 index.ts 的目录就会出现在这里 */
const modules = import.meta.glob("../../../../packages/ui/src/components/*/index.ts", { eager: true });
const completedSlugs = Object.keys(modules)
    .map((path) => path.split("/").slice(-2, -1)[0])
    .filter((slug): slug is string => Boolean(slug) && ALL_SLUGS.includes(slug));
const missingSlugs = ALL_SLUGS.filter((slug) => !completedSlugs.includes(slug));
const progress = computed(() => Math.round((completedSlugs.length / ALL_SLUGS.length) * 100));

/* —— 示例状态 —— */
const input = ref("");
const textarea = ref("巡检记录：冷却回路压力正常。");
const checked = ref(true);
const radio = ref("standard");
const switchOn = ref(true);
const segment = ref("24");
const otp = ref("");
const stepper = ref(3);
const slider = ref(42);
const range = ref<readonly [number, number]>([20, 70]);
const select = ref("pump");
const combo = ref("P-201");
const tags = ref(["巡检", "夜班"]);
const date = ref("2026-11-30");
const tab = ref("overview");
const page = ref(1);
const step = ref(1);
const navIndex = ref(0);
const chipSelected = ref(true);
const alertOpen = ref(true);
const dialogOpen = ref(false);
const drawerOpen = ref(false);
const menuOpen = ref(false);

const selectItems = [
    { value: "pump", label: "排水泵" },
    { value: "tower", label: "通信塔" },
    { value: "cooler", label: "冷却塔" }
];
const comboItems = [
    { value: "P-201", label: "P-201 主排水泵" },
    { value: "P-204", label: "P-204 备用排水泵" },
    { value: "T-118", label: "T-118 通信塔" }
];
const navItems = ["谷地", "第七勘探区", "荒原"];
const sparkData = [42, 48, 51, 47, 55, 62, 58, 64, 70, 66, 72, 78];
const sliderMarks = [{ value: 0 }, { value: 50, label: "50" }, { value: 100 }];
</script>

<template>
    <main class="site-main gallery">
        <header class="gallery__head">
            <p class="site-kicker">
                LIVE GALLERY / REAL COMPONENTS
            </p>
            <h1 class="site-title">
                组件展厅
            </h1>
            <p class="site-lead">
                下面每一块都是库里的真实组件，可以直接点击、输入、切换主题。
                顶部清单扫描 <code>packages/ui/src/components</code> 得出，移植进度实时更新。
            </p>

            <div class="status">
                <EfProgress
                    :value="progress"
                    show-value
                    aria-label="移植进度"
                />
                <p class="status__meta">
                    已完成 <strong>{{ completedSlugs.length }}</strong> / {{ ALL_SLUGS.length }} 个目录
                    <span class="status__dot">·</span>
                    待完成 {{ missingSlugs.length }} 个
                </p>
                <details
                    v-if="missingSlugs.length"
                    class="status__missing"
                >
                    <summary>查看待完成清单</summary>
                    <div class="chips">
                        <code
                            v-for="slug in missingSlugs"
                            :key="slug"
                            class="chip"
                        >{{ slug }}</code>
                    </div>
                </details>
            </div>
        </header>

        <!-- 01 基础 -->
        <section
            id="basics"
            class="gblock"
        >
            <div class="gblock__head">
                <span class="gblock__index">01</span>
                <h2 class="gblock__title">
                    基础控件
                </h2>
                <span class="gblock__meta">BUTTON / TAG / PANEL / TABS</span>
            </div>

            <div class="demos">
                <article class="demo demo--wide">
                    <span class="demo__label">Button · 六种变体</span>
                    <div class="demo__stage">
                        <EfButton>控制</EfButton>
                        <EfButton variant="action">
                            行动
                        </EfButton>
                        <EfButton variant="light">
                            浅色
                        </EfButton>
                        <EfButton variant="back">
                            返回
                        </EfButton>
                        <EfButton variant="text">
                            查看详情
                        </EfButton>
                        <EfButton variant="danger">
                            销毁
                        </EfButton>
                        <EfButton disabled>
                            禁用
                        </EfButton>
                    </div>
                </article>

                <article class="demo">
                    <span class="demo__label">Button · 尺寸 / 加载 / 图标</span>
                    <div class="demo__stage demo__stage--column">
                        <div class="row">
                            <EfButton size="sm">
                                小
                            </EfButton>
                            <EfButton>中</EfButton>
                            <EfButton size="lg">
                                大
                            </EfButton>
                        </div>
                        <div class="row">
                            <EfButton
                                loading
                                loading-text="同步中"
                            >
                                同步
                            </EfButton>
                            <EfButton variant="light">
                                <template #icon-start>
                                    <Upload :size="14" />
                                </template>
                                上传
                            </EfButton>
                            <EfButton
                                variant="action"
                                loading
                            >
                                执行
                            </EfButton>
                        </div>
                    </div>
                </article>

                <article class="demo">
                    <span class="demo__label">IconButton / ButtonGroup</span>
                    <div class="demo__stage">
                        <EfIconButton aria-label="新增">
                            <Plus :size="16" />
                        </EfIconButton>
                        <EfIconButton
                            aria-label="锁定"
                            variant="floating"
                        >
                            <Lock :size="16" />
                        </EfIconButton>
                        <EfButtonGroup>
                            <EfButton size="sm">
                                日
                            </EfButton>
                            <EfButton size="sm">
                                周
                            </EfButton>
                            <EfButton size="sm">
                                月
                            </EfButton>
                        </EfButtonGroup>
                    </div>
                </article>

                <article class="demo">
                    <span class="demo__label">Tag / Badge / Kbd</span>
                    <div class="demo__stage demo__stage--column">
                        <div class="row">
                            <EfTag>归档</EfTag>
                            <EfTag variant="outline">
                                外部
                            </EfTag>
                            <EfTag variant="muted">
                                草稿
                            </EfTag>
                            <EfTag variant="accent">
                                当前
                            </EfTag>
                            <EfTag
                                variant="outline"
                                closable
                            >
                                可关闭
                            </EfTag>
                        </div>
                        <div class="row">
                            <EfBadge :count="12">
                                <span class="icon-box"><Lock :size="18" /></span>
                            </EfBadge>
                            <EfBadge dot>
                                <span class="icon-box"><Upload :size="18" /></span>
                            </EfBadge>
                            <EfKbd>⌘</EfKbd>
                            <EfKbd>K</EfKbd>
                        </div>
                    </div>
                </article>

                <article class="demo demo--wide">
                    <span class="demo__label">SectionTitle / BracketTitle / Panel</span>
                    <div class="demo__stage demo__stage--column">
                        <EfSectionTitle
                            latin="Bulletin"
                            meta="// 最新情报　2026.11.30"
                        >
                            最新情报
                        </EfSectionTitle>
                        <EfBracketTitle>荒原站 · 03 号机组</EfBracketTitle>
                        <EfPanel>
                            <EfPanelHeader>
                                供电系统
                            </EfPanelHeader>
                            <EfPanelRows>
                                <EfPanelRow label="输出">
                                    1.2 MW
                                </EfPanelRow>
                                <EfPanelRow label="负载">
                                    86%
                                </EfPanelRow>
                            </EfPanelRows>
                        </EfPanel>
                    </div>
                </article>

                <article class="demo demo--wide">
                    <span class="demo__label">Tabs</span>
                    <div class="demo__stage">
                        <EfTabs
                            v-model:value="tab"
                            variant="block"
                        >
                            <EfTabList>
                                <EfTab value="overview">
                                    总览
                                </EfTab>
                                <EfTab value="devices">
                                    设备
                                </EfTab>
                                <EfTab value="logs">
                                    日志
                                </EfTab>
                            </EfTabList>
                            <EfTabPanel value="overview">
                                当前页签：总览。页签用方向键切换。
                            </EfTabPanel>
                            <EfTabPanel value="devices">
                                当前页签：设备。
                            </EfTabPanel>
                            <EfTabPanel value="logs">
                                当前页签：日志。
                            </EfTabPanel>
                        </EfTabs>
                    </div>
                </article>

                <article class="demo">
                    <span class="demo__label">Chip / Avatar</span>
                    <div class="demo__stage demo__stage--column">
                        <div class="row">
                            <EfFilterChip
                                :selected="chipSelected"
                                @click="chipSelected = !chipSelected"
                            >
                                仅看异常
                            </EfFilterChip>
                            <EfResourceChip label="源石 128" />
                        </div>
                        <div class="row">
                            <EfAvatar
                                name="Amiya"
                                status="online"
                            />
                            <EfAvatar
                                name="Chen"
                                size="lg"
                                status="busy"
                            />
                            <EfAvatar
                                name="Kal'tsit"
                                size="xl"
                                status="away"
                            />
                        </div>
                    </div>
                </article>
            </div>
        </section>

        <!-- 02 表单 -->
        <section
            id="forms"
            class="gblock"
        >
            <div class="gblock__head">
                <span class="gblock__index">02</span>
                <h2 class="gblock__title">
                    表单
                </h2>
                <span class="gblock__meta">FIELD / INPUT / SELECT / CHECK</span>
            </div>

            <div class="demos">
                <article class="demo">
                    <span class="demo__label">Field + Input</span>
                    <div class="demo__stage demo__stage--column">
                        <EfField
                            label="代号"
                            required
                            help="两到十二个字母。"
                        >
                            <EfInput
                                v-model:value="input"
                                placeholder="输入代号"
                            />
                        </EfField>
                        <EfField
                            label="邮箱"
                            error="格式不正确，缺少 @。"
                        >
                            <EfInput
                                placeholder="name@example.com"
                                invalid
                            />
                        </EfField>
                    </div>
                </article>

                <article class="demo">
                    <span class="demo__label">Input · 变体 / 前后缀 / Textarea</span>
                    <div class="demo__stage demo__stage--column">
                        <EfInput variant="outline">
                            <template #start>
                                <ChevronDown :size="14" />
                            </template>
                            四边描边
                        </EfInput>
                        <EfInput placeholder="带单位">
                            <template #end>
                                MW
                            </template>
                        </EfInput>
                        <EfTextarea
                            v-model:value="textarea"
                            :rows="3"
                        />
                    </div>
                </article>

                <article class="demo">
                    <span class="demo__label">Checkbox / Radio / Switch</span>
                    <div class="demo__stage demo__stage--column">
                        <EfCheckbox v-model:value="checked">
                            归档时保存原始读数
                        </EfCheckbox>
                        <EfCheckbox :indeterminate="true">
                            部分选中
                        </EfCheckbox>
                        <EfRadioGroup v-model:value="radio">
                            <EfRadio value="draft">
                                草图
                            </EfRadio>
                            <EfRadio value="standard">
                                标准
                            </EfRadio>
                            <EfRadio value="precise">
                                精密
                            </EfRadio>
                        </EfRadioGroup>
                        <div class="row">
                            <EfSwitch v-model:value="switchOn">
                                自动同步
                            </EfSwitch>
                            <EfSwitch
                                v-model:value="switchOn"
                                off-label="关"
                                on-label="开"
                            />
                        </div>
                    </div>
                </article>

                <article class="demo">
                    <span class="demo__label">Segmented / Stepper / Otp</span>
                    <div class="demo__stage demo__stage--column">
                        <EfSegmentedControl v-model:value="segment">
                            <EfSegment value="24">
                                24 小时
                            </EfSegment>
                            <EfSegment value="12">
                                12 小时
                            </EfSegment>
                        </EfSegmentedControl>
                        <div class="row">
                            <EfStepper
                                v-model:value="stepper"
                                :min="1"
                                :max="99"
                            />
                            <EfOtpInput
                                v-model:value="otp"
                                :length="6"
                                :group-size="3"
                            />
                        </div>
                    </div>
                </article>

                <article class="demo">
                    <span class="demo__label">Slider（单值 / 范围）</span>
                    <div class="demo__stage demo__stage--column">
                        <EfSlider
                            v-model:value="slider"
                            show-value
                        />
                        <EfSlider
                            :value="range"
                            :marks="sliderMarks"
                            show-value
                            @update:value="range = $event as readonly [number, number]"
                        />
                    </div>
                </article>

                <article class="demo">
                    <span class="demo__label">Select / Combobox</span>
                    <div class="demo__stage demo__stage--column">
                        <EfSelect
                            v-model:value="select"
                            :items="selectItems"
                        />
                        <EfSelect
                            multiple
                            searchable
                            :items="selectItems"
                            placeholder="多选 + 搜索"
                        />
                        <EfCombobox
                            v-model:value="combo"
                            :items="comboItems"
                        />
                    </div>
                </article>

                <article class="demo">
                    <span class="demo__label">DatePicker / TagInput</span>
                    <div class="demo__stage demo__stage--column">
                        <EfDatePicker v-model:value="date" />
                        <EfTagInput
                            v-model:value="tags"
                            :max="8"
                            placeholder="回车添加标签"
                        />
                    </div>
                </article>

                <article class="demo demo--wide">
                    <span class="demo__label">FileUpload</span>
                    <div class="demo__stage">
                        <EfFileUpload
                            multiple
                            accept=".pdf,image/*"
                            :max-size="10 * 1024 * 1024"
                            description="PDF 或图片，单个不超过 10 MB。"
                        />
                    </div>
                </article>

                <article class="demo demo--wide">
                    <span class="demo__label">Calendar</span>
                    <div class="demo__stage">
                        <EfCalendar v-model:value="date" />
                    </div>
                </article>
            </div>
        </section>

        <!-- 03 反馈 -->
        <section
            id="feedback"
            class="gblock"
        >
            <div class="gblock__head">
                <span class="gblock__index">03</span>
                <h2 class="gblock__title">
                    反馈
                </h2>
                <span class="gblock__meta">ALERT / PROGRESS / SKELETON</span>
            </div>

            <div class="demos">
                <article class="demo demo--wide">
                    <span class="demo__label">Alert · 四种色调</span>
                    <div class="demo__stage demo__stage--column">
                        <EfAlert
                            v-model:open="alertOpen"
                            tone="info"
                            title="巡检将在 02:00 开始"
                            closable
                        >
                            期间设备会短暂离线，档案同步自动暂停。
                        </EfAlert>
                        <EfAlert
                            tone="success"
                            title="同步完成"
                        >
                            共更新 128 条记录。
                        </EfAlert>
                        <EfAlert
                            tone="warning"
                            title="排水泵 #2 高水位告警"
                        >
                            备用泵已接管。
                        </EfAlert>
                        <EfAlert
                            tone="danger"
                            title="冷却回路压力异常"
                        >
                            请立即检查阀门。
                        </EfAlert>
                    </div>
                </article>

                <article class="demo">
                    <span class="demo__label">Progress / ProgressRing</span>
                    <div class="demo__stage demo__stage--column">
                        <EfProgress
                            :value="62"
                            show-value
                        />
                        <EfProgress
                            :segments="6"
                            :value="3"
                            show-value
                        />
                        <EfProgress show-value />
                        <div class="row">
                            <EfProgressRing
                                :value="75"
                                show-value
                            />
                            <EfProgressRing
                                :value="28"
                                :size="56"
                                :thickness="4"
                                show-value
                            />
                        </div>
                    </div>
                </article>

                <article class="demo">
                    <span class="demo__label">Skeleton / Spinner</span>
                    <div class="demo__stage demo__stage--column">
                        <EfSkeleton
                            variant="text"
                            :lines="3"
                        />
                        <EfSkeleton
                            variant="rect"
                            style="height: 48px"
                        />
                        <div class="row">
                            <EfSpinner />
                            <EfSpinner size="sm" />
                        </div>
                    </div>
                </article>

                <article class="demo">
                    <span class="demo__label">EmptyState / CompletionBanner</span>
                    <div class="demo__stage demo__stage--column">
                        <EfEmptyState
                            title="暂无记录"
                            description="完成一次任务后，这里会出现记录。"
                        />
                        <EfCompletionBanner
                            title="巡检完成"
                            description="21 台设备全部通过。"
                        />
                    </div>
                </article>

                <article class="demo demo--wide">
                    <span class="demo__label">Marquee / RecIndicator</span>
                    <div class="demo__stage demo__stage--column">
                        <div class="marquee-box">
                            <EfMarquee>
                                <span class="marquee-text">
                                    SEVENTH SURVEY TEAM / FIELD ARCHIVE / 荒原站 03 号机组 / 信号正常 / 等待下一次巡检
                                </span>
                            </EfMarquee>
                        </div>
                        <EfRecIndicator />
                    </div>
                </article>
            </div>
        </section>

        <!-- 04 浮层 -->
        <section
            id="overlays"
            class="gblock"
        >
            <div class="gblock__head">
                <span class="gblock__index">04</span>
                <h2 class="gblock__title">
                    浮层
                </h2>
                <span class="gblock__meta">TOOLTIP / POPOVER / DIALOG</span>
            </div>

            <div class="demos">
                <article class="demo">
                    <span class="demo__label">Tooltip / Popover</span>
                    <div class="demo__stage">
                        <EfTooltip content="锁定的物品不会被销毁">
                            <EfButton variant="light">
                                悬停查看提示
                            </EfButton>
                        </EfTooltip>
                        <EfPopover
                            title="同步设置"
                            description="同步会在后台进行，不阻塞当前操作。"
                        >
                            <template #trigger>
                                <EfButton>打开气泡</EfButton>
                            </template>
                            <EfButton
                                size="sm"
                                variant="text"
                            >
                                查看同步日志
                            </EfButton>
                        </EfPopover>
                    </div>
                </article>

                <article class="demo">
                    <span class="demo__label">Dialog / Drawer</span>
                    <div class="demo__stage">
                        <EfButton
                            variant="danger"
                            @click="dialogOpen = true"
                        >
                            销毁物资
                        </EfButton>
                        <EfDialog
                            v-model:open="dialogOpen"
                            title="销毁 3 件物资"
                            description="销毁之后无法找回。"
                            alert
                        >
                            <p class="muted">
                                冷却剂 ×2、备用滤芯 ×1。
                            </p>
                            <template #footer>
                                <EfButton
                                    variant="light"
                                    @click="dialogOpen = false"
                                >
                                    取消
                                </EfButton>
                                <EfButton
                                    variant="danger"
                                    @click="dialogOpen = false"
                                >
                                    确认销毁
                                </EfButton>
                            </template>
                        </EfDialog>

                        <EfButton
                            variant="light"
                            @click="drawerOpen = true"
                        >
                            打开抽屉
                        </EfButton>
                        <EfDrawer
                            v-model:open="drawerOpen"
                            title="设备详情"
                            description="P-201 主排水泵"
                            side="right"
                        >
                            <p class="muted">
                                运行 1 284 小时，上次维护 2026-10-02。
                            </p>
                            <EfProgress
                                :value="72"
                                show-value
                            />
                        </EfDrawer>
                    </div>
                </article>

                <article class="demo">
                    <span class="demo__label">DropdownMenu</span>
                    <div class="demo__stage">
                        <EfDropdownMenu
                            v-model:open="menuOpen"
                            aria-label="设备操作"
                        >
                            <template #trigger>
                                <EfButton variant="light">
                                    操作
                                    <template #icon-end>
                                        <ChevronDown :size="14" />
                                    </template>
                                </EfButton>
                            </template>
                            <EfDropdownMenuItem>重命名</EfDropdownMenuItem>
                            <EfDropdownMenuItem>查看详情</EfDropdownMenuItem>
                            <EfDropdownMenuSeparator />
                            <EfDropdownMenuItem tone="danger">
                                停用设备
                            </EfDropdownMenuItem>
                        </EfDropdownMenu>
                    </div>
                </article>
            </div>
        </section>

        <!-- 05 数据展示 -->
        <section
            id="display"
            class="gblock"
        >
            <div class="gblock__head">
                <span class="gblock__index">05</span>
                <h2 class="gblock__title">
                    数据展示
                </h2>
                <span class="gblock__meta">TABLE / LIST / STAT / SPARKLINE</span>
            </div>

            <div class="demos">
                <article class="demo demo--wide">
                    <span class="demo__label">Stat / Sparkline / RollingNumber</span>
                    <div class="demo__stage stats-demo">
                        <EfStat
                            label="输出功率"
                            value="1.2"
                            unit="MW"
                            delta="+6%"
                        />
                        <EfStat
                            label="平均负载"
                            value="64"
                            unit="%"
                            delta="−2%"
                            trend="down"
                        />
                        <div class="spark-cell">
                            <EfSparkline
                                :data="sparkData"
                                tone="info"
                                label="负载走势"
                            />
                            <span class="muted">负载走势</span>
                        </div>
                        <div class="spark-cell">
                            <EfRollingNumber :value="1284" />
                            <span class="muted">运行小时</span>
                        </div>
                    </div>
                </article>

                <article class="demo demo--wide">
                    <span class="demo__label">Table</span>
                    <div class="demo__stage">
                        <EfTable
                            label="设备清单"
                            size="md"
                        >
                            <EfTableHead>
                                <EfTableRow>
                                    <EfTableHeaderCell>编号</EfTableHeaderCell>
                                    <EfTableHeaderCell>名称</EfTableHeaderCell>
                                    <EfTableHeaderCell>状态</EfTableHeaderCell>
                                    <EfTableHeaderCell numeric>
                                        负载
                                    </EfTableHeaderCell>
                                </EfTableRow>
                            </EfTableHead>
                            <EfTableBody>
                                <EfTableRow>
                                    <EfTableCell numeric>
                                        P-201
                                    </EfTableCell>
                                    <EfTableCell row-header>
                                        主排水泵
                                    </EfTableCell>
                                    <EfTableCell>运行</EfTableCell>
                                    <EfTableCell numeric>
                                        72%
                                    </EfTableCell>
                                </EfTableRow>
                                <EfTableRow>
                                    <EfTableCell numeric>
                                        T-118
                                    </EfTableCell>
                                    <EfTableCell row-header>
                                        通信塔
                                    </EfTableCell>
                                    <EfTableCell>运行</EfTableCell>
                                    <EfTableCell numeric>
                                        41%
                                    </EfTableCell>
                                </EfTableRow>
                                <EfTableRow>
                                    <EfTableCell numeric>
                                        C-032
                                    </EfTableCell>
                                    <EfTableCell row-header>
                                        冷却塔
                                    </EfTableCell>
                                    <EfTableCell>维护</EfTableCell>
                                    <EfTableCell numeric>
                                        12%
                                    </EfTableCell>
                                </EfTableRow>
                            </EfTableBody>
                        </EfTable>
                    </div>
                </article>

                <article class="demo">
                    <span class="demo__label">List</span>
                    <div class="demo__stage demo__stage--column">
                        <EfList>
                            <EfListRow selected>
                                排水泵检修记录
                            </EfListRow>
                            <EfListRow>通信塔校准报告</EfListRow>
                            <EfListRow completed>
                                荒原站例行巡检
                            </EfListRow>
                            <EfListRow>冷却塔维护计划</EfListRow>
                        </EfList>
                    </div>
                </article>

                <article class="demo">
                    <span class="demo__label">DataRowList</span>
                    <div class="demo__stage demo__stage--column">
                        <EfDataRowList
                            label="子系统状态"
                            :columns="{ name: '子系统', trend: '负载', reference: '上限' }"
                        >
                            <EfDataRow
                                name="供电"
                                :series="[42, 48, 51, 47, 55, 62]"
                                value="1.2 MW"
                                tone="info"
                                reference="1.5 MW"
                            />
                            <EfDataRow
                                name="冷却"
                                :series="[70, 68, 66, 61, 58, 60]"
                                value="61%"
                                reference="80%"
                            />
                            <EfDataRow
                                name="排水"
                                :series="[30, 28, 33, 45, 52, 84]"
                                value="84%"
                                tone="danger"
                                reference="75%"
                            />
                        </EfDataRowList>
                    </div>
                </article>

                <article class="demo">
                    <span class="demo__label">Accordion</span>
                    <div class="demo__stage demo__stage--column">
                        <EfAccordion :default-value="['a']">
                            <EfAccordionItem
                                value="a"
                                title="供电系统"
                            >
                                输出 1.2 MW，负载 86%。
                            </EfAccordionItem>
                            <EfAccordionItem
                                value="b"
                                title="冷却系统"
                            >
                                回路压力正常，冷却液余量 61%。
                            </EfAccordionItem>
                            <EfAccordionItem
                                value="c"
                                title="通信系统"
                            >
                                链路延迟 12ms。
                            </EfAccordionItem>
                        </EfAccordion>
                    </div>
                </article>

                <article class="demo">
                    <span class="demo__label">Timeline / Term</span>
                    <div class="demo__stage demo__stage--column">
                        <EfTimeline>
                            <EfTimelineItem
                                status="past"
                                date="22:14"
                                title="冷却回路压力回升"
                            />
                            <EfTimelineItem
                                status="current"
                                date="21:48"
                                title="通信塔校准完成"
                            />
                            <EfTimelineItem
                                status="upcoming"
                                date="20:02"
                                title="备用泵切换"
                            />
                        </EfTimeline>
                        <p class="muted">
                            冷却液<EfTerm tone="info">
                                传导效率
                            </EfTerm>下降
                            <EfTerm tone="danger">
                                −8%
                            </EfTerm>，需要补充。
                        </p>
                    </div>
                </article>
            </div>
        </section>

        <!-- 06 导航 -->
        <section
            id="navigation"
            class="gblock"
        >
            <div class="gblock__head">
                <span class="gblock__index">06</span>
                <h2 class="gblock__title">
                    导航
                </h2>
                <span class="gblock__meta">PAGE HEADER / BREADCRUMB / STEPS</span>
            </div>

            <div class="demos">
                <article class="demo demo--wide">
                    <span class="demo__label">PageHeader</span>
                    <div class="demo__stage demo__stage--column">
                        <EfPageHeader
                            title="03 号机组"
                            meta="// FACILITY 03 / 2026.11.30"
                            description="供电、冷却、通信与排水的实时状态。"
                            divider
                        >
                            <template #actions>
                                <EfButton variant="action">
                                    重启机组
                                </EfButton>
                                <EfButton variant="light">
                                    导出日志
                                </EfButton>
                            </template>
                        </EfPageHeader>
                    </div>
                </article>

                <article class="demo">
                    <span class="demo__label">Breadcrumb / Pagination</span>
                    <div class="demo__stage demo__stage--column">
                        <EfBreadcrumb>
                            <EfBreadcrumbItem href="#">
                                终端
                            </EfBreadcrumbItem>
                            <EfBreadcrumbItem href="#">
                                荒原站
                            </EfBreadcrumbItem>
                            <EfBreadcrumbItem current>
                                03 号机组
                            </EfBreadcrumbItem>
                        </EfBreadcrumb>
                        <EfPagination
                            v-model:page="page"
                            :page-count="12"
                            jump
                        />
                    </div>
                </article>

                <article class="demo">
                    <span class="demo__label">Navigator / Steps</span>
                    <div class="demo__stage demo__stage--column">
                        <EfNavigator
                            v-model:index="navIndex"
                            :items="navItems"
                        />
                        <EfSteps
                            :current="step"
                            label="建站流程"
                        >
                            <EfStep
                                title="建站"
                                description="选址、供电"
                                @click="step = 0"
                            />
                            <EfStep
                                title="测绘"
                                @click="step = 1"
                            />
                            <EfStep
                                title="复核"
                                @click="step = 2"
                            />
                            <EfStep title="归档" />
                        </EfSteps>
                    </div>
                </article>

                <article class="demo demo--wide">
                    <span class="demo__label">SideRail</span>
                    <div class="demo__stage side-rail-demo">
                        <EfSideRail>
                            <template #brand>
                                <span class="brand-mark" />
                            </template>
                            <EfSideRailItem
                                label="总览"
                                current
                            />
                            <EfSideRailItem label="设备" />
                            <EfSideRailItem label="档案" />
                            <EfSideRailItem label="设置" />
                            <template #action>
                                <EfButton
                                    variant="action"
                                    block
                                    size="sm"
                                >
                                    开始巡检
                                </EfButton>
                            </template>
                        </EfSideRail>
                    </div>
                </article>
            </div>
        </section>

        <!-- 07 母题 -->
        <section
            id="motifs"
            class="gblock"
        >
            <div class="gblock__head">
                <span class="gblock__index">07</span>
                <h2 class="gblock__title">
                    母题
                </h2>
                <span class="gblock__meta">HATCH / BRACKETS / TICK RING</span>
            </div>

            <div class="demos">
                <article class="demo">
                    <span class="demo__label">CornerBrackets / GhostText</span>
                    <div class="demo__stage demo__stage--column">
                        <EfCornerBrackets class="bracket-box">
                            <span class="muted">锁定区域</span>
                        </EfCornerBrackets>
                        <EfGhostText variant="outline">
                            ENDFIELD
                        </EfGhostText>
                    </div>
                </article>

                <article class="demo">
                    <span class="demo__label">Hatch / HazardStripe</span>
                    <div class="demo__stage demo__stage--column">
                        <div class="hatch-row">
                            <EfHatch
                                density="bold"
                                class="hatch-block"
                            />
                            <EfHatch
                                density="mid"
                                class="hatch-block"
                            />
                            <EfHatch
                                density="fine"
                                class="hatch-block"
                            />
                        </div>
                        <EfHazardStripe size="md" />
                    </div>
                </article>

                <article class="demo">
                    <span class="demo__label">Texture · dots / grid / contour</span>
                    <div class="demo__stage texture-row">
                        <div class="texture-box">
                            <EfTexture variant="dots" />
                            <span class="muted">dots</span>
                        </div>
                        <div class="texture-box">
                            <EfTexture variant="grid" />
                            <span class="muted">grid</span>
                        </div>
                        <div class="texture-box">
                            <EfTexture variant="contour" />
                            <span class="muted">contour</span>
                        </div>
                    </div>
                </article>

                <article class="demo">
                    <span class="demo__label">DashIndicator / RegistrationStrip</span>
                    <div class="demo__stage demo__stage--column">
                        <EfDashIndicator
                            :count="5"
                            :index="2"
                        />
                        <EfRegistrationStrip />
                    </div>
                </article>

                <article class="demo">
                    <span class="demo__label">TickRing / Viewfinder</span>
                    <div class="demo__stage demo__stage--column">
                        <EfTickRing :size="120" />
                        <EfViewfinder
                            :readouts="{ topLeft: 'X 142', topRight: 'Y 38', bottomLeft: 'ZOOM 2.4', bottomRight: '22:14' }"
                        >
                            <div class="viewfinder-inner" />
                        </EfViewfinder>
                    </div>
                </article>
            </div>
        </section>

        <MoreShowcase />

        <footer class="gallery__foot">
            <p class="muted">
                每个组件的用法见 <a
                    class="site-link"
                    href="/components/"
                >组件文档</a>；完整界面见 <a
                    class="site-link"
                    href="/playground"
                >组合示例</a>。
            </p>
        </footer>
    </main>
</template>

<style scoped>
.gallery__head {
    padding-bottom: 8px;
}

.status {
    max-width: 720px;
    margin-top: 24px;
    padding: 16px;
    background: var(--ef-surface);
    border: 1px solid var(--ef-line);
}

.status__meta {
    margin: 10px 0 0;
    color: var(--ef-ink-secondary);
    font-size: var(--text-sm);
}

.status__meta strong {
    color: var(--ef-ink);
    font-family: var(--font-tech);
}

.status__dot {
    margin: 0 8px;
}

.status__missing {
    margin-top: 8px;
    font-size: var(--text-xs);
}

.status__missing summary {
    color: var(--ef-ink-tertiary);
    cursor: pointer;
}

.chips {
    display: flex;
    flex-wrap: wrap;
    gap: 4px;
    margin-top: 8px;
}

.chip {
    padding: 2px 6px;
    color: var(--ef-ink-tertiary);
    font-family: var(--font-mono);
    font-size: var(--text-micro);
    background: var(--ef-surface-sunken);
}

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

.row {
    display: flex;
    flex-wrap: wrap;
    gap: 10px;
    align-items: center;
    width: 100%;
}

.icon-box {
    display: inline-flex;
    align-items: center;
    justify-content: center;
    width: 36px;
    height: 36px;
    color: var(--ef-ink-secondary);
    background: var(--ef-surface-muted);
}

.muted {
    margin: 0;
    color: var(--ef-ink-secondary);
    font-size: var(--text-sm);
}

.marquee-box {
    width: 100%;
    overflow: hidden;
    border-top: 1px solid var(--ef-line);
    border-bottom: 1px solid var(--ef-line);
}

.marquee-text {
    color: var(--ef-ink-tertiary);
    font-family: var(--font-tech);
    font-size: var(--text-xs);
    letter-spacing: 0.12em;
    white-space: nowrap;
}

.stats-demo {
    display: grid;
    gap: 24px;
    grid-template-columns: repeat(auto-fit, minmax(160px, 1fr));
}

.spark-cell {
    display: flex;
    flex-direction: column;
    gap: 6px;
    min-width: 0;
}

.side-rail-demo {
    display: flex;
    height: 360px;
    padding: 0;
}

.brand-mark {
    display: block;
    width: 20px;
    height: 20px;
    background: var(--ef-action);
    clip-path: polygon(0 0, 100% 0, 100% 70%, 70% 100%, 0 100%);
}

.bracket-box {
    position: relative;
    display: inline-flex;
    align-items: center;
    justify-content: center;
    width: 160px;
    height: 80px;
    border: 1px solid var(--ef-line);
}

.hatch-row {
    display: flex;
    gap: 8px;
    width: 100%;
}

.hatch-block {
    flex: 1;
    height: 48px;
    border: 1px solid var(--ef-line);
}

.texture-row {
    display: flex;
    gap: 12px;
}

.texture-box {
    position: relative;
    display: flex;
    flex-direction: column;
    gap: 8px;
    width: 120px;
    height: 96px;
    overflow: hidden;
    border: 1px solid var(--ef-line);
}

.texture-box > span {
    position: relative;
    z-index: 1;
    padding: 6px;
    margin-top: auto;
}

.viewfinder-inner {
    width: 160px;
    height: 90px;
    background: var(--ef-surface-sunken);
    border: 1px solid var(--ef-line);
}

.gallery__foot {
    padding-top: 16px;
    margin-top: 48px;
    border-top: 1px solid var(--ef-line);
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
