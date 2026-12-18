const app = getApp();
Page({

  /**
   * 页面的初始数据
   */
  data: {
    tab:1,
    hideLoading:false
  },
  tab:function(e){
    var tab = e.currentTarget.dataset.tab;
    this.setData({
      tab:tab
    })
    this.onLoad();
  },
  back:function(e){
    var orderid = e.currentTarget.dataset.orderid;
    var alias = e.currentTarget.dataset.alias;
    if(e.currentTarget.dataset.orderid != 0 
      && this.data.amount > e.currentTarget.dataset.sheng) {
      app.util.alert("剩余次数不足")
    } else {
      wx.setStorageSync('orderid', orderid);
      wx.setStorageSync('alias', alias);
      wx.navigateBack({
        delta:1
      });
    }
  },
  /**
   * 生命周期函数--监听页面加载
   */
  onLoad: function (options) {
    var $this = this;
    var openid = wx.getStorageSync('openid')
    app.util.json("vip/mycard",{openid:openid,tab:1,type:"kecheng",num:options.num}).then((res) => {
      if(res.data.errno==0){
        for(var i = 0; i < res.data.data.length; i++) {
          if(res.data.data[i].Ctype === 'kecheng') {
            res.data.data[i].unit = '小时';
          } else {
            res.data.data[i].unit = '次';
          }
        }
        $this.setData({
          list:res.data.data,
          amount:options.num,
          hideLoading:true
        })
      }else{
        $this.setData({ hideLoading:true });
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

  /**
   * 页面上拉触底事件的处理函数
   */
  onReachBottom: function () {

  }
})