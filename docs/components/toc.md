---
title: 目录 Toc
description: 页内目录：IntersectionObserver 高亮当前小节，点击平滑滚动，支持容器与整页两种模式
---

<script setup lang="ts">
import { ref } from "vue";

const tocBox = ref(null);
const levelBox = ref(null);
const longBox = ref(null);
const current = ref<string | null>(null);
const longCurrent = ref<string | null>(null);
</script>

# 目录 Toc

这一页有哪几节、现在看到了哪一节。位置由使用方给（通常吸顶），点一项平滑滚到对应小节。

## 基础用法

`EfTocItem` 的 `href` 指向小节 id；目录用 `IntersectionObserver` 观察这些小节，按目录顺序取第一个落在上沿以下的可见小节作为当前项。下面是一个限高 200px 的滚动容器，目录跟着容器滚。

<Demo label="容器内目录" column>
    <div style="display: flex; width: 100%; gap: 24px;">
        <div ref="tocBox" style="height: 200px; overflow: auto; flex: 1; border: 1px solid var(--ef-line);">
            <section id="toc-overview" style="height: 240px; padding: 16px;">
                <h3 style="margin: 0 0 8px;">概览</h3>
                <p style="margin: 0; color: var(--ef-ink-secondary);">这一节介绍档案的范围与来源。</p>
            </section>
            <section id="toc-layout" style="height: 240px; padding: 16px;">
                <h3 style="margin: 0 0 8px;">布局</h3>
                <p style="margin: 0; color: var(--ef-ink-secondary);">两栏：左边内容，右边目录。</p>
            </section>
            <section id="toc-data" style="height: 240px; padding: 16px;">
                <h3 style="margin: 0 0 8px;">数据</h3>
                <p style="margin: 0; color: var(--ef-ink-secondary);">字段与统计口径。</p>
            </section>
        </div>
        <EfToc title="本节目录" :target="tocBox" style="width: 200px; flex-shrink: 0;">
            <EfTocItem href="#toc-overview">概览</EfTocItem>
            <EfTocItem href="#toc-layout" :level="2">布局</EfTocItem>
            <EfTocItem href="#toc-data">数据</EfTocItem>
        </EfToc>
    </div>
</Demo>

## 层级与当前项

`level` 只影响缩进，不改变观察顺序；当前项用字色与左侧 3px 竖条标出，不加粗，避免折行变化让整列目录跳动。下面监听 `activeChange`，把当前小节回显出来。

<Demo label="三级缩进与回显" column>
    <div style="display: flex; width: 100%; gap: 24px;">
        <div ref="levelBox" style="height: 200px; overflow: auto; flex: 1; border: 1px solid var(--ef-line);">
            <section id="toc-level-overview" style="height: 220px; padding: 16px;">
                <h3 style="margin: 0 0 8px;">概览</h3>
                <p style="margin: 0; color: var(--ef-ink-secondary);">滚动这个框，右侧目录会跟着换当前项。</p>
            </section>
            <section id="toc-level-layout" style="height: 220px; padding: 16px;">
                <h3 style="margin: 0 0 8px;">布局</h3>
                <p style="margin: 0; color: var(--ef-ink-secondary);">二级小节缩进 12px。</p>
            </section>
            <section id="toc-level-data" style="height: 220px; padding: 16px;">
                <h3 style="margin: 0 0 8px;">数据口径</h3>
                <p style="margin: 0; color: var(--ef-ink-secondary);">三级小节再缩进 12px。</p>
            </section>
        </div>
        <EfToc title="本节目录" :target="levelBox" style="width: 200px; flex-shrink: 0;" @active-change="current = $event">
            <EfTocItem href="#toc-level-overview">概览</EfTocItem>
            <EfTocItem href="#toc-level-layout" :level="2">布局</EfTocItem>
            <EfTocItem href="#toc-level-data" :level="3">数据口径</EfTocItem>
        </EfToc>
    </div>
    <p style="margin: 0; color: var(--ef-ink-secondary); font-size: var(--text-sm);">当前小节：{{ current ?? "未进入任何小节" }}</p>
</Demo>

## 整页模式

不传 `target` 时观察视口、滚动整页。页面有吸顶页头时把页头高度传给 `offset`，点击定位与小节的可见判定都会让开这段距离；各节标题自己还要加同样的 `scroll-margin-top`，给浏览器原生的锚点跳转兜底。

