var S = require('../../utils/staff.js')

Page(S.page({
  data: { item: null, types: [], seg_note: '' },
  alertOnEdit: true, // 改过没保存，返回前提示（见 S.dirty）
  onLoad: function (o) {
    this.id = o.id || 0
    wx.setNavigationBarTitle({ title: this.id ? '编辑活动' : '新建活动' })
    var $this = this
    S.load('staff.schedule/activity', { id: this.id }).then(function (d) { if (d) { $this.setData(d); $this.labels() } })
  },
  labels: function () { this.setData({ contentText: S.plain(this.data.item.content), tuidingText: S.plain(this.data.item.tuiding) }) },
  onField: function (e) { S.field(this, e) },
  onPick: function (e) { S.pick(this, e) },
  upImg: function () { var $this = this; S.chooseImage().then(function (url) { if (url) $this.setData({ 'item.image': url }) }) },
  clearImg: function () { this.setData({ 'item.image': '' }) },
  rich: function (e) {
    var k = e.currentTarget.dataset.k, $this = this
    S.editRich(e.currentTarget.dataset.t, this.data.item[k], function (html) { var s = {}; s['item.' + k] = html; $this.setData(s); $this.labels() })
  },
  save: function () {
    var it = this.data.item
    if (!it.name) { S.toast('请填活动名'); return }
    S.act('staff.schedule/activitysave', it).then(function (d) { if (d) wx.navigateBack() })
  }
}))
