const app = getApp()
Page(app.util.page({
  /**
   * 页面的初始数据
   */
  data: {

  },
  /**
   * 生命周期函数--监听页面加载
   */
  onLoad: function () {
    var $this = this
    app.util.boot(this, function () {
      return app.util.get($this, "Home/article", {id:0}).then(function (d) {
        $this.setData({ link:d.content })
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
  /*
   * 页面上拉触底事件的处理函数
   */
  onReachBottom: function () {

  }
}))
