const app = getApp()
Page({

  /**
   * 页面的初始数据
   */
  data: {
    hideLoading:false,
    viewType:1,
  },
  viewType:function(e) {
    wx.setStorageSync('viewType', 0)
    app.globalData.tabBar.list[1].pagePath = "/pages/course/course"
    wx.redirectTo({
      url: '/pages/course/course'
    })
  },

  days:function(e){
    // this.setData({hideLoading:false});
    var k = e.currentTarget.dataset.k;
    for(var i=0;i<this.data.dates.length;i++){
      if(i==k){
        this.data.dates[i].active=" active";
      }else{
        this.data.dates[i].active="";
      }
    }
    this.setData({
      dates: this.data.dates,
      curDate: this.data.dates[k].key,
      curList: this.data.list[this.data.dates[k].key],
      // hideLoading:true
    })
  },
  /**
   * 生命周期函数--监听页面加载
   */
  onLoad: function (options) {
    var $this = this;
    app.editTabBar();
    app.util.json("kecheng/listcal").then((res) => {
      if(res.data.errno==0){
        $this.setData({
          list:res.data.data.list, 
          dates:res.data.data.dates,
          curList:res.data.data.curList,
          curDate:res.data.data.curDate,
          hideLoading:true});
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
    return app.share("omolet 课程", "/pages/course-cal/course-cal")
  }
})