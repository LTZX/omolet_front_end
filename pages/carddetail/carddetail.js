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
  // 校验优惠码并算好合计；返回 Promise，结果是 true（可付）/ false（码不能用，已清掉）
  CheckYouhuima:function(){
    var $this = this
    var code = $this.data.youhuima
    if(!code){
      $this.setData({ money:0, total:$this.data.ori_total })
      return Promise.resolve(true)
    }
    var openid = wx.getStorageSync('openid')
    return app.util.json("order/CheckYouhuima",{openid:openid,youhuima:code,type:"vip"}).then((res) => {
      // 等结果期间又改了码：以最新的为准，这次结果作废
      if($this.data.youhuima !== code) return false
      // 服务器出错 / 断网时 res.data.data 是空对象，没有 has：别当成优惠码可用
      var d = (res.data && res.data.errno == 0 && res.data.data) || null;
      if(!d || d.has === undefined){
        $this.setData({ youhuima:"", money:0, total:$this.data.ori_total });
        if(res.data && res.data.errno != -1) app.util.fail(res);
        return false;
      }
      if(d.has==0){
        $this.setData({ youhuima:"", money:0, total:$this.data.ori_total })
        app.util.alert(d.message);
        return false
      }
      var money = Math.min(Number($this.data.ori_total), Number(d.money))
      $this.setData({
        money: money.toFixed(2),
        total: (Number($this.data.ori_total) - money).toFixed(2)
      })
      return true
    })
  },
  topay:function(){
    var $this = this
    var openid = wx.getStorageSync('openid')
    if(!openid){
      app.util.alert("请先登录","/pages/login/login");
      return
    }
    if($this._checking) return
    $this._checking = true
    // 先等优惠码校验完（以前失焦时异步校验，没等结果就按旧合计付款）
    $this.CheckYouhuima().then((ok) => {
      if(!ok){ $this._checking = false; return }
      return app.util.json("order/boughtvip",{openid:openid,vipid:$this.data.list.id}).then((res) => {
        $this._checking = false
        if(res.data.errno!=0){
          app.util.alert(res.data.message,"/pages/card/card",1);
          return
        }
        app.payOrder($this, {
          api: "order/buyvip",
          total: $this.data.total,
          data: { openid: openid, vipid: $this.data.list.id, youhuima: $this.data.youhuima },
          successUrl: "/pages/user/user",
          relaunch: true
        })
      })
    })
  },
  coupon:function(e){
    // 改了码就先撤掉旧优惠，失焦或付款时重新校验
    this.setData({
      youhuima:e.detail.value,
      money:0,
      total:this.data.ori_total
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