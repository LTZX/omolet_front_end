var util = {};
var apiurl = "https://manage.omolet.com/api/";
util.apiurl = function(){
	return apiurl;
};
util.json = function(url,data={}){
	var openid = wx.getStorageSync("openid");
	/*if(!userInfo.openid){
		wx.redirectTo({
			url: '/pages/login/login',
		})
	}*/
	return new Promise((resolve, reject) =>{
		
		wx.request({
		  url: apiurl+url,
		  header: {
				'cookie': wx.getStorageSync("sessionid")
		  },
		  data: Object.assign({}, data),
		  method: 'post',
		  success: function (res) {
				// 服务器出错（非 200 或返回的不是 JSON）时给页面一个统一的失败结果，免得读 res.data.data 直接报错
				if(res.statusCode != 200 || !res.data || typeof res.data !== 'object'){
					wx.hideLoading();
					wx.showToast({ title: '服务器开小差了，请稍后重试', icon: 'none' });
					res.data = { errno: -1, message: '服务器开小差了，请稍后重试', data: {} };
				}
				resolve(res);
		  },
		  fail: function () {
				// 断网/超时：以前 Promise 永远不结束，页面一直转圈
				wx.hideLoading();
				wx.showToast({ title: '网络不太好，请稍后重试', icon: 'none' });
				resolve({ statusCode: 0, data: { errno: -1, message: '网络不太好，请稍后重试', data: {} } });
		  }
		});
	})
};
util.alert=function(str,url="",back=0){
	wx.showModal({
	title: '提示',
	content: str,
	showCancel: false,
	confirmText: "知道了",
	success: function (res) {
	  if (res.confirm && url!="") {
      if(back == 1) {
        wx.navigateBack({delta: 1});
      } else {
        wx.redirectTo({
          url: url,
        })
      }
	  }
	}
  })  
};
module.exports = util;