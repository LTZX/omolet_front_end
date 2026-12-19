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
    // 员工工作台开着时，底栏「我的」改叫「工作台」（开关存本机，见 pages/user/user.js）
    tabBar.list[3].text = wx.getStorageSync('staff_mode') ? '工作台' : '我的主页';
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
          "text": "预约教室",
          "iconPath": "/images/menuico1.png",
          "selectedIconPath": "/images/menuico1a.png",
          "clas": "menu-item",
          "selectedColor": "#8bc0db",
          active: true
        },
        {
          "pagePath": "/pages/course/course",
          "pagePath2": "/pages/course-cal/course-cal",
          "text": "Kpop课程",
          "iconPath": "/images/menuico2.png",
          "selectedIconPath": "/images/menuico2a.png",
          "selectedColor": "#8bc0db",
          "clas": "menu-item",
          active: false
        },
        {
          "pagePath": "/pages/activity/activity",
          "text": "线下活动",
          "iconPath": "/images/menuico3.png",
          "selectedIconPath": "/images/menuico3a.png",
          "selectedColor": "#8bc0db",
          "clas": "menu-item",
          active: false
        },
        {
          "pagePath": "/pages/user/user",
          "text": "我的主页",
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
  // 拉首页数据（广告、公告、店面和教室）填进 globalData，返回 roomcate。
  // 首页每次都调；教室列表/详情从分享卡片直接点开时首页没走过，也靠它补数据。
  loadHome: function () {
    var $this = this
    return this.util.json("home/index",{}).then((res) => {
      if(res.data.errno!=0) return null
      var g = $this.globalData
      g.config = res.data.data.config
      g.ad = res.data.data.ad
      g.notice = res.data.data.notice
      g.stores = res.data.data.roomcate
      g.home = res.data.data
      // dic[store_id] = store_idx；room_dic[store_id][room_id] = room_idx
      var data = g.stores
      for(var i=0; i<data.length; i++) {
        var store_id = data[i].id
        g.dic[store_id] = i
        g.room_dic[store_id] = {}
        for(var j=0; j<data[i].rooms.length; j++) {
          g.room_dic[store_id][data[i].rooms[j].id] = j
        }
      }
      return g.stores
    })
  },
  // 已经有门店数据就直接用，没有（从分享进来）再拉
  ensureHome: function () {
    if(this.globalData.stores) return Promise.resolve(this.globalData.stores)
    return this.loadHome()
  },
  // 分享卡片：标题和图由页面给，路径带上参数，别人点开能直接看到同一页
  share: function (title, path, imageUrl) {
    var o = { title: title || "omolet", path: path }
    if(imageUrl) o.imageUrl = imageUrl
    return o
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
      content: '确认支付' + (Number(o.total) || 0).toFixed(2) + '元？',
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
  util:require('yonya/util.js')
})