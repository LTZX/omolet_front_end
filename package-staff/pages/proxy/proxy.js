var S = require('../../utils/staff.js')
var app = getApp()

// 代订：选顾客 → 去选课程 / 教室 → 付款页自动填好他的用户 ID，「会员卡抵扣」列他的卡。
// 从报名名单进来带 course（课程已经定了），选完顾客直接去付款页。
Page(S.page({
  data: { course: 0, title: '', user: null, keyword: '', list: [], hasMore: false },
  onLoad: function (o) {
    this.setData({ course: o.course || 0, title: o.title ? decodeURIComponent(o.title) : '' })
    if (o.uid) this.choose(o.uid)
    else app.setProxy(null)
  },
  // 下完单回来：卡次数变了，重新拉；代订对象已经清掉的（下单成功）重新记上，方便接着替他订
  onShow: function () {
    if (this.data.user) this.choose(this.data.user.id)
  },
  onSearch: function (e) {
    this.setData({ keyword: e.detail.value, hasMore: true, loaded: false })
    if (!e.detail.value) { this.setData({ list: [], hasMore: false }); return }
    S.loadList(this, 'staff.users/search', { keyword: e.detail.value }, true)
  },
  onReachBottom: function () { if (!this.data.user && this.data.keyword) S.loadList(this, 'staff.users/search', { keyword: this.data.keyword }, false) },
  pick: function (e) { this.choose(e.currentTarget.dataset.id) },
  choose: function (id) {
    var $this = this
    return S.load('staff.users/detail', { id: id }).then(function (d) {
      if (!d) return
      $this.setData({ user: { id: d.id, nickname: d.nickname, avatar: d.avatar, sub: d.sub, blacklist: d.blacklist, cards: d.cards } })
      app.setProxy(d.blacklist ? null : { uid: d.id, name: d.nickname })
    })
  },
  // 退出代订就清掉，免得接着给自己订时还带着这位顾客
  onUnload: function () { app.setProxy(null) },
  change: function () {
    app.setProxy(null)
    this.setData({ user: null })
  },
  go: S.go
}))
