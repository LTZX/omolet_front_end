const app = getApp()
Page({

  /**
   * 页面的初始数据
   */
  data: {
    hideLoading:false,
    type: "立刻报名"
  },
  type:function(e){
    var $this = this;
    $this.setData({hideLoading:false});
    var type = e.currentTarget.dataset.type;
    $this.setData({type:type})
    $this.onLoad();
  },
  /**
   * 生命周期函数--监听页面加载
   */
  onLoad: function (options) {
    var $this = this;
    app.editTabBar();
    app.util.json("activity/list",{type:this.data.type}).then((res) => {
      if(res.data.errno==0){
        $this.setData({list:res.data.data, hideLoading:true});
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