---
name: omolet-ui
description: omolet 小程序界面的版式、颜色、字号、组件和文案习惯，以代码里在用的为准。新做或改任何页面的 wxml / wxss、弹窗、空状态、按钮、标签、分享卡外观、界面文字，或用户说「不好看」「太挤」「没对齐」「挡住了」「拉不到底」「换个颜色」时使用。
---

# omolet 界面

先找一个同类的现成页照着做，再动手：

| 要做 | 照着看 |
|---|---|
| 顾客端栏目页、横拉卡片 | `pages/index/` |
| 顾客端列表、空状态、悬浮按钮 | `pages/activity/`，卡片在 `pages/yuewu/card.wxml` + `yuewu.wxss` |
| 详情页 + 底部按钮 | `pages/coursedetail/` |
| 管理后台列表 + 编辑弹层 | `package-staff/pages/coupons/` |

## 怎么派活

- 可并行：不同页面、互不碰同一文件的改动。
- 必须串行：`app.wxss`、`package-staff/common.wxss`、`pages/yuewu/yuewu.wxss`、`components/` 影响很多页，由一个 subagent 先改完，别的再接着做。
- 主对话问用户：有几种版式可选、要加新颜色、要改页面名称或底栏时。

## 颜色

| 用途 | 色值 |
|---|---|
| 店蓝：主按钮、选中、链接、开关、确认键 | `#36718c` |
| 天蓝：底栏选中 | `#8bc0db` |
| 顾客端大按钮渐变 | `#accedf → #92c5df`，白字 |
| 浅蓝底：标签、图标底 | 顾客端 `#e3f0f6`，管理后台 `#eaf3f7` |
| 奶黄底：管理后台「管理」栏图标 | `#fbf5df`，字 `#b7862b` |
| 页面底色 | 首页、活动、约舞 `#f6f8f9`；管理后台和加载层 `#f3f7f8` |
| 红点 | `#e0574f` |
| 危险、删除 | `#c9534f` |

- 标签颜色按 class 选，不另写：约舞 `.yw-tag`（w 橙、y 紫、a 深蓝、r 红、g 绿、n 灰），管理后台 `.badge`（g、r、a、n、b）。颜色由后端的 `tone` 给时，直接拼到 class 上。
- 分享卡的颜色在 `yonya/share.js` 的 `TONE`。

## 版式

- 顾客端左右边距 28rpx，管理后台 24rpx（`.body` 已带）。卡片白底，圆角顾客端 24rpx、管理后台 28rpx。
- 首页每一栏都是「标题 + 横拉白卡片」；管理后台首页的间距只有一套：卡片之间 24、每栏标题上 40 下 20、卡片内上下 28（写在 `pages/user/user.wxss` 注释里）。
- 常用字号：正文 26～28rpx，卡片和栏目标题 29～32rpx，次要说明 22～25rpx。
- 状态标签放卡片右上角。标题放不下用一行省略号，外层 flex 子项要 `min-width:0`。
- 管理后台先用 `common.wxss` 现成的：`.card .li .t1 .t2 .btn .btn.ghost .btn.danger .chips .seg .f .in .foot .fab .mask .sheet .empty .note`。

## 反复踩过的坑

- **底部被挡、拉不到底**：
  - 有固定底栏（`.xbottom` / `.ydpaybottom`）的页，`container` 加 `has-bar`。
  - 管理后台有 `.foot` 加 `.body.has-foot`，有 `.fab` 加 `.body.has-fab`。
  - 有底栏菜单的页，留白要加 `{{tabBar.bottom}}px`；自己写的固定栏加 `env(safe-area-inset-bottom)`。
- **全局类名撞车**：`app.wxss` 里 `.fl` / `.fr` 是浮动，还有 `.content`、`.img`、`.clear`。新类名加页面前缀（如 `fd-`、`yw-`、`stf-`）。
- **`.container` 的行高是 40rpx**：大字、空状态的每一行自己写 `line-height`，不然会叠在一起。
- **`<button>` 自带宽度和边**：当普通按钮用时照 `yuewu.wxss` 的 `button.yw-btn.yw-btn` 清掉。

## 组件

- 首屏加载、出错：`<page-state>`；有底栏菜单的页加 `tabbar bottom="{{tabBar.bottom}}"`，写法见 `omolet-dev`。
- 头像一律 `<user-avatar src class>`，没有或打不开时它会换成 omolet 的标，不要直接写 `<image>`。
- 管理后台搜索用 `search-bar`；同类页面顶部切换用 `group-tabs`（新页面加进它的 `GROUPS`），要在页面 json 里引用。
- 首屏以下的列表图加 `lazy-load`；没有图时给占位（`.ph` 加一个符号），不留空白。

## 文案

- 短、口语、说清下一步：「请选日期」「网络不太好，请稍后重试」「没有优惠码」。
- 失败弹窗标题用「没有成功」这类话，内容写后端给的原因，按钮「知道了」。
- 会影响别人或收不回的操作先确认，写清后果，按钮写动作本身：「停用优惠码「X」？停用后顾客下单不能再用。」→「停用」。
- 空状态说明现在没有什么，能做的话给一个按钮（见活动页）。
- 叫法统一：底栏是「首页 / 课程 / 活动 / 我的」，员工那边叫「管理后台」（不叫工作台），约舞发起人叫「主理人」。
- 状态、按钮文字能由后端给就由后端给，前端照着显示。

## 改完

看一遍：长标题、没有图、空列表、拉到最底、有无底部安全区。没有在开发者工具或真机上看过，就在汇报里说没看过。
