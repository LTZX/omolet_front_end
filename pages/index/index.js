// index.js
// 获取应用实例
const app = getApp()

Page({
  data: {
    hideLoading:false,
  },
  onLoad() {
    var openid = wx.getStorageSync('openid');
    var profile = wx.getStorageSync('profile');
    if(openid && profile !== 1) {
      app.util.alert("根据微信小程序头像和昵称规则的更变\n请重新确认omolet用户信息","/pages/user/iinfo/iinfo");
    }
    app.editTabBar();
    this.refresh();
  },
  // 读取 广告、公告、店面、教室
  refresh() {
    var $this = this;
    return app.loadHome().then((stores) => {
      if(stores){
        $this.setData({ 
          ad:app.globalData.ad,
          notice:app.globalData.notice,
          stores:app.globalData.stores,
          hideLoading:true,
        })
      }else{
        // 以前失败了一直转圈；服务器出错 / 断网时 util.json 已经提示过
        $this.setData({ hideLoading:true });
        wx.showToast({ title: '加载失败，下拉刷新试试', icon: 'none' });
      }
    })
  },
  onPullDownRefresh() {
    this.refresh().then(() => wx.stopPullDownRefresh())
  },
  // 分享：标题、图取当前内容，路径带参数，对方点开就是这一页
  onShareAppMessage: function () {
    var o = this.options || {}
    var l = this.data.list || {}
    return app.share("omolet", "/pages/index/index")
  },
  // 朋友圈：单页模式只能看，不能登录下单
  onShareTimeline: function () {
    var o = this.options || {}
    var l = this.data.list || {}
    return { title: ("omolet") || "omolet", query: "" }
  }
})
