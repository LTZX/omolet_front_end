var util = {};
var apiurl = "https://manage.omolet.com/api/";
util.apiurl = function(){
	return apiurl;
};
// 登录凭证（user/openid 时服务器发的，30 天）：所有请求都带在请求头 X-Omolet-Token。
// 员工接口只认它；顾客老接口暂时还认 openid，带上不影响。
util.headers = function(extra){
	return Object.assign({
		'cookie': wx.getStorageSync("sessionid"),
		'X-Omolet-Token': wx.getStorageSync("token") || ''
	}, extra || {});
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
		  header: util.headers(),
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
// 悄悄重新登录换一个新凭证（已注册用户不用点授权：wx.login 拿 code 换 openid 就行）。
// 同一时刻只跑一次，几个请求同时 401 时共用这一次。
var reloginTask = null;
util.relogin = function(){
	if(reloginTask) return reloginTask;
	reloginTask = new Promise(function(resolve){
		wx.login({
			success: function(r){
				if(!r.code){ resolve(false); return; }
				util.json("user/openid", { code: r.code, relogin: 1 }).then(function(res){
					var d = res.data || {};
					if(d.errno == 0 && d.data && d.data.openid){
						wx.setStorageSync("openid", d.data.openid);
						wx.setStorageSync("token", d.data.token || '');
						resolve(!!d.data.token);
					} else {
						resolve(false);
					}
				});
			},
			fail: function(){ resolve(false); }
		});
	}).then(function(ok){ reloginTask = null; return ok; });
	return reloginTask;
};
// 员工接口：没有凭证或凭证过期（errno 401）先自动重新登录再试一次。
// 返回 res.data（{errno, message, data}）。403 = 没权限，页面自己处理。
util.staff = function(url, data){
	var go = function(){ return util.json(url, data || {}).then(function(res){ return res.data; }); };
	var first = wx.getStorageSync("token") ? go() : Promise.resolve({ errno: 401 });
	return first.then(function(d){
		if(d && d.errno == 401){
			return util.relogin().then(function(ok){
				return ok ? go() : { errno: 401, message: '请重新登录', data: {} };
			});
		}
		return d;
	});
};
// 接口返回 errno≠0 时：收起加载框、提示服务器给的原因（服务器出错/断网时 util.json 已经提示过）
util.toast = function(msg){
	wx.hideLoading();
	wx.showToast({ title: String(msg || '加载失败，请稍后再试').slice(0, 40), icon: 'none', duration: 2500 });
};
util.fail = function(res){
	var d = (res && res.data) || {};
	if(d.errno == -1){ wx.hideLoading(); return; }
	util.toast(d.message);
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
      } else if(url.indexOf('/pages/login/login') === 0) {
        // 去登录用 navigateTo：登好了 navigateBack 回到原来那一页接着操作
        wx.navigateTo({ url: url });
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