<Demo label="整页滚动" column>
    <EfToc title="本节目录" :offset="64" style="width: 200px;">
        <EfTocItem href="#toc-page-overview">概览</EfTocItem>
        <EfTocItem href="#toc-page-layout" :level="2">布局</EfTocItem>
        <EfTocItem href="#toc-page-data" :level="3">数据口径</EfTocItem>
    </EfToc>
    <section id="toc-page-overview" style="height: 180px; padding: 16px; border: 1px solid var(--ef-line); scroll-margin-top: 64px;">
        <h3 style="margin: 0 0 8px;">概览</h3>
        <p style="margin: 0; color: var(--ef-ink-secondary);">点目录里的项，整页滚到这里。</p>
    </section>
    <section id="toc-page-layout" style="height: 180px; padding: 16px; border: 1px solid var(--ef-line); scroll-margin-top: 64px;">
        <h3 style="margin: 0 0 8px;">布局</h3>
        <p style="margin: 0; color: var(--ef-ink-secondary);">观察根是视口，不是某个容器。</p>
    </section>
    <section id="toc-page-data" style="height: 180px; padding: 16px; border: 1px solid var(--ef-line); scroll-margin-top: 64px;">
        <h3 style="margin: 0 0 8px;">数据口径</h3>
        <p style="margin: 0; color: var(--ef-ink-secondary);">最后一节往往到不了上沿，滚到底时直接认定它。</p>
    </section>
</Demo>

## 长目录

目录自己也能滚：当前项离开可见范围时，会把列表滚回能看见的位置，上下各留 8px。下面 5 项、列表高 150px，切到后面的小节时列表会自己跟。

<Demo label="长目录自动跟随" column>
    <div style="display: flex; width: 100%; gap: 24px;">
        <div ref="longBox" style="height: 220px; overflow: auto; flex: 1; border: 1px solid var(--ef-line);">
            <section id="toc-long-1" style="height: 180px; padding: 16px;">
                <h3 style="margin: 0 0 8px;">01 概览</h3>
                <p style="margin: 0; color: var(--ef-ink-secondary);">第一节。</p>
            </section>
            <section id="toc-long-2" style="height: 180px; padding: 16px;">
                <h3 style="margin: 0 0 8px;">02 边界</h3>
                <p style="margin: 0; color: var(--ef-ink-secondary);">第二节。</p>
            </section>
            <section id="toc-long-3" style="height: 180px; padding: 16px;">
                <h3 style="margin: 0 0 8px;">03 路径</h3>
                <p style="margin: 0; color: var(--ef-ink-secondary);">第三节。</p>
            </section>
            <section id="toc-long-4" style="height: 180px; padding: 16px;">
                <h3 style="margin: 0 0 8px;">04 资源</h3>
                <p style="margin: 0; color: var(--ef-ink-secondary);">第四节。</p>
            </section>
            <section id="toc-long-5" style="height: 180px; padding: 16px;">
                <h3 style="margin: 0 0 8px;">05 附录</h3>
                <p style="margin: 0; color: var(--ef-ink-secondary);">第五节。</p>
            </section>
        </div>
        <EfToc title="本节目录" :target="longBox" style="width: 200px; height: 150px; overflow: auto; flex-shrink: 0;" @active-change="longCurrent = $event">
            <EfTocItem href="#toc-long-1">01 概览</EfTocItem>
            <EfTocItem href="#toc-long-2">02 边界</EfTocItem>
            <EfTocItem href="#toc-long-3">03 路径</EfTocItem>
            <EfTocItem href="#toc-long-4">04 资源</EfTocItem>
            <EfTocItem href="#toc-long-5">05 附录</EfTocItem>
        </EfToc>
    </div>
    <p style="margin: 0; color: var(--ef-ink-secondary); font-size: var(--text-sm);">当前小节：{{ longCurrent ?? "未进入任何小节" }}</p>
</Demo>

## 用法

```vue
<script setup lang="ts">
import { EfToc, EfTocItem } from "endfield-vue";
</script>

<template>
    <aside class="toc">
        <EfToc title="本页目录">
            <EfTocItem href="#install">安装</EfTocItem>
            <EfTocItem
                href="#theme"
                :level="2"
            >主题</EfTocItem>
            <EfTocItem href="#a11y">无障碍</EfTocItem>
        </EfToc>
    </aside>

    <h2 id="install" style="scroll-margin-top: 80px;">安装</h2>
    <h2 id="theme" style="scroll-margin-top: 80px;">主题</h2>
    <h2 id="a11y" style="scroll-margin-top: 80px;">无障碍</h2>
</template>
```

## API

### EfToc

| 属性 | 类型 | 默认 | 说明 |
| --- | --- | --- | --- |
| `title` | `string` | — | 列表上面的一行小标；有它时目录以它命名 |
| `offset` | `number` | `0` | 视口上沿往下让多少像素才算“到了”，也用于点击定位 |
| `target` | `HTMLElement \| string \| null` | `null` | 内容在哪个滚动容器里；元素或选择器都行，不传就是整个页面 |
| `label` | `string` | — | 目录的名称；没有 title 也没有它时退回“本页目录” |

