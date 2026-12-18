const app = getApp();
Page({

  /**
   * 页面的初始数据
   */
  data: {
    yuding:[],
  },
  jspay:function(){
    if(this.data.yuding.length==0){
      app.util.alert("请选择预定的时间段");
    }else{
      wx.redirectTo({
        url: `/pages/sijiaopay/sijiaopay?id=${this.data.id}&obj=${JSON.stringify(this.data.yuding)}`,
      });
    }
  },
  select:function(e){
    var on = e.currentTarget.dataset.active;
    if(on=='disabled'){
      return;
    }
    var id = e.currentTarget.dataset.id;
    for(var i=0;i<this.data.times.length;i++){
      if(id == this.data.times[i].id){
        if(this.data.times[i].active=="active"){
          this.data.times[i].active="";
          for(var i=0;i<this.data.yuding.length;i++){
            if(id == this.data.yuding[i].id){
              this.data.yuding.splice(i,1);
            }
          }
          this.setData({
            yuding:this.data.yuding
          })

        }else{
          this.data.times[i].active="active";
          var t={
            id:this.data.times[i].id,
            date:this.data.times[i].date,
            date_str:this.data.times[i].date_str,
            start_time_str:this.data.times[i].start_time_str,
            end_time_str:this.data.times[i].end_time_str,
            price:this.data.laoshi.price,
            week:this.data.times[i].week
          };
          this.data.yuding.push(t);
          this.setData({
            yuding:this.data.yuding
          })
        }
      }
      
    }
    this.setData({
      times:this.data.times
    })
  },
  close:function(e){
    var id = e.currentTarget.dataset.id;
    for(var i=0;i<this.data.yuding.length;i++){
      if(id == this.data.yuding[i].id){
        this.data.yuding.splice(i,1);
      }
    }
    this.setData({
      yuding:this.data.yuding
    })

    for(var i=0;i<this.data.times.length;i++){
      if(id == this.data.times[i].id){
        if(this.data.times[i].active=="active"){
          this.data.times[i].active="";
        }else{
          this.data.times[i].active="active";
        }
      }
    }
    this.setData({
      times:this.data.times
    })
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
      if(res.data.errno==0){
        $this.setData({
          laoshi:res.data.data.laoshi,
          times:res.data.data.times,
        });
        wx.hideLoading()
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