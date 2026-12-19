const app = getApp();
Page(app.util.page({

  /**
   * 页面的初始数据
   */
  data: {
    phonenumber:"",
  },
  initTime:function(start, end) {
    // 按整点切成一小时一段。以前用 while(start !== end)，结束时间不是整点或小时没补零（9:00 vs 09:00）就死循环卡住页面
    var pad = function (h) { return (h < 10 ? "0" : "") + h + ":00" }
    var startHour = parseInt(start, 10);
    var endHour = parseInt(end, 10);
    var localTime = [];
    for(var h = startHour; h < endHour && h < 24; h++) {
      localTime.push({"start" : h == startHour ? start : pad(h), "end": pad(h + 1), "active":""});
    }
    if(localTime.length == 0) {
      localTime.push({"start" : start, "end": end, "active":""});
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
      wx.showLoading({ title: '请稍候', mask: true });
      app.util.json("user/setphone",{openid:openid, mobile:phonenumber}).then((res) => {
        if(res.data.errno==0){
          wx.hideLoading(); $this.setData({ showModal:false });
          wx.redirectTo({
            // 以前这里跳的是课程支付页，新用户填完手机号会落到同 id 的课程上
            url: '/pages/activitypay/activitypay?id='+this.data.list.id+'&start=' + this.data.start+'&end=' + this.data.end,
          })
        }else{
          wx.hideLoading();
          app.util.fail(res);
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
      var course = this.data.list || {};
      // 能不能报名由后端给（total<=0 是不限名额，以前被当成已满）
      if(!course.can_book) {
        app.util.alert(course.book_text || "暂不能报名")
      } else {
        // 详情里已经说了有手机号：直接去付款，不用再问一次服务器
        if(course.has_phone) {
          wx.redirectTo({ url: '/pages/activitypay/activitypay?id='+course.id+'&start=' + this.data.start+'&end=' + this.data.end })
          return
        }
        wx.showLoading({ title: '请稍候', mask: true });
        app.util.json("user/getphone",{openid:openid}).then((res) => {
          if(res.data.errno==0){
            var phone = res.data.data;
            wx.hideLoading();
            if(phone === "") {
              $this.setData({ showModal:true });
            } else {
              wx.redirectTo({
                url: '/pages/activitypay/activitypay?id='+this.data.list.id+'&start=' + this.data.start+'&end=' + this.data.end,
              })
            } // 输入手机号
          }else{
            wx.hideLoading();
            app.util.fail(res);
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
    $this.setData({ kefu: (app.globalData.config && app.globalData.config.kefu) || "omoletdance" })
    app.util.boot(this, function () {
      return app.util.get($this, "activity/activitydetail", {id:options.id,openid:wx.getStorageSync('openid')}).then(function (d) {
        if(d.shijian == "自选时段") {
          $this.initTime(d.start_time_str, d.end_time_str);
          $this.setData({ start:$this.data.time[0].start, end:$this.data.time[0].end })
        } else {
          $this.setData({ start:d.start_time_str, end:d.end_time_str })
        }
        $this.setData({ list:d })
        return app.util.waitImgs($this, [d.image])
      })
    })
  },
  //预览图片
  previewImage: function (e) {
    var current = e.target.dataset.src;

    wx.previewImage({
      current: current, // 当前显示图片的http链接  
      urls: this.data.list.thumb // 需要预览的图片http链接列表  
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
    return app.share(l.name, "/pages/activitydetail/activitydetail?id=" + o.id, l.image)
  },
  // 朋友圈：单页模式只能看，不能登录下单
  onShareTimeline: function () {
    var o = this.options || {}
    var l = this.data.list || {}
    return { title: (l.name) || "omolet", query: "id=" + o.id }
  }
}))
