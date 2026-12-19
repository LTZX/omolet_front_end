const app = getApp()
Page({
  data: { tab: 'start', list: [], empty: '', loaded: false },
  onLoad: function (o) { if (o.tab) this.setData({ tab: o.tab }) },
  onShow: function () { this.load() },
  onPullDownRefresh: function () { this.load().then(function () { wx.stopPullDownRefresh() }) },
  switchTab: function (e) { this.setData({ tab: e.currentTarget.dataset.t, list: [], loaded: false }); this.load() },
  load: function () {
    var $this = this, tab = this.data.tab
    return app.util.staff('yuewu/mine', { tab: tab }).then(function (d) {
      if (tab != $this.data.tab) return
      if (d && d.errno == 0) $this.setData({ list: d.data.list, empty: d.data.empty, loaded: true })
      else if (d && d.errno == 401) app.util.alert('请先登录', '/pages/login/login')
      else if (d && d.errno != -1) app.util.toast(d.message)
    })
  }
})
