var S = require('../../utils/staff.js')

Page({
  data: { keyword: '', list: [], hasMore: false },
  onSearch: function (e) {
    this.setData({ keyword: e.detail.value, hasMore: true })
    if (!e.detail.value) { this.setData({ list: [], hasMore: false }); return }
    S.loadList(this, 'staff.users/search', { keyword: e.detail.value }, true)
  },
  onReachBottom: function () { if (this.data.keyword) S.loadList(this, 'staff.users/search', { keyword: this.data.keyword }, false) },
  go: S.go
})
