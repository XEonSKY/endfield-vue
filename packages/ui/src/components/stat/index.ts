import EfStat from "./EfStat.vue";

export { default as EfStat } from "./EfStat.vue";
export type { StatSize, StatTrend } from "./types";

/** EfStat 的 props 类型；由组件实例推导，避免与 SFC 内的定义漂移 */
export type StatProps = InstanceType<typeof EfStat>["$props"];
