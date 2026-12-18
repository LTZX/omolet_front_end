var S = require('../../utils/staff.js')

Page({
  data: { list: [], note: '' },
  onLoad: function () { this.load() },
  load: function () { var $this = this; return S.load('staff.venue/locks').then(function (d) { if (d) $this.setData(d) }) },
  sync: function () { var $this = this; S.act('staff.venue/locksync').then(function (ok) { if (ok) $this.load() }) },
  rename: function (e) {
    var it = this.data.list[e.currentTarget.dataset.i], $this = this
    wx.showModal({
      title: '门锁改名', editable: true, content: it.alias || it.name, placeholderText: '比如：教室3门锁',
      success: function (r) { if (r.confirm) S.act('staff.venue/lockrename', { id: it.id, name: r.content }).then(function (ok) { if (ok) $this.load() }) }
    })
  }
})
