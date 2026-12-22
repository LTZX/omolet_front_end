const app = getApp();
Page(app.util.page({

  /**
   * 页面的初始数据
   */
  data: {
    buyid:"",
    buyname:"", // 代订对象的昵称（查到了才有）
    buynickname:"帮他人预定",
    youhuima:"",
    jibie:"不使用会员卡"
  },
  CheckYouhuima:function(){
    var $this = this
    if($this.data.youhuima){
      var openid = wx.getStorageSync('openid')
      app.util.json("order/CheckYouhuima",{openid:openid,youhuima:$this.data.youhuima,type:"jiaoshi"}).then((res) => {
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
  youhuima:function(e){
    this.setData({
      youhuima:e.detail.value
    });
  },
  topay:function(){
    var d = this.data
    app.payOrder(this, {
      api: "order/buyjiaoshi",
      confirm: app.proxyConfirm(d),
      onSuccess: function () { if (d.buyid) { app.setProxy(null); app.globalData.staffDirty = true } },
      total: d.total,
      data: { openid: wx.getStorageSync('openid'), yuding: JSON.stringify(d.yuding), youhuima: d.youhuima, orderid: d.orderid, room_id: d.id, buyid: d.buyid },
      successUrl: "/pages/coursego/coursego",
      onError: function () { wx.setStorageSync('orderid', 0) }
    })
  },
  vip:function(e){
    wx.navigateTo({
      url: `/pages/user/mycard/mycard3?id=${this.data.id}&obj=${JSON.stringify(this.data.yuding)}&buyid=${this.data.buyid || ''}`,
      // url: `/pages/user/mycard/mycard3?obj=${JSON.stringify(this.data.yuding)}`,
    });
  },
  /**
   * 生命周期函数--监听页面加载
   */
  buyid:function(e) {
    // 换了代订的人：之前选的卡是上一个人的，清掉重选
    wx.setStorageSync('orderid', 0)
    wx.setStorageSync('vipalias', "不使用会员卡")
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
  onLoad: function (options) {
    var openid = wx.getStorageSync('openid')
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
      total:total.toFixed(2),
      ori_total:total.toFixed(2)
    })
    var $this = this;
    // 退订说明（首页数据里的）和「是不是员工」一起拉；首页数据本机有就不用再拉
    app.util.boot(this, function () {
      var cfg = app.globalData.config ? Promise.resolve() : app.loadHome()
      return Promise.all([
        cfg,
        app.util.get($this, "user/employee", {openid:openid}).catch(function (e) { if (e.errno == -2) throw e; return 0 })
      ]).then(function (r) {
        $this.setData({ tuiding:(app.globalData.config || {}).tuiding || "", user:r[1] })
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
    var vipalias = wx.getStorageSync('vipalias')
    var $this = this;
    // 从选卡页回来：优惠码清掉重填（和课程/活动支付页一致），免得确认框按原价、服务端按折后价扣
    $this.setData({ orderid:orderid, jibie:vipalias, youhuima:"" })
    // VIP selected
    if(orderid>0){
      $this.setData({ total:"0.00" })
    }else{
      var total=0;
      for(var i=0;i<this.data.yuding.length;i++){
        total+=Number(this.data.yuding[i].price);
      }
      this.setData({ total:total.toFixed(2) })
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
