// 登录（照猫匿）：一进来先静默登录。老用户直接登好返回；只有新用户、或昵称还是「微信用户」的才填一屏头像昵称。
// 手机号、生日这些不在登录时问，以后在「我的 → 设置」里填。
const app = getApp()
Page({
  data: { phase: 'loading', avatar: '', nickname: '', submitting: false, uploading: false },
  onLoad: function () { this.start() },
  start: function () {
    var $this = this
    if ($this._logging) return
    $this._logging = true
    $this.setData({ phase: 'loading' })
    var fail = function () { $this._logging = false; $this.setData({ phase: 'error' }) }
    wx.login({
      success: function (r) {
        if (!r.code) { fail(); return }
        app.util.json('user/openid', { code: r.code }).then(function (res) {
          $this._logging = false
          var d = res.data || {}
          if (d.errno != 0 || !d.data || !d.data.openid) {
            if (d.errno != -1) app.util.toast(d.message)
            $this.setData({ phase: 'error' })
            return
          }
          wx.removeStorageSync('sessionid')
          wx.setStorageSync('openid', d.data.openid)
          wx.setStorageSync('token', d.data.token || '')
          wx.setStorageSync('sessionid', res.header && res.header['Set-Cookie'])
          if (!d.data.need_profile) { $this.done(); return }
          $this.setData({ phase: 'profile', avatar: d.data.avatar || '', nickname: d.data.nickname || '' })
        })
      },
      fail: fail
    })
  },
  onChooseAvatar: function (e) {
    var $this = this
    var path = e.detail.avatarUrl
    if (!path) return
    $this.setData({ avatar: path, uploading: true })
    wx.uploadFile({
      url: app.util.apiurl() + 'upload/avatar?openid=' + encodeURIComponent(wx.getStorageSync('openid')),
      filePath: path,
      name: 'image',
      header: app.util.headers(),
      success: function (res) {
        var d = {}
        try { d = JSON.parse(res.data) } catch (err) {}
        if (d.errno == 0 && d.data && d.data.path) {
          $this.setData({ avatar: d.data.path })
        } else {
          app.util.toast(d.message || '头像上传失败，再点一次试试')
        }
      },
      fail: function () { app.util.toast('头像上传失败，再点一次试试') },
      complete: function () { $this.setData({ uploading: false }) }
    })
  },
  onNick: function (e) { this.setData({ nickname: e.detail.value }) },
  submit: function () {
    var $this = this
    var nick = String($this.data.nickname || '').trim()
    if (!nick || nick == '微信用户') { app.util.toast('请填一个昵称，不能用「微信用户」'); return }
    $this.setData({ submitting: true })
    app.util.json('user/profile', { nickname: nick }).then(function (res) {
      $this.setData({ submitting: false })
      var d = res.data || {}
      if (d.errno == 0) { $this.done(); return }
      if (d.errno == 401) { $this.start(); return }
      app.util.fail(res)
    })
  },
  // 回到要求登录的那一页；直接打开登录页的回「我的」
  done: function () {
    var pages = getCurrentPages()
    if (pages.length > 1) wx.navigateBack({ delta: 1 })
    else wx.reLaunch({ url: '/pages/user/user' })
  }
})
