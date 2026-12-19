var S = require('../../utils/staff.js')

Page(S.page({
  data: { tab: 'using', keyword: '', tabs: [], list: [], hasMore: true },
  onLoad: function () { this.reload() },
  onShow: function () { if (this.data.loaded && S.takeDirty()) this.reload() },
  params: function () { return { tab: this.data.tab, keyword: this.data.keyword } },
  reload: function () { return S.loadList(this, 'staff.cards/orders', this.params(), true, function (d) { return { tabs: d.tabs } }) },
  onReachBottom: function () { S.loadList(this, 'staff.cards/orders', this.params(), false) },
  onPullDownRefresh: function () { this.reload().then(function () { wx.stopPullDownRefresh() }) },
  onSearch: function (e) { this.setData({ keyword: e.detail.value }); this.reload() },
  setTab: function (e) { this.setData({ tab: e.currentTarget.dataset.k }); this.reload() },
  go: S.go
}))
