const app = getApp()
Page(app.util.page({

  /**
   * 页面的初始数据
   */
  data: {
    type:"",
    viewType:0,
  },
  viewType:function(e) {
    wx.setStorageSync('viewType', 1)
    app.globalData.tabBar.list[1].pagePath = "/pages/course-cal/course-cal"
    wx.redirectTo({
      url: '/pages/course-cal/course-cal'
    })
  },
  type:function(e){
    var type = e.currentTarget.dataset.type;
    if(type === this.data.type) return
    this.setData({type:type})
    // 换分类：不盖住页面，旧列表先留着，回来再换（快速连点时只认最后一次）
    app.util.boot(this, this.load, { soft: true });
  },
  /**
   * 生命周期函数--监听页面加载
   */
  onLoad: function (options) {
    app.editTabBar();
    app.util.boot(this, this.load);
  },
  load: function () {
    var $this = this;
    return app.util.get(this, "kecheng/list", {type:this.data.type}).then(function (list) {
      $this.setData({ list: list || [] });
      return app.util.waitImgs($this, (list || []).slice(0, 4).map(function (x) { return x.image }));
    });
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
    app.util.boot(this, this.load, { soft: true }).then(function () { wx.stopPullDownRefresh() });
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
    return app.share("omolet 课程", "/pages/course/course")
  }
}))
