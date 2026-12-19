const app = getApp();
Page(app.util.page({

  /**
   * 页面的初始数据
   */
  data: {
    buyid:"",
    buynickname:"帮他人预定",
    youhuima:"",
    jibie:"不使用会员卡"
  },
  CheckYouhuima:function(){
    var $this = this
    if($this.data.youhuima){
      var openid = wx.getStorageSync('openid')
      app.util.json("order/CheckYouhuima",{openid:openid,youhuima:$this.data.youhuima,type:"sijiao"}).then((res) => {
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
    if(!wx.getStorageSync('openid')){
      app.util.alert("请先登录","/pages/login/login");
      return
    }
    // 价格由服务端按老师单价 × 时段数算，不再传 ori_total
    app.payOrder(this, {
      api: "order/buysijiao",
      total: d.total,
      data: { openid: wx.getStorageSync('openid'), yuding: JSON.stringify(d.yuding), youhuima: d.youhuima, laoshi_id: d.id, buyid: d.buyid },
      successUrl: "/pages/coursego/coursego"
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
    // 新详情页会 encodeURIComponent，老的没编码：先按编码过的解，不行再按原样解
    var raw = options.obj || "[]";
    var obj = [];
    try { obj = JSON.parse(decodeURIComponent(raw)); } catch (e) {
      try { obj = JSON.parse(raw); } catch (e2) { obj = []; }
    }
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
      })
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

  }
}))
