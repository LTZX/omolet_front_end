const app = getApp();
Page({

  /**
   * 页面的初始数据
   */
  data: {
    //分类
    yday_li: [],
    index:0,
    tab:1,
    yuding:[],
    weekend:0
  },
  jspay:function(){
    if(this.data.yuding.length==0){
      app.util.alert("请选择预定的时间段");
    }else{
      wx.redirectTo({
        url: `/pages/jspay/jspay?id=${this.data.id}&type=${this.data.list.type}&obj=${JSON.stringify(this.data.yuding)}`,
      });
    }
   
  },
  select:function(e){
    var on = e.currentTarget.dataset.on;
    if(on=='disabled'){
      return;
    }
    var date = this.data.riqi[this.data.index].m;
    for(var i=0;i<this.data.riqi[this.data.index].days.length;i++){
      if(this.data.riqi[this.data.index].days[i].active==" active"){
        date=date+"-"+this.data.riqi[this.data.index].days[i].day;
      }
    }

    var id = e.currentTarget.dataset.id;
    for(var i=0;i<this.data.times.length;i++){
      if(id == this.data.times[i].id){
        if(this.data.times[i].on=="active"){
          this.data.times[i].on="";
          for(var i=0;i<this.data.yuding.length;i++){
            if(id == this.data.yuding[i].id){
              this.data.yuding.splice(i,1);
            }
          }
          this.setData({
            yuding:this.data.yuding
          })

        }else{
          this.data.times[i].on="active";
          if(this.data.weekend==1){
            var price = this.data.times[i].zhoumo
          }else{
            var price = this.data.times[i].zhouzhong
          }
          var t={
            id:this.data.times[i].id,
            date:date,
            start:this.data.times[i].start,
            end:this.data.times[i].end,
            price:price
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
        if(this.data.times[i].on=="active"){
          this.data.times[i].on="";
        }else{
          this.data.times[i].on="active";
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
  loading:function(){
    wx.showLoading({ title: '加载中...'})
    var date = this.data.riqi[this.data.index].m;
    for(var i=0;i<this.data.riqi[this.data.index].days.length;i++){
      if(this.data.riqi[this.data.index].days[i].active==" active"){
        date=date+"-"+this.data.riqi[this.data.index].days[i].day;
      }
    }
    this.setData({ now:date })
    var $this = this;
    app.util.json("Home/loading",{id:this.data.id,date:date,tab:this.data.tab,yuding:JSON.stringify(this.data.yuding)}).then((res) => {
      if(res.data.errno==0){
        $this.setData({
          times:res.data.data.times,
          weekend:res.data.data.w,
        })
        wx.hideLoading()
      }
    });
  },
  days:function(e){
    var k = e.currentTarget.dataset.k;
    for(var i=0;i<this.data.riqi[this.data.index].days.length;i++){
      if(i==k){
        this.data.riqi[this.data.index].days[i].active=" active";
      }else{
        this.data.riqi[this.data.index].days[i].active="";
      }
    }
    this.setData({
      riqi:this.data.riqi
    })
    this.loading();
  },
  zuo:function(){
    this.setData({ tab:1 })
    if(this.data.index>0){
      this.setData({ index:this.data.index-1 })
    }else{
      this.setData({ index:0 })
    }
    this.loading();
  },
  you:function(){
    this.setData({ tab:1 })
    if(this.data.index<2){
      this.setData({ index:this.data.index+1 })
    }else{
      this.setData({ index:2 })
    }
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
    app.util.json("Home/jsyuding",{id:id}).then((res) => {
      if(res.data.errno==0){
        $this.setData({
          list:res.data.data,
          riqi:res.data.data.riqi,
          weekend:res.data.data.w,
          times:res.data.data.times,
          now:res.data.data.now
        })
        wx.hideLoading()
      }
    });
  },
  fhbtn:function(){
    wx.navigateBack({
      delta: 0,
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

  /**
   * 用户点击右上角分享
   */
  onShareAppMessage: function () {

  }
})