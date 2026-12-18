var S = require('../../utils/staff.js')

Page({
  data: {
    uid: '', name: '',
    links: [
      // 教室列表页要带门店参数，直接进会是空的：从首页选门店再选教室
      { name: '教室预约', sub: '到首页选门店、教室、时段', url: '/pages/index/index' },
      { name: '课程', sub: '选课程报名', url: '/pages/course/course' },
      { name: '找顾客的用户 ID', sub: '搜昵称或手机号', url: '/package-staff/pages/users/users' }
    ]
  },
  onLoad: function (o) {
    if (o.uid) {
      this.setData({ uid: o.uid, name: decodeURIComponent(o.name || '') })
    }
  },
  // 进页面不再自动写剪贴板（会弹系统提示、覆盖员工自己复制的东西），点按钮才复制
  copy: function () {
    wx.setClipboardData({ data: String(this.data.uid) })
  },
  go: S.go
})
