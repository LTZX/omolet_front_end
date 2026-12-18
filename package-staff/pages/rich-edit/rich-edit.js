var S = require('../../utils/staff.js')

Page({
  data: {},
  onLoad: function (o) {
    if (o.title) wx.setNavigationBarTitle({ title: decodeURIComponent(o.title) })
    var $this = this
    this.html = ''
    var ch = this.getOpenerEventChannel && this.getOpenerEventChannel()
    if (ch && ch.on) ch.on('init', function (d) { $this.html = d.html || ''; $this.fill() })
  },
  onEditorReady: function () {
    if (this.ctx) return
    var $this = this
    wx.createSelectorQuery().select('#ed').context(function (r) { $this.ctx = r.context; $this.fill() }).exec()
  },
  fill: function () { if (this.ctx && this.html) this.ctx.setContents({ html: this.html }) },
  fmt: function (e) { if (this.ctx) this.ctx.format(e.currentTarget.dataset.name, e.currentTarget.dataset.value) },
  undo: function () { if (this.ctx) this.ctx.undo() },
  image: function () {
    var $this = this
    S.chooseImage().then(function (url) { if (url && $this.ctx) $this.ctx.insertImage({ src: url, width: '100%' }) })
  },
  back: function () { wx.navigateBack() },
  save: function () {
    if (!this.ctx) return
    var ch = this.getOpenerEventChannel()
    this.ctx.getContents({
      success: function (r) {
        var html = r.text && r.text.replace(/\s/g, '') ? r.html : ''
        if (!html && r.html && r.html.indexOf('<img') >= 0) html = r.html
        ch.emit('done', { html: html })
        wx.navigateBack()
      }
    })
  }
})
