var S = require('../../utils/staff.js')

Page(S.page({
  data: { type: 'kecheng', tab: 'on', keyword: '', tabs: [], list: [], hasMore: true, editUrl: '' },
  onLoad: function (o) {
    this.open(o.type === 'activity' ? 'activity' : 'kecheng')
  },
  // 课程 / 活动：换了就从头列（旧列表清掉，免得上下架、删除点到另一类的 id）
  open: function (type) {
    this.setData({ type: type, tab: 'on', keyword: '', list: [], hasMore: true, loaded: false, editUrl: type === 'activity' ? '/package-staff/pages/activity-edit/activity-edit' : '/package-staff/pages/course-edit/course-edit' })
    wx.setNavigationBarTitle({ title: type === 'activity' ? '活动' : '课程' })
    this.reload()
  },
  setType: function (e) { this.open(e.detail.key) },
  onShow: function () { if (this.data.loaded && S.takeDirty()) this.reload() },
  params: function () { return { type: this.data.type, tab: this.data.tab, keyword: this.data.keyword } },
  reload: function () { return S.loadList(this, 'staff.schedule/items', this.params(), true, function (d) { return { tabs: d.tabs } }) },
  onReachBottom: function () { S.loadList(this, 'staff.schedule/items', this.params(), false) },
  onPullDownRefresh: function () { this.reload().then(function () { wx.stopPullDownRefresh() }) },
  onSearch: function (e) { this.setData({ keyword: e.detail.value }); this.reload() },
  setTab: function (e) { this.setData({ tab: e.currentTarget.dataset.k }); this.reload() },
  go: S.go,
  toggle: function (e) {
    var i = e.currentTarget.dataset.i, it = this.data.list[i], on = e.detail.value, $this = this
    S.confirmOff(this, i, on, '下架「' + it.name + '」？下架后顾客看不到、不能报名，已报名的不受影响。', '下架').then(function (y) {
      if (!y) return
      S.act('staff.schedule/toggle', { type: $this.data.type, id: it.id, on: on ? 1 : 0 }).then(function (ok) {
        var set = {}
        set['list[' + i + '].on'] = ok ? on : !on
        $this.setData(set)
      })
    })
  },
  remove: function (e) {
    var it = this.data.list[e.currentTarget.dataset.i], $this = this
    S.confirm('删除「' + it.name + '」？有人报名的不能删，只能下架。', '删除').then(function (y) {
      if (y) S.act('staff.schedule/remove', { type: $this.data.type, id: it.id }).then(function (ok) { if (ok) $this.reload() })
    })
  }
}))
