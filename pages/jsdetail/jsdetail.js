const app = getApp();
Page(app.util.page({

  /**
   * 页面的初始数据
   */
  data: {
    // TOFIX - ASSUME - no video: OR currentTab:0
    currentTab: 1,
  },
    /**
   * 生命周期函数--监听页面加载
   */
  onLoad: function (options) {
    var $this = this;
    // 只拉这一间教室（以前先等整个首页数据再拉它，从分享点开要两趟）
    app.util.boot(this, function () {
      return app.util.get($this, "Home/jsdetail", {id:options.room_id}).then(function (room) {
        var hasImgs = room.imgs && room.imgs.length > 0
        $this.setData({
          list:room,
          // 地图用：库里 jingdu 存的是纬度、weidu 存的是经度
          store:{ jingdu:room.jingdu, weidu:room.weidu, name:room.name },
          intro:room.intro || "",
          attention:room.attention || "",
          price_text:room.price_text || "",
          // 没有图片只有视频时默认显示视频
          currentTab: (!hasImgs && room.video) ? 0 : 1,
          kefu:(app.globalData.config && app.globalData.config.kefu) || "omoletdance",
          store_id:options.store_id,
          room_id:options.room_id
        })
        // 显示的是图片那一栏：等第一张图
        if ($this.data.currentTab == 1 && hasImgs) return app.util.waitImgs($this, [room.imgs[0]])
      })
    })
  },
  yuding:function(){
    var openid = wx.getStorageSync('openid')
    if(!openid){
      app.util.alert("请先登录","/pages/login/login");
    }else{
      wx.redirectTo({
        url: '/pages/jsyuding/jsyuding?id='+this.data.list.id,
      })
    }
  },
  callme: function (e) {
    wx.makePhoneCall({
      phoneNumber: this.data.list.mobile
    })
  },
  gomap: function() {
    wx.openLocation({
      // 库里 jingdu 存的是纬度、weidu 存的是经度（字段名反了）
      latitude: Number(this.data.store.jingdu),
      longitude: Number(this.data.store.weidu),
      address: this.data.list.address,
      name: this.data.list.name
    })
    },
  //点击切换
  clickTab: function (e) {
    var that = this;
    if (this.data.currentTab === e.target.dataset.current) {
      return false;
    } else {
      that.setData({
        currentTab: e.target.dataset.current
      })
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
  //预览图片
  previewImage: function (e) {
    var current = e.target.dataset.src;
    wx.previewImage({
      current: current, // 当前显示图片的http链接  
      urls: this.data.list.imgs // 需要预览的图片http链接列表  
    })
  },

  /**
   * 生命周期函数--监听页面初次渲染完成
   */
  onReady: function () {

  },

  /**
   * 生命周期函数--监听页面显示
   */
  onShow: function () {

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
   * 页面相关事件处理函数--监听用户下拉动作
   */
  onPullDownRefresh: function () {

  },

  /**
   * 页面上拉触底事件的处理函数
   */
  onReachBottom: function () {

  },

  // 分享：标题、图取当前内容，路径带参数，对方点开就是这一页
  onShareAppMessage: function () {
    var o = this.options || {}
    var l = this.data.list || {}
    return app.share(l.roomname, "/pages/jsdetail/jsdetail?store_id=" + o.store_id + "&room_id=" + o.room_id, (l.imgs && l.imgs[0]) || "")
  },
  // 朋友圈：单页模式只能看，不能登录下单
  onShareTimeline: function () {
    var o = this.options || {}
    var l = this.data.list || {}
    return { title: l.roomname || "omolet", query: "store_id=" + o.store_id + "&room_id=" + o.room_id }
  }
}))
