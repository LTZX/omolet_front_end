var S = require('../../utils/staff.js')

var PAUSE = []
for (var i = 1; i <= 24; i++) PAUSE.push({ value: i, name: '停卡 ' + i + ' 个月' })
Page(S.page({
  data: { d: null, sheng: 0, reason: '', pauseOpts: PAUSE, moving: false, keyword: '', list: [], hasMore: false },
  onLoad: function (o) { this.id = o.id; this.load() },
  load: function () {
    var $this = this
    return S.load('staff.cards/card', { id: this.id }).then(function (d) {
      if (d) $this.setData({ d: d, sheng: d.sheng, sheng0: d.sheng, reason: '' })
    })
  },
  go: S.go,
  minus: function () { this.setData({ sheng: Math.max(0, parseInt(this.data.sheng || 0) - 1) }) },
  plus: function () { this.setData({ sheng: parseInt(this.data.sheng || 0) + 1 }) },
  onSheng: function (e) { this.setData({ sheng: e.detail.value }) },
  // 停卡 / 复开 / 转卡 / 作废 / 激活都是：写原因 → 念一遍确认 → 提交，成败都重新拉
  ask: function (title, line, okText, url, p) {
    var $this = this
    return S.prompt({ title: title, placeholderText: '原因，必填，会记在操作日志里', confirmText: '下一步' }).then(function (c) {
      if (c === null) return
      c = c.trim()
      if (!c) { S.toast('请写原因'); return }
      return S.confirm(line + '\n原因：' + c, okText).then(function (y) {
        if (!y) return
        return S.act(url, Object.assign({ id: $this.id, reason: c }, p)).then(function () { return $this.load() })
      })
    })
  },
  onPause: function (e) {
    var o = PAUSE[e.detail.value]
    if (o) this.ask(o.name, o.name + '，到期日顺延 ' + o.value + ' 个月，到时间自动复开', '停卡', 'staff.cards/update', { pause_months: o.value })
  },
  resume: function () { this.ask('提前复开', '现在就复开，没用完的停卡时间从到期日扣回', '复开', 'staff.cards/update', { resume: 1 }) },
  voidCard: function () { this.ask('作废会员卡', '作废后顾客不能再用这张卡，之后可以重新激活', '作废', 'staff.cards/setvalid', { on: 0 }) },
  activate: function () { this.ask('激活会员卡', '激活后顾客可以继续用这张卡', '激活', 'staff.cards/setvalid', { on: 1 }) },
  openMove: function () { this.setData({ moving: true, keyword: '', list: [], hasMore: false, loaded: false }) },
  closeMove: function () { this.setData({ moving: false }) },
  onSearch: function (e) {
    this.setData({ keyword: e.detail.value, hasMore: true, loaded: false })
    if (!e.detail.value) { this.setData({ list: [], hasMore: false }); return }
    S.loadList(this, 'staff.users/search', { keyword: e.detail.value }, true)
  },
  moreUsers: function () { S.loadList(this, 'staff.users/search', { keyword: this.data.keyword }, false) },
  pickUser: function (e) {
    var u = this.data.list[e.currentTarget.dataset.i]
    this.closeMove()
    this.ask('转卡给 ' + u.nickname, '把「' + this.data.d.name + '」转给 ' + u.nickname + '（ID ' + u.id + '），剩余次数和到期日不变', '转卡', 'staff.cards/transfer', { uid: u.id })
  },
  onReason: function (e) { this.setData({ reason: e.detail.value }) },
  save: function () {
    var $this = this, d = this.data
    var p = { id: this.id }
    var n = String(d.sheng).trim()
    // 次数真的改了才发，带上打开时的原值，后端对不上就拒绝（不覆盖顾客刚扣的次数）
    if (n !== '' && n !== String(d.sheng0)) {
      if (!/^\d+$/.test(n)) { S.toast('次数要填数字'); return }
      p.sheng = n
      p.sheng_from = d.sheng0
    }
    if (p.sheng === undefined) { S.toast('没有改动'); return }
    if (!d.reason) { S.toast('请写原因'); return }
    p.reason = d.reason
    S.confirm('剩余次数 ' + d.sheng0 + ' → ' + p.sheng + '\n原因：' + d.reason, '确定修改').then(function (y) {
      if (!y) return
      // 不管成没成功都重新拉最新次数；没成功时保留写好的原因
      S.act('staff.cards/update', p).then(function (ok) {
        var r = d.reason
        $this.load().then(function () { if (!ok) $this.setData({ reason: r }) })
      })
    })
  }
}))
