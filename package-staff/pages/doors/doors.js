var S = require('../../utils/staff.js')

Page(S.page({
  data: { stores: [], note: '', shown: {} },
  onLoad: function () { this.load() },
  load: function () {
    var $this = this
    return S.load('staff.doors/index').then(function (d) { if (d) $this.setData({ stores: d.stores, note: d.note }) })
  },
  onPullDownRefresh: function () { this.load().then(function () { wx.stopPullDownRefresh() }) },
  toggle: function (e) {
    var k = e.currentTarget.dataset.k, set = {}
    set['shown.' + k] = !this.data.shown[k]
    this.setData(set)
  },
  unlock: function (e) {
    var ds = e.currentTarget.dataset, $this = this
    if (!ds.lock) { S.toast('这间教室没绑门锁'); return }
    S.confirm('打开「' + ds.name + '」的门？', '开门').then(function (y) {
      if (y) S.act('staff.doors/unlock', { room_id: ds.id }).then(function (ok) { if (ok) $this.load() })
    })
  }
}))
