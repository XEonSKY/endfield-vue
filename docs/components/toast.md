---
title: 轻提示 Toast
description: 命令式轻提示：Teleport 到 body、自动消失、默认同时 1 条、其余排队，四角位置与读屏播报
---

<script setup lang="ts">
import { defineComponent, h, resolveComponent } from "vue";
import { useToast } from "endfield-vue";

/** 文档里的按钮宿主：命令式提示要在 Provider 的子树里取 useToast */
const ToastTrigger = defineComponent({
    props: {
        label: { type: String, default: "弹一条" },
        message: { type: String, default: "已保存" },
        tone: { type: String, default: "neutral" }
    },
    setup(props) {
        const toast = useToast();
        return () => h(
            resolveComponent("EfButton"),
            {
                variant: "control",
                onClick: () => toast({ message: props.message, tone: props.tone })
            },
            { default: () => props.label }
        );
    }
});

const ToastActionTrigger = defineComponent({
    setup() {
        const toast = useToast();
        const remove = () => toast({
            message: "已移除 1 个终端",
            tone: "danger",
            action: {
                label: "撤销",
                onClick: () => toast({ message: "已恢复", tone: "success" })
            }
        });
        return () => h(
            resolveComponent("EfButton"),
            { variant: "danger", onClick: remove },
            { default: () => "移除终端" }
        );
    }
});

const ToastPersistentTrigger = defineComponent({
    setup() {
        const toast = useToast();
        return () => h(
            resolveComponent("EfButton"),
            {
                variant: "light",
                onClick: () => toast({ message: "正在同步遥测数据…", tone: "info", duration: 0 })
            },
            { default: () => "常驻提示" }
        );
    }
});

/** 五种语气各弹一条：neutral 没有小图形，其余四种用不同外形的状态图标 */
const ToastToneTrigger = defineComponent({
    setup() {
        const toast = useToast();
        const tones = [
            { tone: "neutral", label: "中性" },
            { tone: "info", label: "信息" },
            { tone: "success", label: "成功" },
            { tone: "warning", label: "警告" },
            { tone: "danger", label: "危险" }
        ] as const;
        return () => h(
            "div",
            { style: { display: "flex", flexWrap: "wrap", gap: "8px" } },
            tones.map((item) => h(
                resolveComponent("EfButton"),
                {
                    variant: "control",
                    onClick: () => toast({
                        message: item.label + "：遥测链路已更新",
                        tone: item.tone
                    })
                },
                { default: () => item.label }
            ))
        );
    }
});

/** 队列演示：一次连弹 5 条，再手动关掉最近一条或全部清空 */
const ToastQueueTrigger = defineComponent({
    setup() {
        const toast = useToast();
        let seq = 0;
        const burst = () => {
            for (let index = 0; index < 5; index += 1) {
                seq += 1;
                toast({ message: "同步任务 " + seq + " 已完成", tone: "info" });
            }
        };
        return () => h(
            "div",
            { style: { display: "flex", flexWrap: "wrap", gap: "8px" } },
            [
                h(
                    resolveComponent("EfButton"),
                    { variant: "action", onClick: burst },
                    { default: () => "连弹 5 条" }
                ),
                h(
                    resolveComponent("EfButton"),
                    { variant: "control", onClick: () => toast.dismiss() },
                    { default: () => "关掉最近一条" }
                ),
                h(
                    resolveComponent("EfButton"),
                    { variant: "light", onClick: () => toast.clear() },
                    { default: () => "清空" }
                )
            ]
        );
    }
});
</script>

# 轻提示 Toast

用一行命令弹出的轻量提示，自动消失，不打断当前操作。它是页面上最轻的一层反馈：一句话、固定位置、不抢焦点。

## 基础

点一下按钮，右下角出现一条成功提示，3 秒后自己消失；这是 `EfToastProvider` 的默认位置与时长。

<Demo label="右下角默认">
<EfToastProvider>
    <ToastTrigger
        label="保存成功"
        message="已保存调度记录"
        tone="success"
    />
</EfToastProvider>
</Demo>

## 位置与操作

Provider 把位置改到左上角、默认停留 4 秒。危险提示带一个“撤销”操作，会多停到 8 秒，并多出一个关闭按钮；点“撤销”后提示关闭，同时弹出恢复成功的提示。

