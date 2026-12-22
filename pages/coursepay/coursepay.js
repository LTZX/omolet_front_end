const app = getApp()
Page(app.util.page({

  /**
   * 页面的初始数据
   */
  data: {
    buyid:"",
    buyname:"", // 代订对象的昵称（查到了才有）
    youhuima:"",
    jibie:"不使用会员卡",
    buynickname:"帮他人预定",
    //会员卡订单id
    orderid:0,
    id:0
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
      confirm: app.proxyConfirm(d),
      onSuccess: function () { if (d.buyid) { app.setProxy(null); app.globalData.staffDirty = true } },
      total: d.total,
      data: { openid: wx.getStorageSync('openid'), id: d.id, youhuima: d.youhuima, orderid: d.orderid, buyid: d.buyid },
      successUrl: "/pages/coursego/coursego",
      onError: function () { wx.setStorageSync('orderid', 0) }
    })
  },
  vip:function(e){
    var num = e.currentTarget.dataset.num;
    wx.navigateTo({
      url: '/pages/user/mycard/mycard2?id='+this.data.list.id+"&num="+num+"&buyid="+(this.data.buyid || ''),
    })
  },
  youhuima:function(e){
    this.setData({
      youhuima:e.detail.value
    });
  },
  buyid:function(e) {
    // 换了代订的人：之前选的卡是上一个人的，清掉重选
    wx.setStorageSync('orderid', 0)
    wx.setStorageSync('alias', "不使用会员卡")
    app.setProxy(null)
    this.setData({
      buyid:e.detail.value,
      buyname:"",
      buynickname:"帮他人预定",
      orderid:0,
      jibie:"不使用会员卡",
      youhuima:"",
      total:this.data.ori_total
    });
  },
  // 从员工端「代订」页过来：自动填好顾客
  fillProxy:function() {
    var p = app.getProxy()
    if(p) this.setData({ buyid:p.uid, buyname:p.name, buynickname:"帮他人预定 - (" + p.name + ")" })
  },
  CheckBuyID:function() {
    var $this = this
    if($this.data.buyid){
      app.util.json("user/findbyid",{buyid:$this.data.buyid}).then((res) => {
        if(res.data.data.has==0){
          $this.setData({
            buynickname:"帮他人预定",
            buyname:"",
            buyid:""
          })
          app.util.alert(res.data.data.message);
        }else{
          $this.setData({
            buyname:res.data.data.message,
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
    wx.setStorageSync('orderid', 0);
    this.setData({ id:options.id })
    var $this = this;
    // 课程和「是不是员工」一起拉（以前一个接一个）；lite = 不要课程介绍图文，支付页用不上
    app.util.boot(this, function () {
      return Promise.all([
        app.util.get($this, "kecheng/coursedetail", {id:options.id, lite:1}),
        app.util.get($this, "user/employee", {openid:openid}).catch(function (e) { if (e.errno == -2) throw e; return 0 })
      ]).then(function (r) {
        var c = r[0]
        $this.setData({ list:c, total:c.price, ori_total:c.price, user:r[1] })
        if(r[1] >= 2) $this.fillProxy()
      })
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
}))
