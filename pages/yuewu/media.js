// 约舞共用：选视频（自动压缩、太长去剪）、上传、画微信分享卡。
const app = getApp()

function p(fn, o) { return new Promise(function (ok, no) { fn(Object.assign({}, o, { success: ok, fail: no })) }) }
function cancelled(e) { return /cancel/.test((e && e.errMsg) || '') }

// 选一段视频。source: camera / album。返回 {path, cover, sec}；取消返回 null；不行 reject(Error)
function pick(source, maxSec) {
  return p(wx.chooseMedia, { count: 1, mediaType: ['video'], sourceType: [source], maxDuration: maxSec, sizeType: ['compressed'], camera: 'back' }).then(function (r) {
    var f = r.tempFiles[0]
    var v = { path: f.tempFilePath, cover: f.thumbTempFilePath, sec: f.duration || 0, size: f.size || 0 }
    if (v.sec <= maxSec + 1) return v
    // 微信只限制拍摄时长，相册里选的可以很长：打开微信自带的剪辑
    if (!wx.openVideoEditor) throw new Error('视频最长 ' + maxSec + ' 秒，剪短一点再选')
    return p(wx.showModal, { title: '视频太长了', content: '最长 ' + maxSec + ' 秒，剪一段最能看出水平的吧', confirmText: '去剪', confirmColor: '#36718c' }).then(function (m) {
      if (!m.confirm) return null
      return p(wx.openVideoEditor, { filePath: v.path, minDuration: 3, maxDuration: maxSec }).then(function (e) {
        return { path: e.tempFilePath, cover: e.tempThumbPath || v.cover, sec: Math.round(e.duration / 1000), size: e.size || 0 }
      })
    })
  }).catch(function (e) {
    if (cancelled(e)) return null
    throw e.errMsg ? new Error('没有选上，请检查相册和相机权限') : e
  })
}

// 压到 1000 kbps 左右（30 秒约 4 MB）：服务器带宽小，不压看不动。压不了（电脑版等）就用原来的
function compress(v) {
  if (!wx.compressVideo || !wx.getVideoInfo) return Promise.resolve(v)
  return p(wx.getVideoInfo, { src: v.path }).then(function (i) {
    if (i.bitrate && i.bitrate <= 1300) return v
    var side = Math.min(i.width || 720, i.height || 720)
    return p(wx.compressVideo, { src: v.path, bitrate: 1000, fps: Math.min(30, Math.round(i.fps) || 30), resolution: side > 720 ? Math.round(72000 / side) / 100 : 1 }).then(function (c) {
      // compressVideo 的 size 单位是 kB
      var size = (c.size || 0) * 1024
      return v.size && size && size >= v.size ? v : Object.assign({}, v, { path: c.tempFilePath, size: size })
    })
  }).catch(function () { return v })
}

// 传一个文件：凭证过期自动重新登录再传一次。返回接口的 data，失败 reject(Error)
function upload(url, path, name, form, onProgress, retried) {
  return new Promise(function (ok, no) {
    var t = wx.uploadFile({
      url: app.util.apiurl() + url, filePath: path, name: name, formData: form || {}, header: app.util.headers(), timeout: 300000,
      success: function (res) {
        var d = {}
        try { d = JSON.parse(res.data) } catch (e) { d = { errno: -1 } }
        if (d.errno == 401 && !retried) {
          app.util.relogin().then(function (y) {
            if (y) upload(url, path, name, form, onProgress, true).then(ok, no)
            else no(new Error('请重新登录'))
          })
          return
        }
        if (d.errno == 0 && d.data) ok(d.data)
        else no(new Error(d.message || '没有传上，请再试一次'))
      },
      fail: function () { no(new Error('没有传上，网络不太好')) }
    })
    if (onProgress && t && t.onProgressUpdate) t.onProgressUpdate(function (r) { onProgress(r.progress) })
  })
}

