---
name: omolet-dev
description: 改 omolet 小程序前端逻辑的约定和自查：请求封装、首屏加载、登录凭证、支付、图片和视频网址、分享卡、管理后台页面、旧版小程序兼容、提交前检查。新加页面、接接口、改 js、修 bug（一直转圈、白屏、重复下单、分享点开不对、登录失效）时使用。只改样式看 omolet-ui，上传看 omolet-upload。
---

# omolet 前端开发

原生小程序，没有框架、没有自动化测试。公共代码：`app.js`、`yonya/util.js`（请求和加载）、`yonya/share.js`（分享卡）、`package-staff/utils/staff.js`（管理后台）。动手前先读用到的那个文件的注释。

## 怎么派活

- 可并行：前端和后端各派一个（先说定接口字段）、互不相关的页面、只读排查。
- 必须串行：改上面四个公共文件或 `app.json` 的，一次只让一个 subagent 改；自查放在所有改动之后。
- 主对话问用户：业务规则（价格、取消期限、谁能看）、要不要放弃旧版小程序。

## 规则放后端

能不能点、按钮文字、价格、状态、排序由后端算好，前端只显示（例：`can_book` + `book_text`、`yuewu/detail`）。前端的检查只是为了早点提示，不能当成限制。改后端先看 `C:\Dev\omolet_back_end\CLAUDE.md`。

## 请求

不要直接写 `wx.request`。

| 场景 | 用 |
|---|---|
| 首屏读数据 | `app.util.get(this, url, data)`，失败会 throw，由加载层显示 |
| 其他顾客接口 | `app.util.json(url, data, opts)`，总是 resolve，要自己看 `res.data.errno` |
| 要认身份的接口（约舞、管理后台） | `app.util.staff(url, data, opts)`，凭证过期会自动重新登录再试，返回的已经是 `res.data` |
| 管理后台页面 | `S.load` 读、`S.act` 改、`S.loadList` 分页 |
| 下单付款 | `app.payOrder(this, {...})`，已防连点；不要另写一套 |

- `errno`：0 成功，-1 断网或服务器出错，-2 被取消，2 不存在，401 要登录，403 没权限。例外：下单接口的 1 是「免付款，已成功」，`payOrder` 已处理。
- 失败必须 `wx.hideLoading()` 并说原因，用 `app.util.fail(res)`；-1 不加 `quiet` 时已经提示过，不要再弹一次。
- `retry` 只给读数据的接口，下单、付款、修改不要重试。
- 提交类按钮要防连点（`showLoading` 带 `mask`，或自己的 `saving` 标记）。
- 切换分类、搜索时，慢的旧结果不能盖掉新的：`util.boot` 和 `S.loadList` 已处理，自己写请求时要考虑。

## 页面

```js
Page(app.util.page({
  onLoad: function () { app.util.boot(this, this.load) },
  load: function () { /* return app.util.get(...).then(setData) */ }
}))
```

- wxml 顶上放 `<page-state>`，写法抄 `yonya/util.js` 注释。`load` 必须 return Promise。
- 下拉、切换、回到页面再刷新用 `{ soft: true }`，不盖住已有内容。
- 首屏大图用 `app.util.waitImgs`，对应 `<image>` 要有 `bindload="psImg" binderror="psImg" data-src`。
- 管理后台页面用 `Page(S.page({...}))`，编辑、上传、确认都用 `S` 里现成的。
- 新页面要登记到 `app.json`；管理后台的放 `package-staff` 分包。
- 底栏四页是自己画的，互相跳用 `redirectTo`，不是 `switchTab`；`onLoad` 或 `onShow` 里要 `app.editTabBar()`。
- 从分享直接点开时首页没走过，`app.globalData` 的门店、配置可能是空的：用 `app.ensureHome()`，或给默认值。
- 日期用 `app.parseTime()`，不要 `new Date('YYYY-MM-DD ...')`。
- 参数里有中文或 JSON 要 `encodeURIComponent`。
- 门店的 `jingdu` 存的是纬度、`weidu` 存的是经度，名字是反的，照 `coursedetail.js` 的 `gomap` 写。

## 登录

- 本机存 `openid` 和 `token`。新接口认 `token`（请求头由 `app.util.headers()` 带），不要新做靠 `openid` 认人的接口。
- 要登录的操作：没有 `token` 就 `app.util.alert('请先登录', '/pages/login/login')`，登好会回到原来那页，所以数据要能在 `onShow` 里接着加载。
- `wx.uploadFile` 不走 `util.json`：自己带 `app.util.headers()`，返回要 `JSON.parse`，401 时 `relogin` 后再传一次。照 `pages/yuewu/media.js` 的 `upload` 写。

## 图片和视频网址

- 后端给什么就用什么，不要自己拼域名，也不要写死 COS 网址；传回后端时原样传，后端中间件会换回来。
- 约舞视频网址带签名，2～3 小时失效：不要存本机，要看时重新拉接口。

## 分享

- 能分享的页要三样齐全：`shareAs: '名字'`、`onShareAppMessage` 里 `app.shareCard.send(this)`、wxml 里 `<canvas type="2d" id="sharecv" class="sharecv">`。要能发朋友圈再加 `onShareTimeline`。
- 标题、路径、卡面文字都在 `yonya/share.js` 的 `PAGES`。约舞详情是例外：没有 `shareAs`，内容由后端 `shares` 给，自己调 `media.card` 画。
- 卡片发出去就不会变：不写价格、剩余名额。标题尽量短。
- 路径带全参数；别人看不到的个人页，改发首页或活动页。

## 旧版小程序

用户手机上会同时有旧版，而后端只有一个。

- 接口只加字段，不改名、不删、不改含义。
- 新版才认识的内容，由前端带标记、后端判断：现有 `features: 'yuewu,group'`、`v: 2`。后端下发的入口指向新页面时一定要这样做，旧版点了会白屏。
- 依赖新接口的，后端先上。
- 较新的微信能力先判断有没有（`if (!wx.xxx)`），并给退路。

## 自查

```bash
cd /c/Dev/omolet_front_end
for f in $(git ls-files -co --exclude-standard '*.js'); do node --check "$f" || echo "语法错 $f"; done
for f in $(git ls-files -co --exclude-standard '*.json'); do node -e "JSON.parse(require('fs').readFileSync(process.argv[1],'utf8'))" "$f" || echo "JSON 错 $f"; done
git diff --check; git diff
```

再对着改动过一遍：断网、接口报错、没登录、空数据、连点两次、从分享直接打开、旧版小程序。`node --check` 查不出 wxml 和运行时的问题；没在开发者工具或真机上跑过，汇报时要说明。
