var S = require('../../utils/staff.js')

Page(S.page({
  data: { roomId: 0, rooms: [], list: [], labels: [], note: '', item: null },
  onLoad: function () { this.load() },
  load: function () {
    var $this = this
    return S.load('staff.venue/times', { room_id: this.data.roomId }).then(function (d) {
      if (d) $this.setData({ roomId: d.room_id, rooms: d.rooms, list: d.list, labels: d.labels, note: d.note })
    })
  },
  go: S.go,
  setRoom: function (e) { this.setData({ roomId: e.currentTarget.dataset.id }); this.load() },
  add: function () { this.open({ id: 0, start: '10:00', end: '11:00', label: 1, zhouzhong: '', zhoumo: '', status: 1 }) },
  edit: function (e) { var it = this.data.list[e.currentTarget.dataset.i]; this.open({ id: it.id, start: it.start, end: it.end, label: it.label, zhouzhong: it.zhouzhong, zhoumo: it.zhoumo, status: it.on ? 1 : 0 }) },
  open: function (it) { this.setData({ item: it, labelName: S.nameOf(this.data.labels, it.label) }) },
  close: function () { this.setData({ item: null }) },
  onField: function (e) { S.field(this, e) },
  onPick: function (e) { S.pick(this, e); this.setData({ labelName: S.nameOf(this.data.labels, this.data.item.label) }) },
  save: function () {
    var $this = this
    S.act('staff.venue/timesave', Object.assign({ room_id: this.data.roomId }, this.data.item)).then(function (d) { if (d) { $this.setData({ item: null }); $this.load() } })
  },
  toggle: function (e) {
    var i = e.currentTarget.dataset.i, it = this.data.list[i], on = e.detail.value, $this = this
    S.act('staff.venue/timetoggle', { id: it.id, on: on ? 1 : 0 }).then(function (ok) { var s = {}; s['list[' + i + '].on'] = ok ? on : !on; $this.setData(s) })
  }
}))
