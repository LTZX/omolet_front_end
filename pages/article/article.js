const app = getApp()
Page({
  /**
   * 页面的初始数据
   */
  data: {

  },
  /**
   * 生命周期函数--监听页面加载
   */
  onLoad: function (options) {
    var $this = this
    app.util.json("Home/article",{id:options.id}).then((res) => {
      if(res.data.errno==0){
        wx.setNavigationBarTitle({
          title: res.data.data.title,
        })
        $this.setData({
          list:res.data.data
        })
      }else if(res.data.errno==2){
        app.util.alert(res.data.message || "内容不存在", "back", 1);
      }else{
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
  /*
   * 页面上拉触底事件的处理函数
   */
  onReachBottom: function () {

  },
  // 分享：标题、图取当前内容，路径带参数，对方点开就是这一页
  onShareAppMessage: function () {
    var o = this.options || {}
    var l = this.data.list || {}
    return app.share(l.title, "/pages/article/article?id=" + o.id)
  }
})