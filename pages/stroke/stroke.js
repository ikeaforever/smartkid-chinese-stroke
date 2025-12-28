// pages/stroke/stroke.js
const { getStrokes, getStrokeCount } = require('../../utils/strokeData.js');

Page({
  data: {
    inputText: '',
    chars: [],
    currentCharIndex: 0,
    currentStrokeIndex: 0,
    strokes: [],
    strokeCount: 0,
    isPlaying: false,
    playSpeed: 1000, // 毫秒
    timer: null,
    totalChars: 0
  },

  onLoad: function (options) {
    const text = decodeURIComponent(options.text);
    const chars = this.extractChineseChars(text);
    
    this.setData({
      inputText: text,
      chars: chars,
      totalChars: chars.length
    });

    if (chars.length > 0) {
      this.loadCharStrokes(0);
    }
  },

  onUnload: function() {
    // 页面卸载时清理定时器
    if (this.data.timer) {
      clearInterval(this.data.timer);
    }
  },

  // 提取中文字符
  extractChineseChars: function(text) {
    const chars = [];
    for (let i = 0; i < text.length; i++) {
      const char = text[i];
      if (/[\u4e00-\u9fa5]/.test(char)) {
        chars.push(char);
      }
    }
    return chars;
  },

  // 加载指定字符的笔画数据
  loadCharStrokes: function(charIndex) {
    if (charIndex >= this.data.chars.length) {
      // 所有字符展示完毕
      this.setData({
        isPlaying: false
      });
      if (this.data.timer) {
        clearInterval(this.data.timer);
      }
      wx.showToast({
        title: '笔画展示完成',
        icon: 'success'
      });
      return;
    }

    const char = this.data.chars[charIndex];
    const strokes = getStrokes(char);
    const strokeCount = getStrokeCount(char);

    this.setData({
      currentCharIndex: charIndex,
      currentStrokeIndex: 0,
      strokes: strokes,
      strokeCount: strokeCount
    });
  },

  // 播放/暂停笔画展示
  togglePlay: function() {
    const { isPlaying } = this.data;
    
    if (isPlaying) {
      // 暂停
      this.pauseStrokes();
    } else {
      // 开始播放
      this.playStrokes();
    }
  },

  // 开始播放
  playStrokes: function() {
    const { currentStrokeIndex, strokes, currentCharIndex, chars } = this.data;
    
    if (strokes.length === 0) {
      wx.showToast({
        title: '该字符暂无笔画数据',
        icon: 'none'
      });
      return;
    }

    this.setData({ isPlaying: true });

    // 创建定时器
    const timer = setInterval(() => {
      this.setData({
        currentStrokeIndex: this.data.currentStrokeIndex + 1
      });

      // 当前字符笔画展示完毕
      if (this.data.currentStrokeIndex >= this.data.strokes.length) {
        clearInterval(timer);
        
        // 延迟一下再切换到下一个字符
        setTimeout(() => {
          if (this.data.isPlaying) {
            this.loadCharStrokes(currentCharIndex + 1);
          }
        }, 500);
      }
    }, this.data.playSpeed);

    this.setData({ timer });
  },

  // 暂停播放
  pauseStrokes: function() {
    this.setData({ isPlaying: false });
    
    if (this.data.timer) {
      clearInterval(this.data.timer);
      this.setData({ timer: null });
    }
  },

  // 重置到开始
  resetStrokes: function() {
    this.pauseStrokes();
    this.loadCharStrokes(0);
  },

  // 手动切换到下一个笔画
  nextStroke: function() {
    this.pauseStrokes();
    
    const { currentStrokeIndex, strokes, currentCharIndex } = this.data;
    
    if (currentStrokeIndex < strokes.length - 1) {
      // 当前字符还有下一笔
      this.setData({
        currentStrokeIndex: currentStrokeIndex + 1
      });
    } else {
      // 当前字符笔画结束，切换到下一个字符
      this.loadCharStrokes(currentCharIndex + 1);
    }
  },

  // 手动切换到上一个笔画
  prevStroke: function() {
    this.pauseStrokes();
    
    const { currentStrokeIndex, currentCharIndex } = this.data;
    
    if (currentStrokeIndex > 0) {
      // 当前字符还有上一笔
      this.setData({
        currentStrokeIndex: currentStrokeIndex - 1
      });
    } else if (currentCharIndex > 0) {
      // 切换到上一个字符的最后一笔
      const prevCharIndex = currentCharIndex - 1;
      const prevChar = this.data.chars[prevCharIndex];
      const prevStrokes = getStrokes(prevChar);
      
      this.setData({
        currentCharIndex: prevCharIndex,
        strokes: prevStrokes,
        strokeCount: prevStrokes.length,
        currentStrokeIndex: prevStrokes.length - 1
      });
    }
  },

  // 调整播放速度
  changeSpeed: function(e) {
    const speed = parseInt(e.currentTarget.dataset.speed);
    this.setData({
      playSpeed: speed
    });

    // 如果正在播放，重新开始
    if (this.data.isPlaying) {
      this.pauseStrokes();
      this.playStrokes();
    }

    wx.showToast({
      title: `速度已调整为${speed}ms`,
      icon: 'none'
    });
  },

  // 返回首页
  goBack: function() {
    this.pauseStrokes();
    wx.navigateBack();
  }
})