const app = getApp();
Page(app.util.page({

  /**
   * 页面的初始数据
   */
  data: {
    array: ['未知','男', '女'],
    date: '请选择',
    nickname:"",
    mobile:"",
    sign:"",
    sex:"",
    birthday:"请选择",
    index:0,
  },
  onChooseAvatar(e) {
    var $this = this;
    var avatar = e.detail.avatarUrl
    var openid = wx.getStorageSync('openid')
    wx.uploadFile({
      url: "https://manage.omolet.com/api/upload/avatar?openid="+openid,
      filePath: avatar, 
      name: 'image',
      header: { "content-type": "multipart/form-data"},
      success: function (res) {
        var data = {}
        try { data = JSON.parse(res.data) } catch (e) {}
        if(data.errno == 0 && data.data && data.data.path) {
          $this.setData({
            avatar: data.data.path,
          })
        } else {
          app.util.alert(data.message || '上传失败');
        }
      },
      fail: function (e) {
        app.util.alert('上传失败，请重试');
      }
    })
  },
  save:function(){
    if(!this.data.nickname){
      app.util.alert("请输入名称");
    }else if(this.data.nickname == "微信用户") {
      app.util.alert("请编辑用户名");
    }else if(this.data.mobile && !(/^1[3456789]\d{9}$/.test(this.data.mobile))){
      app.util.alert("请输入正确的手机号");
    }else{
      var $this=this
      var openid = wx.getStorageSync('openid')
      var inter='';
      for(var i=0;i<$this.data.interest.length;i++){
        if($this.data.interest[i].check==1){
          inter+=$this.data.interest[i].title+",";
        }
      }
      var json={
        openid:openid,
        nickname:$this.data.nickname,
        mobile:$this.data.mobile,
        sex:$this.data.array[$this.data.index],
        birthday:$this.data.birthday,
        sign:$this.data.sign,
        interest:inter,
        avatar:$this.data.avatar,
      }
      app.util.json("user/edit",json).then((res) => {
        if(res.data.errno==0){
          wx.setStorageSync('profile', 1);
          app.util.alert("保存成功","/pages/user/user");
        }else{
          app.util.fail(res);
        }
      });
    }
  },
  interest:function(e){
    var index = e.currentTarget.dataset.index;
    if(this.data.interest[index].check==1){
      this.data.interest[index].check=0
    }else{
      this.data.interest[index].check=1
    }
    this.setData({
      interest:this.data.interest
    })
  },
  nickname:function(e){
    this.setData({
      nickname:e.detail.value
    });
  },
  mobile:function(e){
    this.setData({
      mobile:e.detail.value
    });
  },
  sign:function(e){
    this.setData({
      sign:e.detail.value
    });
  },
  /**
   * 生命周期函数--监听页面加载
   */
  onLoad: function (options) {
    var openid=wx.getStorageSync('openid')
    var $this = this;
    app.util.boot(this, function () {
      return app.util.get($this, "user/info", {openid:openid}).then(function (data) {
        var res = { data: { data: data } };
        $this.setData({
        //   list:res.data.data,
          interest:res.data.data.interest,
          nickname:res.data.data.nickname,
          birthday:res.data.data.birthday,
          sign:res.data.data.sign,
          mobile:res.data.data.mobile,
          index:res.data.data.index,
          avatar:res.data.data.avatar,
        })
      })
    })
  },
  bindPickerChange: function (e) {
    this.setData({
      index: e.detail.value
    })
  },
  bindDateChange: function (e) {
    this.setData({
      birthday: e.detail.value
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

  }
}))
