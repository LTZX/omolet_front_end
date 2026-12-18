const app = getApp()
Page({

  /**
   * 页面的初始数据
   */
  data: {
    list:[],
    door_pwd:"",
    hideLoading:false,
    hideLoadingKaisuo:true
  },
  kaimen:function(e){
    var $this = this
    var openid = wx.getStorageSync('openid')
    if(!openid){
      app.util.alert("请先登录","/pages/login/login");
    }
    else{
      $this.setData({ hideLoadingKaisuo: false })
      app.util.json("ttlock/kaisuo",{orderid:this.data.orderid,openid:openid,lockid:this.data.lockid}).then((res) => {
        if(res.data.data.errcode==0){
          $this.setData({
            showModal: false,
            hideLoadingKaisuo: true
          })
          app.util.alert("开锁成功\r\n客服微信: omoletdance");
        }else{
          $this.setData({ hideLoadingKaisuo: true })
          var hr = new Date().getHours();
          if(hr > 21 || hr < 8) {
            app.util.alert("密码: " + $this.data.lock_pwd + "\r\n微信客服omoletdance")
          } else {
            app.util.alert("请重试或联系工作人员\r\n微信客服omoletdance")
          }
        }
      })
    }
  },
  /**
   * 生命周期函数--监听页面加载
   */
  onLoad: function (options) {
    var $this = this;
    var openid = wx.getStorageSync('openid')
    if(!openid){
      app.util.alert("请先登录","/pages/login/login");
    }else{
      app.util.json("Order/kaimen",{openid:openid}).then((res) => {
        if(res.data.errno==0){
          $this.setData({ 
            list:res.data.data,
            hideLoading:true,
          })
        }
      })
    }
  },
  /**
   * 弹窗
   */
  kaimenbtn: function (e) {
    var now = new Date();
    var start = app.parseTime(e.currentTarget.dataset.start);
    start = app.minusTenMin(start)
    var lock_pwd = e.currentTarget.dataset.lock_pwd;
    var lockid = e.currentTarget.dataset.lockid;
    var orderid = e.currentTarget.dataset.orderid;
    var store_id = e.currentTarget.dataset.store_id;
    this.setData({
      lock_pwd:lock_pwd,
      lockid:lockid,
      orderid:orderid,
      // 大门密码改由 order/kaimen 按本人预约返回；首页接口不再下发（以前任何人打开首页都能拿到）
      door_pwd:e.currentTarget.dataset.door_pwd || ""
    })
    if(now < start) {
      app.util.alert("预定时段开始前10分钟才可开门\n大门密码: " + this.data.door_pwd)
    } else {
      this.setData({
        showModal: true
      })
    }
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

  /**
   * 用户点击右上角分享
   */
  onShareAppMessage: function () {

  }
})