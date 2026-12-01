---
title: 头像 Avatar
description: 图片、首字与图标三种画法的圆形头像，带选中环、状态点和可翻页的头像切换器；无图或加载失败时回落到首字。
---

<script setup>
import { computed, ref } from "vue";

/** 生成一张几何剪影，避免文档依赖外部图片 */
function portrait(background, ink) {
    const svg =
        `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 80 80">` +
        `<rect width="80" height="80" fill="${background}"/>` +
        `<circle cx="40" cy="30" r="14" fill="${ink}"/>` +
        `<path d="M12 80c4-20 16-28 28-28s24 8 28 28" fill="${ink}"/>` +
        `</svg>`;
    return `data:image/svg+xml,${encodeURIComponent(svg)}`;
}

const crew = [
    { value: "chen", label: "陈知远", role: "地质测绘", src: portrait("#383838", "#fffa00") },
    { value: "lin", label: "林澈", role: "信号分析", src: portrait("#2a84b4", "#ffffff") },
    { value: "mira", label: "Mira Kessel", role: "后勤调度", src: portrait("#904ef0", "#ffffff") },
    { value: "su", label: "苏禾", role: "现场记录", src: portrait("#007f43", "#ffffff") }
];

const current = ref("chen");
const currentPerson = computed(() => crew.find((person) => person.value === current.value));

/** 第三位暂时不可选，用来演示翻页跳过禁用项 */
const guarded = computed(() => crew.map((person) => ({ ...person, disabled: person.value === "mira" })));
const team = ref("lin");

/** 外部翻页：跳过禁用项，回到端点时绕回 */
function stepTeam(delta) {
    const enabled = crew.filter((person) => person.value !== "mira").map((person) => person.value);
    const index = enabled.indexOf(team.value);
    const next = (index + delta + enabled.length) % enabled.length;
    team.value = enabled[next];
}

/** 图片故意给一个解不出来的 data URL，用来演示加载失败回落首字 */
const brokenSrc = "data:image/png;base64,not-an-image";
</script>

# 头像 Avatar

**一句话定位**：代表一个人或一个角色的圆形图；没有图时用名字首字顶上，切换器让一列头像里始终只有一个"当前"。

## 尺寸与三种画法

`sm` / `md` / `lg` / `xl` 对应 32 / 40 / 56 / 80px。有图显示图；没有图显示首字（中文取首字，拉丁名取前两个词的首字母）；默认插槽可以塞一枚图标。

<Demo label="四种尺寸与三种画法">
    <EfAvatar size="sm" name="陈知远" :src="crew[0].src" />
    <EfAvatar size="md" name="林澈" :src="crew[1].src" />
    <EfAvatar size="lg" name="Mira Kessel" :src="crew[2].src" />
    <EfAvatar size="xl" name="苏禾" :src="crew[3].src" />
    <EfAvatar size="lg" name="陈知远" />
    <EfAvatar size="lg" name="Mira Kessel" />
    <EfAvatar size="lg" name="未授权访客">
        <Lock />
    </EfAvatar>
</Demo>

## 选中环与状态点

`selected` 在外面画出行动色环；`status` 在右下角点一个状态点，`statusLabel` 会拼进可访问名称。四种状态不只靠颜色，位置一致、颜色区分，读屏另有文字。

<Demo label="选中环与四种状态点">
    <EfAvatar size="lg" name="陈知远" :src="crew[0].src" />
    <EfAvatar size="lg" name="陈知远" :src="crew[0].src" selected />
    <EfAvatar size="lg" name="林澈" :src="crew[1].src" status="online" status-label="在线" />
    <EfAvatar size="lg" name="Mira Kessel" :src="crew[2].src" status="busy" status-label="忙碌" />
    <EfAvatar size="lg" name="苏禾" :src="crew[3].src" status="away" status-label="离开" />
    <EfAvatar size="lg" name="访客" status="offline" status-label="离线" />
</Demo>

## 头像切换：竖排

竖排是默认形态。语义是单选组：Tab 只停在当前项，方向键换人；两端圆形翻页钮 `tabindex="-1"`，不占 Tab 顺序。当前项变化时会滚进视野。

<Demo label="竖排：方向键换人，翻页钮不占 Tab">
    <div class="avatar-demo">
        <EfAvatarSwitcher v-model:value="current" aria-label="值班人员">
            <EfAvatarSwitcherItem
                v-for="person in crew"
                :key="person.value"
                :value="person.value"
                :label="person.label"
                :src="person.src"
            />
        </EfAvatarSwitcher>
        <div class="avatar-demo__info">
            <p class="avatar-demo__name">{{ currentPerson?.label }}</p>
            <EfTagPair name="职能" :value="currentPerson?.role" />
        </div>
    </div>
</Demo>

## 头像切换：横排

`orientation="horizontal"` 时头像横向排布，放不下就在容器里横向滚动。`loop` 打开后翻到端点会绕回另一头；不开时端点按钮禁用。

