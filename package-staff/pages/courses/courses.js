var S = require('../../utils/staff.js')

Page(S.page({
  data: { type: 'kecheng', tab: 'upcoming', keyword: '', tabs: [], list: [], hasMore: true },
  onLoad: function (o) {
    this.open(o.type === 'activity' ? 'activity' : 'kecheng')
  },
  // 课程 / 活动：换了就从头列（旧列表清掉，免得点到另一类的 id）
  open: function (type) {
    this.setData({ type: type, tab: 'upcoming', keyword: '', list: [], hasMore: true, loaded: false })
    wx.setNavigationBarTitle({ title: type === 'activity' ? '活动报名' : '课程订单' })
    this.reload()
  },
  setType: function (e) { this.open(e.detail.key) },
  onShow: function () { if (this.data.loaded && S.takeDirty()) this.reload() },
  params: function () { return { type: this.data.type, tab: this.data.tab, keyword: this.data.keyword } },
  reload: function () {
    return S.loadList(this, 'staff.orders/courses', this.params(), true, function (d) { return { tabs: d.tabs } })
  },
  onReachBottom: function () { S.loadList(this, 'staff.orders/courses', this.params(), false) },
  onPullDownRefresh: function () { this.reload().then(function () { wx.stopPullDownRefresh() }) },
  onSearch: function (e) { this.setData({ keyword: e.detail.value }); this.reload() },
  setTab: function (e) { this.setData({ tab: e.currentTarget.dataset.k }); this.reload() },
  go: S.go
}))
