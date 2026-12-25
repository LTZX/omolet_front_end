// 线下活动 = 店里活动 + 约舞一条时间线，数据和排序由 yuewu/feed 给，过期的不给
const app = getApp()
Page(app.util.page({
  data: { loaded: false, upcoming: [], upcomingEmpty: '', kefu: 'omoletdance' },
  onLoad: function () {
    app.editTabBar()
    var c = app.globalData.config
    if (c && c.kefu) this.setData({ kefu: c.kefu })
    var $this = this
    app.util.boot(this, function () { return $this.load() })
  },
  onShow: function () {
    var $this = this
    // 从「我的约舞」看完消息回来，红点跟着变
    if (this.data.loaded) this.setData({ tabBar: app.globalData.tabBar })
    if (this.data.loaded && this._ver !== (app.globalData.yuewuVer || 0)) app.util.boot(this, function () { return $this.load() }, { soft: true })
  },
  goMine: function () {
    if (!wx.getStorageSync('token')) { app.util.alert('请先登录', '/pages/login/login'); return }
    wx.navigateTo({ url: '/pages/yuewu/mine/mine' })
  },
  load: function () {
    var $this = this
    $this._ver = app.globalData.yuewuVer || 0
    return app.util.get(this, 'yuewu/feed').then(function (data) {
      if (!data) return
      app.setYuewuDot(data.dot)
      $this.setData({ loaded: true, upcoming: data.upcoming, upcomingEmpty: data.upcoming_empty })
    })
  },
  onPullDownRefresh: function () { var $this = this; app.util.boot(this, function () { return $this.load() }, { soft: true }).then(function () { wx.stopPullDownRefresh() }) },
  create: function () {
    if (!wx.getStorageSync('token')) { app.util.alert('请先登录', '/pages/login/login'); return }
    wx.navigateTo({ url: '/pages/yuewu/create/create' })
  },
  copyKefu: function () { wx.setClipboardData({ data: this.data.kefu }) },
  onShareAppMessage: function () { return app.share('omolet 线下活动和约舞', '/pages/activity/activity') },
  onShareTimeline: function () { return { title: 'omolet 线下活动和约舞', query: '' } }
}))
