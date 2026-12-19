var S = require('../../utils/staff.js')

Page(S.page({
  data: { range: 'today', roomId: 0, keyword: '', list: [], ranges: [], rooms: [], hasMore: true },
  onLoad: function () { this.reload() },
  onShow: function () { if (this.data.loaded && S.takeDirty()) this.reload() },
  params: function () { return { range: this.data.range, room_id: this.data.roomId, keyword: this.data.keyword } },
  reload: function () {
    var $this = this
    return S.loadList(this, 'staff.orders/rooms', this.params(), true, function (d) {
      var set = {}
      if (d.ranges) set.ranges = d.ranges
      if (d.rooms) set.rooms = d.rooms
      return set
    })
  },
  onReachBottom: function () { S.loadList(this, 'staff.orders/rooms', this.params(), false) },
  onPullDownRefresh: function () { this.reload().then(function () { wx.stopPullDownRefresh() }) },
  onSearch: function (e) { this.setData({ keyword: e.detail.value }); this.reload() },
  setRange: function (e) { this.setData({ range: e.currentTarget.dataset.k }); this.reload() },
  setRoom: function (e) { this.setData({ roomId: parseInt(e.currentTarget.dataset.id) }); this.reload() },
  go: S.go
}))
