const app = getApp()
Page({

  /**
   * 页面的初始数据
   */
  data: {
    message:"预订成功",
    cancel:2,
  },
  confirm:function(){
    wx.navigateBack({
      delta: this.data.cancel,
      // 从分享 / 通知直接进来时页面栈不够退：回首页
      fail: function () { wx.reLaunch({ url: '/pages/index/index' }) }
    })
  },
  /**
   * 生命周期函数--监听页面加载
   */
  onLoad: function (options) {
    if(options.cancel == 0) {
      this.setData({ message:"取消成功", cancel:1 })
    } else {
      this.setData({ message:"预订成功", cancel:2 })
    }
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

  }
})