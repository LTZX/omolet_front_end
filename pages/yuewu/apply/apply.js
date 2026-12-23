// 申请加入 / 补视频 / 换视频共用一页：是哪种由后端 yuewu/applyform 的 mode 说了算（new / more / replace）
const app = getApp()
const media = require('../media.js')
const TITLE = { new: '申请加入', more: '补一段视频', replace: '换视频' }
Page(app.util.page({
  data: { f: null, video: null, busy: '', position: '', note: '', saving: false, ready: false },
  onLoad: function (o) { this.id = o.id; app.util.boot(this, this.load) },
  onShow: function () { if (this._login && wx.getStorageSync('token')) { this._login = false; app.util.boot(this, this.load) } },
  load: function () {
    var $this = this
    return app.util.staff('yuewu/applyform', { id: this.id }, { page: this, quiet: true, retry: 1 }).then(function (d) {
      if (d && d.errno == 0) {
        wx.setNavigationBarTitle({ title: TITLE[d.data.mode] })
        $this.setData({ f: d.data })
        $this.check()
        return
      }
      if (d && d.errno == 401) { $this._login = true; app.util.alert('请先登录', '/pages/login/login') }
      var e = new Error((d && d.message) || '加载失败，请稍后重试')
      e.errno = d ? d.errno : -1
      e.fatal = e.errno == 2
      throw e
    })
  },
  check: function () { this.setData({ ready: !this.data.busy && (!!this.data.video || !this.data.f.must) }) },
  input: function (e) { var o = {}; o[e.currentTarget.dataset.k] = e.detail.value; this.setData(o) },
  pick: function (e) {
    var $this = this, f = this.data.f
    if (this.data.busy) return
    media.pickAndSend(e.currentTarget.dataset.s, f.max_sec, f.max_mb, function (t) { $this.setData({ busy: t, ready: false }) }).then(function (v) {
      $this.setData(v ? { busy: '', video: v } : { busy: '' })
      $this.check()
    }, function (err) {
      $this.setData({ busy: '' })
      $this.check()
      wx.showModal({ title: '视频没传上', content: err.message || '请再试一次', showCancel: false })
    })
  },
  clear: function () { this.setData({ video: null }); this.check() },
  play: function () { media.preview([this.data.video]) },
  playOld: function (e) { media.preview(this.data.f.old, e.currentTarget.dataset.i) },
  save: function () {
    var $this = this, d = this.data, f = d.f
    if (d.saving) return
    if (d.busy) { app.util.toast('视频还在传，等一下'); return }
    if (!d.ready) { app.util.toast('先传一段舞蹈视频'); return }
    this.setData({ saving: true })
    var vid = d.video ? d.video.id : 0
    var t = f.mode == 'new' ? app.util.staff('yuewu/join', { v: 2, id: f.id, video_id: vid, position: d.position, note: d.note })
      : app.util.staff('yuewu/setvideo', { id: f.id, video_id: vid })
    t.then(function (r) {
      $this.setData({ saving: false })
      if (r && r.errno == 0) {
        app.globalData.yuewuVer = (app.globalData.yuewuVer || 0) + 1
        wx.showToast({ title: r.message || '已提交', icon: 'none' })
        setTimeout(function () {
          if (getCurrentPages().length > 1) wx.navigateBack()
          else wx.redirectTo({ url: '/pages/yuewu/detail/detail?id=' + f.id })
        }, 900)
      } else if (r && r.errno == 401) {
        app.util.alert('请先登录', '/pages/login/login')
      } else if (r && r.errno != -1) {
        wx.showModal({ title: '没有提交成功', content: r.message || '请稍后重试', showCancel: false })
      }
    })
  }
}))
