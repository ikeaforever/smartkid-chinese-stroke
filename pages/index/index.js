// pages/index/index.js
Page({
  data: {
    inputText: '',
    charList: []
  },

  onLoad: function (options) {
    // 页面加载时的逻辑
  },

  // 输入框内容变化处理
  onInputChange: function(e) {
    const text = e.detail.value;
    this.setData({
      inputText: text
    });
    
    // 提取字符并过滤出中文字符
    const chars = this.extractChineseChars(text);
    this.setData({
      charList: chars
    });
  },

  // 提取中文字符
  extractChineseChars: function(text) {
    const chars = [];
    for (let i = 0; i < text.length; i++) {
      const char = text[i];
      // 检查是否为中文字符
      if (/[\u4e00-\u9fa5]/.test(char)) {
        chars.push(char);
      }
    }
    return chars;
  },

  // 查看笔画按钮点击
  viewStrokes: function() {
    const { inputText } = this.data;
    if (!inputText.trim()) {
      wx.showToast({
        title: '请输入中文字符',
        icon: 'none'
      });
      return;
    }

    const chars = this.extractChineseChars(inputText);
    if (chars.length === 0) {
      wx.showToast({
        title: '请输入有效的汉字',
        icon: 'none'
      });
      return;
    }

    // 跳转到笔画展示页面
    wx.navigateTo({
      url: `/pages/stroke/stroke?text=${encodeURIComponent(inputText)}`
    });
  },

  // 快捷输入常用字
  quickInput: function(e) {
    const char = e.currentTarget.dataset.char;
    const currentText = this.data.inputText;
    this.setData({
      inputText: currentText + char
    });
    
    // 更新字符列表
    const chars = this.extractChineseChars(currentText + char);
    this.setData({
      charList: chars
    });
  },

  // 清空输入
  clearInput: function() {
    this.setData({
      inputText: '',
      charList: []
    });
  }
})