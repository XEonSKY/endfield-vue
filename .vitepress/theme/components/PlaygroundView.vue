<script setup lang="ts">
import { ref } from "vue";

/**
 * 组合示例：一屏完整的站点监控界面。
 * @description 全部用库里的真实组件拼成：侧轨 + 顶栏 + 页头 + 统计 + 页签 + 数据行 + 表格 + 列表。
 * 这里故意不再套组件库以外的布局，方便复制整页结构。
 */
const tab = ref("overview");

const systems = [
    { name: "供电", series: [42, 48, 51, 47, 55, 62, 58, 64], value: "1.2 MW", tone: "info" as const, reference: "1.5 MW" },
    { name: "冷却", series: [70, 68, 66, 61, 58, 60, 63, 61], value: "61%", tone: "neutral" as const, reference: "80%" },
    { name: "通信", series: [88, 91, 87, 94, 96, 92, 89, 97], value: "97%", tone: "accent" as const, reference: "99%" },
    { name: "排水", series: [30, 28, 33, 45, 52, 49, 71, 84], value: "84%", tone: "danger" as const, reference: "75%" }
];

const logs = [
    { time: "22:14", text: "03 号机组冷却回路压力回升至 61%" },
    { time: "21:48", text: "通信塔校准完成，链路延迟 12ms" },
    { time: "20:02", text: "排水泵 #2 触发高水位告警，已切换备用泵" },
    { time: "18:35", text: "荒原站例行巡检开始" }
];

const rows = [
    { id: "P-201", name: "主排水泵", state: "运行", load: "72%", owner: "第七勘探队" },
    { id: "P-204", name: "备用排水泵", state: "待机", load: "0%", owner: "第七勘探队" },
    { id: "T-118", name: "通信塔", state: "运行", load: "41%", owner: "测绘组" },
    { id: "C-032", name: "冷却塔", state: "维护", load: "12%", owner: "维护班" }
];
</script>

<template>
    <main class="site-main">
        <p class="site-kicker">
            PLAYGROUND / FIELD STATION
        </p>
        <h1 class="site-title">
            组合示例
        </h1>
        <p class="site-lead">
            荒原站 03 号机组的监控界面：左侧导航、顶部状态、统计读数、子系统数据行与设备表。
            所有内容都是真实组件，可以直接对照源码。
        </p>

        <div class="frame">
            <EfSideRail>
                <template #brand>
                    <span
                        class="brand-mark"
                        aria-hidden="true"
                    />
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

            <div class="frame__main">
                <EfTopBar>
                    <template #brand>
                        <span class="frame__station">荒原站 / 03</span>
                    </template>
                    <template #tools>
                        <EfTag
                            variant="outline"
                            size="sm"
                            numeric
                        >
                            v1.4.0
                        </EfTag>
                    </template>
                </EfTopBar>

                <div class="frame__content">
                    <EfPageHeader
                        title="03 号机组"
                        meta="// FACILITY 03 / 2026.11.30 22:14"
                        description="供电、冷却、通信与排水的实时状态；异常项标在子系统名称左侧。"
                        :animate="false"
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

                    <div class="stats">
                        <EfStat
                            label="输出功率"
                            value="1.2"
                            unit="MW"
                            delta="+6%"
                        />
                        <EfStat
                            label="在线设备"
                            value="18"
                            unit="/ 21"
                        />
                        <EfStat
                            label="平均负载"
                            value="64"
                            unit="%"
                            delta="−2%"
                            trend="down"
                        />
                        <EfStat
                            label="告警"
                            value="2"
                            unit="条"
                        />
                    </div>

                    <EfAlert
                        tone="warning"
                        title="排水泵 #2 高水位告警"
                        closable
                    >
                        备用泵已接管，预计 12 分钟后恢复正常液位。
                    </EfAlert>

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
                            <div class="panel-grid">
                                <EfPanel>
                                    <div class="panel-head">
                                        <span class="panel-title">子系统</span>
                                        <EfBadge
                                            dot
                                            label="有 1 条告警"
                                        />
                                    </div>
                                    <EfDataRowList
                                        label="子系统状态"
                                        :columns="{ name: '子系统', trend: '负载', reference: '上限' }"
                                    >
                                        <EfDataRow
                                            v-for="item in systems"
                                            :key="item.name"
                                            :name="item.name"
                                            :series="item.series"
                                            :value="item.value"
                                            :tone="item.tone"
                                            :reference="item.reference"
                                        />
                                    </EfDataRowList>
                                </EfPanel>

                                <EfPanel>
                                    <div class="panel-head">
                                        <span class="panel-title">任务进度</span>
                                        <EfTag
                                            variant="outline"
                                            size="sm"
                                        >
                                            SYNC
                                        </EfTag>
                                    </div>
                                    <div class="progress-block">
                                        <span class="progress-label">档案同步</span>
                                        <EfProgress
                                            :value="62"
                                            show-value
                                        />
                                        <span class="progress-label">设备巡检</span>
                                        <EfProgress
                                            :segments="6"
                                            :value="3"
                                            show-value
                                        />
                                        <span class="progress-label">日志上传</span>
                                        <EfProgress show-value />
                                    </div>
                                </EfPanel>
                            </div>

                            <EfSectionTitle
                                latin="Recent"
                                meta="// 最近事件　22:14"
                                :animate="false"
                            >
                                最近事件
                            </EfSectionTitle>
                            <EfList>
                                <EfListRow
                                    v-for="log in logs"
                                    :key="log.time"
                                    href="#"
                                >
                                    <span class="log__time">{{ log.time }}</span>
                                    <span>{{ log.text }}</span>
                                </EfListRow>
                            </EfList>
                        </EfTabPanel>

                        <EfTabPanel value="devices">
                            <EfTable label="设备清单">
                                <EfTableHead>
                                    <EfTableRow>
                                        <EfTableHeaderCell>编号</EfTableHeaderCell>
                                        <EfTableHeaderCell>名称</EfTableHeaderCell>
                                        <EfTableHeaderCell>状态</EfTableHeaderCell>
                                        <EfTableHeaderCell numeric>
                                            负载
                                        </EfTableHeaderCell>
                                        <EfTableHeaderCell>归属</EfTableHeaderCell>
                                    </EfTableRow>
                                </EfTableHead>
                                <EfTableBody>
                                    <EfTableRow
                                        v-for="row in rows"
                                        :key="row.id"
                                    >
                                        <EfTableCell numeric>
                                            {{ row.id }}
                                        </EfTableCell>
                                        <EfTableCell row-header>
                                            {{ row.name }}
                                        </EfTableCell>
                                        <EfTableCell>{{ row.state }}</EfTableCell>
                                        <EfTableCell numeric>
                                            {{ row.load }}
                                        </EfTableCell>
                                        <EfTableCell>{{ row.owner }}</EfTableCell>
                                    </EfTableRow>
                                </EfTableBody>
                            </EfTable>
                        </EfTabPanel>

                        <EfTabPanel value="logs">
                            <EfEmptyState
                                title="日志正在汇总"
                                description="本轮巡检结束后会生成完整报告。"
                            />
                        </EfTabPanel>
                    </EfTabs>
                </div>
            </div>
        </div>
    </main>
