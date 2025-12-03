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
    // wx.setStorageSync("openid", "oMViH4q9RFun3R8oMKB0snNIrb-s");
    // wx.setStorageSync("openid", "oMViH4mCh3CBqfSRzNTxBi6vZLjA");
    // wx.setStorageSync("openid", "oMViH4uuH-7EF9pU5TMpJhnaz8vQ");
    app.editTabBar();
    var $this = this;
    // 读取 广告、公告、店面、教室、TODO: 会员卡
    app.util.json("home/index",{}).then((res) => {
      if(res.data.errno==0){
        app.globalData.config = res.data.data.config;
        app.globalData.ad = res.data.data.ad;
        app.globalData.notice = res.data.data.notice;
        app.globalData.stores = res.data.data.roomcate;

        // Create Dic for stores/rooms
        // dic[store_id] = store_idx
        // room_dic[store_id][room_id] = room_idx
        var data = res.data.data.roomcate;
        for(var i=0; i<data.length; i++) {
          var store_id = data[i].id;
          app.globalData.dic[store_id] = i;
          app.globalData.room_dic[store_id] = {};
          for(var j=0; j<data[i].rooms.length; j++) {
            var room_id = data[i].rooms[j].id;
            app.globalData.room_dic[store_id][room_id] = j;
          }
        }
        $this.setData({ 
          ad:app.globalData.ad,
          notice:app.globalData.notice,
          stores:app.globalData.stores,
          hideLoading:true,
        })
      }
    })
  },
  // 事件处理函数
  bindViewTap() {
    wx.navigateTo({
      url: '../logs/logs'
    })
  },
  // So that the page can be shared
  onShareAppMessage: function () {
  }
})
