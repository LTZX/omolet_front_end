// 员工工作台公共小工具：请求（自动带登录凭证、过期自动重新登录）、提示、确认、上传图片、分页列表。
// 页面只渲染接口给的文案和能不能点，规则都在后端。
var app = getApp()

function toast(t) {
  if (t) wx.showToast({ title: String(t), icon: 'none', duration: 2000 })
}

function api(url, data) {
  return app.util.staff(url, data || {})
}

// ---- 首屏加载层 ----
// 页面用 S.page({...}) 包一下、wxml 放 <page-state>，就不用再管：页面还没显示过内容时，
// S.load / S.loadList 的请求算「首屏」，全部回来才揭开；任何一个失败就显示原因和「重试」（重跑 onLoad）。
// 显示过以后的加载（换 tab、搜索、下拉）照旧：失败只弹提示。
function page(conf) {
  var onLoad = conf.onLoad
  conf.onLoad = function (o) {
    this.__psOpts = o || {}
    this.__psAuto = true
    var $this = this
    this.__psLoader = function () {
      $this.__psPending = 0
      $this.__psFailed = false
      $this.setData({ ps: 'loading', psMsg: '', psFatal: false })
      if (onLoad) onLoad.call($this, $this.__psOpts)
      // onLoad 里什么都没拉（新建表单之类）：直接揭开
      if (!$this.__psPending && !$this.__psFailed) $this.setData({ ps: 'ready' })
    }
    this.__psLoader()
  }
  return app.util.page(conf)
}
function topPage() {
  var ps = getCurrentPages()
  return ps[ps.length - 1]
}
// 这次请求是不是首屏的：返回页面（要记账）或 null
function firstOf(pg) {
  return pg && pg.__psAuto && pg.data.ps !== 'ready' && !pg.__psGone ? pg : null
}
function trackStart(pg) {
  pg.__psPending = (pg.__psPending || 0) + 1
  return pg.__psSeq || 0
}
// d: 接口结果；返回给页面的 data（失败 null）
function trackEnd(pg, seq, d) {
  pg.__psPending--
  if (seq !== (pg.__psSeq || 0) || pg.__psGone) return d && d.errno == 0 ? d.data : null
  if (d && d.errno == 0) {
    if (!pg.__psPending && !pg.__psFailed) pg.setData({ ps: 'ready' })
    return d.data
  }
  if (d && d.errno == -2) return null
  if (!pg.__psFailed) {
    pg.__psFailed = true
    // 403 没权限、2 不存在：重试也没用，只给「返回」
    var fatal = !!d && (d.errno == 403 || d.errno == 2)
    pg.setData({ ps: 'error', psMsg: (d && d.message) || '加载失败，请稍后重试', psFatal: fatal })
  }
  return null
}

// 读数据：成功返回 data，失败返回 null。首屏的失败显示在加载层；之后的失败提示（没权限提示后退回上一页）
function load(url, data, pg) {
  var first = firstOf(pg || topPage())
  if (first) {
    var seq = trackStart(first)
    return app.util.staff(url, data || {}, { page: first, quiet: true, retry: 1 }).then(function (d) { return trackEnd(first, seq, d) })
  }
  return api(url, data).then(function (d) {
    if (d && d.errno == 0) return d.data
    if (d && d.errno == 403) {
      toast(d.message || '没有权限')
      setTimeout(function () { wx.navigateBack({ fail: function () { wx.reLaunch({ url: '/pages/user/user' }) } }) }, 1200)
    } else if (d && d.errno != -1 && d.errno != -2) {
      toast((d && d.message) || '加载失败')
    }
    return null
  })
}

// 改数据：转圈防连点；成功提示接口给的文案并返回 data（没有 data 返回 true），失败弹窗说明并返回 false
function act(url, data) {
  wx.showLoading({ title: '处理中', mask: true })
  return api(url, data).then(function (d) {
    wx.hideLoading()
    if (d && d.errno == 0) {
      app.globalData.staffDirty = true
      toast(d.message && d.message != 'success' ? d.message : '已完成')
      return d.data && typeof d.data === 'object' && !Array.isArray(d.data) ? d.data : true
    }
    if (d && d.errno != -1) {
      wx.showModal({ title: '没有成功', content: (d && d.message) || '请稍后重试', showCancel: false, confirmText: '知道了' })
    }
    return false
  })
}

function confirm(content, okText) {
  return new Promise(function (resolve) {
    wx.showModal({
      title: '确认', content: content, confirmText: okText || '确定', confirmColor: '#36718c',
      success: function (r) { resolve(!!r.confirm) }, fail: function () { resolve(false) }
    })
  })
}

// 弹框输入一行字：取消返回 null。基础库 < 2.17.1 不支持输入框（content 拿不到），提示升级、不提交
function prompt(opts) {
  return new Promise(function (resolve) {
    wx.showModal(Object.assign({ editable: true, confirmColor: '#36718c' }, opts, {
      success: function (r) {
        if (!r.confirm) { resolve(null); return }
        if (r.content === undefined) { toast('微信版本太旧，请升级'); resolve(null); return }
        resolve(r.content)
      },
      fail: function () { resolve(null) }
    }))
  })
}

// 选一张图上传，返回完整网址（失败返回 ''）
function uploadOne(path, retried) {
  return new Promise(function (resolve) {
    wx.uploadFile({
      url: app.util.apiurl() + 'staff.upload/image',
      filePath: path,
      name: 'image',
      header: { 'X-Omolet-Token': wx.getStorageSync('token') || '' },
      success: function (res) {
        var d = {}
        try { d = JSON.parse(res.data) } catch (e) { d = { errno: -1, message: '上传失败' } }
        if (d.errno == 401 && !retried) {
          app.util.relogin().then(function (ok) {
            if (ok) uploadOne(path, true).then(resolve)
            else { toast('请重新登录'); resolve('') }
          })
          return
        }
        if (d.errno == 0) resolve(d.data.url)
        else { toast(d.message || '上传失败'); resolve('') }
      },
      fail: function () { toast('上传失败，网络不太好'); resolve('') }
    })
  })
}

