/** 自动导入解析器的类型声明 */
export interface EndfieldVueResolverOptions {
    /** 是否顺带引入一次样式，默认 true */
    importStyle?: boolean;
    /** 组件来源包名，默认 endfield-vue */
    from?: string;
    /** 组件名前缀，默认 Ef */
    prefix?: string;
}

export interface EndfieldVueAutoImportOptions {
    /** 来源包名，默认 endfield-vue */
    from?: string;
}

/** 解析结果，与 unplugin-vue-components 的 ComponentResolveResult 结构一致 */
export interface EndfieldVueComponentResolveResult {
    name: string;
    from: string;
    sideEffects?: string | string[];
}

/** unplugin-vue-components 的组件解析器 */
export interface EndfieldVueComponentResolver {
    type: "component";
    resolve: (name: string) => EndfieldVueComponentResolveResult | undefined;
}

export declare function EndfieldVueResolver(options?: EndfieldVueResolverOptions): EndfieldVueComponentResolver;

/** unplugin-auto-import 的 imports 预设 */
export declare function EndfieldVueAutoImportPreset(options?: EndfieldVueAutoImportOptions): Array<{
    from: string;
    name: string;
}>;

/** 默认预设：useToast / useTheme / useFloating / useFocusTrap */
export declare const EndfieldVueAutoImport: Array<{ from: string; name: string }>;
