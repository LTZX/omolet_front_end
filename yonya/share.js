// 微信分享卡：所有能分享的页面共用。每页发出去的标题、路径、卡面文字都在下面的 PAGES 里，改文案只改这里。
// 页面这样写：
//   shareAs: 'coursedetail',
//   onShareAppMessage: function () { return app.shareCard.send(this) },
//   onShareTimeline: function () { return app.shareCard.timeline(this) }
// wxml 里放 <canvas type="2d" id="sharecv" class="sharecv"></canvas>；util.boot 加载成功后会先把卡画好。
// 卡片发出去就不会再变，所以不写价格、剩几个名额这类会变的。
// 约舞详情的内容由后端 yuewu/detail 给，只用这里的 card() 来画。

var WEEK = ['周日', '周一', '周二', '周三', '周四', '周五', '周六']
// 2027-01-01 → 1/1 周五；认不出来返回空
function day(s) {
  var m = /^(\d{4})-(\d{1,2})-(\d{1,2})/.exec(String(s || ''))
  if (!m) return ''
  return Number(m[2]) + '/' + Number(m[3]) + ' ' + WEEK[new Date(m[1], m[2] - 1, m[3]).getDay()]
}
function join(arr, sep) { return arr.filter(function (x) { return x }).join(sep) }
function teacher(n) { n = String(n || ''); return !n || /老师$/.test(n) ? n : n + '老师' }
function first(list, key) { return (list && list[0] && list[0][key]) || '' }

// 每页返回 {title 聊天里的标题, path 点开去哪, tag 右上角, tone 标签颜色, l1 大字, l2 小字, cover 图, face 图是会员卡卡面}；内容还没加载返回 null
var PAGES = {
  index: function (d) {
    return { title: 'omolet 约教室、上课、约舞', path: '/pages/index/index', tag: '', l1: 'omolet 舞蹈工作室', l2: '约教室 · 上课 · 约舞', cover: first(d.ad, 'image') }
  },
  course: function (d) { return courses(d.list, '/pages/course/course') },
  'course-cal': function (d) { return courses(d.curList, '/pages/course-cal/course-cal') },
  coursedetail: function (d, o) {
    var l = d.list
    if (!l) return null
    // 起止时间一样（00:00-00:00）是长期开放的私教课，日期只是占位
    var any = l.start_hour == l.end_hour && l.start_minute == l.end_minute
    var when = any ? '随时约' : join([day(l.start), l.start_hour + ':' + l.start_minute], ' ')
    return { title: l.name + (l.ended ? '' : any ? ' 随时约' : ' ' + day(l.start).split(' ')[0] + ' 开课'), path: '/pages/coursedetail/coursedetail?id=' + o.id, tag: l.ended ? '已结束' : l.type || '课程', tone: l.ended ? 'e' : '', l1: l.name, l2: join([when, teacher(l.laoshi)], ' · '), cover: l.image }
  },
  sijiaodetail: function (d, o) {
    var t = d.laoshi
    if (!t) return null
    var n = teacher(t.name)
    return { title: '跟' + n + '上私教', path: '/pages/sijiaodetail/sijiaodetail?id=' + o.id, tag: '私教', l1: n, l2: String(t.tags || '').split(/\s*[,，]\s*/).join(' · ') || 'omolet 私教', cover: t.image }
  },
  activity: function (d) {
    return { title: 'omolet 活动和约舞，来跳', path: '/pages/activity/activity', tag: '活动 · 约舞', tone: 'w', l1: '活动和约舞', l2: '找个局一起跳，也能自己发起', cover: first(d.upcoming, 'cover') }
  },
  activitydetail: function (d, o) {
    var l = d.list
    if (!l) return null
    var on = day(l.riqi)
    return { title: l.name + (l.ended || !on ? '' : ' ' + on.split(' ')[0] + '见'), path: '/pages/activitydetail/activitydetail?id=' + o.id, tag: l.ended ? '已结束' : '活动', tone: l.ended ? 'e' : 'w', l1: l.name, l2: join([on, l.shijian], ' '), cover: l.image }
  },
  jslist: function (d, o) {
    if (!d.list) return null
    return { title: '约教室 | ' + (d.store_name || 'omolet'), path: '/pages/jslist/jslist?store_id=' + o.store_id, tag: '约教室', tone: 'g', l1: d.store_name || 'omolet', l2: first(d.list, 'address'), cover: first(d.list, 'image') }
  },
  jsdetail: function (d, o) {
    var l = d.list
    if (!l) return null
    return { title: '约教室 | ' + l.roomname, path: '/pages/jsdetail/jsdetail?store_id=' + o.store_id + '&room_id=' + o.room_id, tag: '约教室', tone: 'g', l1: l.roomname, l2: l.name || 'omolet', cover: (l.imgs && l.imgs[0]) || l.image }
  },
  // 选时段：发出去给教室详情，对方从那里登录再选
  jsyuding: function (d) {
    var l = d.list
    if (!l) return null
    return { title: '约教室 | ' + l.roomname, path: '/pages/jsdetail/jsdetail?store_id=' + l.roomcate + '&room_id=' + l.id, tag: '约教室', tone: 'g', l1: l.roomname, l2: l.name || 'omolet', cover: roomImg(l) }
  },
  ranking: function () {
    return { title: 'omolet 舞蹈社区排行榜', path: '/pages/ranking/ranking', tag: '排行榜', tone: 'y', l1: '舞蹈社区排行榜', l2: '看看谁上课、练习最多', cover: '' }
  },
  // 下面三页是自己的内容，别人点开看不到：「我的」发首页，约舞两页发活动页
  user: function () { return PAGES.index({ ad: getApp().globalData.ad }) },
  'yuewu/create': function () { return PAGES.activity({}) },
  'yuewu/mine': function () { return PAGES.activity({}) },
  card: function () {
    return { title: 'omolet 会员卡', path: '/pages/card/card', tag: '会员卡', tone: 'y', l1: 'omolet 会员卡', l2: '教室卡 · 课程卡', cover: '/images/card1.jpg', face: 1 }
  },
  carddetail: function (d, o) {
    var l = d.list
    if (!l) return null
    var n = l.alias || l.name
    return { title: '会员卡 | ' + n, path: '/pages/carddetail/carddetail?id=' + o.id, tag: l.name || '会员卡', tone: 'y', l1: n, l2: String(l.time || '').replace(/(\d)月/, '$1个月'), cover: l.css, face: 1 }
  },
  article: function (d, o) {
    var l = d.list
    if (!l) return null
    var path = '/pages/article/article?id=' + o.id
    // 9 = 首页「店铺路线」固定指向的那篇，原标题「点击查看…」发出去看不懂
    if (o.id == 9) return { title: 'omolet 怎么走、怎么开门', path: path, tag: '店铺路线', tone: 'g', l1: '线路和开门指南', l2: '来之前看一眼，不会走错', cover: '' }
    return { title: l.title, path: path, tag: '公告', l1: l.title, l2: 'omolet 舞蹈工作室', cover: '' }
  }
}
function courses(list, path) {
  return { title: 'omolet 近期课程，来一起跳', path: path, tag: '课程', l1: 'omolet 近期课程', l2: 'MV课 · 基础课 · 私教', cover: first(list, 'image') }
}
// 选时段的接口只给原图路径：首页拉过门店就用那里的缩略图
function roomImg(l) {
  var img = ''
  ;(getApp().globalData.stores || []).forEach(function (s) { (s.rooms || []).forEach(function (r) { if (r.id == l.id) img = r.image }) })
  return img || (l.img1 ? 'https://manage.omolet.com' + l.img1 : '')
}
function info(page) { return PAGES[page.shareAs](page.data, page.options || {}) }

