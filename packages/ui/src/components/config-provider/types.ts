/**
 * 语义色覆盖。
 * @description 键名对应 `--ef-*` 语义变量；值接受任意 CSS 颜色。
 * 不传的键沿用默认主题。
 */
export interface ThemeColors {
    /** 页面底色 `--ef-surface` */
    surface?: string;
    /** 抬起面 `--ef-surface-raised` */
    surfaceRaised?: string;
    /** 凹陷面 `--ef-surface-sunken` */
    surfaceSunken?: string;
    /** 选中/分隔底 `--ef-surface-muted` */
    surfaceMuted?: string;
    /** 反色块底色 `--ef-surface-inverse` */
    surfaceInverse?: string;
    /** 正文 `--ef-ink` */
    ink?: string;
    /** 次要文字 `--ef-ink-secondary` */
    inkSecondary?: string;
    /** 弱化文字 `--ef-ink-tertiary` */
    inkTertiary?: string;
    /** 禁用文字 `--ef-ink-disabled` */
    inkDisabled?: string;
    /** 反色块文字 `--ef-ink-inverse` */
    inkInverse?: string;
    /** 常规分隔线 `--ef-line` */
    line?: string;
    /** 控件边线 `--ef-line-strong` */
    lineStrong?: string;
    /** 深灰控件底 `--ef-control` */
    control?: string;
    /** 深灰控件悬停 `--ef-control-hover` */
    controlHover?: string;
    /** 深灰控件按下 `--ef-control-pressed` */
    controlPressed?: string;
    /** 深灰控件上的文字 `--ef-on-control` */
    onControl?: string;
    /** 危险 `--ef-danger` */
    danger?: string;
    /** 成功 `--ef-success` */
    success?: string;
    /** 警告 `--ef-warning` */
    warning?: string;
    /** 说明 `--ef-info` */
    info?: string;
    /** 焦点环 `--ef-focus` */
    focus?: string;
    /** 遮罩 `--ef-scrim` */
    scrim?: string;
}

/** 字体栈覆盖，对应 `--font-*` */
export interface ThemeFonts {
    /** 正文 `--font-sans` */
    sans?: string;
    /** 大标题 `--font-display` */
    display?: string;
    /** 英文标签 `--font-latin` */
    latin?: string;
    /** 技术读数 `--font-tech` */
    tech?: string;
    /** 代码 `--font-mono` */
    mono?: string;
}

/** 圆角覆盖，数字按 px 处理 */
export interface ThemeRadius {
    /** `--radius-xs` */
    xs?: string | number;
    /** `--radius-sm` */
    sm?: string | number;
    /** `--radius-md` */
    md?: string | number;
}

/** 动效时长覆盖，数字按 ms 处理 */
export interface ThemeMotion {
    /** `--duration-instant` */
    instant?: string | number;
    /** `--duration-fast` */
    fast?: string | number;
    /** `--duration-base` */
    base?: string | number;
    /** `--duration-slow` */
    slow?: string | number;
    /** `--duration-slower` */
    slower?: string | number;
}
