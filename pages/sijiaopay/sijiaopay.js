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
      app.util.json("order/CheckYouhuima",{openid:openid,youhuima:$this.data.youhuima,type:"sijiao"}).then((res) => {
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
            url: app.util.apiurl()+"order/buysijiao",
            data:{
              openid:openid,
              yuding:JSON.stringify($this.data.yuding),
              youhuima:$this.data.youhuima,
              ori_total:$this.data.ori_total,
              laoshi_id:$this.data.id,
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
                 app.util.alert(res.data.message,"/pages/coursego/coursego");
               }
             }
          })
        }
      }
    })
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