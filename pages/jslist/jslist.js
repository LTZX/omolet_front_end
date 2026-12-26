const app = getApp();
Page(app.util.page({

  /**
   * 页面的初始数据
   */
  data: {
  },
  /**
   * 生命周期函数--监听页面加载
   */
  onLoad: function (options) {
    var $this = this;
    // 从分享卡片直接点开时首页没走过，先补门店数据
    app.util.boot(this, function () {
      return app.ensureHome().then(function (stores) {
        var store = stores && stores[app.globalData.dic[options.store_id]]
        if(!store){
          var e = new Error("门店不存在"); e.errno = 2; e.fatal = true; throw e
        }
        $this.setData({ list:store.rooms, store_id:options.store_id, store_name:store.name })
        return app.util.waitImgs($this, (store.rooms || []).slice(0, 2).map(function (x) { return x.image }))
      })
    })
  },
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

  // 分享卡的标题、图、文字在 yonya/share.js
  shareAs: 'jslist',
  onShareAppMessage: function () { return app.shareCard.send(this) }
}))