<Demo label="横排：端点绕回">
    <EfAvatarSwitcher
        aria-label="值班人员"
        orientation="horizontal"
        default-value="lin"
        loop
    >
        <EfAvatarSwitcherItem
            v-for="person in crew"
            :key="person.value"
            :value="person.value"
            :label="person.label"
            :src="person.src"
        />
    </EfAvatarSwitcher>
</Demo>

## 边界：加载失败与纯装饰

图片加载失败一次后就不再重试，直接显示首字，不会反复闪。头像旁边已经有名字时传 `alt=""`，整张图变成装饰，读屏不再重复念一遍。

<Demo label="加载失败回落首字与纯装饰">
    <div class="avatar-demo avatar-demo--items">
        <div class="avatar-demo__person">
            <EfAvatar size="lg" name="陈知远" :src="brokenSrc" />
            <span>图片失败 → 首字</span>
        </div>
        <div class="avatar-demo__person">
            <EfAvatar size="lg" name="陈知远" alt="" :src="crew[0].src" />
            <span>纯装饰（alt=""）</span>
        </div>
        <div class="avatar-demo__person">
            <EfAvatar size="lg" alt="" status="online" status-label="在线" />
            <span>没有名字时状态点也不出声</span>
        </div>
    </div>
</Demo>

## 组合：禁用项与受控翻页

切换器支持禁用某一项，翻页时自动跳过它。下面用外部按钮读写 `v-model:value`，演示受控用法；Mira 被禁用，从林澈向前或向后翻都不会停在它上面。

<Demo label="跳过禁用项与外部受控翻页">
    <div class="avatar-demo avatar-demo--items">
        <EfAvatarSwitcher
            v-model:value="team"
            aria-label="受控的值班人员"
            orientation="horizontal"
            size="md"
            loop
        >
            <EfAvatarSwitcherItem
                v-for="person in guarded"
                :key="person.value"
                :value="person.value"
                :label="person.label"
                :src="person.src"
                :disabled="person.disabled"
            />
        </EfAvatarSwitcher>
        <div class="avatar-demo__info">
            <EfButtonGroup gap="sm">
                <EfButton
                    size="sm"
                    variant="light"
                    @click="stepTeam(-1)"
                >
                    上一位
                </EfButton>
                <EfButton
                    size="sm"
                    variant="light"
                    @click="stepTeam(1)"
                >
                    下一位
                </EfButton>
            </EfButtonGroup>
            <span>当前：{{ team }}</span>
        </div>
    </div>
</Demo>

## 用法

```vue
<script setup lang="ts">
import { ref } from "vue";

const current = ref("chen");
const crew = [
    { value: "chen", label: "陈知远", src: "/portraits/chen.png" },
    { value: "lin", label: "林澈", src: "/portraits/lin.png" }
];
</script>

<template>
    <!-- 旁边已经写了名字：alt="" 让头像变成纯装饰 -->
    <EfAvatar name="陈知远" :src="crew[0].src" alt="" size="md" />

    <!-- 读屏听到"陈知远，在线" -->
    <EfAvatar name="陈知远" :src="crew[0].src" status="online" status-label="在线" />

    <!-- 受控的单选组：v-model:value -->
    <EfAvatarSwitcher v-model:value="current" aria-label="值班人员" orientation="vertical">
        <EfAvatarSwitcherItem
            v-for="person in crew"
            :key="person.value"
            :value="person.value"
            :label="person.label"
            :src="person.src"
        />
    </EfAvatarSwitcher>
</template>
```

## API

### Avatar Props

| 属性 | 类型 | 默认值 | 说明 |
| --- | --- | --- | --- |
| `name` | `string` | `undefined` | 名字；没有图时显示首字，也是默认可访问名称 |
| `src` | `string` | `undefined` | 图片地址；加载失败自动回落到首字，`src` 变化后重新尝试 |
| `alt` | `string` | `undefined` | 可访问名称，缺省取 `name`；传 `""` 变成纯装饰，对读屏隐藏 |
| `size` | `"sm" \| "md" \| "lg" \| "xl"` | `"md"` | 32 / 40 / 56 / 80px |
| `selected` | `boolean` | `false` | 外面一圈行动色选中环 |
| `status` | `"online" \| "away" \| "busy" \| "offline"` | `undefined` | 右下角状态点 |
| `statusLabel` | `string` | `undefined` | 状态点的读屏说明，会拼进头像的可访问名称 |

### Avatar Slots

| 插槽 | 说明 |
| --- | --- |
| `default` | 没有图时显示的内容，代替首字（如一个图标） |

### AvatarSwitcher Props

| 属性 | 类型 | 默认值 | 说明 |
| --- | --- | --- | --- |
| `value` | `string` | `undefined` | 受控的选中值；可写 `v-model:value` |
| `defaultValue` | `string` | `undefined` | 非受控时的初始值；不传则一开始没有选中项 |
| `orientation` | `"vertical" \| "horizontal"` | `"vertical"` | 排布方向 |
| `size` | `"sm" \| "md" \| "lg" \| "xl"` | `"lg"` | 所有项共用的头像尺寸 |
| `loop` | `boolean` | `false` | 翻到端点后绕回；默认禁用端点按钮 |
| `name` | `string` | 自动生成 | 表单字段名，选中值随表单提交 |
| `previousLabel` | `string` | `"上一个"` | 上一个按钮的可访问名称 |
| `nextLabel` | `string` | `"下一个"` | 下一个按钮的可访问名称 |

