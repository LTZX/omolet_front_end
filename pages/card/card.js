const app = getApp()
Page({

  /**
   * 页面的初始数据
   */
  data: {
    tab:"jiaoshi",
    cards:{"jiaoshi":[], "kecheng":[]},
    hideLoading:false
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
    app.util.json("vip/list",{}).then((res) => {
      if(res.data.errno==0){
        for(var i = 0; i < res.data.data.length; i++) {
          this.data.cards[res.data.data[i].type].push(res.data.data[i]);
        }
        $this.setData({
          list:$this.data.cards[$this.data.tab],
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