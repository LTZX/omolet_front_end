const app = getApp()
Page(app.util.page({

  /**
   * 页面的初始数据
   */
  data: {
    type:"课程"
  },
  tab:function(e){
    var type = e.currentTarget.dataset.type;
    if(type === this.data.type) return
    this.setData({ type:type })
    app.util.boot(this, this.load, { soft:true });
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
    return app.util.get(this, "Home/ranking", {openid:wx.getStorageSync('openid'), type:this.data.type}).then(function (d) {
      $this.setData({ user:d.user, paiming:d.paiming })
    })
  },
  /**
   * 弹窗
   */
  infobtn: function (e) {
    this.setData({
      showModal: true
    })
    var index = e.currentTarget.dataset.index;
    this.setData({
      now:this.data.paiming[index]
    })
  },
  /**
   * 隐藏模态对话框
   */
  hideModal: function () {
    this.setData({
      showModal: false
    });
  },
  /**
   * 对话框取消按钮点击事件
   */
  onCancel: function () {
    this.hideModal();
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
  // 分享卡的标题、图、文字在 yonya/share.js
  shareAs: 'ranking',
  onShareAppMessage: function () { return app.shareCard.send(this) }
}))
