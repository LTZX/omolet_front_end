const app = getApp();
Page(app.util.page({

  /**
   * 页面的初始数据
   */
  data: {
   tab:1,
  },
  tab:function(e){
    var tab = e.currentTarget.dataset.tab;
    this.setData({
      tab:tab
    })
    this.reload();
  },
  back:function(e){
    if(e.currentTarget.dataset.orderid != 0 
      && this.data.amount > e.currentTarget.dataset.sheng) {
      app.util.alert("剩余次数不足")
    } else {
      wx.setStorageSync('orderid', e.currentTarget.dataset.orderid);
      wx.setStorageSync('vipalias', e.currentTarget.dataset.vipalias);
      wx.navigateBack({ delta:1 });
    }
  },
  /**
   * 生命周期函数--监听页面加载
   */
  onLoad: function (options) {
    this._opt = options;
    app.util.boot(this, function () { return this.load(options) });
  },
  // 重新拉（换 tab、回到这页）：不盖住页面，旧列表先留着
  reload: function () {
    app.util.boot(this, function () { return this.load(this._opt) }, { soft: true });
  },
  load: function (options) {
    var $this = this;
    const obj = JSON.parse(options.obj);
    var openid = wx.getStorageSync('openid')
    // 代订（付款页带了 buyid）：列顾客的卡，员工自己的卡排在后面
    var pull = options.buyid ? app.util.staff("staff.users/paycards", {uid:options.buyid,type:"jiaoshi",id:obj[0]['id'],num:obj.length}, { page:this, quiet:true, retry:1 }).then(function (d) {
      if(d && d.errno == 0) return d.data
      var e = new Error((d && d.message) || '加载失败，请稍后重试')
      e.errno = d ? d.errno : -1
      throw e
    }) : app.util.get(this, "vip/mycard", {openid:openid,tab:1,type:"jiaoshi",id:obj[0]['id'],num:obj.length})
    return pull.then((data) => {
        var res = { data: { errno: 0, data: data } };
        for(var i = 0; i < res.data.data.length; i++) {
          if(res.data.data[i].Ctype === 'kecheng') {
            res.data.data[i].unit = '小时';
          } else {
            res.data.data[i].unit = '次';
          }
        }
        $this.setData({
          list:res.data.data,
          amount:obj.length,
          proxy:!!options.buyid
        })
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

  }
}))
