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
    var openid = wx.getStorageSync('openid')
    app.util.boot(this, function () {
      return app.util.get($this, "order/myorderdetail", {openid:openid,orderid:options.orderid}).then(function (data) {
        var res = { data: { data: data } };
        if(res.data.data.paytype == "会员卡抵扣") {
          res.data.data.paytype += (" - 卡号: " + res.data.data.vipid);
        } else if(res.data.data.paytype == "优惠券抵扣") {
          res.data.data.paytype += (" -  优惠券: " + res.data.data.youhuima);
        }
        var time = res.data.data.time;
        res.data.data.riqi = time.substring(0, 10) + " " + app.getDay(time);
        res.data.data.shijian = time.substring(11);        
        // 状态、开门/取消按钮、付款方式都以后端为准，不再用列表页带来的 status
        $this.setData({
          list:res.data.data,
          kefu:res.data.data.kefu || (app.globalData.config && app.globalData.config.kefu) || "omoletdance"
        })
      })
    })
  },
  cancelOrder: function(e) {
    // 能不能取消后端已算好（cancel_block 非空就是不能取消的原因）
    if(this.data.list.cancel_block) {
      app.util.alert(this.data.list.cancel_block)
    } else {
      this.setData({showModal:true})
    }
  },
  cancel: function() {
      wx.showLoading({ title: '加载中' })
      var openid = wx.getStorageSync('openid');
      app.util.json("order/cancel",{openid:openid,orderid:this.data.list.orderid}).then((res) => {
        if(res.data.errno==0){
          wx.hideLoading({
            success: (res) => {},
          })
          wx.redirectTo({
            url: '/pages/coursego/coursego?cancel=0'
          })
        } else {
          // 服务端拒绝（过了取消期限、已取消、现金单等）：关掉转圈，把原因告诉用户
          wx.hideLoading()
          app.util.alert(res.data.message || "取消失败")
        }
      })
  },
  copy:function(e){
    var kefu = e.currentTarget.dataset.kefu;
    wx.setClipboardData({
      data:kefu,
      success(res){
        wx.hideLoading()
        wx.showToast({
          title: '复制成功',
          duration:2000
        })
      }
    });
  },
  /**
   * 弹窗
   */
  suommbtn: function () {
    wx.navigateTo({
      url: '/pages/kaimen/kaimen',
    })
    // this.setData({ showModal: true })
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

  }
}))
