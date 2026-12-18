const app = getApp();
Page({

  /**
   * 页面的初始数据
   */
  data: {
    youhuima:"",
    hideLoading:false,
    money:0 //优惠金额
  },
  CheckYouhuima:function(){
    var $this = this
    if($this.data.youhuima){
      var openid = wx.getStorageSync('openid')
      app.util.json("order/CheckYouhuima",{openid:openid,youhuima:$this.data.youhuima,type:"vip"}).then((res) => {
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
    var $this =this
    var openid = wx.getStorageSync('openid')
    if(!openid){
      app.util.alert("请先登录","/pages/login/login");
    }else{
      var price = this.data.total
      app.util.json("order/boughtvip",{openid:openid,vipid:$this.data.list.id}).then((res) => {
        if(res.data.errno==0){
          wx.showModal({
            title: '确认支付',
            content: '确认支付' + price + '元？',
            success: function (res) {
              if (res.confirm) {
                wx.request({
                  url: app.util.apiurl()+"order/buyvip",
                  data:{
                    openid:openid,
                    vipid:$this.data.list.id,
                    youhuima:$this.data.youhuima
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
                              wx.reLaunch({
                                url: '/pages/user/user',
                              })
                            }
                          })
                        },
                        'fail': function (res) {
                          //js.alert("支付失败");
                        }
                      })
                    }else{
                      app.util.alert(res.data.message,"/pages/card/card");
                    }
                  }
                })
              }
            }
          })
        } else {
          app.util.alert(res.data.message,"/pages/card/card",1);
        }
      })
    }
  },
  coupon:function(e){
    this.setData({
      youhuima:e.detail.value
    });
  },
  /**
   * 生命周期函数--监听页面加载
   */
  onLoad: function (options) {
    var $this = this;
    app.util.json("vip/detail",{id:options.id}).then((res) => {
      if(res.data.errno==0){
        $this.setData({
          list:res.data.data,
          ori_total:res.data.data.total,
          total:res.data.data.total,
          hideLoading:true,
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
  // 分享：标题、图取当前内容，路径带参数，对方点开就是这一页
  onShareAppMessage: function () {
    var o = this.options || {}
    var l = this.data.list || {}
    return app.share(l.alias || l.name, "/pages/carddetail/carddetail?id=" + o.id, l.css)
  },
  // 朋友圈：单页模式只能看，不能登录下单
  onShareTimeline: function () {
    var o = this.options || {}
    var l = this.data.list || {}
    return { title: (l.alias || l.name) || "omolet", query: "id=" + o.id }
  }
})