const app = getApp()
Page({

  /**
   * 页面的初始数据
   */
  data: {
    youhuima:"",
    jibie:"不使用会员卡",
    //会员卡订单id
    orderid:0,
    id:0,
    hideLoading:false
  },
  CheckYouhuima:function(){
    var $this = this
    if($this.data.youhuima){
      var openid = wx.getStorageSync('openid')
      app.util.json("order/CheckYouhuima",{openid:openid,youhuima:$this.data.youhuima,type:"kecheng",order_type:"activity"}).then((res) => {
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
    // 活动后端不支持会员卡抵扣（按原价收），所以不传 orderid
    app.payOrder(this, {
      api: "activity/buyactivity",
      total: d.total,
      data: { openid: wx.getStorageSync('openid'), id: d.id, youhuima: d.youhuima, start: d.start, end: d.end },
      successUrl: "/pages/coursego/coursego"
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
  /**
   * 生命周期函数--监听页面加载
   */
  onLoad: function (options) {
    wx.setStorageSync('orderid', 0);
    // var orderid = wx.getStorageSync('orderid')
    this.setData({
      // orderid:orderid,
      id:options.id,
      start: options.start,
      end: options.end
    })
    var $this = this;
    app.util.json("activity/activitydetail",{id:options.id}).then((res) => {
      if(res.data.errno==0){
        $this.setData({
          list:res.data.data,
          total:res.data.data.price,
          ori_total:res.data.data.price,
          hideLoading:true,
          start: options.start,
          end: options.end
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