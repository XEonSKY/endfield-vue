/** 大小单位：从字节开始按 1024 进位 */
const UNITS = ["B", "KB", "MB", "GB", "TB"] as const;

/**
 * 把字节数写成好读的大小。
 * @param bytes 字节数
 * @returns 例如 `1.2 MB`；整数值不带小数点
 */
export function formatFileSize(bytes: number): string {
    if (!Number.isFinite(bytes) || bytes < 0) {
        return "0 B";
    }
    let size = bytes;
    let index = 0;
    while (size >= 1024 && index < UNITS.length - 1) {
        size /= 1024;
        index += 1;
    }
    const digits = index === 0 ? 0 : 1;
    return `${size.toFixed(digits).replace(/\.0$/, "")} ${UNITS[index]}`;
}

/**
 * 文件名的扩展名。
 * @param name 文件名
 * @returns 大写扩展名；没有扩展名时是空串
 */
export function fileExtension(name: string): string {
    const dot = name.lastIndexOf(".");
    if (dot <= 0 || dot === name.length - 1) {
        return "";
    }
    return name.slice(dot + 1).toUpperCase();
}

/**
 * 这个文件在不在 accept 里。
 * @description 写法和原生的一样：扩展名（`.pdf`）、MIME（`image/png`）、通配（`image/*`）。
 * @param file 待检查的文件
 * @param accept accept 串，逗号分隔
 * @returns 收这个文件时为 true
 */
export function matchesAccept(file: File, accept?: string): boolean {
    if (!accept || accept.trim() === "") {
        return true;
    }
    const name = file.name.toLowerCase();
    const type = (file.type || "").toLowerCase();
    return accept
        .split(",")
        .map((token) => token.trim().toLowerCase())
        .filter(Boolean)
        .some((token) => {
            if (token.startsWith(".")) {
                return name.endsWith(token);
            }
            if (token.endsWith("/*")) {
                return type.startsWith(token.slice(0, -1));
            }
            return type === token;
        });
}

/**
 * 两个文件是不是同一个：名字、大小、修改时间都一样。
 * @param a 文件一
 * @param b 文件二
 * @returns 是同一个文件时为 true
 */
export function sameFile(a: File, b: File): boolean {
    return a.name === b.name && a.size === b.size && a.lastModified === b.lastModified;
}
