const app = getApp();
Page(app.util.page({

  /**
   * 页面的初始数据
   */
  data: {
    tab:"all",
    status:1,
  },
  tab:function(e){
    var tab = e.currentTarget.dataset.tab;
    this.setData({ tab:tab})
    this.reload();
  },
  // 1:待使用 2:进行中 3:已完成
  status:function(e){
    var status = e.currentTarget.dataset.status;
    this.setData({ status:status})
    this.reload();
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
  // 每页 20 条，滑到底再拉下一页
  load: function (options, pageNo) {
    var $this = this;
    var openid = wx.getStorageSync('openid');
    pageNo = pageNo || 1;
    var q = {openid:openid,tab:$this.data.tab,status:$this.data.status,page:pageNo};
    var req = pageNo == 1 ? app.util.get(this, "order/myorder", q)
      : app.util.json("order/myorder", q, { page: this, retry: 1 }).then(function (res) {
        if(res.data.errno == 0) return res.data.data;
        if(res.data.errno != -1 && res.data.errno != -2) app.util.fail(res);
        return null;
      });
    // 换 tab 后旧 tab 的下一页回来了：丢掉
    var key = $this.data.tab + '/' + $this.data.status;
    return req.then((data) => {
      if(!data || key != $this.data.tab + '/' + $this.data.status) return;
      for(var i = 0; i < data.length; i++) {
        var time = data[i].yuding_time || '';
        data[i].riqi = time.substring(0, 10) + " " + app.getDay(time);
        data[i].shijian = time.substring(11);
      }
      $this.pageNo = pageNo;
      $this.setData({
        list: pageNo == 1 ? data : ($this.data.list || []).concat(data),
        hasMore: data.length >= 20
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
  // 从订单详情取消回来要刷新；第一次显示时 onLoad 已经在拉了
  onShow: function () {
    if (this._shown) this.reload();
    this._shown = true;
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
    if(!this.data.hasMore || this._more) return;
    var $this = this;
    this._more = true;
    this.load(this._opt, (this.pageNo || 1) + 1).then(function () { $this._more = false; }, function () { $this._more = false; });
  }
}))
