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
        // 网络或服务器出错：不改价格（以前会算出 NaN）
        if(res.data.errno!=0 || !res.data.data) return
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
    var d = this.data
    app.payOrder(this, {
      api: "order/buykecheng",
      total: d.total,
      data: { openid: wx.getStorageSync('openid'), id: d.id, youhuima: d.youhuima, orderid: d.orderid, buyid: d.buyid },
      successUrl: "/pages/coursego/coursego",
      onError: function () { wx.setStorageSync('orderid', 0) }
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
      }else{
        app.util.fail(res);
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
        }else{
          app.util.fail(res);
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

  }
})