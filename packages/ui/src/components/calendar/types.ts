/** 一段日期：`[起, 止]`，两头都包含。只有一天时两个一样 */
export type DateRange = [start: string, end: string];

/** 月历的值：单日是字符串；选一段时是 `[起, 止]`；都没选是 null */
export type CalendarValue = string | DateRange | null;

/** 一周从哪天开始：1 是星期一（默认），0 是星期日 */
export type WeekStartsOn = 0 | 1;
