var S = require('../../utils/staff.js')

Page(S.page({
  data: { item: null, stores: [], types: [], locks: [] },
  alertOnEdit: true, // 改过没保存，返回前提示（见 S.dirty）
  onLoad: function (o) {
    this.id = o.id || 0
    wx.setNavigationBarTitle({ title: this.id ? '编辑教室' : '新建教室' })
    var $this = this
    S.load('staff.venue/room', { id: this.id }).then(function (d) {
      if (!d) return
      d.item.lock_pwd = String(d.item.lock_pwd)
      if (d.item.id) d.item.lock_pwd = ''
      $this.setData(d); $this.labels()
    })
  },
  labels: function () {
    var it = this.data.item
    this.setData({ storeName: S.nameOf(this.data.stores, it.roomcate), typeName: S.nameOf(this.data.types, it.type), lockName: S.nameOf(this.data.locks, it.lock_id) || '暂不绑定' })
  },
  onField: function (e) { S.field(this, e) },
  onPick: function (e) { S.pick(this, e); this.labels() },
  upImg: function () { var $this = this; S.chooseImage().then(function (url) { if (url) $this.setData({ 'item.image': url }) }) },
  clearImg: function () { this.setData({ 'item.image': '' }) },
  addPhoto: function () { var $this = this; S.chooseImage().then(function (url) { if (url) $this.setData({ 'item.photos': $this.data.item.photos.concat([url]) }) }) },
  delPhoto: function (e) { var p = this.data.item.photos.slice(); p.splice(e.currentTarget.dataset.i, 1); this.setData({ 'item.photos': p }) },
  save: function () {
    var it = Object.assign({}, this.data.item)
    if (!it.roomname) { S.toast('请填教室名'); return }
    it.photos = it.photos.join(',')
    S.act('staff.venue/roomsave', it).then(function (d) { if (d) wx.navigateBack() })
  }
}))