| 事件 | 参数 | 说明 |
| --- | --- | --- |
| `activeChange` | `string \| null` | 当前小节变了；一节都还没到时是 `null`。模板里写 `@active-change` |

| 插槽 | 说明 |
| --- | --- |
| `default` | 若干 `EfTocItem` |

### EfTocItem

| 属性 | 类型 | 默认 | 说明 |
| --- | --- | --- | --- |
| `href` | `string` | — | `#小节的 id`；以 `#` 开头时也会写进地址栏 |
| `section` | `string` | 从 href 取 | 小节的 id；地址在路由链接手里时单独传 |
| `level` | `1 \| 2 \| 3` | `1` | 第几级，只影响缩进 |

| 事件 | 参数 | 说明 |
| --- | --- | --- |
| `click` | `(event: MouseEvent)` | 点击目录项；在默认跳转之前发出，`preventDefault()` 可以接管 |

| 插槽 | 说明 |
| --- | --- |
| `default` | 目录项文字 |

`EfTocItem` 依赖 `EfToc` 提供的观察上下文，必须放在 `EfToc` 里；脱离目录单独使用时不会建立观察，`#` 链接只会改写地址、不会滚动。

## 状态与交互

| 状态 | 表现 |
| --- | --- |
| 默认 | 文字用 `--ef-ink-secondary`，左缘引线为 1px `--ef-line` |
| hover | 文字变为 `--ef-ink`，200ms 过渡 |
| current | 文字变为 `--ef-ink`，左侧出现 3px 竖条，上下各缩进 4px；不加粗 |
| focus-visible | 2px `--ef-focus` 焦点环，offset `-2px`，画在可滚动容器内部 |
| 点击 | 立即点亮点击项并锁住约 700ms，期间观察结果不覆盖它 |
| 未进入任何小节 | 所有项都不带 `aria-current`，`activeChange` 收到 `null` |
| disabled / loading / invalid | 不适用：目录只有链接，没有禁用或加载态 |

键盘：

- `Tab` / `Shift + Tab` 逐个经过目录项；
- `Enter` 激活锚点，触发展开与平滑滚动；
- 组件不劫持方向键、`Home` / `End`，它们仍然是浏览器滚动页面的默认行为。

## 无障碍

- 根节点是带名称的 `<nav>`：优先用 `label`，其次用 `title`（通过 `aria-labelledby`），都没有时退回“本页目录”。
- 当前项输出 `aria-current="location"`，读屏会读“当前位置”，而不是只靠一条色条。
- 项是真实 `<a href="#id">`：地址、后退、复制链接、`scroll-margin` 都按浏览器原生规则工作；点击时只把哈希写进历史（`replaceState`），不额外压一条记录。
- 观察结果只在可见性变化时更新，不会在滚动过程中不停播报；目录本身没有 `aria-live`。

## 设计说明

- **观察而不是逐个量位置。** `IntersectionObserver` 的 `rootMargin` 是 `-offset 0 -66% 0`，只把视口（或容器）上沿往下 34% 当作“到了”；取目录顺序里第一个可见的小节，跨节时不会来回跳。
- **最后一节单独兜底。** 末尾小节往往很短，顶边永远进不了上沿那条带，所以滚到底时直接把当前项定为最后一节。
- **点过之后先亮点的那个。** 点击后 700ms 内不接受观察结果，避免平滑滚动途中当前项被中间小节抢走。
- **当前项不加粗。** 加粗会让折行变化，整列目录跟着跳；改用 3px 竖条与字色，宽度稳定。
- **几何。** 标题左内边距 16px、下方 8px，字号 `--text-xs`、`--font-tech`；项内边距 `0.5rem 0.5rem 0.5rem 1rem`，二级/三级左内边距 28px / 40px；引线 1px，当前条的上下各留 4px。
- **目录自己的滚动。** 列表高度不够时，当前项离开可见范围会把 `scrollTop` 调回，上下各留 8px，不做动画。
- **动效。** 颜色过渡 200ms（`--duration-fast` + `--ease-standard`）；点击滚动默认平滑，`prefers-reduced-motion: reduce` 时改为瞬时定位。

## 相关

- [页头 PageHeader](/components/page-header)：吸顶页头的高度就是要传给 `offset` 的那个值，两者通常一起出现。
- [回到顶部 BackToTop](/components/back-to-top)：长页面的另一件导航工具，和目录一样关心滚动位置。
- [滚动区域 ScrollArea](/components/scroll-area)：目录放在自定义滚动容器里时，两者需要共用同一个滚动根。
