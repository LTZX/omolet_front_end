var S = require('../../utils/staff.js')

Page(S.page({
  data: { cat: '', cats: [], userId: 0, userName: '', list: [], hasMore: true },
  onLoad: function () { this.reload() },
  params: function () { return { category: this.data.cat, user_id: this.data.userId } },
  reload: function () { return S.loadList(this, 'staff.settings/logs', this.params(), true, function (d) { return { cats: d.categories } }) },
  onReachBottom: function () { S.loadList(this, 'staff.settings/logs', this.params(), false) },
  onPullDownRefresh: function () { this.reload().then(function () { wx.stopPullDownRefresh() }) },
  setCat: function (e) { this.setData({ cat: e.currentTarget.dataset.k }); this.reload() },
  onlyUser: function (e) { this.setData({ userId: e.currentTarget.dataset.id, userName: e.currentTarget.dataset.name }); this.reload() },
  clearUser: function () { this.setData({ userId: 0, userName: '' }); this.reload() }
}))
