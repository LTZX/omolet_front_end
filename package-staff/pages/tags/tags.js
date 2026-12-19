var S = require('../../utils/staff.js')

Page(S.page({
  data: { kind: 'interest', list: [], note: '', item: null },
  onLoad: function () { this.load() },
  load: function () { var $this = this; return S.load('staff.content/tags', { kind: this.data.kind }).then(function (d) { if (d) $this.setData({ list: d.list, note: d.note }) }) },
  setKind: function (e) { this.setData({ kind: e.currentTarget.dataset.k, list: [] }); this.load() },
  add: function () { this.setData({ item: { id: 0, title: '', orderby: 0, start: 0, end: 0, status: 1 } }) },
  edit: function (e) { var it = this.data.list[e.currentTarget.dataset.i]; this.setData({ item: { id: it.id, title: it.title, orderby: it.orderby || 0, start: it.start || 0, end: it.end || 0, status: it.on ? 1 : 0 } }) },
  close: function () { this.setData({ item: null }) },
  onField: function (e) { S.field(this, e) },
  save: function () {
    var $this = this
    S.act('staff.content/tagsave', Object.assign({ kind: this.data.kind }, this.data.item)).then(function (d) { if (d) { $this.setData({ item: null }); $this.load() } })
  },
  toggle: function (e) {
    var i = e.currentTarget.dataset.i, it = this.data.list[i], on = e.detail.value, $this = this
    S.act('staff.content/tagtoggle', { kind: this.data.kind, id: it.id, on: on ? 1 : 0 }).then(function (ok) { var s = {}; s['list[' + i + '].on'] = ok ? on : !on; $this.setData(s) })
  }
}))
