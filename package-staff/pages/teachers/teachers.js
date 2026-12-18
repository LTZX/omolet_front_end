var S = require('../../utils/staff.js')

Page({
  data: { list: [], statuses: [], note: '', item: null },
  onLoad: function () { this.load() },
  load: function () {
    var $this = this
    return S.load('staff.schedule/teachers').then(function (d) { if (d) $this.setData(d) })
  },
  add: function () { this.open({ id: 0, name: '', image: '', tags: '', price: 0, status: 1 }) },
  edit: function (e) { this.open(Object.assign({}, this.data.list[e.currentTarget.dataset.i])) },
  open: function (it) { this.setData({ item: it, statusName: S.nameOf(this.data.statuses, it.status) }) },
  close: function () { this.setData({ item: null }) },
  onField: function (e) { S.field(this, e) },
  onPick: function (e) { S.pick(this, e); this.setData({ statusName: S.nameOf(this.data.statuses, this.data.item.status) }) },
  upImg: function () { var $this = this; S.chooseImage().then(function (url) { if (url) $this.setData({ 'item.image': url }) }) },
  clearImg: function () { this.setData({ 'item.image': '' }) },
  save: function () {
    var $this = this
    if (!this.data.item.name) { S.toast('请填名字'); return }
    S.act('staff.schedule/teachersave', this.data.item).then(function (d) { if (d) { $this.setData({ item: null }); $this.load() } })
  }
})