function chooseImage() {
  var pages = getCurrentPages(), from = pages[pages.length - 1]
  return new Promise(function (resolve) {
    wx.chooseImage({
      count: 1,
      sizeType: ['compressed'],
      success: function (r) {
        wx.showLoading({ title: '上传中', mask: true })
        uploadOne(r.tempFilePaths[0], false).then(function (url) {
          wx.hideLoading()
          if (url) dirty(from)
          resolve(url)
        })
      },
      fail: function () { resolve('') }
    })
  })
}

// 分页列表：page.data 里用 list / pageNo / hasMore / loading；params 由页面给（函数，返回请求参数）
// reset（换 tab、搜索、下拉刷新）不等上一次：每次请求带递增序号，回来时不是最新一次就丢掉，
// 免得慢的旧请求盖掉新 tab 的列表；翻页（reset=false）在加载中时不重复发
function loadList(page, url, params, reset, onData) {
  if (!reset && (page.data.loading || !page.data.hasMore)) return Promise.resolve()
  var seq = (page._listSeq || 0) + 1
  page._listSeq = seq
  var no = reset ? 1 : (page.data.pageNo || 1) + 1
  page.setData({ loading: true })
  return load(url, Object.assign({ page: no }, params || {}), page).then(function (data) {
    if (seq !== page._listSeq) return
    if (!data) { page.setData({ loading: false }); return }
    var list = reset ? data.list : (page.data.list || []).concat(data.list)
    var set = { list: list, pageNo: no, hasMore: !!data.has_more, loading: false, loaded: true }
    if (onData) Object.assign(set, onData(data) || {})
    page.setData(set)
  })
}

// 列表里的上下架开关：关掉前先确认，取消就把开关拨回去。打开不用确认。返回 Promise<boolean>（要不要继续提交）
function confirmOff(page, i, on, msg, okText) {
  if (on) return Promise.resolve(true)
  return confirm(msg, okText || '确定').then(function (y) {
    if (!y) { var s = {}; s['list[' + i + '].on'] = true; page.setData(s) }
    return y
  })
}

// 列表页 onShow 用：别的页改过数据就刷新一次
function takeDirty() {
  var d = !!app.globalData.staffDirty
  app.globalData.staffDirty = false
  return d
}

// 编辑页改过东西后，左上角返回 / 手势返回先提示「还没保存」（保存后 navigateBack 不会触发）。
// 只对 page.alertOnEdit 为 true 的编辑页生效；列表页里的小表单不开
function dirty(page) {
  if (!page || !page.alertOnEdit || page._alertOn || !wx.enableAlertBeforeUnload) return
  page._alertOn = true
  wx.enableAlertBeforeUnload({ message: '改动还没保存，确定离开？' })
}

// 表单：data-k 指字段（item 下），输入框 / 开关 / textarea 通用
function field(page, e) {
  dirty(page)
  var k = e.currentTarget.dataset.k
  var v = e.detail.value
  var set = {}
  set['item.' + k] = typeof v === 'boolean' ? (v ? 1 : 0) : v
  page.setData(set)
}

// 选择器：data-k 字段，data-list 选项数组名（page.data 下，元素 {value,name}）
function pick(page, e) {
  var k = e.currentTarget.dataset.k
  var list = page.data[e.currentTarget.dataset.list] || []
  var o = list[parseInt(e.detail.value)]
  if (!o) return
  dirty(page)
  var set = {}
  set['item.' + k] = o.value
  page.setData(set)
}

// 选项数组里某个值的名字 / 下标（给 picker 显示）
function nameOf(list, v) {
  for (var i = 0; i < (list || []).length; i++) if (String(list[i].value) === String(v)) return list[i].name
  return ''
}
function indexOf(list, v) {
  for (var i = 0; i < (list || []).length; i++) if (String(list[i].value) === String(v)) return i
  return 0
}

// 页面栈最多 10 层，满了 navigateTo 会失败：深了就用 redirectTo 换掉当前页
function go(e) {
  var url = e.currentTarget.dataset.url
  if (!url) return
  if (getCurrentPages().length >= 9) wx.redirectTo({ url: url })
  else wx.navigateTo({ url: url })
}

// 打开图文编辑页，保存后回调新的 HTML
function editRich(title, html, onDone) {
  var pages = getCurrentPages(), from = pages[pages.length - 1]
  wx.navigateTo({
    url: '/package-staff/pages/rich-edit/rich-edit?title=' + encodeURIComponent(title || '图文'),
    events: { done: function (d) { if ((d.html || '') !== (html || '')) dirty(from); onDone(d.html || '') } },
    success: function (res) { res.eventChannel.emit('init', { html: html || '' }) }
  })
}

// 图文的纯文字预览（表单里一行显示）
function plain(html, n) {
  var t = String(html || '').replace(/<[^>]+>/g, ' ').replace(/&nbsp;/g, ' ').replace(/&[a-z]+;/g, ' ').replace(/\s+/g, ' ').trim()
  n = n || 26
  return t.length > n ? t.slice(0, n) + '…' : t
}

module.exports = {
  page: page, toast: toast, prompt: prompt, api: api, load: load, act: act, confirm: confirm,
  chooseImage: chooseImage, loadList: loadList, go: go, editRich: editRich, plain: plain,
  takeDirty: takeDirty, confirmOff: confirmOff, dirty: dirty, field: field, pick: pick, nameOf: nameOf, indexOf: indexOf
}
