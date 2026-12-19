const app = getApp()
Page(app.util.page({
  data: { tab: 'start', list: [], empty: '', loaded: false },
  onLoad: function (o) { if (o.tab) this.setData({ tab: o.tab }) },
  // 第一次盖加载层；回到这页（刚发起 / 刚审核完）在导航栏转圈刷新
  onShow: function () { app.util.boot(this, this.load, { soft: true }) },
  onPullDownRefresh: function () { app.util.boot(this, this.load, { soft: true }).then(function () { wx.stopPullDownRefresh() }) },
  switchTab: function (e) {
    if (e.currentTarget.dataset.t == this.data.tab) return
    this.setData({ tab: e.currentTarget.dataset.t, list: [], loaded: false })
    app.util.boot(this, this.load, { soft: true })
  },
  load: function () {
    var $this = this, tab = this.data.tab
    return app.util.staff('yuewu/mine', { tab: tab }, { page: this, quiet: true, retry: 1 }).then(function (d) {
      if (d && d.errno == 0) { $this.setData({ list: d.data.list, empty: d.data.empty, loaded: true }); return }
      if (d && d.errno == 401) {
        $this.setData({ loaded: true })
        app.util.alert('请先登录', '/pages/login/login')
        return
      }
      var e = new Error((d && d.message) || '加载失败，请稍后重试')
      e.errno = d ? d.errno : -1
      throw e
    })
  }
}))
