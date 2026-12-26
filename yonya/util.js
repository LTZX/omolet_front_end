var share = require('share.js');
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
// 发请求，总是 resolve(res)，res.data 一定是 {errno, message, data}：
//   errno -1 = 断网 / 超时 / 服务器出错，-2 = 被取消（页面关了或点了「取消」）。
// opts（可不传）：
//   page  —— 记在这一页上，页面关掉或点「取消」时一起中断（util.page 包过的页面才有用）
//   quiet —— 出错不弹提示（首屏加载用：错误由加载层显示）
//   retry —— 断网 / 超时自动重试几次（只给读数据的接口用；下单、付款等不要重试）
util.json = function(url,data,opts){
	opts = opts || {};
	var page = opts.page;
	var left = opts.retry || 0;
	return new Promise((resolve) =>{
		var send = function(){
			var task = wx.request({
			  url: apiurl+url,
			  header: util.headers(),
			  data: Object.assign({}, data || {}),
			  method: 'post',
			  timeout: opts.timeout || 15000,
			  enableHttp2: true,
			  success: function (res) {
					untrack();
					// 服务器出错（非 200 或返回的不是 JSON）时给页面一个统一的失败结果，免得读 res.data.data 直接报错
					if(res.statusCode != 200 || !res.data || typeof res.data !== 'object'){
						if(!opts.quiet){
							wx.hideLoading();
							wx.showToast({ title: '服务器开小差了，请稍后重试', icon: 'none' });
						}
						res.data = { errno: -1, message: '服务器开小差了，请稍后重试', data: {} };
					}
					resolve(res);
			  },
			  fail: function (e) {
					untrack();
					var msg = (e && e.errMsg) || '';
					if(msg.indexOf('abort') >= 0){
						resolve({ statusCode: 0, data: { errno: -2, message: '已取消', data: {} } });
						return;
					}
					if(left > 0 && !(page && page.__psGone)){ left--; setTimeout(send, 600); return; }
					// 断网/超时：以前 Promise 永远不结束，页面一直转圈
					var tip = msg.indexOf('timeout') >= 0 ? '网络太慢，请求超时了' : '网络不太好，请稍后重试';
					if(!opts.quiet){
						wx.hideLoading();
						wx.showToast({ title: tip, icon: 'none' });
					}
					resolve({ statusCode: 0, data: { errno: -1, message: tip, data: {} } });
			  }
			});
			var untrack = function(){
				if(page && page.__psTasks) page.__psTasks = page.__psTasks.filter(function(t){ return t !== task; });
			};
			if(page){ (page.__psTasks = page.__psTasks || []).push(task); }
		};
		send();
	})
};
// 首屏读数据：成功返回 data，失败 throw（util.boot 接住后在加载层显示原因和「重试」）。
// 断网自动重试一次，不弹提示。errno 2 =「不存在 / 已下架」，没法重试，只给「返回」
util.get = function(page, url, data){
	return util.json(url, data, { page: page, quiet: true, retry: 1 }).then(function(res){
		var d = res.data || {};
		if(d.errno == 0) return d.data;
		var e = new Error(d.message || '加载失败，请稍后重试');
		e.errno = d.errno;
		e.fatal = d.errno == 2;
		throw e;
	});
};