根元素是 `role="radiogroup"`；`aria-label`（如"值班人员"）作为普通属性透传到根上，必填。容器要给高度（竖排）或宽度（横排）上限时，头像在翻页钮之间滚动，不撑破页面。

### AvatarSwitcher Emits

| 事件 | 参数 | 说明 |
| --- | --- | --- |
| `update:value` | `value: string` | 选中项变化；受控时只发事件，等外部写回 |

### AvatarSwitcher Slots

| 插槽 | 说明 |
| --- | --- |
| `default` | 放 `EfAvatarSwitcherItem`，顺序就是翻页顺序 |

### AvatarSwitcherItem Props

| 属性 | 类型 | 默认值 | 说明 |
| --- | --- | --- | --- |
| `value` | `string` | —（必填） | 这一项提交的值 |
| `label` | `string` | —（必填） | 可访问名称；没有图时显示首字 |
| `src` | `string` | `undefined` | 头像图片 |
| `disabled` | `boolean` | `false` | 禁用；翻页时自动跳过 |

### AvatarSwitcherItem Slots

| 插槽 | 说明 |
| --- | --- |
| `default` | 没有图时显示的图标，代替首字 |

## 状态与交互

| 状态 | 表现 |
| --- | --- |
| hover（切换项） | 未选中头像的不透明度 0.6 → 1 |
| selected | 头像外 2px 页面底色间隔 + 3px 行动色 + 1px 墨线；未选中项退到 60% |
| focus-visible | 在选中环外侧 7px 处画 2px `--ef-focus` 焦点环；只有键盘进入时出现 |
| disabled（切换项） | 不透明度 0.3、光标 `not-allowed`、原生 `disabled`，翻页与方向键都跳过 |
| disabled（翻页钮） | 到达端点且未开 `loop` 时禁用，箭头转成弱色 |
| 图片加载失败 | 同一次 `src` 内不再重试，直接显示首字；`src` 变化后重置 |

键盘：

- `Tab`：整组只停一次，落在当前选中的头像上。
- `ArrowUp` / `ArrowDown`（竖排）、`ArrowLeft` / `ArrowRight`（横排）：换到相邻的启用项；由原生 radio 负责。
- `Space`：选中当前聚焦的头像（原生 radio 行为）。
- `Enter`：在表单里提交；组件本身没有额外的 Enter 行为。
- 翻页钮的 Tab 顺序是 `-1`，键盘用户只需方向键，不必额外跨过两个按钮。

## 无障碍

- 头像根元素是 `role="img"`，`aria-label` 为"名字，状态"；把名字与 `statusLabel` 拼成一句，读屏一次读完。
- `alt=""`（或既没有 `name` 也没有 `alt`）时整张图 `aria-hidden`，不再产生冗余播报。
- 首字与状态点都 `aria-hidden`，视觉替身不参与朗读。
- 切换器是 `role="radiogroup"`，每一项是原生 `<input type="radio">`，用 `aria-label` 提供名字；禁用项用原生 `disabled`，读屏会跳过。
- 翻页钮是纯图标按钮，必须有 `aria-label`（默认"上一个 / 下一个"，文案可改）。

## 设计说明

- **形状**：一律 999px 胶囊圆，与"人"这一语义绑定；不提供方形头像。
- **几何**：32 / 40 / 56 / 80px 四档；首字字号随档位 12 / 14 / 18 / 24px；状态点 10px（`sm` 8px、`xl` 14px），外圈 2–3px 页面底色把点与头像隔开。
- **选中环**：`0 0 0 2px surface` + `0 0 0 5px action` + `0 0 0 6px ink`。多出的一圈墨线是给亮色页面准备的——信号黄在白底上单看不出来。
- **切换器**：翻页钮 32px 圆形、底色 `--color-neutral-50`、阴影 `--shadow-sm`，有意不随主题翻转；滚动区留 12px 内边距给选中环与焦点环，滚动条隐藏但保留滚动。
- **动效**：只有不透明度在 0.6 / 1 / 0.3 之间过渡，200ms `--ease-standard`；不缩放、不位移。
- **令牌**：`--ef-surface`、`--ef-surface-muted`、`--ef-action`、`--ef-ink`、`--ef-ink-secondary`、`--ef-ink-tertiary`、`--ef-danger`、`--color-confirm`、`--color-rarity-3`、`--duration-fast`、`--ease-standard`。

## 相关

- [徽标 Badge](/components/badge)：头像角上的"未读"计数用它，而不是自绘一个圆点。
- [标签 Chip](/components/chip)：人员列表里的职能、状态标签，配头像使用。
- [列表 List](/components/list)：把头像、名字与次要信息组织成可点的行。
