// 约舞详情：显示什么、按钮是什么全由 yuewu/detail 给，这里只照着做。
const app = getApp()
Page(app.util.page({
  data: { d: null, err: '' },
  onLoad: function (o) { this.id = o.id; app.util.boot(this, this.load) },
  onShow: function () { if (this.data.d && this._ver !== (app.globalData.yuewuVer || 0)) app.util.boot(this, this.load, { soft: true }) },
  onPullDownRefresh: function () { app.util.boot(this, this.load, { soft: true }).then(function () { wx.stopPullDownRefresh() }) },
  load: function () {
    var $this = this
    $this._ver = app.globalData.yuewuVer || 0
    // 用 util.staff：登录凭证过期会先悄悄重新登录，发起人不会被当成路人
    // 没注册过的人（比如从分享点进来）重新登录不了，就不带身份按路人看
    var id = this.id
    var opt = { page: this, quiet: true, retry: 1 }
    return app.util.staff('yuewu/detail', { id: id }, opt).then(function (d) {
      if (d && d.errno == 401) return app.util.json('yuewu/detail', { id: id }, opt).then(function (res) { return res.data })
      return d
    }).then(function (d) {
      d = d || {}
      if (d.errno == 0) { $this.setData({ d: d.data, err: '' }); return }
      var e = new Error(d.message || '加载失败，请稍后重试')
      e.errno = d.errno
      // 不存在 / 已下架之类：重试也没用
      e.fatal = d.errno != -1
      throw e
    })
  },
  preview: function (e) { wx.previewImage({ urls: this.data.d.images, current: this.data.d.images[e.currentTarget.dataset.i] }) },
  copyContact: function () { wx.setClipboardData({ data: this.data.d.contact }) },
  // 要登录的操作：没有凭证先去登录
  need: function () {
    if (wx.getStorageSync('token')) return true
    app.util.alert('请先登录', '/pages/login/login')
    return false
  },
  call: function (url, data) {
    var $this = this
    wx.showLoading({ title: '处理中', mask: true })
    return app.util.staff(url, data).then(function (d) {
      wx.hideLoading()
      if (d && d.errno == 0) {
        app.globalData.yuewuVer = (app.globalData.yuewuVer || 0) + 1
        wx.showToast({ title: d.message || '已完成', icon: 'none' })
        $this.load()
        return true
      }
      if (d && d.errno == 401) { app.util.alert('请先登录', '/pages/login/login'); return false }
      if (d && d.errno != -1) wx.showModal({ title: '没有成功', content: d.message || '请稍后重试', showCancel: false })
      return false
    })
  },
  act: function (e) {
    var a = e.currentTarget.dataset.a, $this = this, d = this.data.d
    if (!a) return
    if (!this.need()) return
    if (a == 'join') {
      if (d.need_note) {
        wx.showModal({
          title: '申请留言', editable: true, placeholderText: d.note_hint, confirmText: '申请', confirmColor: '#36718c',
          success: function (r) {
            if (!r.confirm) return
            if (r.content === undefined) { app.util.toast('微信版本太旧，请升级'); return }
            if (!String(r.content).trim()) { app.util.toast('写一句留言再申请'); return }
            $this.call('yuewu/join', { id: d.id, note: r.content })
          }
        })
      } else {
        this.call('yuewu/join', { id: d.id })
      }
    } else if (a == 'quit') {
      this.confirm('确定退出这个约舞？', '退出', function () { $this.call('yuewu/quit', { id: d.id }) })
    } else if (a == 'cancel') {
      this.confirm('取消后别人就看不到也加入不了了，确定取消？', '取消约舞', function () { $this.call('yuewu/cancel', { id: d.id }) })
    } else if (a == 'edit') {
      wx.navigateTo({ url: '/pages/yuewu/create/create?id=' + d.id })
    }
  },
  review: function (e) {
    var ds = e.currentTarget.dataset, $this = this
    if (ds.op == 'reject') {
      this.confirm('拒绝「' + ds.name + '」的申请？', '拒绝', function () { $this.call('yuewu/review', { id: $this.data.d.id, member_id: ds.mid, op: 'reject' }) })
    } else {
      this.call('yuewu/review', { id: this.data.d.id, member_id: ds.mid, op: 'approve' })
    }
  },
  removeMember: function (e) {
    var ds = e.currentTarget.dataset, $this = this
    if (!ds.can) return
    this.confirm('把「' + ds.name + '」移出这个约舞？', '移出', function () { $this.call('yuewu/review', { id: $this.data.d.id, member_id: ds.mid, op: 'remove' }) })
  },
  confirm: function (content, ok, fn) {
    wx.showModal({ title: '确认', content: content, confirmText: ok, confirmColor: '#36718c', success: function (r) { if (r.confirm) fn() } })
  },
  onShareAppMessage: function () {
    var d = this.data.d || {}
    return app.share(d.share_title || '一起来约舞', '/pages/yuewu/detail/detail?id=' + this.id, (d.images && d.images[0]) || '')
  }
}))
