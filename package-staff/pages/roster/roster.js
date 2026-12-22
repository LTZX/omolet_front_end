var S = require('../../utils/staff.js')

Page(S.page({
  data: { d: null },
  onLoad: function (o) { this.q = { type: o.type, id: o.id, features: 'proxy' }; this.load() },
  onShow: function () { if (this.data.d && S.takeDirty()) this.load() },
  load: function () {
    var $this = this
    return S.load('staff.orders/roster', this.q).then(function (d) { if (d) $this.setData({ d: d }) })
  },
  onPullDownRefresh: function () { this.load().then(function () { wx.stopPullDownRefresh() }) },
  go: S.go,
  copy: function () { wx.setClipboardData({ data: this.data.d.copy_text }) },
  cancel: function (e) {
    var id = e.currentTarget.dataset.id, $this = this
    S.confirm('取消「' + e.currentTarget.dataset.name + '」的报名？会员卡次数会退回。', '取消报名').then(function (y) {
      if (y) S.act('staff.orders/cancel', { orderid: id }).then(function (ok) { if (ok) $this.load() })
    })
  },
  activate: function (e) {
    var id = e.currentTarget.dataset.id, $this = this
    S.confirm('恢复「' + e.currentTarget.dataset.name + '」的报名？用卡付的会重新扣次数，满员恢复不了。', '恢复').then(function (y) {
      if (y) S.act('staff.orders/activate', { orderid: id }).then(function (ok) { if (ok) $this.load() })
    })
  }
}))
