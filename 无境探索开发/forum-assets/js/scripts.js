// 立即执行函数表达式，避免全局变量污染
(function () {
  // 页面加载完成后执行初始化
  document.addEventListener('DOMContentLoaded', function () {
    // 初始化各功能模块
    initCategoryToggle();
    initPostCards();
    initNavbarScroll();
    initResponsiveLayout();
    initNotificationSystem();
  });

  // 工具函数：获取CSS变量值
  function getCSSVar(varName) {
    return getComputedStyle(document.documentElement).getPropertyValue(varName);
  }

  // 分类切换功能
  function initCategoryToggle() {
    const categoryList = document.querySelector('.category-list');
    if (!categoryList) return;

    // 使用事件委托处理分类切换
    categoryList.addEventListener('click', function (e) {
      const categoryLink = e.target.closest('.category-link');
      if (!categoryLink) return;

      e.preventDefault();

      // 移除所有活动状态
      document.querySelectorAll('.category-link').forEach(link => {
        link.classList.remove('active');
      });

      // 添加当前活动状态
      categoryLink.classList.add('active');

      // 这里可以添加分类切换的AJAX请求逻辑
      const categoryName = categoryLink.querySelector('span').textContent.trim();
      console.log('切换到分类:', categoryName);

      // 显示切换成功通知
      if (typeof showNotification === 'function') {
        showNotification(`已切换到分类：${categoryName}`, 'success');
      }
    });
  }

  // 帖子卡片交互
  function initPostCards() {
    const postList = document.querySelector('.post-list');
    if (!postList) return;

    // 点击帖子卡片跳转到详情页（使用事件委托）
    postList.addEventListener('click', function (e) {
      const postCard = e.target.closest('.post-card');
      if (!postCard) return;

      // 如果点击的是按钮或链接，不执行跳转
      if (e.target.closest('.post-action') || e.target.closest('.post-title-link')) {
        return;
      }

      const postLink = postCard.querySelector('.post-title-link');
      if (postLink) {
        window.location.href = postLink.getAttribute('href');
      }
    });
  }

  // 导航栏滚动效果
  function initNavbarScroll() {
    const navbar = document.querySelector('.navbar');
    if (!navbar) return;

    // 节流处理的滚动事件
    const throttledScrollHandler = throttle(function () {
      const scrollTop = window.pageYOffset || document.documentElement.scrollTop;

      if (scrollTop > 100) {
        navbar.classList.add('scrolled');
      } else {
        navbar.classList.remove('scrolled');
      }
    }, 100);

    window.addEventListener('scroll', throttledScrollHandler);
  }

  // 响应式布局处理
  function initResponsiveLayout() {
    // 防抖处理的窗口大小变化事件
    const debouncedResizeHandler = debounce(function () {
      handleResponsiveLayout();
    }, 300);

    window.addEventListener('resize', debouncedResizeHandler);

    // 初始执行一次
    handleResponsiveLayout();
  }

  // 处理响应式布局
  function handleResponsiveLayout() {
    const width = window.innerWidth;
    const body = document.body;

    // 移除所有布局类
    body.classList.remove('layout-mobile', 'layout-tablet', 'layout-desktop');

    // 添加当前布局类
    if (width < 768) {
      body.classList.add('layout-mobile');
      console.log('切换到移动端布局');
    } else if (width < 1024) {
      body.classList.add('layout-tablet');
      console.log('切换到平板布局');
    } else {
      body.classList.add('layout-desktop');
      console.log('切换到桌面布局');
    }
  }

  // 初始化通知系统
  function initNotificationSystem() {
    // 确保通知系统只初始化一次
    if (window.notificationSystemInitialized) return;
    window.notificationSystemInitialized = true;

    // 创建通知容器
    const notificationContainer = document.createElement('div');
    notificationContainer.className = 'notification-container';
    notificationContainer.style.cssText = `
      position: fixed;
      top: 20px;
      right: 20px;
      display: flex;
      flex-direction: column;
      gap: 12px;
      z-index: 1001;
      pointer-events: none;
    `;
    document.body.appendChild(notificationContainer);

    // 添加通知样式
    const style = document.createElement('style');
    style.textContent = `
      .notification {
        position: relative;
        padding: 16px 24px;
        color: white;
        border-radius: 12px;
        box-shadow: 0 8px 24px rgba(0, 0, 0, 0.2);
        font-size: var(--font-size-base);
        font-weight: var(--font-weight-medium);
        animation: notificationSlideIn 0.4s cubic-bezier(0.4, 0, 0.2, 1) forwards;
        transform-origin: right top;
        pointer-events: auto;
        cursor: pointer;
        overflow: hidden;
        backdrop-filter: blur(10px);
        border: 1px solid rgba(255, 255, 255, 0.2);
      }
      
      .notification::before {
        content: '';
        position: absolute;
        top: 0;
        left: 0;
        right: 0;
        height: 4px;
        background: linear-gradient(90deg, currentColor, transparent);
        animation: notificationProgress 3s linear forwards;
      }
      
      .notification-success {
        background: linear-gradient(135deg, var(--success-color) 0%, rgba(16, 185, 129, 0.9) 100%);
        color: white;
      }
      
      .notification-error {
        background: linear-gradient(135deg, var(--error-color) 0%, rgba(239, 68, 68, 0.9) 100%);
        color: white;
      }
      
      .notification-warning {
        background: linear-gradient(135deg, var(--warning-color) 0%, rgba(245, 158, 11, 0.9) 100%);
        color: white;
      }
      
      .notification-info {
        background: linear-gradient(135deg, var(--primary-color) 0%, rgba(59, 130, 246, 0.9) 100%);
        color: white;
      }
      
      /* 通知进入动画 */
      @keyframes notificationSlideIn {
        0% {
          transform: translateX(100%) translateY(-20px) scale(0.8);
          opacity: 0;
        }
        50% {
          transform: translateX(-10px) translateY(-10px) scale(1.05);
          opacity: 0.9;
        }
        100% {
          transform: translateX(0) translateY(0) scale(1);
          opacity: 1;
        }
      }
      
      /* 通知退出动画 */
      @keyframes notificationSlideOut {
        0% {
          transform: translateX(0) translateY(0) scale(1);
          opacity: 1;
        }
        100% {
          transform: translateX(100%) translateY(20px) scale(0.8);
          opacity: 0;
        }
      }
      
      /* 通知进度条动画 */
      @keyframes notificationProgress {
        0% {
          width: 0;
        }
        100% {
          width: 100%;
        }
      }
      
      .notification.slide-out {
        animation: notificationSlideOut 0.4s cubic-bezier(0.4, 0, 0.2, 1) forwards;
      }
      
      /* 通知悬停效果 */
      .notification:hover {
        transform: translateY(-2px) scale(1.02);
        box-shadow: 0 12px 32px rgba(0, 0, 0, 0.3);
        transition: all 0.2s ease;
      }
      
      /* 通知点击效果 */
      .notification:active {
        transform: translateY(0) scale(0.98);
        transition: all 0.1s ease;
      }
    `;
    document.head.appendChild(style);
  }

  // 显示通知
  window.showNotification = function (message, type = 'info') {
    // 获取或创建通知容器
    let notificationContainer = document.querySelector('.notification-container');
    if (!notificationContainer) {
      // 如果容器不存在，重新初始化通知系统
      initNotificationSystem();
      notificationContainer = document.querySelector('.notification-container');
    }

    // 创建通知元素
    const notification = document.createElement('div');
    notification.className = `notification notification-${type}`;
    notification.innerHTML = `
      <div style="display: flex; align-items: center; gap: 12px;">
        <i class="fas fa-${type === 'success' ? 'check-circle' : type === 'error' ? 'exclamation-circle' : type === 'warning' ? 'exclamation-triangle' : 'info-circle'}" style="font-size: 18px;"></i>
        <span>${message}</span>
      </div>
    `;

    // 添加到容器
    notificationContainer.appendChild(notification);

    // 点击通知关闭
    notification.addEventListener('click', function () {
      this.classList.add('slide-out');
      setTimeout(() => {
        if (this.parentNode) {
          this.parentNode.removeChild(this);
        }
      }, 400);
    });

    // 3秒后自动移除
    setTimeout(() => {
      notification.classList.add('slide-out');
      setTimeout(() => {
        if (notification.parentNode) {
          notification.parentNode.removeChild(notification);
        }
      }, 400);
    }, 3000);
  };

  // 分享功能
  window.sharePost = function (postId) {
    // 实现分享功能
    console.log('分享帖子:', postId);

    // 可以添加社交媒体分享逻辑
    if (navigator.share) {
      navigator.share({
        title: '分享帖子',
        text: '查看这个精彩的帖子',
        url: window.location.href
      }).then(() => {
        console.log('分享成功');
        showNotification('分享成功！', 'success');
      }).catch((error) => {
        console.error('分享失败:', error);
        showNotification('分享失败，请重试', 'error');
      });
    } else {
      // 降级方案：复制链接
      copyToClipboard(window.location.href);
      showNotification('链接已复制到剪贴板', 'success');
    }
  };

  // 举报功能
  window.reportPost = function (postId, reason) {
    // 实现举报功能
    console.log('举报帖子:', postId, '原因:', reason);

    // 这里可以添加AJAX请求逻辑
    showNotification('举报已提交，感谢您的反馈', 'success');
  };

  // 复制到剪贴板
  function copyToClipboard(text) {
    if (navigator.clipboard) {
      return navigator.clipboard.writeText(text);
    } else {
      // 降级方案
      const textArea = document.createElement('textarea');
      textArea.value = text;
      textArea.style.position = 'fixed';
      textArea.style.left = '-999999px';
      textArea.style.top = '-999999px';
      document.body.appendChild(textArea);
      textArea.focus();
      textArea.select();
      document.execCommand('copy');
      document.body.removeChild(textArea);
      return Promise.resolve();
    }
  }

  // 工具函数：防抖
  function debounce(func, wait, immediate) {
    let timeout;
    return function executedFunction(...args) {
      const later = () => {
        timeout = null;
        if (!immediate) func(...args);
      };
      const callNow = immediate && !timeout;
      clearTimeout(timeout);
      timeout = setTimeout(later, wait);
      if (callNow) func(...args);
    };
  }

  // 工具函数：节流
  function throttle(func, limit) {
    let inThrottle;
    return function () {
      const args = arguments;
      const context = this;
      if (!inThrottle) {
        func.apply(context, args);
        inThrottle = true;
        setTimeout(() => inThrottle = false, limit);
      }
    };
  }
})();