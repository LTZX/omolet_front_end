const app = getApp();
Page(app.util.page({

  /**
   * 页面的初始数据
   */
  data: {
    phonenumber:""
  },
  phonenumber:function(e){
    this.setData({
      phonenumber:e.detail.value
    });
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
  save:function() {
    var $this = this;
    var openid = wx.getStorageSync('openid')
    var phonenumber = this.data.phonenumber;
    if(phonenumber.length != 11) {
      app.util.alert("请输入正确手机号");
    } else {
      wx.showLoading({ title: '请稍候', mask: true })
      app.util.json("user/setphone",{openid:openid, mobile:phonenumber}).then((res) => {
        if(res.data.errno==0){
          wx.hideLoading(); $this.setData({ showModal:false });
          wx.redirectTo({
            url: '/pages/coursepay/coursepay?id='+this.data.list.id,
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
          wx.redirectTo({ url: '/pages/coursepay/coursepay?id='+course.id })
          return
        }
        wx.showLoading({ title: '请稍候', mask: true })
        app.util.json("user/getphone",{openid:openid}).then((res) => {
          if(res.data.errno==0){
            var phone = res.data.data;
            wx.hideLoading();
            if(phone === "") {
              $this.setData({ showModal:true });
            } else {
              wx.redirectTo({
                url: '/pages/coursepay/coursepay?id='+this.data.list.id,
              })
            }
          }else{
            wx.hideLoading();
            app.util.fail(res);
          }
        })
      }
    }
  },
  /**
   * 生命周期函数--监听页面加载
   */
  onLoad: function (options) {
    var $this = this;
    $this.setData({ kefu: (app.globalData.config && app.globalData.config.kefu) || "omoletdance" })
    app.util.boot(this, function () {
      return app.util.get($this, "kecheng/coursedetail", {id:options.id,openid:wx.getStorageSync('openid')}).then(function (data) {
        data.shijian = data.start + " " + app.getDay(data.start) + " "
        + data.start_hour + ":" + data.start_minute + "-"
        + data.end_hour + ":" + data.end_minute;
        $this.setData({ list: data })
        return app.util.waitImgs($this, [data.image])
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
  callme: function (e) {
    wx.makePhoneCall({
      phoneNumber: this.data.list.mobile
    })
  },
  gomap: function() {
    wx.openLocation({
      // 库里 jingdu 存的是纬度、weidu 存的是经度（字段名反了），和教室详情页保持一致
      latitude: Number(this.data.list.jingdu),
      longitude: Number(this.data.list.weidu),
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
    return app.share(l.name, "/pages/coursedetail/coursedetail?id=" + o.id, l.image)
  },
  // 朋友圈：单页模式只能看，不能登录下单
  onShareTimeline: function () {
    var o = this.options || {}
    var l = this.data.list || {}
    return { title: (l.name) || "omolet", query: "id=" + o.id }
  }
}))
