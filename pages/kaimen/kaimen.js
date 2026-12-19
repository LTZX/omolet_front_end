const app = getApp()
Page({

  /**
   * 页面的初始数据
   */
  data: {
    list:[],
    door_pwd:"",
    hideLoading:false,
    hideLoadingKaisuo:true
  },
  kaimen:function(e){
    var $this = this
    var openid = wx.getStorageSync('openid')
    if(!openid){
      app.util.alert("请先登录","/pages/login/login");
    }
    else{
      // 开锁请求没回来前再点无效（以前连点会连发几次开锁）
      if($this._opening) return
      $this._opening = true
      $this.setData({ hideLoadingKaisuo: false })
      app.util.json("ttlock/kaisuo",{orderid:this.data.orderid,openid:openid,lockid:this.data.lockid}).then((res) => {
        $this._opening = false
        if(res.data.data && res.data.data.errcode==0){
          $this.setData({
            showModal: false,
            hideLoadingKaisuo: true
          })
          app.util.alert("开锁成功\r\n客服微信: omoletdance");
        }else{
          $this.setData({ hideLoadingKaisuo: true })
          var hr = new Date().getHours();
          if(hr > 21 || hr < 8) {
            app.util.alert("密码: " + $this.data.lock_pwd + "\r\n微信客服omoletdance")
          } else {
            app.util.alert("请重试或联系工作人员\r\n微信客服omoletdance")
          }
        }
      })
    }
  },
  /**
   * 生命周期函数--监听页面加载
   */
  onLoad: function (options) {
    var openid = wx.getStorageSync('openid')
    if(!openid){
      // 登录页登好会 navigateBack 回来，onShow 里再拉列表
      this._needLoad = true
      app.util.alert("请先登录","/pages/login/login");
    }else{
      this.loadList()
    }
  },
  onShow: function () {
    if(this._needLoad && wx.getStorageSync('openid')){
      this._needLoad = false
      this.loadList()
    }
  },
  // 拉本人可开门的预约。门锁密码到开始前 10 分钟、大门密码到过了取消期限才会下发，
  // 所以点「开门」时再拉一次，页面停留很久也能拿到最新的。
  loadList: function (cb) {
    var $this = this;
    var openid = wx.getStorageSync('openid')
    app.util.json("Order/kaimen",{openid:openid}).then((res) => {
      if(res.data.errno==0){
        $this.setData({
          list:res.data.data,
          hideLoading:true,
        })
        if(cb) cb(res.data.data)
      }else{
        $this.setData({ hideLoading:true });
        app.util.fail(res);
      }
    })
  },
  // 大门密码：新后端随预约下发；旧后端没有这个字段，退回首页门店数据（兼容小程序先于后端上线）
  doorPwd: function (item) {
    if(item.door_pwd) return item.door_pwd
    var g = app.globalData
    if(g.stores && g.dic && g.stores[g.dic[item.store_id]] && g.stores[g.dic[item.store_id]].door_pwd) {
      return g.stores[g.dic[item.store_id]].door_pwd
    }
    return ""
  },
  /**
   * 弹窗
   */
  kaimenbtn: function (e) {
    var $this = this;
    var ds = e.currentTarget.dataset;
    var start = app.minusTenMin(app.parseTime(ds.start));
    this.loadList(function (list) {
      // 用刚拉到的同一条预约（门锁密码、大门密码可能刚到下发时间）
      var item = list.find(function (x) { return x.id == ds.id }) || {
        lock_pwd: ds.lock_pwd, lockid: ds.lockid, orderid: ds.orderid, store_id: ds.store_id, door_pwd: ds.door_pwd
      }
      var door_pwd = $this.doorPwd(item)
      $this.setData({
        lock_pwd:item.lock_pwd,
        lockid:item.lockid,
        orderid:item.orderid,
        door_pwd:door_pwd
      })
      if(new Date() < start) {
        app.util.alert("预定时段开始前10分钟才可开门\n" + (door_pwd ? "大门密码: " + door_pwd : "大门密码在过了取消期限后显示"))
      } else {
        $this.setData({
          showModal: true
        })
      }
    })
  },
  /**
   * 隐藏模态对话框
   */
  hideModal: function () {
    this.setData({
      showModal: false
    });
  },
  /**
   * 对话框取消按钮点击事件
   */
  onCancel: function () {
    this.hideModal();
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

  }
})