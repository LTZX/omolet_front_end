const app = getApp();
const defaultAvatarUrl = 'https://mmbiz.qpic.cn/mmbiz/icTdbqWNOwNRna42FI242Lcia07jQodd2FJGIYQfG0LAJGFxM4FbnQP6yfMxBgJ0F3YRqJCJ1aPAK2dQagdusBZg/0'
Page({
  /**
   * 页面的初始数据
   */
  data: {

  },
  getUserProfile(e) {
    var $this = this;
    wx.getUserInfo({
      desc: '用于完善会员资料',
      success: (res) => {
        var info = res;
        $this.setData({
          userInfo: res.userInfo,
          hasUserInfo: true
        })
        wx.login({
          success: function (res) {
            var code = res.code;
            if (res.code) {
              app.util.json("user/openid", {code:code,"avatar": info.userInfo.avatarUrl, "nickname":info.userInfo.nickName}).then((res) => {
                if (res.data.message=="success"){
                  wx.removeStorageSync('sessionid');
                  wx.setStorageSync("openid", res.data.data.openid);
                  wx.setStorageSync("token", res.data.data.token || "");
                  wx.setStorageSync("sessionid", res.header["Set-Cookie"]);
                  wx.hideLoading({});
                  wx.navigateTo({
                    url: '/pages/user/iinfo/iinfo',
                  })
                  // app.util.alert("登录成功","/pages/index/index");
			    } else {
                  wx.hideLoading({});
                  app.util.alert(res.data.message);
                }
              })
            } else {
              wx.hideLoading({});
              app.util.alert('获取用户登录态失败！' + res.errMsg)
            }
          }
        })
      },
      complete: function() {

      }
    })
  },
  /**
   * 生命周期函数--监听页面加载
   */
  onLoad: function (options) {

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
})