import { fileURLToPath, URL } from "node:url";

import { defineConfig } from "vite";
import vue from "@vitejs/plugin-vue";
import dts from "vite-plugin-dts";

/**
 * 组件库构建：ESM + 类型声明。
 * @description vue / antdv-next 保持外部依赖，避免把模板库打进产物。
 */
export default defineConfig({
    plugins: [
        vue(),
        dts({
            include: ["src/**/*.ts", "src/**/*.vue"],
            exclude: ["src/**/*.test.ts"],
            tsconfigPath: "./tsconfig.json",
            entryRoot: "src",
            outDir: "dist",
            insertTypesEntry: false,
            copyDtsFiles: false
        })
    ],
    build: {
        lib: {
            entry: fileURLToPath(new URL("./src/index.ts", import.meta.url)),
            formats: ["es"],
            fileName: "index"
        },
        rollupOptions: {
            external: [
                "vue",
                "dayjs",
                /^dayjs\//,
                "@vueuse/core",
                /^@vueuse\//,
                "@floating-ui/dom"
            ]
        }
    }
});
