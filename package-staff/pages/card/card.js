var S = require('../../utils/staff.js')

var PAUSE = [{ value: 0, name: '不暂停' }]
for (var i = 1; i <= 12; i++) PAUSE.push({ value: i, name: '暂停 ' + i + ' 个月' })
Page({
  data: { d: null, sheng: 0, pause: 0, resume: false, reason: '', pauseOpts: PAUSE },
  onLoad: function (o) { this.id = o.id; this.load() },
  load: function () {
    var $this = this
    return S.load('staff.cards/card', { id: this.id }).then(function (d) {
      if (d) $this.setData({ d: d, sheng: d.sheng, pause: 0, resume: false, reason: '' })
    })
  },
  go: S.go,
  minus: function () { this.setData({ sheng: Math.max(0, parseInt(this.data.sheng || 0) - 1) }) },
  plus: function () { this.setData({ sheng: parseInt(this.data.sheng || 0) + 1 }) },
  onSheng: function (e) { this.setData({ sheng: e.detail.value }) },
  onPause: function (e) { this.setData({ pause: PAUSE[e.detail.value].value }) },
  onResume: function (e) { this.setData({ resume: e.detail.value }) },
  onReason: function (e) { this.setData({ reason: e.detail.value }) },
  save: function () {
    var $this = this, d = this.data
    if (!d.reason) { S.toast('请写原因'); return }
    S.act('staff.cards/update', { id: this.id, sheng: d.sheng === '' ? -1 : d.sheng, pause_months: d.pause, resume: d.resume ? 1 : 0, reason: d.reason }).then(function (ok) {
      if (ok) $this.load()
    })
  }
})
