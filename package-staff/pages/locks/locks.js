var S = require('../../utils/staff.js')

Page(S.page({
  data: { list: [], note: '' },
  onLoad: function () { this.load() },
  load: function () { var $this = this; return S.load('staff.venue/locks').then(function (d) { if (d) $this.setData(d) }) },
  sync: function () { var $this = this; S.act('staff.venue/locksync').then(function (ok) { if (ok) $this.load() }) },
  rename: function (e) {
    var it = this.data.list[e.currentTarget.dataset.i], $this = this
    S.prompt({ title: '门锁改名', content: it.alias || it.name, placeholderText: '比如：教室3门锁' }).then(function (c) {
      if (c !== null) S.act('staff.venue/lockrename', { id: it.id, name: c }).then(function (ok) { if (ok) $this.load() })
    })
  }
}))
