const app = getApp();
Page({

  /**
   * 页面的初始数据
   */
  data: {
    tab:"all",
    hideLoading:false,
  },
  tab:function(e){
    var tab = e.currentTarget.dataset.tab;
    this.setData({ tab:tab, hideLoading:false})
    this.onLoad();
  },
  /**
   * 生命周期函数--监听页面加载
   */
  onLoad: function (options) {
    var $this = this;
    var openid = wx.getStorageSync('openid');
    app.util.json("order/canceledOrder",{openid:openid,tab:$this.data.tab}).then((res) => {
      if(res.data.errno==0){
        for(var i = 0; i < res.data.data.length; i++) {
          var time = res.data.data[i].yuding_time;
          res.data.data[i].riqi = time.substring(0, 10) + " " + app.getDay(time);
          res.data.data[i].shijian = time.substring(11);
        }
        $this.setData({ 
          list:res.data.data,
          hideLoading:true
        })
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

  /**
   * 用户点击右上角分享
   */
  onShareAppMessage: function () {

  }
})