const app = getApp();
Page({
  /**
   * 页面的初始数据
   */
  data: {
    scores:{},
    detail:""
  },
  onLoad: function () {
    this.setData({
      openid:wx.getStorageSync('openid')
    })
  },
  radioChange: function(options) {
    this.data.scores[options.target.dataset.name] = options.detail.value;
    this.setData({
      scores:this.data.scores
    })
  },
  submit: function(e) {
    var that = this;
    // 获取输入的内容
    if(Object.keys(that.data.scores).length !== 3) {
    // if (that.data.detail.length < 4) {
      wx.showModal({
        title: '提示',
        showCancel: false,
        content: '请填写所有评分',
      })
    } else {
      // 提交留言
      app.util.json("User/advice",{openid:that.data.openid, 
                                   scores:JSON.stringify(that.data.scores),
                                   detail:that.data.detail}).then((res) => {
        if(res.data.errno==0){
          // 提交完成后的显示
          wx.showModal({
            title: '感谢留言',
            showCancel: false,
            duration: 2000,
            success() {
              wx.navigateBack({ delta:1 });
            }
          })
        }
      })
    }
  },
  // 实时显示输入字数
  bindInputText: function(e) {
    var that = this
    var value = e.detail.value;
    var len = parseInt(value.length);
    if (len > that.data.noteMaxLen) return;
    that.setData({
      currentWordNumber: len,
      detail:value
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

  /**
   * 用户点击右上角分享
   */
  onShareAppMessage: function () {

  }
})