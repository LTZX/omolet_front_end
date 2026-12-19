const app = getApp();
Page({

  /**
   * 页面的初始数据
   */
  data: {
    yuding:[],
  },
  jspay:function(){
    if(!wx.getStorageSync('openid')){
      app.util.alert("请先登录","/pages/login/login");
    }else if(this.data.yuding.length==0){
      app.util.alert("请选择预定的时间段");
    }else{
      wx.redirectTo({
        url: `/pages/sijiaopay/sijiaopay?id=${this.data.id}&obj=${encodeURIComponent(JSON.stringify(this.data.yuding))}`,
      });
    }
  },
  select:function(e){
    // wxml 上是 data-on（以前读 dataset.active 永远是 undefined，已约的时段也能点）
    var on = e.currentTarget.dataset.on;
    if(on=='disabled'){
      return;
    }
    var id = e.currentTarget.dataset.id;
    var times = this.data.times;
    var yuding = this.data.yuding;
    for(var i=0;i<times.length;i++){
      if(id != times[i].id){
        continue;
      }
      if(times[i].active=="active"){
        times[i].active="";
        yuding = yuding.filter(function(y){ return y.id != id; });
      }else{
        times[i].active="active";
        yuding.push({
          id:times[i].id,
          date:times[i].date,
          date_str:times[i].date_str,
          start_time_str:times[i].start_time_str,
          end_time_str:times[i].end_time_str,
          price:this.data.laoshi.price,
          week:times[i].week
        });
      }
    }
    this.setData({ times:times, yuding:yuding })
  },
  close:function(e){
    var id = e.currentTarget.dataset.id;
    var yuding = this.data.yuding.filter(function(y){ return y.id != id; });
    var times = this.data.times;
    for(var i=0;i<times.length;i++){
      if(id == times[i].id && times[i].active=="active"){
        times[i].active="";
      }
    }
    this.setData({ times:times, yuding:yuding })
  },
  label:function(e){
    var label = e.currentTarget.dataset.label;
    this.setData({ tab:label })
    this.loading();
  },

  /**
   * 生命周期函数--监听页面加载
   */
  onLoad: function (options) {
    wx.showLoading({ title: '加载中...'})
    var id = options.id
    this.data.id = id;
    var $this = this;
    app.util.json("Home/sijiao",{id:id}).then((res) => {
      wx.hideLoading()
      if(res.data.errno==0){
        $this.setData({
          laoshi:res.data.data.laoshi,
          times:res.data.data.times,
        });
      }else if(res.data.errno==2){
        app.util.alert(res.data.message || "老师不存在", "back", 1)
      }else{
        app.util.fail(res)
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
    return app.share((this.data.laoshi && this.data.laoshi.name ? this.data.laoshi.name + " 私教" : "omolet 私教"), "/pages/sijiaodetail/sijiaodetail?id=" + o.id, this.data.laoshi && this.data.laoshi.image)
  }
})