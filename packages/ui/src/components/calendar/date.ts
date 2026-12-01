/*
 * 日期的纯函数。日期一律是 `YYYY-MM-DD` 的字符串：没有时间，也没有时区
 * （和原生 `<input type="date">` 的值是同一种写法）。月份是 `YYYY-MM`。
 *
 * 全部按 UTC 算：本地时区与夏令时会让"加一天"偶尔变成加 23 或 25 小时，
 * 落到前一天或后一天上。只有"今天是几号"要问本地时间。
 *
 * 来源：endfield-ui packages/ui/src/lib/date.ts。
 */

const DATE = /^(\d{4})-(\d{2})-(\d{2})$/;
const MONTH = /^(\d{4})-(\d{2})$/;
const DAY_MS = 86_400_000;

/** 补足位数：月份、日期固定两位，年份四位 */
const pad = (value: number, length = 2): string => String(value).padStart(length, "0");

/** 把 `YYYY-MM-DD` 换成 UTC 时间戳；格式不对时是 NaN */
const toUTC = (date: string): number => {
    const match = DATE.exec(date);
    if (!match) {
        return Number.NaN;
    }
    return Date.UTC(Number(match[1]), Number(match[2]) - 1, Number(match[3]));
};

/** 把 UTC 时间戳换回 `YYYY-MM-DD` */
const fromUTC = (time: number): string => {
    const date = new Date(time);
    return `${pad(date.getUTCFullYear(), 4)}-${pad(date.getUTCMonth() + 1)}-${pad(date.getUTCDate())}`;
};

/**
 * 是不是一个真的日期：格式对，而且这一天存在（`2026-02-30` 不算）。
 * @param value 待检查的值
 * @returns 是合法日期时为 true
 */
export function isDate(value: unknown): value is string {
    return typeof value === "string" && fromUTC(toUTC(value)) === value;
}

/**
 * 今天，按本地时间。
 * @returns 本地日期，`YYYY-MM-DD`
 */
export function today(): string {
    const now = new Date();
    return `${pad(now.getFullYear(), 4)}-${pad(now.getMonth() + 1)}-${pad(now.getDate())}`;
}

/**
 * 拆成年、月（1 – 12）、日。
 * @param date `YYYY-MM-DD`
 * @returns 年月日三个数字
 */
export function dateParts(date: string): { year: number; month: number; day: number } {
    const [year, month, day] = date.split("-").map(Number);
    return { year, month, day };
}

/**
 * 加减天数。
 * @param date 起点，`YYYY-MM-DD`
 * @param days 要加的天数，可以是负数
 * @returns 新的日期
 */
export function addDays(date: string, days: number): string {
    return fromUTC(toUTC(date) + days * DAY_MS);
}

/**
 * 这个月有几天。
 * @param year 四位年份
 * @param month 1 – 12
 * @returns 当月天数
 */
export function daysInMonth(year: number, month: number): number {
    return new Date(Date.UTC(year, month, 0)).getUTCDate();
}

/**
 * 加减月份。那个月没有这一天就落在月末：1 月 31 日加一个月是 2 月 28 日。
 * @param date 起点
 * @param months 要加的月数，可以是负数
 * @returns 新的日期
 */
export function addMonths(date: string, months: number): string {
    const { year, month, day } = dateParts(date);
    const index = year * 12 + (month - 1) + months;
    const nextYear = Math.floor(index / 12);
    const nextMonth = (index % 12) + 1;
    return `${pad(nextYear, 4)}-${pad(nextMonth)}-${pad(Math.min(day, daysInMonth(nextYear, nextMonth)))}`;
}

/**
 * 从 `from` 到 `to` 隔了几天；`to` 在前时是负数。
 * @param from 起点
 * @param to 终点
 * @returns 相差的天数
 */
export function daysBetween(from: string, to: string): number {
    return Math.round((toUTC(to) - toUTC(from)) / DAY_MS);
}

/**
 * 星期几：0 是星期日，6 是星期六。
 * @param date 日期
 * @returns 0 – 6
 */
export function dayOfWeek(date: string): number {
    return new Date(toUTC(date)).getUTCDay();
}

/**
 * 夹到 `min` 和 `max` 之间。同一种写法的日期可以直接按字符串比大小。
 * @param date 待夹的日期
 * @param min 下界
 * @param max 上界
 * @returns 夹好之后的日期
 */
export function clampDate(date: string, min?: string, max?: string): string {
    if (min && date < min) {
        return min;
    }
    if (max && date > max) {
        return max;
    }
    return date;
}

/**
 * 把两天排成先后。
 * @param a 第一天
 * @param b 第二天
 * @returns `[早的, 晚的]`，同一天就是两个一样的
 */
export function orderDates(a: string, b: string): [string, string] {
    return a <= b ? [a, b] : [b, a];
}

/**
 * 这个日期所在的月份。
 * @param date 日期
 * @returns `YYYY-MM`
 */
export function monthOf(date: string): string {
    return date.slice(0, 7);
}

/**
 * 是不是一个合法的月份。
 * @param value 待检查的值
 * @returns 是 `YYYY-MM` 时为 true
 */
export function isMonth(value: unknown): value is string {
    if (typeof value !== "string") {
        return false;
    }
    const match = MONTH.exec(value);
    return !!match && Number(match[2]) >= 1 && Number(match[2]) <= 12;
}

/**
 * 按"月"加减，不涉及具体某一天。
 * @param month 起点月份
 * @param months 要加的月数
 * @returns 新的月份
 */
export function addMonthsToMonth(month: string, months: number): string {
    return monthOf(addMonths(`${month}-01`, months));
}

/**
 * 这一周的第一天。
 * @param date 日期
 * @param weekStartsOn 0 是从星期日起，1 是从星期一起
 * @returns 这一周第一天的日期
 */
export function startOfWeek(date: string, weekStartsOn: 0 | 1 = 1): string {
    return addDays(date, -((dayOfWeek(date) - weekStartsOn + 7) % 7));
}

/**
 * 一个月的月历：固定六行七列，前后用相邻月份的日子补齐。
 * 固定六行是为了翻月时高度不跳。
 * @param month 月份，`YYYY-MM`
 * @param weekStartsOn 0 是从星期日起，1 是从星期一起
 * @returns 六行七列的日期
 */
export function monthGrid(month: string, weekStartsOn: 0 | 1 = 1): string[][] {
    const first = startOfWeek(`${month}-01`, weekStartsOn);
    return Array.from({ length: 6 }, (_, week) =>
        Array.from({ length: 7 }, (_, day) => addDays(first, week * 7 + day))
    );
}

/**
 * 交给 `Intl.DateTimeFormat` 用的 `Date`；格式化时要带 `timeZone: "UTC"`。
 * @param date 日期
 * @returns 零点的 UTC Date
 */
export function toDateObject(date: string): Date {
    return new Date(toUTC(date));
}