// 加载成功后先画好放着：转发时微信最多等 3 秒。同一页共用一块画布，一张张画；内容没变不重画
function prepare(page) {
  var s = info(page)
  if (!s) return
  var key = JSON.stringify(s)
  if (page._shareKey === key) return
  page._shareKey = key
  page._sharePath = ''
  page._shareTask = (page._shareTask || new Promise(function (r) { wx.nextTick(r) })).then(function () {
    if (page._shareKey !== key || page.__psGone) return
    return card(page, s).then(function (p) { if (page._shareKey === key) page._sharePath = p }, function () { if (page._shareKey === key) page._shareKey = '' })
  })
}

function send(page) {
  var s = info(page)
  if (!s) {
    // 还没加载出来就转发：路径照样带着参数
    var q = Object.keys(page.options || {}).map(function (k) { return k + '=' + page.options[k] }).join('&')
    return { title: 'omolet 舞蹈工作室', path: '/' + page.route + (q ? '?' + q : '') }
  }
  var make = function () {
    var o = { title: s.title, path: s.path }, img = page._shareKey === JSON.stringify(s) && page._sharePath
    if (img || s.cover) o.imageUrl = img || s.cover
    return o
  }
  prepare(page)
  var o = make()
  // 卡还没画好：微信会等这个 promise（最多 3 秒），到点就用封面图
  if (!page._sharePath && page._shareTask) o.promise = page._shareTask.then(make)
  return o
}

// 朋友圈：缩略图是方的，用原图不用 5:4 的卡；单页模式只能看，不能登录下单
function timeline(page) {
  var s = info(page)
  if (!s) return { title: 'omolet 舞蹈工作室', query: Object.keys(page.options || {}).map(function (k) { return k + '=' + page.options[k] }).join('&') }
  var o = { title: s.title, query: s.path.split('?')[1] || '' }
  if (s.cover) o.imageUrl = s.cover
  return o
}

