const app = getApp();
Page(app.util.page({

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
  // 当前选中的日期（YYYY-MM-D，和 Home/loading 用的一样）
  curDate:function(){
    var r = this.data.riqi[this.data.index];
    var date = r.m;
    for(var i=0;i<r.days.length;i++){
      if(r.days[i].active==" active"){
        date=date+"-"+r.days[i].day;
      }
    }
    return date;
  },
  select:function(e){
    var on = e.currentTarget.dataset.on;
    if(on=='disabled'){
      return;
    }
    var date = this.curDate();
    var id = e.currentTarget.dataset.id;
    var times = this.data.times;
    var yuding = this.data.yuding;
    for(var i=0;i<times.length;i++){
      if(id != times[i].id){
        continue;
      }
      if(times[i].on=="active"){
        times[i].on="";
        // 同一个时段可以在不同日期各订一次：按时段 + 日期删
        yuding = yuding.filter(function(y){ return !(y.id == id && y.date == date); });
      }else{
        times[i].on="active";
        yuding.push({
          id:times[i].id,
          date:date,
          start:times[i].start,
          end:times[i].end,
          price:this.data.weekend==1 ? times[i].zhoumo : times[i].zhouzhong
        });
      }
    }
    this.setData({ times:times, yuding:yuding })
  },
  close:function(e){
    var id = e.currentTarget.dataset.id;
    var date = e.currentTarget.dataset.date;
    var yuding = this.data.yuding.filter(function(y){ return !(y.id == id && y.date == date); });
    var set = { yuding:yuding };
    // 删的是当前这天的，时段格子也取消选中
    if(date == this.curDate()){
      var times = this.data.times;
      for(var i=0;i<times.length;i++){
        if(id == times[i].id && times[i].on=="active"){
          times[i].on="";
        }
      }
      set.times = times;
    }
    this.setData(set)
  },
  label:function(e){
    var label = e.currentTarget.dataset.label;
    this.setData({ tab:label })
    this.loading();
  },
  loading:function(){
    wx.showLoading({ title: '加载中...'})
    var date = this.curDate();
    this.setData({ now:date })
    var $this = this;
    // 连点几个日期：只认最后一次，慢回来的旧日期不盖掉新的
    var seq = this._timeSeq = (this._timeSeq || 0) + 1;
    app.util.json("Home/loading",{id:this.data.id,date:date,tab:this.data.tab,yuding:JSON.stringify(this.data.yuding)},{page:this,retry:1}).then((res) => {
      if(seq !== $this._timeSeq) return
      wx.hideLoading()
      if(res.data.errno==-2) return
      if(res.data.errno==0){
        $this.setData({
          times:res.data.data.times,
          weekend:res.data.data.w,
        })
      }else{
        app.util.fail(res)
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
    var id = options.id
    this.data.id = id;
    var $this = this;
    app.util.boot(this, function () {
      return app.util.get($this, "Home/jsyuding", {id:id}).then(function (d) {
        $this.setData({ list:d, riqi:d.riqi, weekend:d.w, times:d.times, now:d.now })
      })
    })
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
  // 分享卡的标题、图、文字在 yonya/share.js
  shareAs: 'jsyuding',
  onShareAppMessage: function () { return app.shareCard.send(this) }
}))
