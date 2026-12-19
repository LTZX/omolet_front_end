var S = require('../../utils/staff.js')

Page(S.page({
  data: { list: [], note: '' },
  onLoad: function () { this.load() },
  onShow: function () { if (this.data.list.length && S.takeDirty()) this.load() },
  load: function () { var $this = this; return S.load('staff.venue/stores').then(function (d) { if (d) $this.setData(d) }) },
  go: S.go,
  toggle: function (e) {
    var i = e.currentTarget.dataset.i, it = this.data.list[i], on = e.detail.value, $this = this
    var run = function () { S.act('staff.venue/storetoggle', { id: it.id, on: on ? 1 : 0 }).then(function (ok) { var s = {}; s['list[' + i + '].on'] = ok ? on : !on; $this.setData(s) }) }
    if (on) { run(); return }
    S.confirm('关闭「' + it.name + '」？关闭后顾客看不到它的教室，也订不了。', '关闭').then(function (y) { if (y) run(); else { var s = {}; s['list[' + i + '].on'] = true; $this.setData(s) } })
  }
}))
