/**
 * 自动导入解析器：配合 unplugin-vue-components 与 unplugin-auto-import 使用。
 * @description 使用者不必手写 import；这里只返回名字与来源包，真正的按需引入交给打包器。
 * 用普通 JS 写，避免在 vite.config 里加载 .ts 依赖。
 */

/**
 * 默认包名；工作区里想直连源码时可以改。
 * @type {string}
 */
const DEFAULT_FROM = "endfield-vue";

/**
 * 组件解析器。
 * @param {object} [options] 解析选项
 * @param {boolean} [options.importStyle=true] 是否顺带引入一次样式
 * @param {string} [options.from="endfield-vue"] 组件来源包名
 * @param {string} [options.prefix="Ef"] 组件名前缀
 * @returns {{ type: "component", resolve: (name: string) => { name: string, from: string, sideEffects?: string } | undefined }}
 */
export function EndfieldVueResolver(options = {}) {
    const importStyle = options.importStyle ?? true;
    const from = options.from ?? DEFAULT_FROM;
    const prefix = options.prefix ?? "Ef";
    const style = from + "/styles.css";

    return {
        type: "component",
        resolve(name) {
            if (!name.startsWith(prefix)) {
                return undefined;
            }
            return importStyle
                ? { name, from, sideEffects: style }
                : { name, from };
        }
    };
}

/**
 * 组合式函数的自动导入配置，直接传给 unplugin-auto-import 的 imports。
 * @param {object} [options] 选项
 * @param {string} [options.from="endfield-vue"] 来源包名
 * @returns {Array<{ from: string, name: string }>}
 */
export function EndfieldVueAutoImportPreset(options = {}) {
    const from = options.from ?? DEFAULT_FROM;
    return ["useToast", "useTheme", "useFloating", "useFocusTrap"].map((name) => ({ from, name }));
}

/** 不用工厂时的默认预设；名字固定指向 endfield-vue */
export const EndfieldVueAutoImport = EndfieldVueAutoImportPreset();
