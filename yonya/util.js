var util = {};
var apiurl = "https://manage.omolet.com/api/";
util.apiurl = function(){
	return apiurl;
};
util.file = function(img){
  var fs = wx.getFileSystemManager();
  console.log(fs.readFileSync(img))
	return new Promise((resolve, reject) =>{
		wx.request({
		  url: "https://manage.omolet.com/api/upload/avatar",
		  header: {
				'cookie': wx.getStorageSync("sessionid")
		  },
      data: {"file":fs.readFileSync(img)},
      method: 'post',
      success: function (res) {
        console.log(res)
        resolve(res);
      },
      fail: function (err) {
        console.log(err)
      }
		});
	})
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
				resolve(res);
		  }
		});
	})
};
util.toast = function(message="成功",time=2){
	wx.showToast({
	  title: message,
	  icon: 'success',
	  duration: time*1000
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
//获取微信用户信息
util.getUserInfo = function(cb){
	var login = function() {
		console.log('start login');
		var userInfo = {
			'token': '',
			'openid': '',
			'userid':0,
			'wxInfo': '',
			'memberInfo': '',
		};
		wx.login({
		  success (res) {
			if (res.code) {
			  //发起网络请求
			  wx.request({
				url: apiurl+"user/openid",
				data: {
				  code: res.code
				},
				header: {
					'content-type': 'application/json' // 默认值
				},
				success (res) {
					wx.removeStorageSync('sessionid');
					wx.setStorageSync("sessionid",res.header["Set-Cookie"]);
				    if(res.data.openid){
						userInfo.token = res.data.token;
						wx.setStorageSync('userInfo', userInfo);
						wx.getUserInfo({
							success: function (wxInfo) {
								userInfo.wxInfo = wxInfo.userInfo
								wx.setStorageSync('userInfo', userInfo);
								wx.request({
									url: apiurl+"user/userinfo",
									data: {
										signature: wxInfo.signature,
										rawData: wxInfo.rawData,
										iv: wxInfo.iv,
										encryptedData: wxInfo.encryptedData,
									},
									method: 'POST',
									header: {
										'content-type': 'application/x-www-form-urlencoded',
										'cookie': wx.getStorageSync("sessionid")
									},
									cachetime: 0,
									success: function (info) {
										userInfo.openid=info.data.openid;
										userInfo.userid=info.data.userid;
										userInfo.memberInfo = info.data;
										wx.setStorageSync('userInfo', userInfo);
										typeof cb == "function" && cb(userInfo);
									}
								});
							}
						});
					}
				 }
			  })
			} else {
			  console.log('登录失败！' + res.errMsg)
			}
		  },
		  fail: function () {
			wx.showModal({
				title: '获取信息失败',
				content: '请允许授权以便为您提供给服务',
				success: function (res) {
					if (res.confirm) {
						util.getUserInfo();
					}
				}
			})
		  }
		})
	};
    var app = wx.getStorageSync('userInfo');
	if (app.token) {
		wx.checkSession({
		  success () {
			typeof cb == "function" && cb(app);
			//session_key 未过期，并且在本生命周期一直有效
		  },
		  fail () {
			// session_key 已经失效，需要重新执行登录流程
			app.token = '';
			wx.removeStorageSync('userInfo');
			login()
		  }
		})
	}else{
		login();
	}
	
	
};

module.exports = util;