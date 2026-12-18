const app = getApp();
Page({

  /**
   * 页面的初始数据
   */
  data: {
    hideLoading:false,
    phonenumber:"",
  },
  initTime:function(start, end) {
    var startTime = parseInt(start.substring(0, 2));
    var localTime = [];
    while(start !== end) {
      startTime = startTime + 1;
      var endTime  = startTime + ":00";
      localTime.push({"start" : start, "end": endTime, "active":""});
      start = endTime;
    }
    localTime[0]['active'] = "active";
    this.setData({"time":localTime});
  },
  time:function(e){
    var k = e.currentTarget.dataset.k;
    for(var i=0;i<this.data.time.length;i++){
      if(i==k){
        this.data.time[i].active=" active";
      }else{
        this.data.time[i].active="";
      }
    }
    this.setData({
      time: this.data.time,
      start:this.data.time[k].start,
      end:this.data.time[k].end
    })
  },
  phonenumber:function(e){
    this.setData({
      phonenumber:e.detail.value
    });
  },
  save:function() {
    var $this = this;
    var openid = wx.getStorageSync('openid')
    var phonenumber = this.data.phonenumber;
    if(phonenumber.length != 11) {
      app.util.alert("请输入正确手机号");
    } else {
      $this.setData({ hideLoading:false })
      app.util.json("user/setphone",{openid:openid, mobile:phonenumber}).then((res) => {
        if(res.data.errno==0){
          $this.setData({ hideLoading:true, showModal:false });
          wx.redirectTo({
            url: '/pages/coursepay/coursepay?id='+this.data.list.id,
          })
        }
      })
    }
  },
  to:function(){
    var $this = this;
    var openid = wx.getStorageSync('openid')
    if(!openid){
      app.util.alert("请先登录","/pages/login/login");
    }else{
      var course = this.data.list;
      if(course.yiding >= course.total) {
        app.util.alert("活动已满")
      } else {
        $this.setData({ hideLoading:false })
        app.util.json("user/getphone",{openid:openid}).then((res) => {
          if(res.data.errno==0){
            var phone = res.data.data;
            $this.setData({ hideLoading:true });
            if(phone === "") {
              $this.setData({ showModal:true });
            } else {
              wx.redirectTo({
                url: '/pages/activitypay/activitypay?id='+this.data.list.id+'&start=' + this.data.start+'&end=' + this.data.end,
              })
            } // 输入手机号
          } 
        }) // 手机号
      } // 预定已满
    } // 是否登陆
  },
  copy:function(e){
    var kefu = e.currentTarget.dataset.kefu;
    wx.setClipboardData({
      data:kefu,
      success(res){
        wx.hideLoading()
        wx.showToast({
          title: '复制成功',
          duration:2000
        })
      }
    });
  },
  /**
   * 生命周期函数--监听页面加载
   */
  onLoad: function (options) {
    var $this = this;
    app.util.json("activity/activitydetail",{id:options.id,past:options.past}).then((res) => {
      if(res.data.errno==0){
        if(res.data.data.shijian == "自选时段") {
          $this.initTime(res.data.data.start_time_str, res.data.data.end_time_str);
          $this.setData({
            start:$this.data.time[0].start,
            end:$this.data.time[0].end,
          })
        } else {
          $this.setData({
            start:res.data.data.start_time_str,
            end:res.data.data.end_time_str,
          })
        }
        $this.setData({
          list:res.data.data,
          past:options.past,
          hideLoading:true
        })
      }
    });
  },
  //预览图片
  previewImage: function (e) {
    var current = e.target.dataset.src;

    wx.previewImage({
      current: current, // 当前显示图片的http链接  
      urls: this.data.list.thumb // 需要预览的图片http链接列表  
    })
  },
  callme: function (e) {
    wx.makePhoneCall({
      phoneNumber: this.data.list.mobile
    })
  },
  gomap: function() {
    wx.openLocation({
      latitude: Number(this.data.list.weidu),
      longitude: Number(this.data.list.jingdu),
      address: this.data.list.address,
      name: this.data.list.name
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

  },

  // 分享：标题、图取当前内容，路径带参数，对方点开就是这一页
  onShareAppMessage: function () {
    var o = this.options || {}
    var l = this.data.list || {}
    return app.share(l.name, "/pages/activitydetail/activitydetail?id=" + o.id + (o.past ? "&past=" + o.past : ""), l.image)
  },
  // 朋友圈：单页模式只能看，不能登录下单
  onShareTimeline: function () {
    var o = this.options || {}
    var l = this.data.list || {}
    return { title: (l.name) || "omolet", query: "id=" + o.id + (o.past ? "&past=" + o.past : "") }
  }
})