var S = require('../../utils/staff.js')

Page(S.page({
  data: { item: null },
  alertOnEdit: true, // 改过没保存，返回前提示（见 S.dirty）
  onLoad: function (o) {
    this.id = o.id || 0
    wx.setNavigationBarTitle({ title: this.id ? '编辑门店' : '新建门店' })
    var $this = this
    S.load('staff.venue/store', { id: this.id }).then(function (d) { if (d) { $this.setData(d); $this.labels() } })
  },
  labels: function () { this.setData({ introText: S.plain(this.data.item.intro), attentionText: S.plain(this.data.item.attention) }) },
  onField: function (e) { S.field(this, e) },
  upImg: function () { var $this = this; S.chooseImage().then(function (url) { if (url) $this.setData({ 'item.image': url }) }) },
  clearImg: function () { this.setData({ 'item.image': '' }) },
  rich: function (e) {
    var k = e.currentTarget.dataset.k, $this = this
    S.editRich(e.currentTarget.dataset.t, this.data.item[k], function (html) { var s = {}; s['item.' + k] = html; $this.setData(s); $this.labels() })
  },
  save: function () {
    var it = this.data.item
    if (!it.name || !it.address) { S.toast('请填门店名和地址'); return }
    S.act('staff.venue/storesave', it).then(function (d) { if (d) wx.navigateBack() })
  }
}))
