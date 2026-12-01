/** 收哪些字符：只收数字，或字母加数字 */
export type OtpInputType = "numeric" | "alphanumeric";

/** 格子三种边长 */
export type OtpInputSize = "sm" | "md" | "lg";

/** 格子的两种画法，与输入框一致 */
export type OtpInputVariant = "sunken" | "outline";

/** 第二格起每一格的可访问名称 */
export type OtpSlotLabel = (position: number, length: number) => string;
