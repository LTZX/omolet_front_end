const app = getApp()
Page(app.util.page({

  /**
   * 页面的初始数据
   */
  data: {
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
    app.editTabBar();
    app.util.boot(this, this.load);
  },
  load: function () {
    var $this = this;
    return app.util.get(this, "kecheng/listcal").then(function (d) {
      var list = d.list || {};
      $this.setData({
        list: list,
        dates: d.dates || [],
        // 当天的课以前单独再发一份（curList），现在直接从 list 里取
        curList: d.curList || list[d.curDate] || [],
        curDate: d.curDate
      });
      return app.util.waitImgs($this, $this.data.curList.slice(0, 4).map(function (x) { return x.image }));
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
    return app.share("omolet 课程", "/pages/course-cal/course-cal")
  }
}))
