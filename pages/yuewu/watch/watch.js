// 主理人看申请：全屏放视频，左右划下一位，当场同意 / 再看一段 / 婉拒。
// 催主理人的分享卡也进这一页：不是主理人的（后端回 errno 3）转去约舞详情。管理带 staff=1 只能看和删视频。
const app = getApp()
Page(app.util.page({
  data: { d: null, list: [], cur: 0, it: null, seg: 0, staff: false, sheet: '', chips: [], words: '', kb: 0 },
  onLoad: function (o) {
    this.id = o.id
    this.mid = o.mid || 0
    this.setData({ staff: o.staff == 1 })
    app.util.boot(this, this.load)
  },
  onShow: function () { if (this._login && wx.getStorageSync('token')) { this._login = false; app.util.boot(this, this.load) } },
  load: function () {
    var $this = this
    return app.util.staff('yuewu/applies', { id: this.id, staff: this.data.staff ? 1 : 0 }, { page: this, quiet: true, retry: 1 }).then(function (r) {
      if (r && r.errno == 0) {
        var l = r.data.list, i = 0
        l.forEach(function (x, k) { if (x.member_id == $this.mid) i = k })
        $this.setData({ d: r.data, list: l })
        $this.show(Math.min(i, Math.max(0, l.length - 1)))
        return
      }
      // 没注册过的人从卡片点进来登录不了，也按路人看详情
      if (r && (r.errno == 3 || (r.errno == 401 && !wx.getStorageSync('token')))) { $this.toDetail(); return }
      if (r && r.errno == 401) { $this._login = true; app.util.alert('请先登录', '/pages/login/login') }
      var e = new Error((r && r.message) || '加载失败，请稍后重试')
      e.errno = r ? r.errno : -1
      e.fatal = e.errno == 2
      throw e
    })
  },
  toDetail: function () { wx.redirectTo({ url: '/pages/yuewu/detail/detail?id=' + this.id + (this.data.staff ? '&staff=1' : '') }) },
  show: function (i) {
    var l = this.data.list, it = l[i]
    wx.setNavigationBarTitle({ title: l.length ? '申请 ' + (i + 1) + ' / ' + l.length : '看申请' })
    if (!it) { this.setData({ it: null }); return }
    this.mid = it.member_id
    // 先看最新传的那段
    this.setData({ cur: i, it: it, seg: Math.max(0, it.videos.length - 1) })
    if (this.data.d.can_review) {
      app.util.staff('yuewu/seen', { id: this.id, member_id: it.member_id }, { quiet: true })
      app.globalData.yuewuVer = (app.globalData.yuewuVer || 0) + 1
    }
  },
  turn: function (e) { if (e.detail.current != this.data.cur) this.show(e.detail.current) },
  pickSeg: function (e) { this.setData({ seg: e.currentTarget.dataset.i }) },
  bad: function () { app.util.toast('这段视频放不出来，可以请对方再传一段') },
  open: function (e) {
    var op = e.currentTarget.dataset.op
    if (op == 'ask' && this.data.it.asking) { app.util.toast('已经请对方补视频了，等等看'); return }
    var c = op == 'ask' ? this.data.d.ask_chips : this.data.d.reject_chips
    this.setData({ sheet: op, words: '', kb: 0, chips: c.map(function (t) { return { t: t, on: false } }) })
  },
  close: function () { this.setData({ sheet: '' }) },
  chip: function (e) { var o = {}, i = e.currentTarget.dataset.i; o['chips[' + i + '].on'] = !this.data.chips[i].on; this.setData(o) },
  word: function (e) { this.setData({ words: e.detail.value }) },
  kbd: function (e) { this.setData({ kb: e.detail.height || 0 }) },
  send: function () {
    var t = this.data.chips.filter(function (c) { return c.on }).map(function (c) { return c.t }).join('、')
    var w = String(this.data.words).trim()
    this.review(this.data.sheet, t && w ? t + '。' + w : t || w)
  },
  approve: function () { this.review('approve', '') },
  review: function (op, reason) {
    var $this = this, it = this.data.it
    if (this._busy) return
    this._busy = true
    wx.showLoading({ title: '处理中', mask: true })
    app.util.staff('yuewu/review', { id: this.id, member_id: it.member_id, op: op, reason: reason }).then(function (r) {
      $this._busy = false
      wx.hideLoading()
      if (r && r.errno == 0) { $this.done(r); return }
      if (r && r.errno != -1) wx.showModal({ title: '没有成功', content: r.message || '请稍后重试', showCancel: false, success: function () { $this.setData({ sheet: '' }); app.util.boot($this, $this.load, { soft: true }) } })
    })
  },
  // 处理完：还有别人就接着看，没有就回详情
  done: function (r) {
    var $this = this
    this.setData({ sheet: '' })
    app.globalData.yuewuVer = (app.globalData.yuewuVer || 0) + 1
    if (r.data && r.data.full) app.globalData.yuewuTell = { id: this.id, kind: 'full' }
    wx.showToast({ title: r.message, icon: 'none' })
    var n = this.data.list[this.data.cur + 1]
    this.mid = n ? n.member_id : 0
    if ((r.data && r.data.full) || !this.data.list.some(function (x) { return !x.asking && x.member_id != $this.data.it.member_id })) {
      setTimeout(function () {
        if (getCurrentPages().length > 1) wx.navigateBack()
        else $this.toDetail()
      }, 900)
      return
    }
    app.util.boot(this, this.load, { soft: true })
  },
  report: function () {
    var $this = this
    wx.showModal({ title: '举报这段视频', content: '管理会看到并处理。', confirmText: '举报', confirmColor: '#c9534f', success: function (m) {
      if (!m.confirm) return
      app.util.staff('yuewu/report', { id: $this.id, member_id: $this.data.it.member_id }).then(function (r) { if (r && r.errno != -1) app.util.toast(r.message) })
    } })
  },
  del: function () {
    var $this = this
    wx.showModal({ title: '删掉视频', content: '删了找不回来，对方会收到提醒换一段。', confirmText: '删掉', confirmColor: '#c9534f', success: function (m) {
      if (!m.confirm) return
      app.util.staff('staff.yuewu/delvideo', { id: $this.id, member_id: $this.data.it.member_id }).then(function (r) {
        if (r && r.errno != -1) app.util.toast(r.message)
        if (r && r.errno == 0) app.util.boot($this, $this.load, { soft: true })
      })
    } })
  }
}))