// ---- 页面加载层（components/page-state）----
// 页面这样写：Page(app.util.page({ ... onLoad(){ app.util.boot(this, this.load) } ... }))
// wxml 顶上放：<page-state state="{{ps}}" msg="{{psMsg}}" fatal="{{psFatal}}" bind:retry="psRetry" bind:cancel="psCancel" />
// ps：loading（盖住，转圈）→ ready（揭开）/ error（原因 +「重试」）。
// 页面关掉时自动中断这一页还没回来的请求。
util.page = function(conf){
	conf.data = Object.assign({ ps: 'loading', psMsg: '', psFatal: false }, conf.data || {});
	var unload = conf.onUnload;
	conf.onUnload = function(){
		this.__psGone = true;
		util.abort(this);
		if(unload) return unload.apply(this, arguments);
	};
	// 首屏图片 bindload / binderror 都接这个（要带 data-src），见 util.waitImgs
	conf.psImg = function(e){
		var w = this.__psWant, src = e.currentTarget.dataset.src;
		if(!w || !src || !w.left[src]) return;
		delete w.left[src];
		if(!Object.keys(w.left).length) w.done();
	};
	conf.psRetry = function(){ if(this.__psLoader) this.__psLoader(); };
	conf.psCancel = function(){
		this.__psSeq = (this.__psSeq || 0) + 1;
		util.abort(this);
		if(getCurrentPages().length > 1) wx.navigateBack();
		else this.setData({ ps: 'error', psMsg: '已取消加载', psFatal: false });
	};
	return conf;
};
util.abort = function(page){
	var ts = page.__psTasks || [];
	page.__psTasks = [];
	ts.forEach(function(t){ try { t.abort(); } catch(e){} });
};
// 跑首屏加载：loader（this = page）返回 Promise，里面用 util.get 取数据、setData；throw 就显示错误。
// 同一页再次 boot（重试、换 tab）时旧的结果丢掉，免得慢的旧请求盖掉新的。
// opts.soft：已经显示过内容的再刷新（下拉、换 tab）——不再盖住页面，导航栏转圈，失败只弹提示。
util.boot = function(page, loader, opts){
	opts = opts || {};
	var seq = (page.__psSeq || 0) + 1;
	page.__psSeq = seq;
	page.__psLoader = function(){ return util.boot(page, loader); };
	var soft = opts.soft && page.data.ps == 'ready';
	if(soft) wx.showNavigationBarLoading();
	else page.setData({ ps: 'loading', psMsg: '', psFatal: false });
	return Promise.resolve().then(function(){ return loader.call(page); }).then(function(){
		if(seq !== page.__psSeq) return false;
		if(soft) wx.hideNavigationBarLoading();
		else page.setData({ ps: 'ready' });
		// 能分享的页（写了 shareAs）先把分享卡画好；画卡出错不影响页面
		if(page.shareAs) try { share.prepare(page); } catch(e){ console.error(e); }
		return true;
	}, function(e){
		if(seq !== page.__psSeq || page.__psGone) return false;
		if(soft) wx.hideNavigationBarLoading();
		if(e && e.errno == -2) return false;
		var ours = e && e.errno !== undefined;
		// 不是接口给的错（代码出错）：不把英文报错给用户看
		var msg = ours ? (e.message || '加载失败，请稍后重试') : '加载失败，请稍后重试';
		if(!ours) console.error(e);
		if(soft) util.toast(msg);
		else page.setData({ ps: 'error', psMsg: msg, psFatal: !!(e && e.fatal) });
		return false;
	});
};
// 等首屏几张图加载完（或出错）再揭开加载层：loader 里 setData 之后 return util.waitImgs(this, [url...])。
// 对应的 <image> 加 bindload="psImg" binderror="psImg" data-src="{{同一个网址}}"。
// 最多等 ms（默认 4 秒）：网络差时先把页面给出来，图慢慢出。
util.waitImgs = function(page, urls, ms){
	var left = {};
	(urls || []).forEach(function(u){ if(u) left[u] = 1; });
	if(page.__psWant) page.__psWant.done();
	// 已经显示着（下拉刷新、换 tab）不等：同一张图不会再触发 load
	if(!Object.keys(left).length || page.data.ps == 'ready') return Promise.resolve();
	return new Promise(function(resolve){
		var w = { left: left, done: function(){
			clearTimeout(t);
			if(page.__psWant === w) page.__psWant = null;
			resolve();
		} };
		var t = setTimeout(w.done, ms || 4000);
		page.__psWant = w;
	});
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
util.staff = function(url, data, opts){
	var go = function(){ return util.json(url, data || {}, opts).then(function(res){ return res.data; }); };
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