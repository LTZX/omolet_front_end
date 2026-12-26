//app.js
App({
  onLaunch: function () {
    //调用API从本地缓存中获取数据
    var phone = wx.getSystemInfoSync()
    // 部分安卓 / 电脑版微信没有 safeArea
    this.globalData.tabBar.bottom = phone.safeArea ? phone.screenHeight-phone.safeArea.bottom : 0;
    var viewType = wx.getStorageSync('viewType')
    if(viewType == 1) { 
      this.globalData.tabBar.list[1].pagePath = "/pages/course-cal/course-cal"
    } 
  },
  getDay(date) {
    var day = {"0":"星期天",
    "1":"星期一",
    "2":"星期二",
    "3":"星期三",
    "4":"星期四",
    "5":"星期五",
    "6":"星期六"};
    // 按本地日期算（"YYYY-MM-DD" 直接 new Date 会按 UTC 解析，西半球会差一天）
    return day[this.parseTime(date.substring(0, 10)).getDay()];
  },
  // Assuming the input minute %10 == 0
  // start: [Date]
  // return: stare - 10min
  minusTenMin(start){
    if(start.getMinutes() == 0) {
      start.setHours(start.getHours() - 1);
      start.setMinutes(50);
    } else {
      start.setMinutes(start.getMinutes() - 10);
    }
    return start
  },
  // Take a String and return Date
  // time: [String] 2000-01-01 00:00 or 2000/01/01 00:00
  // return: [Date]
  parseTime(time) {
    return new Date(Date.parse(time.replace(/-/g, '/')));
  },
  //第一种状态的底部
  editTabBar: function () {
    var _curPageArr = getCurrentPages();
    var _curPage = _curPageArr[_curPageArr.length - 1];
    var _pagePath = _curPage.__route__;
    if (_pagePath.indexOf('/') != 0) {
      _pagePath = '/' + _pagePath;
    }
    var tabBar = this.globalData.tabBar;
    // 管理后台开着时，底栏「我的」改叫「管理后台」（开关存本机，见 pages/user/user.js）
    tabBar.list[3].text = wx.getStorageSync('staff_mode') ? '管理后台' : '我的';
    for (var i = 0; i < tabBar.list.length; i++) {
      tabBar.list[i].active = false;
      if (tabBar.list[i].pagePath == _pagePath || tabBar.list[i].pagePath2 == _pagePath) {
        //根据页面地址设置当前页面状态  
        tabBar.list[i].active = true;
      }
    }
    _curPage.setData({
      tabBar: tabBar
    });
  },
  // config: 退订说明、客服微信号
  // ad: 轮播图片
  // notice: 公告
  // stores: 店面&教室
  // dic: map(store_id -> store_idx)
  // room_dic: map(store_id -> room_id -> room_idx)
  globalData: {
    userInfo: null,
    dic:{},
    room_dic:{},
    tabBar: {
      "color": "#999",
      "selectedColor": "#8bc0db",
      "backgroundColor": "#fff",
      "borderStyle": "#eee",
      "bottom":0,
      "list": [
        {
          "pagePath": "/pages/index/index",
          "text": "首页",
          "iconPath": "/images/menuico1.png",
          "selectedIconPath": "/images/menuico1a.png",
          "clas": "menu-item",
          "selectedColor": "#8bc0db",
          active: true
        },
        {
          "pagePath": "/pages/course/course",
          "pagePath2": "/pages/course-cal/course-cal",
          "text": "课程",
          "iconPath": "/images/menuico2.png",
          "selectedIconPath": "/images/menuico2a.png",
          "selectedColor": "#8bc0db",
          "clas": "menu-item",
          active: false
        },
        {
          "pagePath": "/pages/activity/activity",
          "text": "活动",
          "iconPath": "/images/menuico3.png",
          "selectedIconPath": "/images/menuico3a.png",
          "selectedColor": "#8bc0db",
          "clas": "menu-item",
          active: false
        },
        {
          "pagePath": "/pages/user/user",
          "text": "我的",
          "iconPath": "/images/menuico4.png",
          "selectedIconPath": "/images/menuico4a.png",
          "selectedColor": "#8bc0db",
          "clas": "menu-item",
          active: false
        }
      ],
      "position": "bottom"
    }
  },
  // 拉首页数据（广告、公告、店面和教室、首页各栏）填进 globalData，成功 resolve 门店列表，失败 reject（带 errno、message）。
  // 首页每次都调；教室列表/详情从分享卡片直接点开时首页没走过，也靠它补数据。
  // 同时有几处要时共用一次请求；成功后存一份在本机，下次打开首页先用它秒出，再悄悄换成新的。
  loadHome: function () {
    var $this = this
    if (this._homeTask) return this._homeTask
    var t = this.util.json("home/index", {}, { quiet: true, retry: 1 }).then((res) => {
      $this._homeTask = null
      var d = res.data || {}
      if (d.errno != 0 || !d.data) {
        var e = new Error(d.message || '加载失败，请稍后重试')
        e.errno = d.errno
        throw e
      }
      $this.applyHome(d.data)
      $this.globalData.homeFresh = true
      try { wx.setStorage({ key: 'home_cache', data: d.data }) } catch (err) {}
      return $this.globalData.stores
    }, (err) => { $this._homeTask = null; throw err })
    this._homeTask = t
    return t
  },
  // 上次存的首页数据，填进 globalData；没有返回 false
  homeFromCache: function () {
    var c = null
    try { c = wx.getStorageSync('home_cache') } catch (e) {}
    if (!c || !c.roomcate) return false
    this.applyHome(c)
    return true
  },
  applyHome: function (data) {
    var g = this.globalData
    g.config = data.config
    g.ad = data.ad
    g.notice = data.notice
    g.stores = data.roomcate || []
    g.home = data
    // dic[store_id] = store_idx；room_dic[store_id][room_id] = room_idx
    g.dic = {}
    g.room_dic = {}
    var st = g.stores
    for (var i = 0; i < st.length; i++) {
      var store_id = st[i].id
      g.dic[store_id] = i
      g.room_dic[store_id] = {}
      var rooms = st[i].rooms || []
      for (var j = 0; j < rooms.length; j++) {
        g.room_dic[store_id][rooms[j].id] = j
      }
    }
    g.homeFresh = false
  },
  // 已经有这次打开拉到的门店数据就直接用，没有（从分享进来）再拉
  ensureHome: function () {
    if (this.globalData.stores && this.globalData.homeFresh) return Promise.resolve(this.globalData.stores)
    return this.loadHome()
  },
  // 底栏「活动」上的红点：约舞里等我处理的申请 + 没看过的消息（数由后端给）。活动页右上角就是「我的约舞」
  setYuewuDot: function (n) {
    var it = this.globalData.tabBar.list[2], on = parseInt(n || 0) > 0
    if (!!it.dot === on) return
    it.dot = on
    var ps = getCurrentPages(), cur = ps[ps.length - 1]
    if (cur && cur.data.tabBar) cur.setData({ tabBar: this.globalData.tabBar })
  },
  // 分享卡片：标题和图由页面给，路径带上参数，别人点开能直接看到同一页
  share: function (title, path, imageUrl) {
    var o = { title: title || "omolet", path: path }
    if(imageUrl) o.imageUrl = imageUrl
    return o
  },
  // 员工代订的对象 {uid, name}：员工端「代订」页选好，付款页自动填。30 分钟不用或下单成功就清掉，免得给自己订时带上别人
  setProxy: function (p) {
    this.globalData.proxy = p ? { uid: String(p.uid), name: p.name, ts: Date.now() } : null
  },
  getProxy: function () {
    var p = this.globalData.proxy
    return p && Date.now() - p.ts < 1800000 ? p : null
  },
  // 付款页的确认文字：代订时写清楚替谁订、扣哪张卡（卡 0 = 没选卡，用原来的「确认支付 X 元」）
  proxyConfirm: function (d) {
    if(!d.buyid) return ''
    var who = '替「' + (d.buyname || '用户 ID ' + d.buyid) + '」预订，'
    return who + (d.orderid > 0 ? '扣会员卡：' + d.jibie : '支付 ' + (Number(d.total) || 0).toFixed(2) + ' 元') + '？'
  },
  // 下单并拉起微信支付，四个支付页和办卡页共用。
  // o: { api, data, total, successUrl, relaunch, onError }
  // 后端 errno：0 = 去付款，1 = 免付款已成功，其他 = 失败（只提示，留在本页）。
  // 请求和支付没结束前再点无效，避免连点生成两单、扣两次卡。
  payOrder: function (page, o) {
    var util = this.util
    if(page._paying) return
    // 弹确认框前就占住：以前确认框弹出到点确定之间再点一次「支付」会弹第二个框、下两单
    page._paying = true
    var go = function () {
      if(o.relaunch) wx.reLaunch({ url: o.successUrl })
      else wx.redirectTo({ url: o.successUrl })
    }
    wx.showModal({
      title: '确认支付',
      content: o.confirm || '确认支付' + (Number(o.total) || 0).toFixed(2) + '元？',
      fail: function () { page._paying = false },
      success: function (r) {
        if(!r.confirm) { page._paying = false; return }
        wx.showLoading({ title: '提交中', mask: true })
        wx.request({
          url: util.apiurl() + o.api,
          data: o.data,
          header: util.headers({ 'Content-Type': 'application/x-www-form-urlencoded' }),
          method: 'post',
          success: function (res) {
            wx.hideLoading()
            var d = (res && res.data && typeof res.data === 'object') ? res.data : {}
            if(d.errno == 0 && d.data) {
              wx.requestPayment({
                timeStamp: d.data.timeStamp,
                nonceStr: d.data.nonceStr,
                package: d.data.package,
                signType: 'MD5',
                paySign: d.data.paySign,
                success: function () {
                  if(o.onSuccess) o.onSuccess()
                  wx.showToast({ title: '支付成功', duration: 2000, success: go })
                },
                fail: function (e) {
                  var cancelled = e && e.errMsg && e.errMsg.indexOf('cancel') >= 0
                  util.alert(cancelled ? '支付已取消' : '支付没有完成，请重试')
                },
                complete: function () { page._paying = false }
              })
            } else if(d.errno == 1) {
              page._paying = false
              if(o.onSuccess) o.onSuccess()
              util.alert(d.message || '预订成功', o.successUrl)
            } else {
              page._paying = false
              if(o.onError) o.onError(d)
              util.alert(d.message || '下单失败，请稍后重试')
            }
          },
          fail: function () {
            wx.hideLoading()
            page._paying = false
            util.alert('网络不太好，请稍后重试')
          }
        })
      }
    })
  },
  shareCard: require('yonya/share.js'),
  util:require('yonya/util.js')
})