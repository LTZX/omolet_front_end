var S = require('../../utils/staff.js')

Page(S.page({
  data: { item: null, cates: [], cateOpts: [], units: [], css: [], cur: 0 },
  alertOnEdit: true, // 改过没保存，返回前提示（见 S.dirty）
  onLoad: function (o) {
    this.id = o.id || 0
    wx.setNavigationBarTitle({ title: this.id ? '编辑卡种' : '新建卡种' })
    var $this = this
    S.load('staff.cards/type', { id: this.id }).then(function (d) {
      if (!d) return
      d.cateOpts = d.cates.map(function (c) { return { value: c.id, name: c.name } })
      $this.setData(d); $this.labels()
    })
  },
  labels: function () {
    var it = this.data.item
    this.setData({ cateName: S.nameOf(this.data.cateOpts, it.cateid), unitName: S.nameOf(this.data.units, it.unit), contentText: S.plain(it.content), cur: it.css })
  },
  onField: function (e) { S.field(this, e) },
  onPick: function (e) { S.pick(this, e); this.labels() },
  setCss: function (e) { this.setData({ 'item.css': e.currentTarget.dataset.v, cur: e.currentTarget.dataset.v }) },
  noImg: function (e) { var s = {}; s['css[' + e.currentTarget.dataset.i + '].noimg'] = true; this.setData(s) },
  rich: function () { var $this = this; S.editRich('卡种说明', this.data.item.content, function (html) { $this.setData({ 'item.content': html }); $this.labels() }) },
  save: function () {
    var it = this.data.item
    if (!it.alias) { S.toast('请填卡名'); return }
    S.act('staff.cards/typesave', it).then(function (d) { if (d) wx.navigateBack() })
  }
}))
