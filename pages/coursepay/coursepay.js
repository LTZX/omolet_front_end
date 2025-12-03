const app = getApp()
Page({

  /**
   * 页面的初始数据
   */
  data: {
    buyid:"",
    youhuima:"",
    jibie:"不使用会员卡",
    buynickname:"帮他人预定",
    //会员卡订单id
    orderid:0,
    id:0,
    hideLoading:false
  },
  CheckYouhuima:function(){
    var $this = this
    if($this.data.youhuima){
      var openid = wx.getStorageSync('openid')
      app.util.json("order/CheckYouhuima",{openid:openid,youhuima:$this.data.youhuima,type:"kecheng"}).then((res) => {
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
  topay:function(){
    var $this = this;
    var openid = wx.getStorageSync('openid')
   
    wx.showModal({
      title: '确认支付',
      content: '确认支付' + $this.data.total + '元？',
      success: function (res) {
        if (res.confirm) {
          wx.request({
            url: app.util.apiurl()+"order/buykecheng",
            data:{
              openid:openid,
              id:$this.data.id,
              youhuima:$this.data.youhuima,
              orderid:$this.data.orderid,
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
                }) // 要求支付
               }else{
                 wx.setStorageSync('orderid', 0)
                 app.util.alert(res.data.message,"/pages/coursego/coursego");
               } // 订单失败
             } // 订单
          }) // 生成订单
        }
      } // 确认支付
    })
  },
  vip:function(e){
    var num = e.currentTarget.dataset.num;
    wx.navigateTo({
      url: '/pages/user/mycard/mycard2?id='+this.data.list.id+"&num="+num,
    })
  },
  youhuima:function(e){
    this.setData({
      youhuima:e.detail.value
    });
  },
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
  /**
   * 生命周期函数--监听页面加载
   */
  onLoad: function (options) {
    var openid = wx.getStorageSync('openid')
    app.util.json("user/employee",{openid:openid}).then((res) => {
      if(res.data.errno==0){
        this.setData({
          user:res.data.data
        })
      }
    }) 
    wx.setStorageSync('orderid', 0);
    // var orderid = wx.getStorageSync('orderid')
    this.setData({
      // orderid:orderid,
      id:options.id
    })
    var $this = this;
    app.util.json("kecheng/coursedetail",{id:options.id}).then((res) => {
      if(res.data.errno==0){
        $this.setData({
          list:res.data.data,
          total:res.data.data.price,
          ori_total:res.data.data.price,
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
    var orderid = wx.getStorageSync('orderid')
    var alias = wx.getStorageSync('alias')
    var $this = this;
    $this.setData({
      youhuima:""
    })
    if(orderid>0){
      app.util.json("kecheng/getvip",{orderid:orderid}).then((res) => {
        if(res.data.errno==0){
          $this.setData({
            orderid:orderid,
            jibie:alias,
            total:"0.00"
          })
        }
      });
    }else{
      this.setData({
        orderid:orderid,
        jibie:"不使用会员卡"
      })
      if($this.data.list!=undefined){
        this.setData({
          total:$this.data.list.price,
        })
      }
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