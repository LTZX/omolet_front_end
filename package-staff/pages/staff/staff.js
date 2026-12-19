var S = require('../../utils/staff.js')

Page(S.page({
  data: { groups: [], note: '' },
  onLoad: function () { this.load() },
  onShow: function () { if (this.data.groups.length && S.takeDirty()) this.load() },
  load: function () {
    var $this = this
    return S.load('staff.users/staff').then(function (d) { if (d) $this.setData(d) })
  },
  go: S.go
}))
