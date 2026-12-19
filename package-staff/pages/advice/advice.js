var S = require('../../utils/staff.js')

Page(S.page({
  data: { list: [], hasMore: true },
  onLoad: function () { this.reload() },
  reload: function () { return S.loadList(this, 'staff.users/advice', {}, true) },
  onReachBottom: function () { S.loadList(this, 'staff.users/advice', {}, false) },
  onPullDownRefresh: function () { this.reload().then(function () { wx.stopPullDownRefresh() }) },
  go: S.go
}))
