// 约舞详情：显示什么、按钮是什么全由 yuewu/detail 给，这里只照着做。
const app = getApp()
const media = require('../media.js')
Page(app.util.page({
  data: { d: null, err: '', tell: null },
  onLoad: function (o) { this.id = o.id; this.staff = o.staff == 1 ? 1 : 0; app.util.boot(this, this.load) },
  onShow: function () { if (this.data.d && this._ver !== (app.globalData.yuewuVer || 0)) app.util.boot(this, this.load, { soft: true }) },
  onPullDownRefresh: function () { app.util.boot(this, this.load, { soft: true }).then(function () { wx.stopPullDownRefresh() }) },
  load: function () {
    var $this = this
    $this._ver = app.globalData.yuewuVer || 0
    // 用 util.staff：登录凭证过期会先悄悄重新登录，主理人不会被当成路人
    // 没注册过的人（比如从分享点进来）重新登录不了，就不带身份按路人看
    var q = { id: this.id, v: 2, staff: this.staff }
    var opt = { page: this, quiet: true, retry: 1 }
    return app.util.staff('yuewu/detail', q, opt).then(function (d) {
      if (d && d.errno == 401) return app.util.json('yuewu/detail', q, opt).then(function (res) { return res.data })
      return d
    }).then(function (d) {
      d = d || {}
      if (d.errno == 0) {
        $this.setData({ d: d.data, err: '' })
        $this.showTell()
        $this.makeCards()
        return
      }
      var e = new Error(d.message || '加载失败，请稍后重试')
      e.errno = d.errno
      // 不存在 / 已下架之类：重试也没用
      e.fatal = d.errno != -1
      throw e
    })
  },
  // 主理人刚改了时间 / 取消了 / 人齐了：提示转发到群里（消息只在小程序里，没打开的人看不到）
  showTell: function () {
    var t = app.globalData.yuewuTell, d = this.data.d
    if (!t || t.id != this.id || !d.is_owner) return
    app.globalData.yuewuTell = null
    var text = { change: '时间改了。没打开小程序的人看不到，转发到群里说一声', cancel: '已取消。没打开小程序的人看不到，转发到群里说一声', full: '人齐了，转发到群里告诉大家' }[t.kind]
    this.setData({ tell: { kind: t.kind == 'change' ? 'change' : 'main', text: text } })
  },
  // 分享卡先画好放着：转发时微信最多等 3 秒。一张张画（共用一块画布）
  makeCards: function () {
    var $this = this, s = this.data.d.shares || {}
    this._cards = this._cards || {}
    var seq = this._cardSeq = (this._cardSeq || 0) + 1
    var want = ['main', 'urge', 'change'].filter(function (k) { return s[k] })
    this._cardTask = want.reduce(function (p, k) {
      return p.then(function () {
        if (seq !== $this._cardSeq || $this.__psGone) return
        var key = JSON.stringify(s[k]), c = $this._cards[k]
        if (c && c.key === key) return
        return media.card($this, s[k]).then(function (path) { $this._cards[k] = { key: key, path: path } }, function () {})
      })
    }, new Promise(function (r) { wx.nextTick(r) }))
  },
  playMine: function (e) { media.preview(this.data.d.my_apply.videos, e.currentTarget.dataset.i) },
  watch: function (e) { wx.navigateTo({ url: '/pages/yuewu/watch/watch?id=' + this.id + '&mid=' + e.currentTarget.dataset.mid + (this.staff ? '&staff=1' : '') }) },
  preview: function (e) { wx.previewImage({ urls: this.data.d.images, current: this.data.d.images[e.currentTarget.dataset.i] }) },
  copyContact: function () { wx.setClipboardData({ data: this.data.d.contact }) },
  // 要登录的操作：没有凭证先去登录
  need: function () {
    if (wx.getStorageSync('token')) return true
    app.util.alert('请先登录', '/pages/login/login')
    return false
  },
  call: function (url, data) {
    var $this = this
    wx.showLoading({ title: '处理中', mask: true })
    return app.util.staff(url, data).then(function (d) {
      wx.hideLoading()
      if (d && d.errno == 0) {
        app.globalData.yuewuVer = (app.globalData.yuewuVer || 0) + 1
        wx.showToast({ title: d.message || '已完成', icon: 'none' })
        $this.load()
        return true
      }
      if (d && d.errno == 401) { app.util.alert('请先登录', '/pages/login/login'); return false }
      if (d && d.errno != -1) wx.showModal({ title: '没有成功', content: d.message || '请稍后重试', showCancel: false })
      return false
    })
  },
  act: function (e) {
    var a = e.currentTarget.dataset.a, $this = this, d = this.data.d
    if (!a) return
    if (!this.need()) return
    if (a == 'join') {
      this.call('yuewu/join', { id: d.id, v: 2 })
    } else if (a == 'quit') {
      this.confirm('确定退出这个约舞？', '退出', function () { $this.call('yuewu/quit', { id: d.id }) })
    } else if (a == 'cancel') {
      this.confirm('取消后别人就看不到也加入不了了，确定取消？', '取消约舞', function () {
        // 有别人在里面才提示转发到群里
        if (d.members.length > 1 || d.pending.length) app.globalData.yuewuTell = { id: d.id, kind: 'cancel' }
        $this.call('yuewu/cancel', { id: d.id }).then(function (ok) { if (!ok) app.globalData.yuewuTell = null })
      })
    } else if (a == 'apply' || a == 'more' || a == 'replace') {
      wx.navigateTo({ url: '/pages/yuewu/apply/apply?id=' + d.id })
    } else if (a == 'edit') {
      wx.navigateTo({ url: '/pages/yuewu/create/create?id=' + d.id })
    }
  },
  removeMember: function (e) {
    var ds = e.currentTarget.dataset, $this = this
    if (!ds.can) return
    this.confirm('把「' + ds.name + '」移出这个约舞？', '移出', function () { $this.call('yuewu/review', { id: $this.data.d.id, member_id: ds.mid, op: 'remove' }) })
  },
  confirm: function (content, ok, fn) {
    wx.showModal({ title: '确认', content: content, confirmText: ok, confirmColor: '#36718c', success: function (r) { if (r.confirm) fn() } })
  },
  onShareAppMessage: function (e) {
    var d = this.data.d, $this = this
    if (!d) return app.share('一起来约舞', '/pages/yuewu/detail/detail?id=' + this.id)
    var kind = (e && e.target && e.target.dataset.kind) || 'main'
    var s = d.shares[kind] || d.shares.main
    // 只用内容对得上的卡：刚改完时间时旧卡还在
    var ready = function () { var c = $this._cards && $this._cards[kind]; return c && c.key === JSON.stringify(s) ? c.path : '' }
    var make = function () { return app.share(s.title, s.path, ready() || s.cover) }
    var o = make()
    // 卡还没画好：微信会等这个 promise（最多 3 秒），到点就用封面图
    if (!ready() && this._cardTask) o.promise = this._cardTask.then(make)
    return o
  }
}))
