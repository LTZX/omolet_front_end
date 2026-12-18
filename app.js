//app.js
App({
  onLaunch: function () {
    //调用API从本地缓存中获取数据
    var phone = wx.getSystemInfoSync()
    this.globalData.tabBar.bottom=phone.screenHeight-phone.safeArea.bottom;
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
    return day[new Date(date.substring(0, 10)).getDay()];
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
  // Get String of Today 
  // return: [String] in format 2000-01-01
  getTodayDate() {
    var nowTime = new Date();
    return nowTime.getFullYear() + "-" 
    + (nowTime.getMonth() + 1) + "-" + nowTime.getDate();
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
  util:require('yonya/util.js')
})