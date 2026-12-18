var S = require('../../utils/staff.js')

// 网页后台（ueditor）写的、小程序编辑器装不下的排版：表格、font 标签、内嵌视频、字体样式等
// 链接（编辑器保存会丢 href）、section（公众号排版）、字号也算
var COMPLEX = /<(table|font|iframe|video|section)\b|<a\s|style\s*=\s*["'][^"']*(font-family|font-size|display\s*:\s*table|border-collapse)/i

Page({
  data: { complex: false },
  alertOnEdit: true,
  // 真的改了内容才开「返回前提示」
  touch: function () { this.changed = true; S.dirty(this) },
  onLoad: function (o) {
    if (o.title) wx.setNavigationBarTitle({ title: decodeURIComponent(o.title) })
    var $this = this
    this.html = ''
    this.changed = false
    var ch = this.getOpenerEventChannel && this.getOpenerEventChannel()
    if (ch && ch.on) ch.on('init', function (d) {
      $this.html = d.html || ''
      $this.setData({ complex: COMPLEX.test($this.html) })
      $this.fill()
    })
  },
  onEditorReady: function () {
    if (this.ctx) return
    var $this = this
    wx.createSelectorQuery().select('#ed').context(function (r) { $this.ctx = r.context; $this.fill() }).exec()
  },
  fill: function () {
    if (!this.ctx || !this.html || this.filled) return
    var $this = this
    this.filled = true
    this.filling = true
    this.ctx.setContents({ html: this.html, complete: function () { setTimeout(function () { $this.filling = false }, 300) } })
  },
  // 用户真的动过内容才算改过（填入原内容时触发的 input 不算）
  onInput: function () { if (!this.filling) this.touch() },
  fmt: function (e) { if (this.ctx) { this.touch(); this.ctx.format(e.currentTarget.dataset.name, e.currentTarget.dataset.value) } },
  undo: function () { if (this.ctx) this.ctx.undo() },
  image: function () {
    var $this = this
    S.chooseImage().then(function (url) { if (url && $this.ctx) { $this.touch(); $this.ctx.insertImage({ src: url, width: '100%' }) } })
  },
  back: function () { wx.navigateBack() },
  save: function () {
    if (!this.ctx) return
    var ch = this.getOpenerEventChannel(), $this = this
    // 没改动：原样返回，不经编辑器重新生成 HTML
    if (!this.changed) {
      ch.emit('done', { html: this.html })
      wx.navigateBack()
      return
    }
    var run = function () {
      $this.ctx.getContents({
        success: function (r) {
          var html = r.text && r.text.replace(/\s/g, '') ? r.html : ''
          if (!html && r.html && r.html.indexOf('<img') >= 0) html = r.html
          ch.emit('done', { html: html })
          wx.navigateBack()
        }
      })
    }
    if (!this.data.complex) { run(); return }
    S.confirm('这段内容含小程序编辑器不支持的排版（表格/字体等），保存后这些排版会丢失。确定还要保存？', '仍然保存').then(function (y) { if (y) run() })
  }
})
