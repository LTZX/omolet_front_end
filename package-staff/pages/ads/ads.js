var S = require('../../utils/staff.js')

Page(S.page({
  data: { tab: 'ad', ads: [], adNote: '', list: [], hasMore: true, noticeNote: '', ad: null },
  onLoad: function () { this.loadAds() },
  onShow: function () { if (this.data.loaded && S.takeDirty() && this.data.tab == 'notice') this.reloadNotices() },
  go: S.go,
  setTab: function (e) {
    var t = e.currentTarget.dataset.k
    this.setData({ tab: t })
    if (t == 'notice' && !this.data.loaded) this.reloadNotices()
  },
  loadAds: function () { var $this = this; return S.load('staff.content/ads').then(function (d) { if (d) $this.setData({ ads: d.list, adNote: d.note }) }) },
  reloadNotices: function () { return S.loadList(this, 'staff.content/notices', {}, true, function (d) { return { noticeNote: d.note } }) },
  onReachBottom: function () { if (this.data.tab == 'notice') S.loadList(this, 'staff.content/notices', {}, false) },
  add: function () {
    if (this.data.tab == 'notice') { wx.navigateTo({ url: '/package-staff/pages/notice-edit/notice-edit' }); return }
    this.setData({ ad: { id: 0, image: '', title: '', url: '' } })
  },
  editAd: function (e) { var a = this.data.ads[e.currentTarget.dataset.i]; this.setData({ ad: { id: a.id, image: a.image, title: a.title, url: a.url } }) },
  close: function () { this.setData({ ad: null }) },
  adField: function (e) { var s = {}; s['ad.' + e.currentTarget.dataset.k] = e.detail.value; this.setData(s) },
  upAd: function () { var $this = this; S.chooseImage().then(function (url) { if (url) $this.setData({ 'ad.image': url }) }) },
  save: function () {
    var $this = this
    if (!this.data.ad.image) { S.toast('请上传图片'); return }
    S.act('staff.content/adsave', this.data.ad).then(function (d) { if (d) { $this.setData({ ad: null }); $this.loadAds() } })
  },
  moveAd: function (e) {
    var i = e.currentTarget.dataset.i, j = i + parseInt(e.currentTarget.dataset.d), l = this.data.ads.slice(), $this = this
    if (j < 0 || j >= l.length) return
    var t = l[i]; l[i] = l[j]; l[j] = t
    S.act('staff.content/adsort', { ids: l.map(function (x) { return x.id }).join(',') }).then(function (ok) { if (ok) $this.loadAds() })
  },
  delAd: function (e) {
    var a = this.data.ads[e.currentTarget.dataset.i], $this = this
    S.confirm('删掉这张广告图？', '删除').then(function (y) { if (y) S.act('staff.content/adremove', { id: a.id }).then(function (ok) { if (ok) $this.loadAds() }) })
  },
  toggleNotice: function (e) {
    var i = e.currentTarget.dataset.i, it = this.data.list[i], on = e.detail.value, $this = this
    S.act('staff.content/noticetoggle', { id: it.id, on: on ? 1 : 0 }).then(function (ok) { var s = {}; s['list[' + i + '].on'] = ok ? on : !on; $this.setData(s) })
  }
}))
