import DefaultTheme from "vitepress/theme";
import type { Theme } from "vitepress";
import EndfieldUI, {
    ArrowCorner,
    ArrowLeft,
    ArrowRight,
    CalendarIcon,
    Check,
    ChevronDown,
    ChevronLeft,
    ChevronRight,
    Close,
    Crosshair,
    Lock,
    Menu,
    Minus,
    Plus,
    StatusDanger,
    StatusInfo,
    StatusSuccess,
    StatusWarning,
    TriangleRight,
    Upload
} from "endfield-vue";
import "endfield-vue/styles.css";

import Demo from "./components/Demo.vue";
import Layout from "./Layout.vue";
import "./custom.css";
// 展厅页与体验站共用同一份版式类，这里只补页面级布局，不动文档正文
import "./showcase.css";

/**
 * 文档站主题：全局注册组件库，文档正文可以直接写 <EfButton> 等标签。
 * @description Demo 提供实时预览舞台；样式只叠加文档站自己的排版，不覆盖组件令牌。
 */
/** 文档里的示例会直接写图标标签，这里把图标也全局注册 */
const ICONS = {
    ArrowCorner,
    ArrowLeft,
    ArrowRight,
    CalendarIcon,
    Check,
    ChevronDown,
    ChevronLeft,
    ChevronRight,
    Close,
    Crosshair,
    Lock,
    Menu,
    Minus,
    Plus,
    StatusDanger,
    StatusInfo,
    StatusSuccess,
    StatusWarning,
    TriangleRight,
    Upload
};

export default {
    extends: DefaultTheme,
    Layout,
    enhanceApp({ app }) {
        app.use(EndfieldUI);
        for (const [name, icon] of Object.entries(ICONS)) {
            app.component(name, icon);
        }
        app.component("Demo", Demo);
    }
} satisfies Theme;
