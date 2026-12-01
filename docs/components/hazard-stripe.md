---
title: 警示条纹 HazardStripe
description: 黄黑相间的 45° 窄条，只放在删除确认这类不可逆区域的边缘；含义必须由旁边的文字承担。
---

# 警示条纹 HazardStripe

黄黑相间的 45° 窄条，和红色一样带"危险 / 施工"的含义；只做窄条，放在不可逆操作的边缘。

## 两档高度

`sm` 高 6px、`md` 高 12px。颜色两个主题下相同，有意不随主题变。

<Demo label="两档高度">
    <div class="hz-stack">
        <div class="hz-row">
            <EfHazardStripe size="sm" />
        </div>
        <div class="hz-row">
            <EfHazardStripe size="md" />
        </div>
    </div>
</Demo>

## 危险操作区

一条警示条纹压在上沿、一条在下沿，中间写清楚会发生什么。含义必须由文字承担，条纹只是提示。

<Demo label="删除确认">
    <div class="hz-panel">
        <EfHazardStripe size="sm" />
        <div class="hz-panel__body">
            <p class="hz-panel__title">
                删除这条记录？
            </p>
            <p class="hz-panel__text">
                删除后不能恢复，关联的三份采样数据会一起丢失。
            </p>
        </div>
        <EfHazardStripe size="sm" />
    </div>
</Demo>

## 与行动一起出现

条纹本身不可点，危险操作仍然交给 `danger` 按钮；条纹只负责把这一块圈出来。

<Demo label="危险区与按钮">
    <div class="hz-zone">
        <EfHazardStripe size="md" />
        <div class="hz-zone__body">
            <p class="hz-zone__title">
                停用荒原站调度
            </p>
            <p class="hz-zone__text">
                停用后所有终端会退出队列，需要现场重新握手才能恢复。
            </p>
            <div class="hz-zone__actions">
                <EfButton
                    variant="light"
                    size="sm"
                >
                    取消
                </EfButton>
                <EfButton
                    variant="danger"
                    size="sm"
                >
                    停用调度
                </EfButton>
            </div>
        </div>
    </div>
</Demo>

## 只做窄条

一个视口最多一处，只用在分隔线、页脚顶边、危险操作区边缘。不要做成按钮背景或卡片描边，也不要用它装饰普通内容。

<Demo label="页脚顶边">
    <div class="hz-footer">
        <p class="hz-footer__text">
            ENDFIELD ARCHIVE / 仅供内部使用
        </p>
        <EfHazardStripe size="sm" />
    </div>
</Demo>

## 用法

```vue
<script setup lang="ts">
import { EfHazardStripe } from "endfield-vue";
</script>

<template>
    <section class="danger-zone">
        <EfHazardStripe size="sm" />
        <p>这段文字必须写清楚危险在哪里，以及能不能撤销。</p>
    </section>
</template>
```

## API

### Props

| 属性 | 类型 | 默认值 | 说明 |
| --- | --- | --- | --- |
| `size` | `'sm' \| 'md'` | `'md'` | 条高 6px / 12px |

### Emits

无。

### Slots

无。它是一条纯装饰的窄条。

## 变体对照

| 尺寸 | 高度 | 用在哪 | 不要用 |
| --- | --- | --- | --- |
| `sm` | 6px | 面板上沿、页脚顶边、两段之间的分隔 | 需要一眼看出危险的区域 |
| `md` | 12px | 删除确认、停用账户这类不可逆操作区 | 大面积铺开，会变成花纹 |

## 无障碍

- `aria-hidden="true"`：条纹本身不给读屏任何信息。
- 危险的含义必须另外用文字写出来（标题 + 一句"删除后不能恢复"），不能只靠黄黑配色。
- 高对比模式与打印时隐藏；这两处不需要靠颜色表达危险。

## 设计说明

- **几何。** 45° 重复渐变，每条宽 12px（`--hazard-size`）：信号黄一段、近黑一段交替；组件只负责通宽与高度。
- **固定配色。** 黄与黑两个主题下相同。暗色页面上黑色那一半会融进背景，看到的是一排黄色斜块——仍然读得出是警示条纹。
- **用量。** 一个视口最多一处，只做 6 – 12px 的窄条。黄黑对比度很高，出现两次就开始抢注意力。

## 相关

- [斜纹 Hatch](/components/hatch)：纯装饰的斜纹，不带危险含义，可以铺在标题带上。
- [弹窗 Dialog](/components/dialog)：不可逆操作需要用户确认时，把危险区放进弹窗的正文里。
- [警告 Alert](/components/alert)：需要一整块文字提示时用它，条纹只负责边缘。

<style scoped>
.hz-stack {
    display: flex;
    flex-direction: column;
    gap: 16px;
    width: 320px;
    max-width: 100%;
}

.hz-row {
    width: 100%;
}

.hz-panel {
    width: 360px;
    max-width: 100%;
    overflow: hidden;
    border: 1px solid var(--ef-line);
}

.hz-panel__body {
    padding: 16px;
    background-color: var(--ef-surface-raised);
}

.hz-panel__title {
    margin: 0 0 6px;
    color: var(--ef-ink);
    font-size: var(--text-base);
    font-weight: 700;
}

.hz-panel__text {
    margin: 0;
    color: var(--ef-ink-secondary);
    font-size: var(--text-sm);
    line-height: 1.6;
}

.hz-zone {
    width: 360px;
    max-width: 100%;
    overflow: hidden;
    border: 1px solid var(--ef-line);
}

.hz-zone__body {
    display: grid;
    gap: 8px;
    padding: 16px;
    background-color: var(--ef-surface-raised);
}

.hz-zone__title {
    margin: 0;
    color: var(--ef-ink);
    font-size: var(--text-base);
    font-weight: 700;
}

.hz-zone__text {
    margin: 0;
    color: var(--ef-ink-secondary);
    font-size: var(--text-sm);
    line-height: 1.6;
}

.hz-zone__actions {
    display: flex;
    justify-content: flex-end;
    gap: 8px;
    margin-top: 4px;
}

.hz-footer {
    display: grid;
    width: 360px;
    max-width: 100%;
    gap: 12px;
    padding-top: 12px;
}

.hz-footer__text {
    margin: 0;
    color: var(--ef-ink-tertiary);
    font-family: var(--font-tech);
    font-size: var(--text-micro);
    letter-spacing: var(--tracking-label);
}
</style>
