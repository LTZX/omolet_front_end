// 主页（A）：轮播、公告、我的近期、4 宫格、门店教室、近期课程、活动和约舞、老师。内容和文案都由 home/index、user/upcoming 给。
const app = getApp()

Page(app.util.page({
  data: { ad: [], notice: [], stores: [], courses: [], acts: {}, teachers: [], mine: [] },
  onLoad() {
    app.editTabBar()
    // 本机有上次的首页数据：先秒出，再在后台换成新的（失败只弹提示，不盖住页面）
    if (app.homeFromCache()) {
      var $this = this
      this.show()
      // 首屏的图出来了再揭开加载层（最多等 4 秒），然后后台换新数据
      app.util.waitImgs(this, this.firstImgs()).then(function () {
        $this.setData({ ps: 'ready' })
        $this.loadMine()
        app.util.boot($this, $this.loadHomeOnly, { soft: true })
      })
    } else {
      app.util.boot(this, this.refresh)
    }
  },
  // 每次回来刷新我的近期（刚下单、刚加入约舞）
  onShow() {
    if (this._loaded) this.loadMine()
  },
  show() {
    var g = app.globalData, h = g.home || {}
    this.setData({
      ad: g.ad || [],
      notice: g.notice || [],
      stores: g.stores || [],
      courses: h.home_courses || [],
      acts: (h.home_activities && !h.home_activities.past) ? h.home_activities : {},
      teachers: h.home_teachers || []
    })
  },
  loadHomeOnly() {
    var $this = this
    return app.loadHome().then(function () {
      $this._loaded = true
      $this.show()
      return app.util.waitImgs($this, $this.firstImgs())
    })
  },
  // 一打开就看得到的图：轮播第一张、第一个门店的前两间教室
  firstImgs() {
    var d = this.data, out = []
    if (d.ad.length) out.push(d.ad[0].image)
    if (d.stores.length) (d.stores[0].rooms || []).slice(0, 2).forEach(function (r) { out.push(r.image) })
    return out
  },
  // 首页数据和我的近期一起拉；我的近期失败不挡首页
  refresh() {
    return Promise.all([this.loadHomeOnly(), this.loadMine()])
  },
  loadMine() {
    var $this = this
    if (!wx.getStorageSync('token')) { $this.setData({ mine: [] }); return Promise.resolve() }
    return app.util.json('user/upcoming', {}, { page: this, quiet: true, retry: 1 }).then(function (res) {
      var d = res.data || {}
      if (d.errno == 0 && d.data) {
        $this.setData({ mine: d.data.list || [] })
        app.setYuewuDot(d.data.dot)
      }
    })
  },
  onPullDownRefresh() {
    app.util.boot(this, this.refresh, { soft: true }).then(() => wx.stopPullDownRefresh())
  },
  go(e) {
    var url = e.currentTarget.dataset.url
    if (url) wx.navigateTo({ url: url })
  },
  goRooms() {
    var s = this.data.stores
    if (s.length) wx.navigateTo({ url: '/pages/jslist/jslist?store_id=' + s[0].id })
  },
  // 课程、活动是底栏页：和底栏一样用 redirect
  goCourses() { wx.redirectTo({ url: app.globalData.tabBar.list[1].pagePath }) },
  goActs() { wx.redirectTo({ url: '/pages/activity/activity' }) },
  // 分享卡的标题、图、文字在 yonya/share.js
  shareAs: 'index',
  onShareAppMessage: function () { return app.shareCard.send(this) },
  onShareTimeline: function () { return app.shareCard.timeline(this) }
}))
