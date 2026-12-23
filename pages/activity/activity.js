// 线下活动 = 店里活动 + 约舞一条时间线，数据和排序由 yuewu/feed 给
const app = getApp()
Page(app.util.page({
  data: { kind: '', kinds: [{ k: '', t: '全部' }, { k: 'yuewu', t: '约舞' }, { k: 'activity', t: '店里活动' }], loaded: false, upcoming: [], past: [], more: false, upcomingEmpty: '', kefu: 'omoletdance', loadingMore: false },
  onLoad: function () {
    app.editTabBar()
    var c = app.globalData.config
    if (c && c.kefu) this.setData({ kefu: c.kefu })
    this.page = 1
    var $this = this
    app.util.boot(this, function () { return $this.load(1) })
  },
  onShow: function () {
    var $this = this
    // 从「我的约舞」看完消息回来，红点跟着变
    if (this.data.loaded) this.setData({ tabBar: app.globalData.tabBar })
    if (this.data.loaded && this._ver !== (app.globalData.yuewuVer || 0)) app.util.boot(this, function () { return $this.load(1) }, { soft: true })
  },
  pickKind: function (e) {
    var $this = this, k = e.currentTarget.dataset.k
    if (k == this.data.kind) return
    this.setData({ kind: k })
    app.util.boot(this, function () { return $this.load(1) }, { soft: true })
  },
  goMine: function () {
    if (!wx.getStorageSync('token')) { app.util.alert('请先登录', '/pages/login/login'); return }
    wx.navigateTo({ url: '/pages/yuewu/mine/mine' })
  },
  load: function (page) {
    var $this = this, kind = this.data.kind
    if (page > 1) $this.setData({ loadingMore: true })
    else $this._ver = app.globalData.yuewuVer || 0
    // 第 1 页走加载层（util.get 失败会 throw）；翻页失败只弹提示，「上滑加载更多」还在，可以再拉
    var req = page == 1 ? app.util.get(this, 'yuewu/feed', { page: 1, kind: kind })
      : app.util.json('yuewu/feed', { page: page, kind: kind }, { page: this, retry: 1 }).then(function (res) {
        var d = res.data || {}
        if (d.errno != 0) { if (d.errno != -1 && d.errno != -2) app.util.toast(d.message); return null }
        return d.data
      })
    return req.then(function (data) {
      $this.setData({ loadingMore: false })
      // 等数据时又换了筛选：这份不要了
      if (!data || kind !== $this.data.kind) return
      $this.page = page
      if (page == 1) {
        app.setYuewuDot(data.dot)
        $this.setData({ loaded: true, upcoming: data.upcoming, past: data.past, more: data.more, upcomingEmpty: data.upcoming_empty })
      } else {
        $this.setData({ past: $this.data.past.concat(data.past), more: data.more })
      }
    }, function (e) { $this.setData({ loadingMore: false }); throw e })
  },
  onPullDownRefresh: function () { var $this = this; app.util.boot(this, function () { return $this.load(1) }, { soft: true }).then(function () { wx.stopPullDownRefresh() }) },
  onReachBottom: function () { if (this.data.more && !this.data.loadingMore) this.load(this.page + 1) },
  create: function () {
    if (!wx.getStorageSync('token')) { app.util.alert('请先登录', '/pages/login/login'); return }
    wx.navigateTo({ url: '/pages/yuewu/create/create' })
  },
  copyKefu: function () { wx.setClipboardData({ data: this.data.kefu }) },
  onShareAppMessage: function () { return app.share('omolet 线下活动和约舞', '/pages/activity/activity') },
  onShareTimeline: function () { return { title: 'omolet 线下活动和约舞', query: '' } }
}))
