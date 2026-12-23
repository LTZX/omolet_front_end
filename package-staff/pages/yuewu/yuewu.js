// 员工管约舞：下架违规的（要写原因，主理人看得到）、恢复误下架的
var S = require('../../utils/staff.js')

Page(S.page({
  data: { list: [], hasMore: true, tab: 'open', tabs: [{ key: 'open', name: '进行中' }, { key: 'ended', name: '已结束' }, { key: 'off', name: '已下架' }] },
  onLoad: function () { this.reload() },
  reload: function () {
    var $this = this
    return S.loadList(this, 'staff.yuewu/index', { status: this.data.tab }, true, function (d) { return d.tabs ? { tabs: d.tabs } : {} })
  },
  onReachBottom: function () { S.loadList(this, 'staff.yuewu/index', { status: this.data.tab }, false) },
  onPullDownRefresh: function () { this.reload().then(function () { wx.stopPullDownRefresh() }) },
  switchTab: function (e) { this.setData({ tab: e.currentTarget.dataset.t, list: [], loaded: false, hasMore: true }); this.reload() },
  go: S.go,
  off: function (e) {
    var it = this.data.list[e.currentTarget.dataset.i], $this = this
    S.prompt({ title: '下架「' + it.title + '」', placeholderText: '原因（主理人看得到），比如：内容违规', confirmText: '下架', confirmColor: '#c9534f' }).then(function (c) {
      if (c === null) return
      if (!String(c).trim()) { S.toast('请写原因'); return }
      S.act('staff.yuewu/off', { id: it.id, reason: c }).then(function (ok) { if (ok) $this.reload() })
    })
  },
  on: function (e) {
    var it = this.data.list[e.currentTarget.dataset.i], $this = this
    S.confirm('恢复「' + it.title + '」？', '恢复').then(function (y) {
      if (y) S.act('staff.yuewu/on', { id: it.id }).then(function (ok) { if (ok) $this.reload() })
    })
  }
}))
