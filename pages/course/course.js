const app = getApp()
Page({

  /**
   * 页面的初始数据
   */
  data: {
    type:"",
    hideLoading:false,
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
    var $this = this;
    $this.setData({hideLoading:false});
    var type = e.currentTarget.dataset.type;
    $this.setData({type:type})
    $this.onLoad();
  },
  /**
   * 生命周期函数--监听页面加载
   */
  onLoad: function (options) {
    var $this = this;
    app.editTabBar();
    app.util.json("kecheng/list",{type:$this.data.type}).then((res) => {
      if(res.data.errno==0){
        $this.setData({list:res.data.data, hideLoading:true});
      }else{
        $this.setData({ hideLoading:true });
        app.util.fail(res);
      }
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
})