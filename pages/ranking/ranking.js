const app = getApp()
Page({

  /**
   * 页面的初始数据
   */
  data: {
    type:"课程"
  },
  tab:function(e){
    var type = e.currentTarget.dataset.type;
    this.setData({ type:type })
    this.onLoad();
  },
  /**
   * 生命周期函数--监听页面加载
   */
  onLoad: function (options) {
    wx.showLoading({ title: '加载中' })
    app.editTabBar();
    var $this = this;
    var openid = wx.getStorageSync('openid');
    app.util.json("Home/ranking",{openid:openid, type:$this.data.type}).then((res) => {
      if(res.data.errno==0){
        $this.setData({
          user:res.data.data.user,
          paiming:res.data.data.paiming,
          hideLoading:true
        })
        wx.hideLoading({
          success: (res) => {},
        })
      }else{
        $this.setData({ hideLoading:true });
        app.util.fail(res);
      }
    });
  },
  /**
   * 弹窗
   */
  infobtn: function (e) {
    this.setData({
      showModal: true
    })
    var index = e.currentTarget.dataset.index;
    this.setData({
      now:this.data.paiming[index]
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

  }
})