var S = require('../../utils/staff.js')

function today() {
  var d = new Date()
  var p = function (n) { return n < 10 ? '0' + n : '' + n }
  return d.getFullYear() + '-' + p(d.getMonth() + 1) + '-' + p(d.getDate())
}
Page(S.page({
  data: { d: null, move: null, today: '' },
  onLoad: function (o) { this.orderid = o.orderid; this.load() },
  load: function () {
    var $this = this
    return S.load('staff.orders/room', { orderid: this.orderid }).then(function (d) { if (d) $this.setData({ d: d }) })
  },
  go: S.go,
  openMove: function (e) {
    var s = this.data.d.slots[e.currentTarget.dataset.i]
    // 「今天」打开改时段时现算：页面开着过了零点也对（以前是加载这个文件时算一次）
    this.setData({ today: today(), move: { slot_id: s.id, from: s.label, date: s.date, date_label: '', times: [], pick: 0 } })
    this.loadTimes(s.date)
  },
  closeMove: function () { this.setData({ move: null }) },
  loadTimes: function (date) {
    var $this = this
    S.load('staff.orders/slotoptions', { orderid: this.orderid, slot_id: this.data.move.slot_id, date: date }).then(function (d) {
      if (!d || !$this.data.move) return
      $this.setData({ 'move.date': d.date, 'move.date_label': d.date_label, 'move.times': d.times, 'move.pick': 0 })
    })
  },
  moveDate: function (e) { this.loadTimes(e.detail.value) },
  movePick: function (e) {
    if (e.currentTarget.dataset.dis) return
    this.setData({ 'move.pick': e.currentTarget.dataset.id })
  },
  moveSave: function () {
    var m = this.data.move, $this = this
    if (!m.pick) return
    S.act('staff.orders/moveslot', { orderid: this.orderid, slot_id: m.slot_id, date: m.date, time_id: m.pick }).then(function (ok) {
      if (ok) { $this.setData({ move: null }); $this.load() }
    })
  },
  cancel: function () {
    var $this = this
    S.confirm('确定取消这个订单？' + (this.data.d.note ? '\n' + this.data.d.note : ''), '取消订单').then(function (y) {
      if (y) S.act('staff.orders/cancel', { orderid: $this.orderid }).then(function (ok) { if (ok) $this.load() })
    })
  },
  activate: function () {
    var $this = this
    S.confirm('确定恢复这个订单？' + (this.data.d.note ? '\n' + this.data.d.note : ''), '恢复').then(function (y) {
      if (y) S.act('staff.orders/activate', { orderid: $this.orderid }).then(function (ok) { if (ok) $this.load() })
    })
  }
}))
