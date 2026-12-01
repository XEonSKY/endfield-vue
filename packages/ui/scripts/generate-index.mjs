import { readdirSync, readFileSync, writeFileSync, statSync } from "node:fs";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";

/**
 * 生成组件库入口。
 * @description 扫描 components 下的目录，读取各自的 index.ts，
 * 汇总为顶层导出与全局注册列表；组件目录内的导出写法保持自由。
 */
const here = dirname(fileURLToPath(import.meta.url));
const root = join(here, "..", "src");
const componentsDir = join(root, "components");

const dirs = readdirSync(componentsDir).filter((name) => {
    try {
        return statSync(join(componentsDir, name)).isDirectory();
    } catch {
        return false;
    }
}).sort();

const owners = new Map(); // component name -> dir
const namesByDir = new Map(); // dir -> names

for (const dir of dirs) {
    const indexPath = join(componentsDir, dir, "index.ts");
    let source;
    try {
        source = readFileSync(indexPath, "utf8");
    } catch {
        continue;
    }
    const names = [];
    const found = new Set();
    for (const match of source.matchAll(/export\s*\{\s*default\s+as\s+(Ef\w+)/g)) {
        found.add(match[1]);
    }
    for (const match of source.matchAll(/export\s*\{([^}]+)\}\s*from/g)) {
        for (const part of match[1].split(",")) {
            const cleaned = part.replace(/\btype\b/g, "").trim();
            const name = cleaned.split(/\s+as\s+/).pop()?.trim();
            if (name && /^Ef[A-Z]\w*$/.test(name)) {
                found.add(name);
            }
        }
    }
    for (const name of [...found].sort()) {
        if (!owners.has(name)) {
            owners.set(name, dir);
            names.push(name);
        } else {
            console.warn("duplicate component name:", name, "in", dir, "already in", owners.get(name));
        }
    }
    if (names.length > 0) {
        namesByDir.set(dir, names);
    }
}

const importLines = [...namesByDir.entries()]
    .map(([dir, names]) => `import { ${names.join(", ")} } from "./components/${dir}";`)
    .join("\n");
const exportLines = [...namesByDir.keys()].map((dir) => `export * from "./components/${dir}";`).join("\n");
const pluginLines = [...namesByDir.values()].flat().map((name) => `    ${name}: ${name}`).join(",\n");

const content = `/**
 * 组件库入口：按需导出全部组件，并提供全局注册插件。
 * @description 本文件由 scripts/generate-index.mjs 生成，新增组件后运行 bun run gen:index。
 */
import type { App, Component, Plugin } from "vue";

${importLines}

${exportLines}

export * from "./icons";
export { useTheme, useFloating, useFocusTrap } from "./composables";
export type { Theme, ThemePreference, UseFloatingOptions } from "./composables";

/** 全局注册时使用的组件前缀 */
export const EF_PREFIX = "Ef";

/**
 * 组件名到实现的映射。
 * @description 不使用 SFC 的 name（script setup 下可能为空），
 * 直接以导出名为准，保证 <EfButton> 与 <ef-button> 都能解析。
 */
const components: Record<string, Component> = {
${pluginLines}
};

/**
 * 注册全部组件。
 * @description app.use(EndfieldUI) 后可直接写 <ef-button>；也能按需单独 import。
 */
export const EndfieldUI: Plugin = {
    install(app: App) {
        for (const [name, component] of Object.entries(components)) {
            app.component(name, component);
        }
    }
};

export default EndfieldUI;
`;

writeFileSync(join(root, "index.ts"), content, "utf8");
console.log(`generated index.ts: ${namesByDir.size} dirs, ${[...namesByDir.values()].flat().length} components`);