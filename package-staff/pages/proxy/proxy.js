var S = require('../../utils/staff.js')

Page({
  data: {
    uid: '', name: '',
    links: [
      { name: '教室预约', sub: '选教室、日期、时段', url: '/pages/jslist/jslist' },
      { name: '课程', sub: '选课程报名', url: '/pages/course/course' },
      { name: '找顾客的用户 ID', sub: '搜昵称或手机号', url: '/package-staff/pages/users/users' }
    ]
  },
  onLoad: function (o) {
    if (o.uid) {
      this.setData({ uid: o.uid, name: decodeURIComponent(o.name || '') })
      wx.setClipboardData({ data: String(o.uid) })
    }
  },
  go: S.go
})
