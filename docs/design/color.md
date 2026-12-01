---
title: 色彩
description: 中性灰阶 + 一个信号色 + 分工明确的角色色；对比度与主题反转规则
---

# 色彩

## 五条规则

1. **大面积只用中性色。** 白、浅灰、深灰、近黑构成全部表面与文字。
2. **黄色是信号，不是装饰。** 只标记行动、选中与进度。
3. **颜色有角色。** 橙、蓝、青、红、绿、紫各管一件事，不互相替代。
4. **主题色可以接管，语义色不能丢。** 可以换掉黄，但危险仍然是红，成功仍然是绿。
5. **每个颜色都要对它实际所在的底色验算对比度。**

## 中性阶

纯灰（R = G = B），不带冷暖倾向，取自官网实测：

| 令牌 | 值 | 亮色主题用途 |
| --- | --- | --- |
| `--color-neutral-0` | `#FFFFFF` | 页面底 |
| `--color-neutral-50` | `#FAFAFA` | 卡片、弹窗 |
| `--color-neutral-100` | `#F2F2F2` | 凹陷区、图标钮底 |
| `--color-neutral-200` | `#E6E6E6` | 悬停底、分页条 |
| `--color-neutral-300` | `#D9D9D9` | 分隔线、未激活图标 |
| `--color-neutral-400` | `#B3B3B3` | 强分隔线、禁用文字 |
| `--color-neutral-500` | `#8A8A8A` | 三级文字、括号 |
| `--color-neutral-600` | `#626262` | 次级文字 |
| `--color-neutral-700` | `#484848` | 中性控件悬停 |
| `--color-neutral-800` | `#383838` | 中性控件底 |
| `--color-neutral-850` | `#282828` | 中性控件按下 |
| `--color-neutral-900` | `#191919` | 主文字、反转块 |
| `--color-neutral-950` | `#141414` | 暗色页面底 |

纯黑只用于暗色主题里最深的凹陷区。

## 信号黄

| 令牌 | 值 | 用途 |
| --- | --- | --- |
| `--color-signal` | `#FFFA00` | 行动按钮底、当前导航项、进度填充 |
| `--color-signal-pressed` | `#EEEA00` | 黄色控件按下 |
| `--color-signal-deep` | `#E6DE01` | 黄底分隔线 |
| `--color-signal-ink` | `#6B5D00` | 亮色表面上"强调色作文字"的深档 |

**黄色只做底，不做亮底上的字。** `#FFFA00` 在白底上对比度 1.11:1，等于看不见。
填充时压 `neutral-900` 墨字（15.9:1）；亮色表面要黄色文字用 `signal-ink`（6.6:1）。
语义令牌 `--ef-accent-ink` 已按主题切好。

## 角色色

游戏界面里黄之外的颜色各有分工：

| 令牌 | 值 | 角色 | 不要用来 |
| --- | --- | --- | --- |
| `--color-notice` | `#FC6C00` | 通知角标、倒计时、数量 | 表示危险 |
| `--color-gain` | `#BCE41D` | 增益标签、经验增量 | 填充进度条 |
| `--color-data` | `#2A84B4` | 量值图表、流程连线 | 表示完成度 |
| `--color-region` | `#06A2A2` | 地区、机构主题色 | 当通用数据色 |
| `--color-alert` | `#F62A2A` | 危险、不可逆 | 普通强调 |
| `--color-confirm` | `#00D872` | 确认、成功 | 装饰 |
| `--color-special` | `#904EF0` | 特殊、稀有 | 正文 |

危险按钮的填充另有两个更深的档：`--color-alert-fill` / `-hover` / `-pressed`，两个主题同一个红，
白字 5.1:1 起。

## 语义变量

组件只读语义变量，不直接读色阶：

| 组 | 变量 |
| --- | --- |
| 表面 | `--ef-surface`、`--ef-surface-raised`、`--ef-surface-sunken`、`--ef-surface-muted`、`--ef-surface-inverse` |
| 文字 | `--ef-ink`、`--ef-ink-secondary`、`--ef-ink-tertiary`、`--ef-ink-disabled`、`--ef-ink-inverse` |
| 线 | `--ef-line`、`--ef-line-strong` |
| 行动 | `--ef-action`、`--ef-action-pressed`、`--ef-on-action`、`--ef-accent-ink` |
| 控件 | `--ef-control`、`--ef-button` 及 hover / pressed、`--ef-on-control` / `--ef-on-button` |
| 状态 | `--ef-danger`、`--ef-success`、`--ef-warning`、`--ef-info` |
| 焦点与遮罩 | `--ef-focus`、`--ef-scrim` |

## 主题反转

`data-theme="inverse"` 把"所在主题的反面"取进来，给深底浅块用。反转块里的组件自动换令牌；
嵌套反转块不会翻回去。实现见 `tokens.css` 的 `--ef-x-*` 一组变量。

## 对比度底线

| 场景 | 最低 |
| --- | --- |
| 正文 | 4.5:1 |
| 大字号（≥ 24px 或 19px 粗体） | 3:1 |
| 控件边线、图标 | 3:1 |
| 纯装饰纹理 | 不要求，但必须明显低于文字 |
