const app = getApp();
Page({

  /**
   * 页面的初始数据
   */
  data: {
    buyid:"",
    buynickname:"帮他人预定",
    youhuima:"",
    jibie:"不使用会员卡",
    hideLoading:false
  },
  CheckYouhuima:function(){
    var $this = this
    if($this.data.youhuima){
      var openid = wx.getStorageSync('openid')
      app.util.json("order/CheckYouhuima",{openid:openid,youhuima:$this.data.youhuima,type:"jiaoshi"}).then((res) => {
        if(res.data.data.has==0){
          $this.setData({
            youhuima:"",
            total:$this.data.ori_total
          })
          app.util.alert(res.data.data.message);
        }else{
          $this.setData({
            money:(Math.min($this.data.ori_total, res.data.data.money)).toFixed(2)
          })
          $this.setData({
            total:($this.data.ori_total-$this.data.money).toFixed(2)
          })
        }
      })
    } else {
      $this.setData({
        total:$this.data.ori_total
      })
    }
  },
  youhuima:function(e){
    this.setData({
      youhuima:e.detail.value
    });
  },
  topay:function(){
    var $this = this;
    var openid = wx.getStorageSync('openid')
    wx.showModal({
      title: '确认支付',
      content: '确认支付' + $this.data.total + '元？',
      success: function (res) {
        if (res.confirm) {
          wx.request({
            url: app.util.apiurl()+"order/buyjiaoshi",
            data:{
              openid:openid,
              yuding:JSON.stringify($this.data.yuding),
              youhuima:$this.data.youhuima,
              orderid:$this.data.orderid,
              room_id:$this.data.id,
              buyid:$this.data.buyid
            },
            header: {
              'Content-Type': 'application/x-www-form-urlencoded'
            },
            method: 'post',
            'cachetime': '0',
             success(res) {
               if (res.data.errno==0) {

                wx.requestPayment({
                  'timeStamp': res.data.data.timeStamp,
                  'nonceStr': res.data.data.nonceStr,
                  'package': res.data.data.package,
                  'signType': 'MD5',
                  'paySign': res.data.data.paySign,
                  'success': function (res) {
                    wx.showToast({
                      title: '支付成功',
                      duration: 2000,
                      success() {
                        wx.redirectTo({
                          url: '/pages/coursego/coursego',
                        })
                      }
                    })
                  },
                  'fail': function (res) {
                    //js.alert("支付失败");
                  }
                })
               }else{
                 wx.setStorageSync('orderid', 0)
                 app.util.alert(res.data.message,"/pages/coursego/coursego");
               }
             }
          })
        }
      }
    })
  },
  vip:function(e){
    wx.navigateTo({
      url: `/pages/user/mycard/mycard3?id=${this.data.id}&obj=${JSON.stringify(this.data.yuding)}`,
      // url: `/pages/user/mycard/mycard3?obj=${JSON.stringify(this.data.yuding)}`,
    });
  },
  /**
   * 生命周期函数--监听页面加载
   */
  buyid:function(e) {
    this.setData({
      buyid:e.detail.value
    });
  },
  CheckBuyID:function() {
    var $this = this
    if($this.data.buyid){
      app.util.json("user/findbyid",{buyid:$this.data.buyid}).then((res) => {
        if(res.data.data.has==0){
          $this.setData({
            buynickname:"帮他人预定",
            buyid:""
          })
          app.util.alert(res.data.data.message);
        }else{
          $this.setData({
            buynickname:"帮他人预定 - (" + res.data.data.message + ")",
          })
        }
      })
    }
  },
  onLoad: function (options) {
    var openid = wx.getStorageSync('openid')
    app.util.json("user/employee",{openid:openid}).then((res) => {
      if(res.data.errno==0){
        this.setData({
          user:res.data.data
        })
      }
    })    
    wx.setStorageSync('orderid', 0)
    wx.setStorageSync('vipalias', "不使用会员卡")
    const obj = JSON.parse(options.obj);
    this.setData({
      yuding:obj,
      id:options.id
    })
    var total=0;
    for(var i=0;i<obj.length;i++){
      total+=Number(obj[i].price);
    }
    this.setData({
      total:total,
      ori_total:total
    })
    var $this = this;
    $this.setData({
      tuiding:app.globalData.config.tuiding,
      hideLoading:true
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
    var orderid = wx.getStorageSync('orderid')
    var vipalias = wx.getStorageSync('vipalias')
    var $this = this;
    $this.setData({ orderid:orderid, jibie:vipalias})
    // VIP selected
    if(orderid>0){
      $this.setData({ total:0.00 })
    }else{
      var total=0;
      for(var i=0;i<this.data.yuding.length;i++){
        total+=Number(this.data.yuding[i].price);
      }
      this.setData({ total:total })
    }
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