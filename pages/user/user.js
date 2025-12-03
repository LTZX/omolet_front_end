const app = getApp()
Page({

  /**
   * 页面的初始数据
   */
  /**
   * 生命周期函数--监听页面加载
   */
  onLoad: function (options) {
    wx.showLoading({ title: '加载中...'})

    app.editTabBar();
    var $this = this;
    var openid = wx.getStorageSync('openid')
    if(!openid){
      var avatar = wx.getStorageSync('avatar')
      var nickname = wx.getStorageSync('nickname')
      $this.setData({
        avatar:"/images/userimg.jpg",
        nickname:"未登录",
        sign:"ta很懒，什么也没留下~",
        vipname:"普通会员",
        config:app.globalData.config
      })
      wx.hideLoading()
    }else{
      app.util.json("user/info",{openid:openid}).then((res) => {
        if(res.data.errno==0){
          $this.setData({
            user:res.data.data,
            avatar:res.data.data.avatar,
            nickname:res.data.data.nickname,
            sign:res.data.data.sign,
            vipname:res.data.data.vipname,
            config:app.globalData.config,
            id:res.data.data.id
          })
          wx.hideLoading()
        }
      });
    }
  },
  iinfo:function(){
    var openid = wx.getStorageSync('openid')
    if(!openid){
      app.util.alert("请先登录","/pages/login/login");
    }else{
      wx.navigateTo({
        url: '/pages/user/iinfo/iinfo',
      })
    }
  },
  myadvice:function(){
    var openid = wx.getStorageSync('openid')
    if(openid){
      wx.navigateTo({
        url: '/pages/user/advice/advice',
      })
    }else{
      app.util.alert("请先登录","/pages/login/login");
    }
    
  },
  myorder:function(){
    var openid = wx.getStorageSync('openid')
    if(openid){
      wx.navigateTo({
        url: '/pages/user/myorder/myorder',
      })
    }else{
      app.util.alert("请先登录","/pages/login/login");
    }
    
  },
  mycard:function(){
    var openid = wx.getStorageSync('openid')
    if(openid){
      wx.navigateTo({
        url: '/pages/user/mycard/mycard',
      })
    }else{
      app.util.alert("请先登录","/pages/login/login");
    }
    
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