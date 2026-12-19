var S = require('../../utils/staff.js')

Page(S.page({
  data: { item: null, images: [], types: [], laoshi: [], stores: [], rooms: [] },
  alertOnEdit: true, // 改过没保存，返回前提示（见 S.dirty）
  onLoad: function (o) {
    this.id = o.id || 0
    wx.setNavigationBarTitle({ title: this.id ? '编辑课程' : '新建课程' })
    this.load()
  },
  load: function () {
    var $this = this
    return S.load('staff.schedule/course', { id: this.id }).then(function (d) { if (d) { $this.setData(d); $this.labels() } })
  },
  labels: function () {
    var it = this.data.item
    this.setData({
      storeName: S.nameOf(this.data.stores, it.store_id), roomName: S.nameOf(this.data.rooms, it.room_id),
      contentText: S.plain(it.content), tuidingText: S.plain(it.tuiding)
    })
  },
  onField: function (e) { S.field(this, e) },
  onPick: function (e) { S.pick(this, e); this.labels() },
  upImg: function (e) {
    var k = e.currentTarget.dataset.k, $this = this
    S.chooseImage().then(function (url) { if (url) { var s = {}; s['item.' + k] = url; $this.setData(s) } })
  },
  clearImg: function (e) { var s = {}; s['item.' + e.currentTarget.dataset.k] = ''; this.setData(s) },
  rich: function (e) {
    var k = e.currentTarget.dataset.k, $this = this
    S.editRich(e.currentTarget.dataset.t, this.data.item[k], function (html) { var s = {}; s['item.' + k] = html; $this.setData(s); $this.labels() })
  },
  addGallery: function () {
    var $this = this
    S.chooseImage().then(function (url) {
      if (url) S.act('staff.schedule/imageadd', { kcid: $this.id, url: url }).then(function (d) { if (d) $this.setData({ images: $this.data.images.concat([{ id: d.id, url: d.url }]) }) })
    })
  },
  delGallery: function (e) {
    var id = e.currentTarget.dataset.id, $this = this
    S.confirm('删掉这张图？', '删除').then(function (y) {
      if (y) S.act('staff.schedule/imageremove', { id: id }).then(function (ok) {
        if (ok) $this.setData({ images: $this.data.images.filter(function (x) { return x.id != id }) })
      })
    })
  },
  save: function () {
    var $this = this, it = this.data.item
    if (!it.name) { S.toast('请填课程名'); return }
    S.act('staff.schedule/coursesave', it).then(function (d) {
      if (!d) return
      if (!$this.id && d.id) { $this.id = d.id; wx.setNavigationBarTitle({ title: '编辑课程' }); $this.load() }
      else wx.navigateBack()
    })
  }
}))
