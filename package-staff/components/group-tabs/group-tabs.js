// 员工工作台同类页面的顶部切换（工作台上并成一个入口，进来后在这里换）。
// 有 url 的换页面（redirectTo，不叠页面栈）；没有 url 的是同一页换类型，触发 change 让页面自己处理
var P = '/package-staff/pages/'
var GROUPS = {
  venue: [
    { key: 'stores', name: '门店', url: P + 'stores/stores' },
    { key: 'rooms', name: '教室', url: P + 'room-admin/room-admin' },
    { key: 'times', name: '时段', url: P + 'times/times' },
    { key: 'locks', name: '门锁', url: P + 'locks/locks' }
  ],
  ticket: [
    { key: 'types', name: '卡种', url: P + 'card-types/card-types' },
    { key: 'coupons', name: '优惠码', url: P + 'coupons/coupons' }
  ],
  content: [
    { key: 'ads', name: '广告公告', url: P + 'ads/ads' },
    { key: 'tags', name: '标签称号', url: P + 'tags/tags' }
  ],
  setting: [
    { key: 'logs', name: '操作日志', url: P + 'logs/logs' },
    { key: 'presets', name: '预设项', url: P + 'presets/presets' }
  ],
  course: [
    { key: 'kecheng', name: '课程' },
    { key: 'activity', name: '活动' }
  ]
}
Component({
  properties: {
    group: { type: String, value: '' },
    cur: { type: String, value: '' }
  },
  data: { tabs: [] },
  observers: {
    group: function (g) { this.setData({ tabs: GROUPS[g] || [] }) }
  },
  methods: {
    onTap: function (e) {
      var t = this.data.tabs[e.currentTarget.dataset.i]
      if (!t || t.key === this.data.cur) return
      if (t.url) wx.redirectTo({ url: t.url })
      else this.triggerEvent('change', { key: t.key })
    }
  }
})
