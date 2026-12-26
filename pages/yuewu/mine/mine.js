const app = getApp()
Page(app.util.page({
  data: { tab: 'all', list: [], groups: [], empty: '', loaded: false, unread: 0 },
  onLoad: function (o) { if (o.tab == 'msg') this.setData({ tab: 'msg' }) },
  // 第一次盖加载层；回到这页（刚发起 / 刚审核完 / 看完消息）在导航栏转圈刷新
  onShow: function () { app.util.boot(this, this.load, { soft: true }) },
  onPullDownRefresh: function () { app.util.boot(this, this.load, { soft: true }).then(function () { wx.stopPullDownRefresh() }) },
  switchTab: function (e) {
    if (e.currentTarget.dataset.t == this.data.tab) return
    this.setData({ tab: e.currentTarget.dataset.t, list: [], loaded: false })
    app.util.boot(this, this.load, { soft: true })
  },
  get: function (page) {
    var tab = this.data.tab
    return app.util.staff(tab == 'msg' ? 'yuewu/msgs' : 'yuewu/mine', tab == 'msg' ? { page: page } : { tab: tab }, { page: this, quiet: true, retry: 1 })
  },
  load: function () {
    var $this = this
    return this.get(1).then(function (d) {
      if (d && d.errno == 0) {
        $this.page = 1
        $this.more = !!d.data.more
        app.setYuewuDot(d.data.dot)
        $this.setData({ list: d.data.list, groups: d.data.groups || [], empty: d.data.empty, unread: d.data.unread || 0, loaded: true })
        return
      }
      if (d && d.errno == 401) {
        $this.setData({ loaded: true })
        app.util.alert('请先登录', '/pages/login/login')
        return
      }
      var e = new Error((d && d.message) || '加载失败，请稍后重试')
      e.errno = d ? d.errno : -1
      throw e
    })
  },
  onReachBottom: function () {
    var $this = this
    if (this.data.tab != 'msg' || !this.more || this._paging) return
    this._paging = true
    this.get(this.page + 1).then(function (d) {
      $this._paging = false
      if (!d || d.errno != 0 || $this.data.tab != 'msg') return
      $this.page++
      $this.more = !!d.data.more
      $this.setData({ list: $this.data.list.concat(d.data.list) })
    })
  },
  openMsg: function (e) {
    var it = this.data.list[e.currentTarget.dataset.i]
    if (it.unread) app.util.staff('yuewu/readmsg', { id: it.id }, { quiet: true })
    wx.navigateTo({ url: it.url })
  },
  readAll: function () {
    var $this = this
    app.util.staff('yuewu/readmsg', {}).then(function (d) { if (d && d.errno == 0) app.util.boot($this, $this.load, { soft: true }) })
  },
  // 分享卡的标题、图、文字在 yonya/share.js
  shareAs: 'yuewu/mine',
  onShareAppMessage: function () { return app.shareCard.send(this) }
}))
