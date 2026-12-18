// 搜索框（统一样式：左边放大镜，有字时右边出 ×）。回车或点 × 都触发 search
Component({
  properties: {
    value: { type: String, value: '' },
    placeholder: { type: String, value: '搜索' }
  },
  data: { text: '' },
  observers: {
    value: function (v) { this.setData({ text: v || '' }) }
  },
  methods: {
    onInput: function (e) {
      this.setData({ text: e.detail.value })
      this.triggerEvent('input', { value: e.detail.value })
    },
    onConfirm: function () {
      this.triggerEvent('search', { value: this.data.text })
    },
    onClear: function () {
      this.setData({ text: '' })
      this.triggerEvent('input', { value: '' })
      this.triggerEvent('search', { value: '' })
    }
  }
})