// ---- 画卡（5:4）：上面图，下面两行字，右上角标签（会员卡卡面右边有图案，标签放左边）。s: {tag, tone, l1, l2, cover, face} ----
var TONE = { w: ['#fbd9c4', '#5a2a12'], y: ['#e9e2f6', '#3f2a73'], r: ['#a83a36', '#ffffff'], g: ['#cfeadb', '#17432b'], e: ['#e3e6e8', '#4d5a62'] }
// 一行字：放不下先缩小，缩到 min 还放不下才截断
function line(ctx, t, bold, size, min, x, y, max) {
  t = String(t || '')
  var set = function () { ctx.font = bold + size + 'px sans-serif' }
  set()
  while (size > min && ctx.measureText(t).width > max) { size -= 2; set() }
  if (ctx.measureText(t).width > max) {
    while (t && ctx.measureText(t + '…').width > max) t = t.slice(0, -1)
    t += '…'
  }
  ctx.fillText(t, x, y)
}
// 大字缩到最小还放不下就分两行：两行差不多长，不拆英文和数字，标点不放行首
function split(ctx, t, max) {
  var best = 0, gap = Infinity
  for (var i = 1; i < t.length; i++) {
    if (/[A-Za-z0-9]/.test(t[i - 1]) && /[A-Za-z0-9]/.test(t[i])) continue
    if (/[，。、！？：；）》」】·~,.!?:;) ]/.test(t[i]) || /[（《「【(]/.test(t[i - 1])) continue
    var a = ctx.measureText(t.slice(0, i)).width, g = Math.abs(a - ctx.measureText(t.slice(i)).width)
    if (a <= max && g < gap) { gap = g; best = i }
  }
  return best ? [t.slice(0, best), t.slice(best)] : [t]
}
function card(page, s) {
  return new Promise(function (ok, no) {
    wx.createSelectorQuery().in(page).select('#sharecv').fields({ node: true }).exec(function (r) {
      var cv = r && r[0] && r[0].node
      if (!cv) { no(new Error('no canvas')); return }
      var W = 750, H = 600
      cv.width = W; cv.height = H
      var ctx = cv.getContext('2d')
      // 大字一行放不下就两行，图区让出一点
      var l1 = String(s.l1 || '')
      ctx.font = 'bold 46px sans-serif'
      var two = ctx.measureText(l1).width > W - 80 ? split(ctx, l1, W - 80) : [l1]
      var B = two.length > 1 ? 330 : 380
      var load = function (src, done) {
        if (!src) { done(null); return }
        var im = cv.createImage()
        im.onload = function () { done(im) }
        im.onerror = function () { done(null) }
        im.src = src
      }
      var paint = function (img, logo) {
        ctx.fillStyle = '#e6f1f6'
        ctx.fillRect(0, 0, W, H)
        if (img) {
          // 竖图（人像、海报）往上取，免得把头切掉
          // 卡面图四角是圆的，放大一点切掉
          var k = Math.max(W / img.width, B / img.height) * (s.face ? 1.08 : 1), w = img.width * k, h = img.height * k
          ctx.drawImage(img, (W - w) / 2, (B - h) * (img.height > img.width ? 0.25 : 0.5), w, h)
        } else if (logo) {
          // 图区正中；大小刚好不碰到右上角的标签
          var z = two.length > 1 ? 190 : 274
          ctx.drawImage(logo, (W - z) / 2, (B - z) / 2, z, z)
        }
        ctx.fillStyle = '#17303c'
        ctx.fillRect(0, B, W, H - B)
        ctx.textAlign = 'left'; ctx.textBaseline = 'middle'
        ctx.fillStyle = '#ffffff'
        if (two.length > 1) {
          line(ctx, two[0], 'bold ', 46, 46, 40, B + 60, W - 80)
          line(ctx, two[1], 'bold ', 46, 46, 40, B + 122, W - 80)
        } else line(ctx, l1, 'bold ', 58, 46, 40, B + 78, W - 80)
        ctx.fillStyle = '#dbe7ed'
        line(ctx, s.l2, '', 42, 32, 40, B + (two.length > 1 ? 206 : 158), W - 80)
        if (s.tag) {
          var c = TONE[s.tone] || ['#36718c', '#ffffff']
          ctx.font = 'bold 38px sans-serif'
          var tw = ctx.measureText(s.tag).width + 52, x = s.face ? 30 : W - 30 - tw, y = 30, h2 = 72, rr = 18
          ctx.fillStyle = c[0]
          ctx.beginPath()
          ctx.moveTo(x + rr, y); ctx.arcTo(x + tw, y, x + tw, y + h2, rr); ctx.arcTo(x + tw, y + h2, x, y + h2, rr)
          ctx.arcTo(x, y + h2, x, y, rr); ctx.arcTo(x, y, x + tw, y, rr); ctx.closePath(); ctx.fill()
          ctx.fillStyle = c[1]
          ctx.fillText(s.tag, x + 26, y + h2 / 2 + 2)
        }
        wx.canvasToTempFilePath({ canvas: cv, fileType: 'jpg', quality: 0.85, success: function (o) { ok(o.tempFilePath) }, fail: no })
      }
      // 没有图或图打不开：放 omolet 的标
      load(s.cover, function (img) {
        if (img) paint(img)
        else load('/images/logo.png', function (logo) { paint(null, logo) })
      })
    })
  })
}

module.exports = { prepare: prepare, send: send, timeline: timeline, card: card }
