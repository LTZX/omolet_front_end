var S = require('../../utils/staff.js')

Page(S.page({
  data: { cate: 0, cates: [], list: [], note: '', sorting: false },
  onLoad: function () { this.load() },
  onShow: function () { if (this.data.cates.length && S.takeDirty()) this.load() },
  load: function () { var $this = this; return S.load('staff.cards/types', { cate: this.data.cate }).then(function (d) { if (d) $this.setData(d) }) },
  go: S.go,
  goIf: function (e) { if (!this.data.sorting) S.go(e) },
  setCate: function (e) { this.setData({ cate: e.currentTarget.dataset.id }); this.load() },
  toggle: function (e) {
    var i = e.currentTarget.dataset.i, it = this.data.list[i], on = e.detail.value, $this = this
    S.confirmOff(this, i, on, '下架卡种「' + it.name + '」？下架后顾客不能再买，已买的卡照常用。', '下架').then(function (y) {
      if (!y) return
      S.act('staff.cards/typetoggle', { id: it.id, on: on ? 1 : 0 }).then(function (ok) { var s = {}; s['list[' + i + '].on'] = ok ? on : !on; $this.setData(s) })
    })
  },
  startSort: function () { this.setData({ sorting: true }) },
  cancelSort: function () { this.setData({ sorting: false }); this.load() },
  move: function (e) {
    var i = e.currentTarget.dataset.i, j = i + parseInt(e.currentTarget.dataset.d), l = this.data.list.slice()
    if (j < 0 || j >= l.length) return
    var t = l[i]; l[i] = l[j]; l[j] = t
    this.setData({ list: l })
  },
  saveSort: function () {
    var $this = this
    S.act('staff.cards/typesort', { ids: this.data.list.map(function (x) { return x.id }).join(',') }).then(function (ok) { if (ok) { $this.setData({ sorting: false }); $this.load() } })
  }
}))
