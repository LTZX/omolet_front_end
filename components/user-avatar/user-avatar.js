// 头像：没有、打不开、或是微信的灰色默认头像，都换成 omolet 的标。大小由外面的 class 定
const GREY = 'icTdbqWNOwNRna42FI242Lcia07jQodd2FJGIYQfG0LAJGFxM4FbnQP6yfMxBgJ0F3YRqJCJ1aPAK2dQagdusBZg'
Component({
  properties: { src: String },
  data: { bad: false },
  observers: {
    src: function (s) {
      var b = String(s || '').indexOf(GREY) >= 0
      if (b !== this.data.bad) this.setData({ bad: b })
    }
  },
  methods: { err: function () { if (!this.data.bad) this.setData({ bad: true }) } }
})