<Demo label="左上角与撤销">
<EfToastProvider
    placement="top-left"
    :duration="4000"
>
    <ToastActionTrigger />
</EfToastProvider>
</Demo>

## 常驻提示

`duration: 0` 的提示不会自己消失，带关闭按钮，适合“正在同步”这类需要一直看见的状态。

<Demo label="底部居中与常驻">
<EfToastProvider placement="bottom-center">
    <ToastPersistentTrigger />
</EfToastProvider>
</Demo>

## 语气

五种语气各点一次：`neutral` 不出小图形，其余四种分别用信息、成功、警告、危险的外形图标；底色始终不变。

<Demo label="五种语气">
<EfToastProvider :duration="5000">
    <ToastToneTrigger />
</EfToastProvider>
</Demo>

## 队列与上限

Provider 默认同时只显示 1 条，这个示例把上限调到 2：一次连弹 5 条时后 3 条排队，前一条消失后自动补位。“关掉最近一条”只关正在显示的最后一条；“清空”会把排队中的也一并丢掉。

<Demo label="队列上限与清空">
<EfToastProvider
    placement="bottom-right"
    :limit="2"
    :duration="6000"
>
    <ToastQueueTrigger />
</EfToastProvider>
</Demo>

## 用法

```vue
<script setup lang="ts">
import { EfToastProvider, useToast } from "endfield-vue";

const toast = useToast();

function save() {
    toast("已保存调度记录");
    toast({
        message: "已移除 1 个终端",
        tone: "danger",
        action: {
            label: "撤销",
            onClick: () => toast("已恢复")
        }
    });
}
</script>

<template>
    <EfToastProvider
        placement="bottom-right"
        :duration="3000"
        :limit="3"
    >
        <EfButton @click="save">保存</EfButton>
    </EfToastProvider>
</template>
```

`useToast()` 必须在 `EfToastProvider` 的子树里调用；不在里面时会直接抛错，方便尽早发现用错了位置。`toast` 本身是一个函数，带 `dismiss` 与 `clear` 两个方法。

## API

### EfToastProvider

| 属性 | 类型 | 默认 | 说明 |
| --- | --- | --- | --- |
| `placement` | `"top-left" \| "top-center" \| "top-right" \| "bottom-left" \| "bottom-center" \| "bottom-right"` | `"bottom-right"` | 出现的位置；底部三档新提示从下往上贴 |
| `duration` | `number` | `3000` | 默认停留多久，毫秒；`0` 表示常驻 |
| `limit` | `number` | `1` | 同时最多显示几条，其余排队；只管正在显示的，队列本身不设上限 |
| `label` | `string` | `"通知"` | 提示区域的读屏名称 |
| `closeLabel` | `string` | `"关闭"` | 关闭按钮的读屏名称 |

`EfToastProvider` 没有自定义事件。

| 插槽 | 说明 |
| --- | --- |
| `default` | 应用内容；`useToast()` 要在这一层子树里取 |

### useToast()

```ts
const toast = useToast();
const id = toast("已保存");
toast({ message: "同步失败", tone: "danger", duration: 0 });
toast.dismiss(id);
toast.clear();
```

| 参数 | 类型 | 默认 | 说明 |
| --- | --- | --- | --- |
| `message` | `string` | — | 一句话；长文本在提示内换行 |
| `tone` | `"neutral" \| "info" \| "success" \| "warning" \| "danger"` | `"neutral"` | 语气，决定文字前的小图形与颜色；neutral 没有图形 |
| `action` | `{ label: string; onClick: () => void }` | `undefined` | 一个操作，例如“撤销”；点完提示立即关闭 |
| `duration` | `number` | 跟随 Provider；带 action 时为 `8000` | 停留多久，毫秒；`0` 一直留着直到被关掉 |

| 方法 | 说明 |
| --- | --- |
| `toast(input)` | 弹出一条，返回这条提示的 id |
| `toast.dismiss(id?)` | 关掉指定的一条；不传 id 关掉最近显示的一条，找不到就什么也不做 |
| `toast.clear()` | 清空全部提示与排队中的提示 |

## 语气与图形

