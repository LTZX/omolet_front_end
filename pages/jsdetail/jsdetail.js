const app = getApp();
Page({

  /**
   * 页面的初始数据
   */
  data: {
    // TOFIX - ASSUME - no video: OR currentTab:0
    currentTab: 1,
    hideLoading:false,
  },
    /**
   * 生命周期函数--监听页面加载
   */
  onLoad: function (options) {
    var $this = this;
    var store_idx = app.globalData.dic[options.store_id];
    var room_idx = app.globalData.room_dic[options.store_id][options.room_id];
    $this.setData({
      list:app.globalData.stores[store_idx].rooms[room_idx],
      store:app.globalData.stores[store_idx],
      hideLoading:true
    })
    // original api
    // app.util.json("Home/jsdetail",{id:id}).then((res) => {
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
      latitude: Number(store.jingdu),
      longitude: Number(store.weidu),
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

  /**
   * 用户点击右上角分享
   */
  onShareAppMessage: function () {

  }
})