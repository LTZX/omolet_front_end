const app = getApp();
Page({

  /**
   * 页面的初始数据
   */
  data: {
    hideLoading:false,
  },
  /**
   * 生命周期函数--监听页面加载
   */
  onLoad: function (options) {
    var $this = this;
    // 从分享卡片直接点开时首页没走过，先补门店数据
    app.ensureHome().then((stores) => {
      var store = stores && stores[app.globalData.dic[options.store_id]]
      if(!store){
        app.util.alert("门店不存在","/pages/index/index");
        return
      }
      $this.setData({
        list:store.rooms,
        store_id:options.store_id,
        store_name:store.name,
        hideLoading:true
      })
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
    return app.share((this.data.store_name || "omolet") + " 教室", "/pages/jslist/jslist?store_id=" + o.store_id)
  }
})