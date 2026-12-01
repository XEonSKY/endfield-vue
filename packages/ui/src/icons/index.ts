import { defineComponent, h, type PropType, type VNode } from "vue";

/** 图标规范：24 网格、2px 描边、平头端点、尖角拐角、颜色继承 */
export interface IconProps {
    /** 显示尺寸，默认 24；线宽随尺寸等比缩放 */
    size?: number | string;
}

interface Shape {
    tag: "path" | "circle";
    attrs: Record<string, string | number>;
}

/**
 * 按图标规范生成组件。
 * @description 默认对辅助技术隐藏；单独承担含义时由使用方传 aria-label 并去掉 aria-hidden。
 */
function createIcon(name: string, shapes: Shape[]) {
    return defineComponent({
        name,
        inheritAttrs: true,
        props: {
            size: { type: [Number, String] as PropType<number | string>, default: 24 }
        },
        setup(props, { attrs }) {
            return (): VNode => h(
                "svg",
                {
                    width: props.size,
                    height: props.size,
                    viewBox: "0 0 24 24",
                    fill: "none",
                    stroke: "currentColor",
                    "stroke-width": 2,
                    "stroke-linecap": "butt",
                    "stroke-linejoin": "miter",
                    "aria-hidden": "true",
                    focusable: "false",
                    ...attrs
                },
                shapes.map((shape) => h(shape.tag, shape.attrs))
            );
        }
    });
}

/** 斜箭头 ↘：分节引导、"查看详情" */
export const ArrowCorner = createIcon("ArrowCorner", [
    { tag: "path", attrs: { d: "M5 5l14 14M19 7v12H7" } }
]);

export const ArrowLeft = createIcon("ArrowLeft", [
    { tag: "path", attrs: { d: "M20 12H5M11 5l-7 7 7 7" } }
]);

export const ArrowRight = createIcon("ArrowRight", [
    { tag: "path", attrs: { d: "M4 12h15M13 5l7 7-7 7" } }
]);

/** 日历：日期字段右侧的记号 */
export const CalendarIcon = createIcon("CalendarIcon", [
    { tag: "path", attrs: { d: "M4 6h16v14H4zM4 11h16M8 3v5M16 3v5" } }
]);

/** 对勾：已选、已完成 */
export const Check = createIcon("Check", [
    { tag: "path", attrs: { d: "M4 12l6 6L20 6" } }
]);

export const ChevronDown = createIcon("ChevronDown", [
    { tag: "path", attrs: { d: "M4 9l8 8 8-8" } }
]);

export const ChevronLeft = createIcon("ChevronLeft", [
    { tag: "path", attrs: { d: "M15 4l-8 8 8 8" } }
]);

export const ChevronRight = createIcon("ChevronRight", [
    { tag: "path", attrs: { d: "M9 4l8 8-8 8" } }
]);

export const Close = createIcon("Close", [
    { tag: "path", attrs: { d: "M5 5l14 14M19 5L5 19" } }
]);

/** 四个取景角加中心的准星：图鉴里"未获得"的占位符 */
export const Crosshair = createIcon("Crosshair", [
    { tag: "path", attrs: { d: "M3 8V3h5M16 3h5v5M21 16v5h-5M8 21H3v-5M12 9v6M9 12h6" } }
]);

export const Lock = createIcon("Lock", [
    { tag: "path", attrs: { d: "M5 11h14v10H5zM8 11V7a4 4 0 0 1 8 0v4" } }
]);

/** 三条横线：打开菜单 */
export const Menu = createIcon("Menu", [
    { tag: "path", attrs: { d: "M3 6h18M3 12h18M3 18h18" } }
]);

/** 短横：半选、减少 */
export const Minus = createIcon("Minus", [
    { tag: "path", attrs: { d: "M4 12h16" } }
]);

export const Plus = createIcon("Plus", [
    { tag: "path", attrs: { d: "M12 4v16M4 12h16" } }
]);

/** 菱形：危险、错误 */
export const StatusDanger = createIcon("StatusDanger", [
    { tag: "path", attrs: { d: "M12 2.5l9.5 9.5-9.5 9.5L2.5 12zM12 7v6M12 15v2" } }
]);

/** 方框：说明 */
export const StatusInfo = createIcon("StatusInfo", [
    { tag: "path", attrs: { d: "M4 4h16v16H4zM12 11v6M12 7v2" } }
]);

/** 圆 + 对勾：成功 */
export const StatusSuccess = createIcon("StatusSuccess", [
    { tag: "circle", attrs: { cx: 12, cy: 12, r: 9 } },
    { tag: "path", attrs: { d: "M7.5 12.5l3 3 6-7" } }
]);

/** 三角：警告 */
export const StatusWarning = createIcon("StatusWarning", [
    { tag: "path", attrs: { d: "M12 4l9 16H3zM12 10v5M12 16.5v2" } }
]);

/** 实心三角 ▶：前往、展开 */
export const TriangleRight = createIcon("TriangleRight", [
    { tag: "path", attrs: { d: "M7 4l12 8-12 8z", fill: "currentColor", stroke: "none" } }
]);

/** 上传：一个托盘，上面一支朝上的箭头 */
export const Upload = createIcon("Upload", [
    { tag: "path", attrs: { d: "M12 16V4M7 9l5-5 5 5M4 15v5h16v-5" } }
]);

export { createIcon };
