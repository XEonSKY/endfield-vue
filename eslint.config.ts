import js from "@eslint/js";
import stylistic from "@stylistic/eslint-plugin";
import pluginVue from "eslint-plugin-vue";
import globals from "globals";
import tseslint from "typescript-eslint";
import type { Linter } from "eslint";

/**
 * 全仓统一风格：4 空格缩进、双引号、语句结尾分号、无尾逗号
 * @description 风格规则只由 @stylistic 提供，避免 ESLint 核心风格规则被逐步废弃
 */
const styleRules: Linter.RulesRecord = {
    "@stylistic/indent": ["error", 4, { SwitchCase: 1 }],
    "@stylistic/quotes": ["error", "double", { avoidEscape: true, allowTemplateLiterals: "always" }],
    "@stylistic/semi": ["error", "always"],
    "@stylistic/comma-dangle": ["error", "never"],
    "@stylistic/brace-style": ["error", "1tbs", { allowSingleLine: true }],
    "@stylistic/space-before-function-paren": ["error", {
        anonymous: "always",
        named: "never",
        asyncArrow: "always"
    }],
    "@stylistic/keyword-spacing": "error",
    "@stylistic/space-infix-ops": "error",
    "@stylistic/no-trailing-spaces": "error",
    "@stylistic/no-multiple-empty-lines": ["error", { max: 1, maxBOF: 0, maxEOF: 0 }],
    "@stylistic/eol-last": ["error", "always"],
    // 常量行尾注释的对齐空格是项目既有风格，不视为多余空格
    "@stylistic/no-multi-spaces": ["error", { ignoreEOLComments: true }],
    "@stylistic/padded-blocks": ["error", "never"]
};

/** TypeScript 统一放宽的规则：组件库大量使用 any 与下划线占位参数 */
const typeRules: Linter.RulesRecord = {
    "@typescript-eslint/no-explicit-any": "off",
    // 中文排版会用到全角/表意空格（如 "// 标签　2026.11.30"），不视为错误
    "no-irregular-whitespace": "off",
    // 组件库里 slot 名与 prop 同名是常见写法
    "vue/no-template-shadow": "off",
    "vue/no-required-prop-with-default": "off",
    "@typescript-eslint/ban-ts-comment": ["error", { "ts-ignore": "allow-with-description" }],
    "@typescript-eslint/no-unused-vars": ["warn", {
        args: "none",
        caughtErrors: "none",
        varsIgnorePattern: "^_"
    }],
    "no-unused-vars": "off",
    "no-undef": "off",
    "no-empty": ["error", { allowEmptyCatch: true }],
    "no-console": "off",
    "no-var": "error",
    "prefer-const": "warn"
};

export default tseslint.config(
    {
        ignores: [
            "**/node_modules/**",
            "**/dist/**",
            "**/temp/**",
            "**/logs/**",
            "**/.vitepress/cache/**",
            "**/.vitepress/dist/**",
            "**/.ref/**",
            "**/*.d.ts",
            "**/auto-imports.d.ts",
            "**/components.d.ts",
            "**/.tmp-*/**",
            "**/.tmp-*",
            "**/tmp-*.mjs"
        ]
    },
    js.configs.recommended,
    ...tseslint.configs.recommended,
    {
        files: ["**/*.{ts,vue}"],
        plugins: { "@stylistic": stylistic },
        languageOptions: {
            ecmaVersion: "latest",
            sourceType: "module"
        },
        rules: typeRules
    },
    {
        files: ["packages/ui/**/*.{ts,vue}", ".vitepress/**/*.{ts,mts}"],
        plugins: { "@stylistic": stylistic },
        languageOptions: {
            globals: globals.browser
        },
        rules: styleRules
    },
    ...pluginVue.configs["flat/recommended"],
    {
        files: ["packages/ui/**/*.vue", "apps/site/**/*.vue", ".vitepress/**/*.vue"],
        languageOptions: {
            globals: globals.browser,
            parserOptions: {
                parser: tseslint.parser,
                extraFileExtensions: [".vue"]
            }
        },
        plugins: { "@stylistic": stylistic },
        rules: {
            ...styleRules,
            "vue/multi-word-component-names": "off",
            "vue/attribute-hyphenation": "off",
            "vue/attributes-order": "off",
            "vue/require-default-prop": "off",
            "vue/no-required-prop-with-default": "off",
            "vue/no-template-shadow": "off",
            "no-irregular-whitespace": "off",
            "vue/no-v-html": "off",
            "vue/html-self-closing": "off"
        }
    },
    {
        files: ["packages/ui/**/*.vue", "apps/site/**/*.vue", ".vitepress/**/*.vue"],
        rules: {
            "vue/html-indent": ["error", 4],
            "vue/html-closing-bracket-newline": ["error", {
                singleline: "never",
                multiline: "always"
            }],
            "vue/first-attribute-linebreak": ["error", {
                singleline: "ignore",
                multiline: "below"
            }]
        }
    },
    {
        files: ["**/vite.config.ts", "eslint.config.ts", "packages/ui/scripts/**/*.mjs", "scripts/**/*.mjs"],
        languageOptions: { globals: globals.node }
    },
    {
        files: [".vitepress/**/*.{ts,vue}"],
        rules: {
            "vue/multi-word-component-names": "off"
        }
    }
);