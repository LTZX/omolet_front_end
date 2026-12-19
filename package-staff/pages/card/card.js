var S = require('../../utils/staff.js')

var PAUSE = [{ value: 0, name: '不暂停' }]
for (var i = 1; i <= 12; i++) PAUSE.push({ value: i, name: '暂停 ' + i + ' 个月' })
Page(S.page({
  data: { d: null, sheng: 0, pause: 0, resume: false, reason: '', pauseOpts: PAUSE },
  onLoad: function (o) { this.id = o.id; this.load() },
  load: function () {
    var $this = this
    return S.load('staff.cards/card', { id: this.id }).then(function (d) {
      if (d) $this.setData({ d: d, sheng: d.sheng, sheng0: d.sheng, pause: 0, resume: false, reason: '' })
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
    var p = { id: this.id, pause_months: d.pause, resume: d.resume ? 1 : 0 }
    var n = String(d.sheng).trim()
    // 次数真的改了才发，带上打开时的原值，后端对不上就拒绝（不覆盖顾客刚扣的次数）
    if (n !== '' && n !== String(d.sheng0)) {
      if (!/^\d+$/.test(n)) { S.toast('次数要填数字'); return }
      p.sheng = n
      p.sheng_from = d.sheng0
    }
    if (p.sheng === undefined && !p.pause_months && !p.resume) { S.toast('没有改动'); return }
    if (!d.reason) { S.toast('请写原因'); return }
    // 保存前把要改的内容念一遍：次数改成多少、暂停几个月、提前恢复
    var lines = []
    if (p.sheng !== undefined) lines.push('剩余次数 ' + d.sheng0 + ' → ' + p.sheng)
    if (p.pause_months) lines.push('暂停 ' + p.pause_months + ' 个月（到期日顺延）')
    if (p.resume) lines.push('提前恢复（到期日扣回没用完的暂停时间）')
    S.confirm(lines.join('\n') + '\n原因：' + d.reason, '确定修改').then(function (y) {
      if (!y) return
      // 不管成没成功都重新拉最新次数；没成功时保留写好的原因
      S.act('staff.cards/update', p).then(function (ok) {
        var r = d.reason
        $this.load().then(function () { if (!ok) $this.setData({ reason: r }) })
      })
    })
  }
}))
