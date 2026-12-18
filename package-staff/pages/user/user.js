var S = require('../../utils/staff.js')

Page({
  data: { d: null },
  onLoad: function (o) { this.id = o.id; this.load() },
  onShow: function () { if (this.data.d && S.takeDirty()) this.load() },
  load: function () {
    var $this = this
    return S.load('staff.users/detail', { id: this.id }).then(function (d) { if (d) $this.setData({ d: d }) })
  },
  go: S.go,
  call: function () { wx.makePhoneCall({ phoneNumber: this.data.d.mobile }) },
  proxy: function () { wx.navigateTo({ url: '/package-staff/pages/proxy/proxy?uid=' + this.data.d.id + '&name=' + encodeURIComponent(this.data.d.nickname) }) },
  setLevel: function (e) {
    var o = this.data.d.level_options[e.detail.value], $this = this
    S.confirm('把「' + this.data.d.nickname + '」设为' + o.name + '？', '确定').then(function (y) {
      if (y) S.act('staff.users/setlevel', { id: $this.id, level: o.value }).then(function (ok) { if (ok) $this.load() })
    })
  },
  blacklist: function () {
    var $this = this, d = this.data.d
    if (d.blacklist) {
      S.confirm('解除「' + d.nickname + '」的拉黑？', '解除').then(function (y) {
        if (y) S.act('staff.users/blacklist', { id: $this.id, on: 0 }).then(function (ok) { if (ok) $this.load() })
      })
      return
    }
    wx.showModal({
      title: '拉黑原因', editable: true, placeholderText: '必填，比如：多次爽约', confirmText: '拉黑', confirmColor: '#c9534f',
      success: function (r) {
        if (!r.confirm) return
        if (!r.content) { S.toast('请写原因'); return }
        S.act('staff.users/blacklist', { id: $this.id, on: 1, reason: r.content }).then(function (ok) { if (ok) $this.load() })
      }
    })
  }
})
