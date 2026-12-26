// 发起 / 编辑约舞。规则（人数范围、日期范围、内容安全）都在后端 yuewu/save，这里只收集和提示。
const app = getApp()
function pad(n) { return n < 10 ? '0' + n : '' + n }
function ymd(d) { return d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate()) }
var WEEK = ['周日', '周一', '周二', '周三', '周四', '周五', '周六']
var NEED = []
for (var i = 2; i <= 30; i++) NEED.push(i + ' 人（含我）')

Page(app.util.page({
  data: {
    id: 0, title: '', date: '', dateText: '', time_text: '', type: '路演', shenhe: 0, urgent: false,
    needIdx: 3, needRange: NEED, images: [], content: '', contact: '', want: '',
    wantChips: ['副歌 30 秒', '正面全身', '随便一段'],
    types: ['路演', '拍摄', '随舞'],
    shenheList: ['无需审核', '微审', '严审'],
    shenheHint: ['点「加入」就直接进来', '你同意了才进来，对方可以传视频，也可以不传', '对方必须传一段舞蹈视频，你看过同意了才进来'],
    minDate: '', maxDate: '', saving: false, uploading: false
  },
  onLoad: function (o) {
    var now = new Date()
    var max = new Date(now.getTime() + 90 * 86400000)
    this.setData({ minDate: ymd(now), maxDate: ymd(max) })
    if (o.id) {
      this.setData({ id: parseInt(o.id) })
      wx.setNavigationBarTitle({ title: '编辑约舞' })
    }
    if (!wx.getStorageSync('token')) {
      // 登录页登好会 navigateBack 回来，onShow 里再接着加载
      this._needLoad = true
      this.setData({ ps: 'ready' })
      app.util.alert('请先登录', '/pages/login/login')
      return
    }
    // 新发起不用等任何数据；编辑要先读出原来的内容
    if (this.data.id) app.util.boot(this, this.loadForm)
    else this.setData({ ps: 'ready' })
  },
  onShow: function () {
    if (this._needLoad && wx.getStorageSync('token')) {
      this._needLoad = false
      if (this.data.id) app.util.boot(this, this.loadForm)
    }
  },
  loadForm: function () {
    var $this = this
    return app.util.staff('yuewu/form', { id: this.data.id }, { page: this, quiet: true, retry: 1 }).then(function (d) {
      if (!d || d.errno != 0) {
        var e = new Error((d && d.message) || '加载失败，请稍后重试')
        e.errno = d ? d.errno : -1
        throw e
      }
      var f = d.data
      $this.setData({
        title: f.title, time_text: f.time_text, type: f.type, shenhe: f.shenhe, urgent: !!f.urgent,
        needIdx: Math.max(0, Math.min(NEED.length - 1, f.need - 2)), images: f.images || [],
        content: f.content, contact: f.contact, want: f.want || ''
      })
      $this.setDate(f.date)
    })
  },
  setDate: function (v) {
    var p = v.split('-')
    var d = new Date(parseInt(p[0]), parseInt(p[1]) - 1, parseInt(p[2]))
    this.setData({ date: v, dateText: (d.getMonth() + 1) + '月' + d.getDate() + '日 ' + WEEK[d.getDay()] })
  },
  input: function (e) { var o = {}; o[e.currentTarget.dataset.k] = e.detail.value; this.setData(o) },
  pickDate: function (e) { this.setDate(e.detail.value) },
  pickType: function (e) { this.setData({ type: e.currentTarget.dataset.v }) },
  pickShenhe: function (e) { this.setData({ shenhe: parseInt(e.currentTarget.dataset.v) }) },
  addWant: function (e) {
    var t = e.currentTarget.dataset.t, w = String(this.data.want).trim()
    if (w.indexOf(t) >= 0) return
    this.setData({ want: (w ? w + '，' + t : t).slice(0, 60) })
  },
  pickNeed: function (e) { this.setData({ needIdx: parseInt(e.detail.value) }) },
  pickUrgent: function (e) { this.setData({ urgent: e.detail.value }) },
  preview: function (e) { wx.previewImage({ urls: this.data.images, current: this.data.images[e.currentTarget.dataset.i] }) },
  removeImg: function (e) {
    var a = this.data.images.slice()
    a.splice(e.currentTarget.dataset.i, 1)
    this.setData({ images: a })
  },
  addImg: function () {
    var $this = this
    if ($this.data.uploading) return
    wx.chooseMedia({
      count: 6 - $this.data.images.length,
      mediaType: ['image'],
      sizeType: ['compressed'],
      success: function (r) {
        var files = r.tempFiles.map(function (f) { return f.tempFilePath })
        $this.setData({ uploading: true })
        var next = function (i) {
          if (i >= files.length) { $this.setData({ uploading: false }); return }
          $this.upload(files[i], false).then(function (url) {
            if (url) $this.setData({ images: $this.data.images.concat([url]) })
            next(i + 1)
          })
        }
        next(0)
      }
    })
  },
  // 传一张：过期自动重新登录再传一次；没通过检测的提示原因
  upload: function (path, retried) {
    var $this = this
    return new Promise(function (resolve) {
      wx.uploadFile({
        url: app.util.apiurl() + 'yuewu/image',
        filePath: path,
        name: 'image',
        header: app.util.headers(),
        success: function (res) {
          var d = {}
          try { d = JSON.parse(res.data) } catch (e) { d = { errno: -1, message: '上传失败' } }
          if (d.errno == 401 && !retried) {
            app.util.relogin().then(function (ok) { if (ok) $this.upload(path, true).then(resolve); else resolve('') })
            return
          }
          if (d.errno == 0 && d.data && d.data.url) { resolve(d.data.url); return }
          wx.showModal({ title: '这张没传上', content: d.message || '上传失败', showCancel: false })
          resolve('')
        },
        fail: function () { app.util.toast('上传失败，网络不太好'); resolve('') }
      })
    })
  },
  save: function () {
    var $this = this, f = this.data
    if (f.saving || f.uploading) return
    if (!String(f.title).trim()) { app.util.toast('请写标题'); return }
    if (!f.date) { app.util.toast('请选日期'); return }
    $this.setData({ saving: true })
    app.util.staff('yuewu/save', {
      id: f.id, title: f.title, date: f.date, time_text: f.time_text, type: f.type, shenhe: f.shenhe,
      urgent: f.urgent ? 1 : 0, need: f.needIdx + 2, images: JSON.stringify(f.images), content: f.content, contact: f.contact, want: f.shenhe ? f.want : ''
    }).then(function (d) {
      $this.setData({ saving: false })
      if (d && d.errno == 0) {
        app.globalData.yuewuVer = (app.globalData.yuewuVer || 0) + 1
        wx.showToast({ title: d.message || '已发布' })
        var id = (d.data && d.data.id) || f.id
        // 改了时间：回到详情提示转发到群里
        if (d.data && d.data.changed) app.globalData.yuewuTell = { id: id, kind: 'change' }
        setTimeout(function () {
          if (f.id) wx.navigateBack()
          else wx.redirectTo({ url: '/pages/yuewu/detail/detail?id=' + id })
        }, 800)
      } else if (d && d.errno == 401) {
        app.util.alert('请先登录', '/pages/login/login')
      } else if (d && d.errno != -1) {
        wx.showModal({ title: '没有发出去', content: d.message || '请稍后重试', showCancel: false })
      }
    })
  },
  // 分享卡的标题、图、文字在 yonya/share.js
  shareAs: 'yuewu/create',
  onShareAppMessage: function () { return app.shareCard.send(this) }
}))
