var S = require('../../utils/staff.js')

function tomorrow() {
  var d = new Date(Date.now() + 86400000)
  var p = function (n) { return n < 10 ? '0' + n : '' + n }
  return d.getFullYear() + '-' + p(d.getMonth() + 1) + '-' + p(d.getDate())
}
Page(S.page({
  data: { lid: 0, teachers: [], list: [], note: '', item: null },
  onLoad: function () { this.load() },
  load: function () {
    var $this = this
    return S.load('staff.schedule/sijiaotimes', { laoshi_id: this.data.lid }).then(function (d) {
      if (d) $this.setData({ lid: d.laoshi_id, teachers: d.teachers, list: d.list, note: d.note })
    })
  },
  setTeacher: function (e) { this.setData({ lid: e.currentTarget.dataset.id }); this.load() },
  add: function () { this.setData({ item: { id: 0, date: tomorrow(), start: '19:00', end: '20:00' } }) },
  edit: function (e) {
    var it = this.data.list[e.currentTarget.dataset.i]
    if (!it.editable) { S.toast('已被约的时段不能改'); return }
    this.setData({ item: { id: it.id, date: it.date, start: it.start, end: it.end } })
  },
  close: function () { this.setData({ item: null }) },
  onField: function (e) { S.field(this, e) },
  save: function () {
    var $this = this
    S.act('staff.schedule/sijiaosave', Object.assign({ laoshi_id: this.data.lid }, this.data.item)).then(function (d) { if (d) { $this.setData({ item: null }); $this.load() } })
  },
  remove: function (e) {
    var it = this.data.list[e.currentTarget.dataset.i], $this = this
    S.confirm('删掉 ' + it.label + '？', '删除').then(function (y) {
      if (y) S.act('staff.schedule/sijiaoremove', { id: it.id }).then(function (ok) { if (ok) $this.load() })
    })
  }
}))
