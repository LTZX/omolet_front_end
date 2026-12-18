var S = require('../../utils/staff.js')

Page({
  data: { list: [], note: '' },
  onLoad: function () { this.load() },
  load: function () {
    var $this = this
    return S.load('staff.settings/presets').then(function (d) { if (d) $this.setData(d) })
  },
  edit: function (e) {
    var it = this.data.list[e.currentTarget.dataset.i], $this = this
    var save = function (v) { S.act('staff.settings/presetsave', { id: it.id, value: v }).then(function (ok) { if (ok) $this.load() }) }
    if (it.rich) { S.editRich(it.title, it.value, save); return }
    wx.showModal({ title: it.title, editable: true, content: it.value, success: function (r) { if (r.confirm) save(r.content) } })
  }
})
