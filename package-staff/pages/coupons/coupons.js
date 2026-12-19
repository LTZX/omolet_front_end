var S = require('../../utils/staff.js')

Page(S.page({
  data: { keyword: '', list: [], hasMore: true, note: '', item: null, types: [] },
  onLoad: function () {
    this.reload()
    var $this = this
    S.load('staff.cards/coupon', { id: 0 }).then(function (d) { if (d) $this.setData({ types: d.types }) })
  },
  reload: function () { return S.loadList(this, 'staff.cards/coupons', { keyword: this.data.keyword }, true, function (d) { return { note: d.note } }) },
  onReachBottom: function () { S.loadList(this, 'staff.cards/coupons', { keyword: this.data.keyword }, false) },
  onSearch: function (e) { this.setData({ keyword: e.detail.value }); this.reload() },
  add: function () { this.open(0) },
  edit: function (e) { this.open(this.data.list[e.currentTarget.dataset.i].id) },
  open: function (id) {
    var $this = this
    S.load('staff.cards/coupon', { id: id }).then(function (d) { if (d) $this.setData({ item: d.item, types: d.types, typeName: S.nameOf(d.types, d.item.type) }) })
  },
  close: function () { this.setData({ item: null }) },
  onField: function (e) { S.field(this, e) },
  onPick: function (e) { S.pick(this, e); this.setData({ typeName: S.nameOf(this.data.types, this.data.item.type) }) },
  save: function () { var $this = this; S.act('staff.cards/couponsave', this.data.item).then(function (d) { if (d) { $this.setData({ item: null }); $this.reload() } }) },
  toggle: function (e) {
    var i = e.currentTarget.dataset.i, it = this.data.list[i], on = e.detail.value, $this = this
    S.confirmOff(this, i, on, '停用优惠码「' + it.code + '」？停用后顾客下单不能再用。', '停用').then(function (y) {
      if (!y) return
      S.act('staff.cards/coupontoggle', { id: it.id, on: on ? 1 : 0 }).then(function (ok) { var s = {}; s['list[' + i + '].on'] = ok ? on : !on; $this.setData(s) })
    })
  }
}))
