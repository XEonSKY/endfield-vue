import type MarkdownIt from "markdown-it";
import type Token from "markdown-it/lib/token.mjs";

/**
 * 把示例的源码放进 #code 插槽。
 * @description 文档里的示例写法保持「先写预览」，插件负责让代码跟着预览走：
 * 1. 示例后面紧跟 ```vue 代码块时，用作者写的代码（可以带 script 与注释）；
 * 2. 否则按示例的原始 markdown 截出模板片段，自动去缩进后高亮。
 * 两条路都落到 <template #code>，Demo.vue 就能把预览与代码摆进同一张卡片。
 *
 * 注意两种 token 形态：示例中间有空行时，markdown-it 会拆成「开标签 + 若干内容 +
 * 闭标签」多个 token；没有空行时整段是一个 html_block。
 *
 * @param md markdown-it 实例
 */
export function demoCodePlugin(md: MarkdownIt): void {
    md.core.ruler.after("block", "ef-demo-code", (state) => {
        const tokens = state.tokens;
        const srcLines = state.src.split("\n");
        const out: Token[] = [];
        /** 每页第一个示例默认展开代码，让读者一进页面就看到「预览 + 代码」的形态 */
        let firstDemo = true;

        for (let i = 0; i < tokens.length; i += 1) {
            const token = tokens[i];

            if (token.type !== "html_block" || !/^<Demo(\s|>)/.test(token.content.trim())) {
                out.push(token);
                continue;
            }

            // 独立的 </Demo> token（示例中间有空行时才会出现）
            let close = -1;
            for (let j = i + 1; j < tokens.length; j += 1) {
                if (tokens[j].type === "html_block" && /^<\/Demo>/.test(tokens[j].content.trim())) {
                    close = j;
                    break;
                }
            }

            // 闭标签写在同一个 html_block 里
            const inlineClose = token.content.indexOf("</Demo>");

            const next = tokens[close === -1 ? i + 1 : close + 1];
            const fence = next && next.type === "fence" && /^vue\b/.test(next.info.trim()) ? close === -1 ? i + 1 : close + 1 : -1;

            const code = fence !== -1
                ? tokens[fence]
                : createFence(state, autoSnippet(srcLines, token, close === -1 ? undefined : tokens[close]));

            if (close === -1) {
                if (inlineClose === -1) {
                    out.push(token);
                    continue;
                }
                const head = token.content.slice(0, inlineClose);
                const tail = token.content.slice(inlineClose + "</Demo>".length);
                out.push(createToken(state, openSlot(head, firstDemo)));
                firstDemo = false;
                out.push(createToken(state, "</template><template #code>"));
                out.push(code);
                out.push(createToken(state, "</template></Demo>" + tail));
                if (fence !== -1) i = fence;
                continue;
            }

            out.push(createToken(state, openSlot(token.content, firstDemo)));
            firstDemo = false;
            out.push(...tokens.slice(i + 1, close));
            out.push(createToken(state, "</template><template #code>"));
            out.push(code);
            const after = tokens[close].content.replace(/^\s*<\/Demo>/, "");
            out.push(createToken(state, "</template></Demo>" + after));
            i = fence !== -1 ? fence : close;
        }

        state.tokens = out;
    });
}

/**
 * 从原始 markdown 截出示例的内部片段。
 * @description 用 token 的 map 行号回到源码里取，避免从 HTML token 反推时丢格式；
 * 截完去掉 <Demo> 开标签、</Demo> 闭标签与公共缩进。
 * @param srcLines 源文件按行拆开的数组
 * @param open <Demo> 的 html_block token
 * @param close 独立的 </Demo> token，可能不存在
 * @returns 去掉缩进的模板片段
 */
function autoSnippet(srcLines: string[], open: Token, close?: Token): string {
    const startLine = open.map ? open.map[0] : 0;
    const endLine = close && close.map ? close.map[0] : open.map ? open.map[1] : 0;
    let text = srcLines.slice(startLine, endLine).join("\n");

    const openEnd = text.indexOf(">", text.indexOf("<Demo"));
    if (openEnd !== -1) text = text.slice(openEnd + 1);
    const closeAt = text.indexOf("</Demo>");
    if (closeAt !== -1) text = text.slice(0, closeAt);

    return dedent(text);
}

/**
 * 去掉公共缩进与首尾空行。
 * @param text 原始片段
 * @returns 适合直接展示的代码
 */
function dedent(text: string): string {
    const lines = text.replace(/\r/g, "").split("\n");
    while (lines.length && !lines[0].trim()) lines.shift();
    while (lines.length && !lines[lines.length - 1].trim()) lines.pop();
    if (!lines.length) return "";

    const indents = lines.filter((line) => line.trim()).map((line) => line.match(/^ */)?.[0].length ?? 0);
    const min = indents.length ? Math.min(...indents) : 0;
    return lines.map((line) => line.slice(min)).join("\n");
}

/**
 * 造一个 vue 代码块 token。
 * @param state markdown-it 的 core state
 * @param content 代码内容
 * @returns fence token
 */
function createFence(state: any, content: string): Token {
    const token = new state.Token("fence", "code", 0);
    token.info = "vue";
    token.content = content;
    token.markup = "```";
    token.block = true;
    return token;
}

/**
 * 在 <Demo ...> 开标签后插入默认插槽。
 * @param content 含开标签的 HTML 片段
 * @returns 插入 <template #default> 后的片段
 */
function openSlot(content: string, first = false): string {
    const gt = content.indexOf(">");
    if (gt === -1) return content;
    const openTag = content.slice(0, gt);
    const withOpen = first && !/\sopen(\s|=|$)/.test(openTag) ? openTag + " open>" : content.slice(0, gt + 1);
    return withOpen + "<template #default>" + content.slice(gt + 1);
}

/**
 * 造一个 html_block token。
 * @param state markdown-it 的 core state
 * @param content 原始 HTML 片段
 * @returns 可插入 token 流的 token
 */
function createToken(state: any, content: string): Token {
    const token = new state.Token("html_block", "", 0);
    token.content = content;
    token.block = true;
    return token;
}
