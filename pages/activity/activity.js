// 线下活动 = 店里活动 + 约舞一条时间线，数据和排序由 yuewu/feed 给
const app = getApp()
Page({
  data: { hideLoading: false, loaded: false, upcoming: [], past: [], more: false, upcomingEmpty: '', kefu: 'omoletdance', loadingMore: false },
  onLoad: function () {
    app.editTabBar()
    var c = app.globalData.config
    if (c && c.kefu) this.setData({ kefu: c.kefu })
    this.page = 1
    this.load(1)
  },
  onShow: function () {
    if (this.data.loaded && this._ver !== (app.globalData.yuewuVer || 0)) this.load(1)
  },
  load: function (page) {
    var $this = this
    if (page > 1) $this.setData({ loadingMore: true })
    else $this._ver = app.globalData.yuewuVer || 0
    return app.util.json('yuewu/feed', { page: page }).then(function (res) {
      var d = res.data || {}
      $this.setData({ hideLoading: true, loadingMore: false })
      if (d.errno != 0) { if (d.errno != -1) app.util.toast(d.message); return }
      $this.page = page
      if (page == 1) {
        $this.setData({ loaded: true, upcoming: d.data.upcoming, past: d.data.past, more: d.data.more, upcomingEmpty: d.data.upcoming_empty })
      } else {
        $this.setData({ past: $this.data.past.concat(d.data.past), more: d.data.more })
      }
    })
  },
  onPullDownRefresh: function () { this.load(1).then(function () { wx.stopPullDownRefresh() }) },
  onReachBottom: function () { if (this.data.more && !this.data.loadingMore) this.load(this.page + 1) },
  create: function () {
    if (!wx.getStorageSync('token')) { app.util.alert('请先登录', '/pages/login/login'); return }
    wx.navigateTo({ url: '/pages/yuewu/create/create' })
  },
  copyKefu: function () { wx.setClipboardData({ data: this.data.kefu }) },
  onShareAppMessage: function () { return app.share('omolet 线下活动和约舞', '/pages/activity/activity') },
  onShareTimeline: function () { return { title: 'omolet 线下活动和约舞', query: '' } }
})
