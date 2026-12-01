/**
 * 合并类名。
 * @description 过滤 null / undefined / false，避免模板里写一堆条件拼接。
 * @param values 类名片段
 * @returns 以空格分隔的类名字符串
 */
export function cn(...values: Array<string | false | null | undefined>): string {
    return values.filter(Boolean).join(" ");
}
