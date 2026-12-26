const app = getApp()
Page(app.util.page({

  /**
   * 页面的初始数据
   */
  /**
   * 生命周期函数--监听页面加载
   */
  data: {
    staffLevel: 0,
    staffLabel: '',
    staffOn: false,
    dash: null
  },
  onLoad: function (options) {
  },
  // 每次回到「我的」都重新拉：等级以服务器为准（被降级后开关自动关掉）
  onShow: function () {
    app.editTabBar();
    var $this = this;
    var openid = wx.getStorageSync('openid')
    if(!openid){
      wx.removeStorageSync('staff_mode')
      app.editTabBar();
      $this.setData({
        avatar:"/images/userimg.jpg",
        nickname:"未登录",
        sign:"ta很懒，什么也没留下~",
        vipname:"普通会员",
        config:app.globalData.config,
        staffLevel: 0,
        staffOn: false,
        ps: 'ready'
      })
    }else{
      // 管理后台开着：看板和个人信息一起拉（以前等个人信息回来才拉看板）
      var pre = wx.getStorageSync('staff_mode') == 1
      if(pre) $this.loadDash()
      // 第一次进来盖加载层；之后回到这页只在导航栏转圈，旧内容先留着
      app.util.boot(this, function () {
        return app.util.get($this, "user/info", {openid:openid}).then(function (u) {
          var level = parseInt(u.staff_level || 0)
          var on = level >= 2 && wx.getStorageSync('staff_mode') == 1
          if(level < 2) wx.removeStorageSync('staff_mode')
          $this.setData({
            user:u,
            avatar:u.avatar,
            nickname:u.nickname,
            sign:u.sign,
            vipname:u.vipname,
            config:app.globalData.config,
            id:u.id,
            staffLevel: level,
            staffLabel: u.staff_label || '',
            staffOn: on,
            yuewuPending: parseInt(u.yuewu_pending || 0)
          })
          app.setYuewuDot(u.yuewu_pending)
          app.editTabBar();
          if(on && !pre) $this.loadDash()
          if(!on && $this.data.dash) $this.setData({ dash: null })
        })
      }, { soft: true });
    }
  },
  // 管理后台开关：存本机，下次打开保持
  toggleStaff: function (e) {
    var on = !!e.detail.value
    if(on) wx.setStorageSync('staff_mode', 1)
    else wx.removeStorageSync('staff_mode')
    this.setData({ staffOn: on })
    app.editTabBar()
    if(on) this.loadDash()
  },
  loadDash: function () {
    var $this = this
    app.util.staff('staff.dashboard/index', { features: 'yuewu,group' }, { page: this, retry: 1 }).then(function (d) {
      if(d.errno == 0){
        $this.setData({ dash: d.data })
      } else if(d.errno == 403){
        // 服务器说不是管理了：关掉开关
        wx.removeStorageSync('staff_mode')
        $this.setData({ staffOn: false, staffLevel: 0 })
        app.editTabBar()
        wx.showToast({ title: d.message || '没有权限', icon: 'none' })
      } else if(d.errno != -1 && d.errno != -2){
        wx.showToast({ title: d.message || '加载失败', icon: 'none' })
      }
    })
  },
  go: function (e) {
    var url = e.currentTarget.dataset.url
    if(url) wx.navigateTo({ url: url })
  },
  onPullDownRefresh: function () {
    if(this.data.staffOn) this.loadDash()
    wx.stopPullDownRefresh()
  },
  iinfo:function(){
    var openid = wx.getStorageSync('openid')
    if(!openid){
      app.util.alert("请先登录","/pages/login/login");
    }else{
      wx.navigateTo({
        url: '/pages/user/iinfo/iinfo',
      })
    }
  },
  myadvice:function(){
    var openid = wx.getStorageSync('openid')
    if(openid){
      wx.navigateTo({
        url: '/pages/user/advice/advice',
      })
    }else{
      app.util.alert("请先登录","/pages/login/login");
    }
    
  },
  myyuewu:function(){
    if(wx.getStorageSync('openid')){
      wx.navigateTo({ url: '/pages/yuewu/mine/mine' })
    }else{
      app.util.alert("请先登录","/pages/login/login");
    }
  },
  myorder:function(){
    var openid = wx.getStorageSync('openid')
    if(openid){
      wx.navigateTo({
        url: '/pages/user/myorder/myorder',
      })
    }else{
      app.util.alert("请先登录","/pages/login/login");
    }
    
  },
  mycard:function(){
    var openid = wx.getStorageSync('openid')
    if(openid){
      wx.navigateTo({
        url: '/pages/user/mycard/mycard',
      })
    }else{
      app.util.alert("请先登录","/pages/login/login");
    }
    
  },
  copy:function(e){
    var kefu = e.currentTarget.dataset.kefu;
    wx.setClipboardData({
      data:kefu,
      success(res){
        wx.hideLoading()
        wx.showToast({
          title: '复制成功',
          duration:2000
        })
      }
    });
  },
  /**
   * 生命周期函数--监听页面初次渲染完成
   */
  onReady: function () {

  },


  /**
   * 生命周期函数--监听页面隐藏
   */
  onHide: function () {

  },

  /**
   * 生命周期函数--监听页面卸载
   */
  onUnload: function () {

  },


  /**
   * 页面上拉触底事件的处理函数
   */
  onReachBottom: function () {

  },
  // 分享卡的标题、图、文字在 yonya/share.js
  shareAs: 'user',
  onShareAppMessage: function () { return app.shareCard.send(this) }
}))