// 选 → 压缩 → 传封面 → 传视频。say(文字) 用来显示进度。返回 {id, url, cover, dur, mb}，取消返回 null
function pickAndSend(source, maxSec, maxMb, say) {
  return pick(source, maxSec).then(function (v) {
    if (!v) return null
    say('正在压缩…')
    return compress(v).then(function (v) {
      if (v.size > maxMb * 1048576) throw new Error('视频太大了，剪短一点再传')
      if (!v.cover) throw new Error('读不出这段视频的画面，换一段试试')
      say('正在上传…')
      return upload('yuewu/cover', v.cover, 'image').then(function (c) {
        return upload('yuewu/video', v.path, 'video', { cover: c.url, duration: Math.round(v.sec) }, function (n) { say('正在上传 ' + n + '%') })
      }).then(function (d) {
        d.mb = v.size ? Math.max(0.1, Math.round(v.size / 104857.6) / 10) : 0
        // 自己预览用手机里这份，不用再下载
        d.local = v.path
        d.localCover = v.cover
        return d
      })
    })
  })
}

function preview(list, i) {
  wx.previewMedia({ current: i || 0, showmenu: false, sources: list.map(function (v) { return { url: v.local || v.url, type: 'video', poster: v.localCover || v.cover } }) })
}

// ---- 微信分享卡（5:4）。s 是 yuewu/detail 给的 shares 里的一项 ----
var TONE = { w: ['#fbd9c4', '#5a2a12'], y: ['#e9e2f6', '#3f2a73'], r: ['#a83a36', '#ffffff'], g: ['#cfeadb', '#17432b'] }
function fit(ctx, t, max) {
  t = String(t || '')
  if (ctx.measureText(t).width <= max) return t
  while (t && ctx.measureText(t + '…').width > max) t = t.slice(0, -1)
  return t + '…'
}
function card(page, s) {
  return new Promise(function (ok, no) {
    wx.createSelectorQuery().in(page).select('#sharecv').fields({ node: true }).exec(function (r) {
      var cv = r && r[0] && r[0].node
      if (!cv) { no(new Error('no canvas')); return }
      var W = 750, H = 600, B = 350
      cv.width = W; cv.height = H
      var ctx = cv.getContext('2d')
      var paint = function (img) {
        ctx.fillStyle = '#cfe2ec'
        ctx.fillRect(0, 0, W, H)
        if (img) {
          var k = Math.max(W / img.width, B / img.height), w = img.width * k, h = img.height * k
          ctx.drawImage(img, (W - w) / 2, (B - h) / 2, w, h)
        } else {
          ctx.fillStyle = '#8bb4c8'; ctx.font = '150px sans-serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'
          ctx.fillText('♫', W / 2, B / 2)
        }
        ctx.fillStyle = '#17303c'
        ctx.fillRect(0, B, W, H - B)
        ctx.textAlign = 'left'; ctx.textBaseline = 'middle'
        ctx.fillStyle = '#ffffff'; ctx.font = 'bold 58px sans-serif'
        ctx.fillText(fit(ctx, s.l1, W - 80), 40, B + 90)
        ctx.fillStyle = '#dbe7ed'; ctx.font = '42px sans-serif'
        ctx.fillText(fit(ctx, s.l2, W - 80), 40, B + 172)
        // 状态标签放右上角
        var c = TONE[s.tone] || ['#e3f0f6', '#28566b']
        ctx.font = 'bold 38px sans-serif'
        var tw = ctx.measureText(s.tag).width + 52, x = W - 30 - tw, y = 30, h2 = 72, rr = 18
        ctx.fillStyle = c[0]
        ctx.beginPath()
        ctx.moveTo(x + rr, y); ctx.arcTo(x + tw, y, x + tw, y + h2, rr); ctx.arcTo(x + tw, y + h2, x, y + h2, rr)
        ctx.arcTo(x, y + h2, x, y, rr); ctx.arcTo(x, y, x + tw, y, rr); ctx.closePath(); ctx.fill()
        ctx.fillStyle = c[1]
        ctx.fillText(s.tag, x + 26, y + h2 / 2 + 2)
        wx.canvasToTempFilePath({ canvas: cv, fileType: 'jpg', quality: 0.85, success: function (o) { ok(o.tempFilePath) }, fail: no })
      }
      if (!s.cover) { paint(null); return }
      var im = cv.createImage()
      im.onload = function () { paint(im) }
      im.onerror = function () { paint(null) }
      im.src = s.cover
    })
  })
}

module.exports = { pickAndSend: pickAndSend, preview: preview, card: card }
