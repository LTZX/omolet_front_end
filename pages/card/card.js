const app = getApp()
Page(app.util.page({

  /**
   * 页面的初始数据
   */
  data: {
    tab:"jiaoshi",
    cards:{"jiaoshi":[], "kecheng":[]}
  },
  tab:function(e){
    var tab = e.currentTarget.dataset.tab;
    this.setData({ tab:tab, list:this.data.cards[tab] })
  },
  /**
   * 生命周期函数--监听页面加载
   */
  onLoad: function (options) {
    var $this = this;
    app.util.boot(this, function () {
      return app.util.get($this, "vip/list", {}).then(function (data) {
        // 重试时从空的开始分，免得同一张卡出现两次
        var cards = {"jiaoshi":[], "kecheng":[]}
        for(var i = 0; i < (data || []).length; i++) {
          if(cards[data[i].type]) cards[data[i].type].push(data[i]);
        }
        $this.setData({ cards:cards, list:cards[$this.data.tab] })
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
    return app.share("omolet 办卡", "/pages/card/card")
  }
}))
