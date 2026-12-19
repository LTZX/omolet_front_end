var S = require('../../utils/staff.js')

Page(S.page({
  data: { type: 'kecheng', tab: 'upcoming', keyword: '', tabs: [], list: [], hasMore: true },
  onLoad: function (o) {
    var type = o.type === 'activity' ? 'activity' : 'kecheng'
    this.setData({ type: type })
    wx.setNavigationBarTitle({ title: type === 'activity' ? '活动报名' : '课程订单' })
    this.reload()
  },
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
