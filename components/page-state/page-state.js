// 页面首屏加载层，配合 yonya/util.js 的 util.page() / util.boot() 用：
//   <page-state state="{{ps}}" msg="{{psMsg}}" fatal="{{psFatal}}" bind:retry="psRetry" bind:cancel="psCancel" />
// 底栏页加 tabbar bottom="{{tabBar.bottom}}"，不盖住底栏，加载中也能切页。
// 转圈晚 300ms 才出（快的页面不闪一下）；超过 6 秒出「取消」。
Component({
  properties: {
    state: { type: String, value: 'loading' },
    msg: { type: String, value: '' },
    fatal: { type: Boolean, value: false },
    tabbar: { type: Boolean, value: false },
    bottom: { type: Number, value: 0 },
    bg: { type: String, value: '#f3f7f8' }
  },
  data: { shown: false, slow: false, canBack: false, backText: '返回' },
  observers: {
    state: function (s) { this.apply(s) }
  },
  lifetimes: {
    // 初始值和默认值一样时 observer 不一定触发，挂上时手动跑一次
    attached: function () { this.apply(this.data.state) },
    detached: function () { this.clear() }
  },
  methods: {
    apply: function (s) {
      this.clear()
      if (s == 'loading') {
        var $this = this
        this.setData({ shown: false, slow: false })
        this._t1 = setTimeout(function () { $this.setData({ shown: true }) }, 300)
        this._t2 = setTimeout(function () { $this.setData({ slow: true }) }, 6000)
      } else if (s == 'error') {
        var n = getCurrentPages().length
        // 底栏页（课程、活动、我的）是 redirect 打开的，栈里只有自己：给「回首页」
        var isIndex = n && getCurrentPages()[n - 1].route == 'pages/index/index'
        this.setData({ canBack: n > 1 || !isIndex, backText: n > 1 ? '返回' : '回首页' })
      }
    },
    clear: function () {
      clearTimeout(this._t1); clearTimeout(this._t2)
    },
    noop: function () {},
    retry: function () { this.triggerEvent('retry') },
    cancel: function () { this.triggerEvent('cancel') },
    back: function () {
      if (getCurrentPages().length > 1) wx.navigateBack()
      else wx.reLaunch({ url: '/pages/index/index' })
    }
  }
})