</template>

<style scoped>
.frame {
    display: flex;
    min-height: 720px;
    margin-top: 24px;
    overflow: hidden;
    background: var(--ef-surface);
    border: 1px solid var(--ef-line);
}

.frame__main {
    display: flex;
    flex: 1;
    flex-direction: column;
    min-width: 0;
}

.frame__station {
    font-family: var(--font-tech);
    font-size: var(--text-xs);
    letter-spacing: 0.08em;
}

.frame__content {
    display: flex;
    flex: 1;
    flex-direction: column;
    gap: 16px;
    padding: 24px;
    overflow: auto;
}

.brand-mark {
    display: block;
    width: 20px;
    height: 20px;
    background: var(--ef-action);
    clip-path: polygon(0 0, 100% 0, 100% 70%, 70% 100%, 0 100%);
}

.stats {
    display: grid;
    gap: 16px;
    grid-template-columns: repeat(4, minmax(0, 1fr));
    padding: 16px 0;
    border-top: 1px solid var(--ef-line);
    border-bottom: 1px solid var(--ef-line);
}

.panel-grid {
    display: grid;
    gap: 16px;
    grid-template-columns: minmax(0, 1.4fr) minmax(0, 1fr);
}

.panel-head {
    display: flex;
    gap: 12px;
    align-items: center;
    justify-content: space-between;
    padding: 10px 14px;
    border-bottom: 1px solid var(--ef-line);
}

.panel-title {
    font-size: var(--text-sm);
    font-weight: 500;
}

.progress-block {
    display: flex;
    flex-direction: column;
    gap: 8px;
    padding: 16px;
}

.progress-label {
    color: var(--ef-ink-secondary);
    font-family: var(--font-tech);
    font-size: var(--text-xs);
    letter-spacing: 0.04em;
}

.log__time {
    flex-shrink: 0;
    margin-right: 8px;
    color: var(--ef-ink-tertiary);
    font-family: var(--font-mono);
    font-size: var(--text-xs);
}

@media (max-width: 960px) {
    .frame {
        flex-direction: column;
    }

    .stats,
    .panel-grid {
        grid-template-columns: repeat(2, minmax(0, 1fr));
    }
}

@media (max-width: 640px) {
    .stats,
    .panel-grid {
        grid-template-columns: minmax(0, 1fr);
    }

    .frame__content {
        padding: 16px;
    }
}
</style>
