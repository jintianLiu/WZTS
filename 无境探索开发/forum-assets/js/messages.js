// 立即执行函数表达式，避免全局变量污染
(function () {
  // 页面加载完成后执行初始化
  document.addEventListener('DOMContentLoaded', function () {
    // 初始化私信功能
    initMessages();
    initNewMessageModal();
    initMessageSending();
    initMessageInteractions();
    initMobileMessages();
  });

  // 初始化私信功能
  function initMessages() {
    // 私信列表点击事件
    const messageLinks = document.querySelectorAll('.message-link');
    messageLinks.forEach(link => {
      link.addEventListener('click', function (e) {
        e.preventDefault();

        // 移除其他活跃状态
        messageLinks.forEach(item => item.classList.remove('active'));
        // 添加当前活跃状态
        this.classList.add('active');

        // 这里可以添加加载聊天记录的逻辑
        // loadChatHistory(this.dataset.userId);
      });
    });

    // 私信搜索功能
    const searchInput = document.querySelector('.messages-search input');
    if (searchInput) {
      searchInput.addEventListener('input', function (e) {
        const query = e.target.value.toLowerCase();
        const messageItems = document.querySelectorAll('.message-item');

        messageItems.forEach(item => {
          const userName = item.querySelector('.message-user span').textContent.toLowerCase();
          const preview = item.querySelector('.message-preview').textContent.toLowerCase();

          if (userName.includes(query) || preview.includes(query)) {
            item.style.display = 'block';
          } else {
            item.style.display = 'none';
          }
        });
      });
    }
  }

  // 初始化新建消息模态框
  function initNewMessageModal() {
    const newMessageBtn = document.getElementById('new-message-btn');
    const modalOverlay = document.getElementById('new-message-modal');
    const modalCloseBtn = modalOverlay.querySelector('.modal-close-btn');
    const contactItems = modalOverlay.querySelectorAll('.contact-item');

    // 打开模态框
    if (newMessageBtn) {
      newMessageBtn.addEventListener('click', function () {
        modalOverlay.classList.add('active');
        modalOverlay.setAttribute('aria-hidden', 'false');
      });
    }

    // 关闭模态框
    function closeModal() {
      modalOverlay.classList.remove('active');
      modalOverlay.setAttribute('aria-hidden', 'true');
      // 移除所有选中状态
      contactItems.forEach(item => item.classList.remove('selected'));
    }

    // 点击关闭按钮
    if (modalCloseBtn) {
      modalCloseBtn.addEventListener('click', closeModal);
    }

    // 点击模态框外部关闭
    modalOverlay.addEventListener('click', function (e) {
      if (e.target === modalOverlay) {
        closeModal();
      }
    });

    // 键盘ESC关闭
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && modalOverlay.classList.contains('active')) {
        closeModal();
      }
    });

    // 联系人选择
    contactItems.forEach(item => {
      item.addEventListener('click', function () {
        // 切换选中状态
        this.classList.toggle('selected');

        // 这里可以添加选中联系人后的逻辑
        // if (this.classList.contains('selected')) {
        //   addSelectedContact(this.dataset.userId);
        // } else {
        //   removeSelectedContact(this.dataset.userId);
        // }
      });
    });
  }

  // 初始化消息发送功能
  function initMessageSending() {
    const chatInput = document.querySelector('.chat-input');
    const sendBtn = document.querySelector('.send-btn');
    const chatMessages = document.querySelector('.chat-messages');

    // 自动调整输入框高度
    if (chatInput) {
      chatInput.addEventListener('input', function () {
        this.style.height = 'auto';
        this.style.height = Math.min(this.scrollHeight, 150) + 'px';
      });

      // 键盘发送消息
      chatInput.addEventListener('keydown', function (e) {
        if (e.key === 'Enter' && !e.shiftKey) {
          e.preventDefault();
          sendMessage();
        }
      });
    }

    // 发送按钮点击事件
    if (sendBtn) {
      sendBtn.addEventListener('click', sendMessage);
    }

    // 发送消息函数
    function sendMessage() {
      if (!chatInput || !chatMessages) return;

      const messageText = chatInput.value.trim();
      if (!messageText) return;

      // 创建新消息元素
      const messageElement = document.createElement('div');
      messageElement.className = 'message-bubble sent';
      messageElement.innerHTML = `
        <div class="message-content">${escapeHtml(messageText)}</div>
        <div class="message-bubble-time">${getCurrentTime()}</div>
      `;

      // 添加到聊天记录
      chatMessages.appendChild(messageElement);

      // 滚动到底部
      scrollToBottom();

      // 清空输入框
      chatInput.value = '';
      chatInput.style.height = 'auto';

      // 这里可以添加发送消息到服务器的逻辑
      // sendMessageToServer(messageText);

      // 模拟收到回复（演示用）
      setTimeout(() => {
        simulateReply();
      }, 1000 + Math.random() * 2000);
    }

    // 模拟收到回复（演示用）
    function simulateReply() {
      if (!chatMessages) return;

      const replies = [
        '好的，我知道了！',
        '谢谢你的分享！',
        '听起来不错！',
        '我也这么认为。',
        '真的吗？太神奇了！',
        '我会考虑的。',
        '期待你的更多分享！',
        '你说得对！'
      ];

      const randomReply = replies[Math.floor(Math.random() * replies.length)];

      // 创建回复消息元素
      const messageElement = document.createElement('div');
      messageElement.className = 'message-bubble received';
      messageElement.innerHTML = `
        <div class="message-content">${randomReply}</div>
        <div class="message-bubble-time">${getCurrentTime()}</div>
      `;

      // 添加到聊天记录
      chatMessages.appendChild(messageElement);

      // 滚动到底部
      scrollToBottom();
    }

    // 滚动到聊天底部
    function scrollToBottom() {
      if (!chatMessages) return;
      chatMessages.scrollTop = chatMessages.scrollHeight;
    }

    // 初始化滚动到底部
    scrollToBottom();
  }

  // 初始化消息交互
  function initMessageInteractions() {
    // 聊天操作按钮
    const chatActionBtns = document.querySelectorAll('.chat-action-btn');
    chatActionBtns.forEach(btn => {
      btn.addEventListener('click', function () {
        const icon = this.querySelector('i');
        if (icon) {
          if (icon.classList.contains('fa-user-circle')) {
            // 查看资料
            console.log('查看资料');
          } else if (icon.classList.contains('fa-ellipsis-v')) {
            // 更多操作
            console.log('更多操作');
          }
        }
      });
    });

    // 聊天工具按钮
    const chatToolBtns = document.querySelectorAll('.chat-tool-btn');
    chatToolBtns.forEach(btn => {
      btn.addEventListener('click', function () {
        const icon = this.querySelector('i');
        if (icon) {
          if (icon.classList.contains('fa-image')) {
            // 添加图片
            console.log('添加图片');
          } else if (icon.classList.contains('fa-paperclip')) {
            // 添加文件
            console.log('添加文件');
          } else if (icon.classList.contains('fa-smile')) {
            // 添加表情
            console.log('添加表情');
          }
        }
      });
    });
  }

  // 初始化移动端私信功能
  function initMobileMessages() {
    // 移动端适配
    if (window.innerWidth <= 768) {
      // 可以添加移动端特定的逻辑
      console.log('移动端私信功能初始化');
    }
  }

  // 辅助函数：获取当前时间
  function getCurrentTime() {
    const now = new Date();
    let hours = now.getHours();
    let minutes = now.getMinutes();

    // 格式化时间
    hours = hours.toString().padStart(2, '0');
    minutes = minutes.toString().padStart(2, '0');

    return `${hours}:${minutes}`;
  }

  // 辅助函数：HTML转义
  function escapeHtml(text) {
    const div = document.createElement('div');
    div.textContent = text;
    return div.innerHTML;
  }

  // 辅助函数：加载聊天记录（演示用）
  function loadChatHistory(userId) {
    // 这里可以添加加载聊天记录的逻辑
    console.log('加载用户', userId, '的聊天记录');
  }

  // 辅助函数：发送消息到服务器（演示用）
  function sendMessageToServer(message) {
    // 这里可以添加发送消息到服务器的逻辑
    console.log('发送消息到服务器:', message);
  }

  // 辅助函数：添加选中联系人（演示用）
  function addSelectedContact(userId) {
    // 这里可以添加选中联系人的逻辑
    console.log('添加选中联系人:', userId);
  }

  // 辅助函数：移除选中联系人（演示用）
  function removeSelectedContact(userId) {
    // 这里可以添加移除选中联系人的逻辑
    console.log('移除选中联系人:', userId);
  }

  // 监听窗口大小变化，处理移动端适配
  window.addEventListener('resize', function () {
    initMobileMessages();
  });
})();