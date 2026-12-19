var S = require('../../utils/staff.js')

Page(S.page({
  data: { item: null },
  alertOnEdit: true, // 改过没保存，返回前提示（见 S.dirty）
  onLoad: function (o) {
    this.id = o.id || 0
    wx.setNavigationBarTitle({ title: this.id ? '编辑公告' : '发公告' })
    var $this = this
    S.load('staff.content/notice', { id: this.id }).then(function (d) { if (d) { $this.setData(d); $this.setData({ contentText: S.plain(d.item.content) }) } })
  },
  onField: function (e) { S.field(this, e) },
  rich: function () { var $this = this; S.editRich('公告内容', this.data.item.content, function (html) { $this.setData({ 'item.content': html, contentText: S.plain(html) }) }) },
  save: function () {
    if (!this.data.item.title) { S.toast('请填标题'); return }
    S.act('staff.content/noticesave', this.data.item).then(function (d) { if (d) wx.navigateBack() })
  }
}))
