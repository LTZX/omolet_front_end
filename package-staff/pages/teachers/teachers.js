var S = require('../../utils/staff.js')

Page(S.page({
  data: { list: [], shown: [], keyword: '', loaded: false, statuses: [], note: '', item: null },
  onLoad: function () { this.load() },
  load: function () {
    var $this = this
    return S.load('staff.schedule/teachers').then(function (d) {
      if (!d) return
      $this.setData(d)
      $this.setData({ loaded: true })
      $this.filter()
    })
  },
  // 老师不多，一次拉全，在本地按名字和标签筛
  onSearch: function (e) { this.setData({ keyword: (e.detail.value || '').trim() }); this.filter() },
  filter: function () {
    var k = this.data.keyword.toLowerCase()
    var shown = !k ? this.data.list : this.data.list.filter(function (t) {
      return (t.name + ' ' + t.tags).toLowerCase().indexOf(k) >= 0
    })
    this.setData({ shown: shown })
  },
  add: function () { this.open({ id: 0, name: '', image: '', tags: '', price: 0, status: 1, show_home: 1 }) },
  edit: function (e) {
    var id = e.currentTarget.dataset.id
    var t = this.data.list.filter(function (x) { return x.id == id })[0]
    if (t) this.open(Object.assign({}, t))
  },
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
}))
