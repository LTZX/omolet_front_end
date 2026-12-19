// 主页（A）：轮播、公告、我的近期、4 宫格、门店教室、近期课程、老师、活动和约舞。内容和文案都由 home/index、user/upcoming 给。
const app = getApp()

Page({
  data: { hideLoading: false, ad: [], notice: [], stores: [], courses: [], acts: {}, teachers: [], mine: [] },
  onLoad() {
    app.editTabBar()
    this.refresh()
  },
  // 每次回来刷新我的近期（刚下单、刚加入约舞）
  onShow() {
    if (this._loaded) this.loadMine()
  },
  refresh() {
    var $this = this
    return Promise.all([app.loadHome(), $this.loadMine()]).then((r) => {
      $this._loaded = true
      if (r[0]) {
        var h = app.globalData.home || {}
        $this.setData({
          ad: app.globalData.ad || [],
          notice: app.globalData.notice || [],
          stores: app.globalData.stores || [],
          courses: h.home_courses || [],
          acts: h.home_activities || {},
          teachers: h.home_teachers || [],
          hideLoading: true
        })
      } else {
        $this.setData({ hideLoading: true })
        wx.showToast({ title: '加载失败，下拉刷新试试', icon: 'none' })
      }
    })
  },
  loadMine() {
    var $this = this
    if (!wx.getStorageSync('token')) { $this.setData({ mine: [] }); return Promise.resolve() }
    return app.util.json('user/upcoming', {}).then(function (res) {
      var d = res.data || {}
      $this.setData({ mine: d.errno == 0 && d.data ? d.data.list || [] : [] })
    })
  },
  onPullDownRefresh() {
    this.refresh().then(() => wx.stopPullDownRefresh())
  },
  go(e) {
    var url = e.currentTarget.dataset.url
    if (url) wx.navigateTo({ url: url })
  },
  goRooms() {
    var s = this.data.stores
    if (s.length) wx.navigateTo({ url: '/pages/jslist/jslist?store_id=' + s[0].id })
  },
  // 课程、线下活动是底栏页：和底栏一样用 redirect
  goCourses() { wx.redirectTo({ url: app.globalData.tabBar.list[1].pagePath }) },
  goActs() { wx.redirectTo({ url: '/pages/activity/activity' }) },
  onShareAppMessage: function () {
    return app.share("omolet", "/pages/index/index")
  },
  onShareTimeline: function () {
    return { title: "omolet", query: "" }
  }
})