| tone | 小图形 | 颜色 | 适合 |
| --- | --- | --- | --- |
| `neutral` | 无 | 白字 | 普通确认，例如“已复制” |
| `info` | 圆形信息 | `--ef-info` | 正在处理、后台任务 |
| `success` | 圆形对勾 | `--ef-success` | 保存、提交成功 |
| `warning` | 三角形 | `--ef-warning` | 降级、数据可能不完整 |
| `danger` | 菱形 | `--ef-danger` | 删除、失败等不可逆结果 |

图形与颜色是第二重编码：色觉障碍下仍能靠外形区分。文字始终是白色，不跟着语气变色。

## 状态与交互

| 状态 | 表现 |
| --- | --- |
| 进入 | 淡入 200ms；底部位置从下、顶部位置从上位移 `--motion-shift-lg`，300ms |
| 离开 | 只淡出 200ms，不做位移 |
| 排队 | 达到 `limit` 后不再出现，等前一条离开再补位 |
| 可关闭 | 有 `action` 或 `duration: 0` 时出现关闭图标，右侧内边距相应收窄 |
| hover | 关闭图标由次级文字色变为正文色；鼠标移入或键盘聚焦时暂停自动关闭计时，移出、失焦后按剩余时间继续 |
| focus-visible | 操作与关闭按钮画 2px `--ef-focus` 焦点环，offset 2px |
| 按压 | 操作按钮透明度降到 0.8；关闭按钮没有单独的按下态 |
| 常驻 | `duration: 0` 不启动计时器，只能点关闭或调用 `dismiss` |
| disabled / invalid | 不适用：提示没有禁用、校验或加载状态 |

键盘：

- `Tab` 进入提示里的操作与关闭按钮，`Shift + Tab` 反向；
- `Enter` / `Space` 触发当前按钮；
- `Esc` 不关闭提示，也不抢焦点——轻提示不该打断用户手上的操作。

## 无障碍

- 容器是 `role="region"` 的 `aria-live="polite"` 区域，`aria-relevant="additions text"`，新提示被读屏按顺序补读，不打断当前朗读。
- 单条提示是 `role="dialog"`，`warning` / `danger` 用 `role="alertdialog"`；`aria-modal="false"`，名称由 `aria-labelledby` 指向消息正文。
- 高优先级提示另有一份屏幕外 `role="alert"` 副本：焦点不在提示区时打断当前朗读，焦点进入后可见的那条才接管。
- 操作与关闭都是原生 `<button>`，关闭按钮有 `aria-label`（默认“关闭”），操作按钮用可见文字作为名称。
- 提示出现时不移动焦点，关闭后也不把焦点还回去；命令式调用不会打断表单填写。
- 小图形都是 `aria-hidden`，读屏只读文字与按钮。

## 设计说明

- **黑底白字不随主题变。** 整条是 `data-theme="dark"` 的局部暗色主题：底为 80% 纯黑、字为纯白，靠 `--shadow-sm` 与页面分开；四种状态图标本身带语义色，底色不动。
- **几何。** 内边距 `0.625rem 1.25rem`，图标与文字间距 `0.75rem`，最大宽度为视口减 `2rem`；出现位置距视口边缘 `1.5rem`。常驻或有操作的提示右内边距收到 `0.5rem`，让 32px 的关闭按钮把边距补回来。
- **队列。** 默认同时 1 条，超过的进队列；前一条移除后立即补位，可用 `limit` 放宽。带操作时默认 8 秒，给读文案再点按钮留时间。
- **动效。** 淡入 200ms（`--duration-fast` + `--ease-standard`），位移 300ms（`--duration-base` + `--ease-exit`）；底部位移用 `--motion-shift-lg` 向上，顶部向下。减少动态效果时只保留淡入淡出。
- **什么时候不用。** 需要用户处理或做决定的信息不要用轻提示：用[提示条](/components/alert)放在页面流里，或用[弹窗](/components/dialog)要求确认。轻提示也不适合承载多行说明或表单。
- **语义。** 单条角色用 `dialog` / `alertdialog`，默认同时 1 条，悬停与聚焦都暂停计时。

## 相关

- [提示条 Alert](/components/alert)：同样是一条短消息，但留在页面里、可关闭、能放操作，适合需要用户知晓的重要状态。
- [弹窗 Dialog](/components/dialog)：需要用户做决定或填内容时用模态，别用会自动消失的轻提示承载。
