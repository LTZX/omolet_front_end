var S = require('../../utils/staff.js')

Page(S.page({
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
    S.prompt({ title: it.title, content: it.value }).then(function (c) { if (c !== null) save(c) })
  }
}))
