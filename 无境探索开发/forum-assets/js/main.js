// 立即执行函数表达式，避免全局变量污染
(function () {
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

  // 页面加载完成后执行初始化
  document.addEventListener('DOMContentLoaded', function () {
    // 初始化各功能模块
    initThemeToggle();
    initSearchSuggestions();
    initMobileMenu();
    initPostInteractions();
    initScrollToTop();
    initSmoothScroll();
    initPageLoadAnimation();
    initSkeletonLoader();
    enhanceSearchSuggestions();
    initGestureSupport();
    initBrowsingHistory();

    // 如果是帖子详情页，保存浏览记录
    if (document.querySelector('.post-detail')) {
      saveBrowsingHistory();
    }
  });

  // 深色模式切换功能
  function initThemeToggle() {
    const themeToggle = document.getElementById('theme-toggle');
    if (!themeToggle) return;

    // 从localStorage加载主题偏好
    const savedTheme = localStorage.getItem('theme');
    const prefersDark = window.matchMedia('(prefers-color-scheme: dark)').matches;
    const initialTheme = savedTheme || (prefersDark ? 'dark' : 'light');

    // 应用初始主题
    document.documentElement.setAttribute('data-theme', initialTheme);
    updateThemeIcon(initialTheme);

    // 监听主题切换按钮点击事件
    themeToggle.addEventListener('click', function () {
      const currentTheme = document.documentElement.getAttribute('data-theme');
      const newTheme = currentTheme === 'dark' ? 'light' : 'dark';

      // 切换主题
      document.documentElement.setAttribute('data-theme', newTheme);
      localStorage.setItem('theme', newTheme);
      updateThemeIcon(newTheme);

      // 显示切换成功通知
      if (typeof showNotification === 'function') {
        showNotification(`已切换到${newTheme === 'dark' ? '深色' : '浅色'}模式`, 'success');
      }
    });

    // 监听系统主题偏好变化
    window.matchMedia('(prefers-color-scheme: dark)').addEventListener('change', function (e) {
      if (!localStorage.getItem('theme')) {
        const newTheme = e.matches ? 'dark' : 'light';
        document.documentElement.setAttribute('data-theme', newTheme);
        updateThemeIcon(newTheme);
      }
    });
  }

  // 更新主题切换按钮图标
  function updateThemeIcon(theme) {
    const moonIcon = document.querySelector('#theme-toggle .fa-moon');
    const sunIcon = document.querySelector('#theme-toggle .fa-sun');

    if (moonIcon && sunIcon) {
      if (theme === 'dark') {
        moonIcon.style.display = 'none';
        sunIcon.style.display = 'inline';
      } else {
        moonIcon.style.display = 'inline';
        sunIcon.style.display = 'none';
      }
    }
  }

  // 搜索建议功能
  function initSearchSuggestions() {
    const searchInput = document.getElementById('search-input');
    const searchSuggestions = document.getElementById('search-suggestions');

    if (!searchInput || !searchSuggestions) return;

    // 模拟搜索建议数据
    const mockSuggestions = [
      { type: 'post', text: '2024年最值得去的十大旅行目的地', url: 'post-detail.html?id=1' },
      { type: 'user', text: '旅行达人小明', url: 'pages/profile.html?user=1' },
      { type: 'tag', text: '国内旅行', url: 'pages/search.html?q=国内旅行' },
      { type: 'post', text: '成都必吃美食攻略', url: 'post-detail.html?id=4' },
      { type: 'tag', text: '自驾游', url: 'pages/search.html?q=自驾游' },
      { type: 'post', text: '一个人背包旅行的实用技巧', url: 'post-detail.html?id=2' },
      { type: 'user', text: '美食探险家', url: 'pages/profile.html?user=3' },
      { type: 'tag', text: '摄影技巧', url: 'pages/search.html?q=摄影技巧' }
    ];

    // 搜索建议渲染函数
    function renderSuggestions(query) {
      if (query.length < 2) {
        searchSuggestions.classList.remove('active');
        setTimeout(() => {
          searchSuggestions.style.display = 'none';
        }, 300);
        return;
      }

      // 过滤建议
      const filteredSuggestions = mockSuggestions.filter(item =>
        item.text.toLowerCase().includes(query.toLowerCase())
      );

      if (filteredSuggestions.length === 0) {
        searchSuggestions.classList.remove('active');
        setTimeout(() => {
          searchSuggestions.style.display = 'none';
        }, 300);
        return;
      }

      // 渲染建议列表
      searchSuggestions.innerHTML = filteredSuggestions.map(item => {
        const iconMap = {
          post: '<i class="fas fa-file-alt mr-2 text-gray-400"></i>',
          user: '<i class="fas fa-user mr-2 text-gray-400"></i>',
          tag: '<i class="fas fa-hashtag mr-2 text-gray-400"></i>'
        };

        return `<a href="${item.url}" class="search-suggestion-item">
                  ${iconMap[item.type] || ''}${item.text}
                </a>`;
      }).join('');

      searchSuggestions.style.display = 'block';
      setTimeout(() => {
        searchSuggestions.classList.add('active');
      }, 10);
    }

    // 防抖处理的搜索建议
    const debouncedRenderSuggestions = debounce(renderSuggestions, 300);

    // 监听输入事件
    searchInput.addEventListener('input', function (e) {
      debouncedRenderSuggestions(e.target.value.trim());
    });

    // 点击外部关闭搜索建议
    document.addEventListener('click', function (e) {
      if (!searchInput.contains(e.target) && !searchSuggestions.contains(e.target)) {
        searchSuggestions.classList.remove('active');
        setTimeout(() => {
          searchSuggestions.style.display = 'none';
        }, 300);
      }
    });

    // 键盘导航支持
    searchInput.addEventListener('keydown', function (e) {
      const activeItem = searchSuggestions.querySelector('.search-suggestion-item.active');
      const items = searchSuggestions.querySelectorAll('.search-suggestion-item');

      if (e.key === 'ArrowDown') {
        e.preventDefault();
        const nextItem = activeItem ? activeItem.nextElementSibling : items[0];
        if (nextItem) {
          if (activeItem) activeItem.classList.remove('active');
          nextItem.classList.add('active');
          // 滚动到可见区域
          nextItem.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
        }
      } else if (e.key === 'ArrowUp') {
        e.preventDefault();
        const prevItem = activeItem ? activeItem.previousElementSibling : items[items.length - 1];
        if (prevItem) {
          if (activeItem) activeItem.classList.remove('active');
          prevItem.classList.add('active');
          // 滚动到可见区域
          prevItem.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
        }
      } else if (e.key === 'Enter') {
        e.preventDefault();
        const selectedItem = activeItem || items[0];
        if (selectedItem) {
          window.location.href = selectedItem.getAttribute('href');
        }
      } else if (e.key === 'Escape') {
        searchSuggestions.classList.remove('active');
        setTimeout(() => {
          searchSuggestions.style.display = 'none';
        }, 300);
      }
    });
  }

  // 移动端菜单切换
  function initMobileMenu() {
    const menuToggle = document.getElementById('menu-toggle');
    const mobileMenu = document.getElementById('mobile-menu');

    if (!menuToggle || !mobileMenu) return;

    menuToggle.addEventListener('click', function () {
      const isHidden = mobileMenu.classList.contains('hidden');

      if (isHidden) {
        // 显示菜单
        mobileMenu.classList.remove('hidden');
        mobileMenu.style.maxHeight = mobileMenu.scrollHeight + 'px';
      } else {
        // 隐藏菜单
        mobileMenu.style.maxHeight = '0px';
        setTimeout(() => {
          mobileMenu.classList.add('hidden');
        }, 300);
      }

      // 切换图标
      const icon = this.querySelector('i');
      if (isHidden) {
        icon.classList.remove('fa-bars');
        icon.classList.add('fa-times');
      } else {
        icon.classList.remove('fa-times');
        icon.classList.add('fa-bars');
      }
    });

    // 点击菜单项后关闭菜单
    const mobileMenuLinks = mobileMenu.querySelectorAll('.nav-link');
    mobileMenuLinks.forEach(link => {
      link.addEventListener('click', function () {
        mobileMenu.style.maxHeight = '0px';
        setTimeout(() => {
          mobileMenu.classList.add('hidden');
        }, 300);

        const icon = menuToggle.querySelector('i');
        icon.classList.remove('fa-times');
        icon.classList.add('fa-bars');
      });
    });

    // 添加触摸滑动支持
    let startY = 0;
    let currentY = 0;
    let isDragging = false;

    mobileMenu.addEventListener('touchstart', function (e) {
      startY = e.touches[0].clientY;
      isDragging = true;
    });

    mobileMenu.addEventListener('touchmove', function (e) {
      if (!isDragging) return;

      currentY = e.touches[0].clientY;
      const diff = currentY - startY;

      if (diff > 50) {
        // 向下滑动，关闭菜单
        mobileMenu.style.maxHeight = '0px';
        setTimeout(() => {
          mobileMenu.classList.add('hidden');
        }, 300);

        const icon = menuToggle.querySelector('i');
        icon.classList.remove('fa-times');
        icon.classList.add('fa-bars');

        isDragging = false;
      }
    });

    mobileMenu.addEventListener('touchend', function () {
      isDragging = false;
    });
  }

  // 帖子交互功能（点赞、收藏等）
  function initPostInteractions() {
    // 使用事件委托处理点赞和收藏功能
    document.addEventListener('click', function (e) {
      // 点赞功能
      if (e.target.closest('.like-btn')) {
        const likeBtn = e.target.closest('.like-btn');
        const likeCount = likeBtn.querySelector('.like-count');
        const icon = likeBtn.querySelector('i');

        if (icon.classList.contains('far')) {
          // 点赞
          icon.classList.remove('far');
          icon.classList.add('fas', 'text-red-500');
          likeCount.textContent = parseInt(likeCount.textContent) + 1;
        } else {
          // 取消点赞
          icon.classList.remove('fas', 'text-red-500');
          icon.classList.add('far');
          likeCount.textContent = parseInt(likeCount.textContent) - 1;
        }
      }

      // 收藏功能
      if (e.target.closest('.bookmark-btn')) {
        const bookmarkBtn = e.target.closest('.bookmark-btn');
        const icon = bookmarkBtn.querySelector('i');
        const text = bookmarkBtn.querySelector('span');

        if (icon.classList.contains('far')) {
          // 收藏
          icon.classList.remove('far');
          icon.classList.add('fas', 'text-blue-500');
          text.textContent = '已收藏';
        } else {
          // 取消收藏
          icon.classList.remove('fas', 'text-blue-500');
          icon.classList.add('far');
          text.textContent = '收藏';
        }
      }
    });
  }

  // 滚动到顶部按钮
  function initScrollToTop() {
    const scrollToTopButton = createScrollToTopButton();
    document.body.appendChild(scrollToTopButton);

    // 节流处理的滚动事件
    const throttledScrollHandler = throttle(function () {
      if (window.pageYOffset > 300) {
        scrollToTopButton.classList.add('visible');
      } else {
        scrollToTopButton.classList.remove('visible');
      }
    }, 100);

    window.addEventListener('scroll', throttledScrollHandler);

    // 点击事件
    scrollToTopButton.addEventListener('click', function () {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    });
  }

  // 创建滚动到顶部按钮
  function createScrollToTopButton() {
    const button = document.createElement('button');
    button.innerHTML = '<i class="fas fa-arrow-up"></i>';
    button.className = 'scroll-to-top';

    // 使用CSS变量和预定义样式
    button.style.cssText = `
      position: fixed;
      bottom: 100px;
      right: 32px;
      width: 56px;
      height: 56px;
      background: linear-gradient(135deg, var(--primary-color), var(--accent-color));
      color: white;
      border: none;
      border-radius: 50%;
      display: flex;
      align-items: center;
      justify-content: center;
      font-size: 22px;
      cursor: pointer;
      box-shadow: 0 4px 16px rgba(59, 130, 246, 0.3);
      transition: all 0.4s cubic-bezier(0.4, 0, 0.2, 1);
      opacity: 0;
      visibility: hidden;
      transform: translateY(30px) scale(0.8);
      z-index: 998;
      backdrop-filter: blur(10px);
      border: 1px solid rgba(255, 255, 255, 0.2);
      overflow: hidden;
    `;

    // 添加可见性切换样式
    const style = document.createElement('style');
    style.textContent = `
      .scroll-to-top.visible {
        opacity: 1;
        visibility: visible;
        transform: translateY(0) scale(1);
      }
      
      .scroll-to-top:hover {
        background: linear-gradient(135deg, var(--primary-hover), var(--accent-hover));
        transform: translateY(-6px) scale(1.1) rotate(360deg);
        box-shadow: 0 8px 24px rgba(59, 130, 246, 0.4);
      }
      
      .scroll-to-top:active {
        transform: translateY(-2px) scale(0.95);
        transition: all 0.1s ease;
      }
      
      /* 按钮脉冲效果 */
      @keyframes pulse {
        0% {
          box-shadow: 0 4px 16px rgba(59, 130, 246, 0.3);
        }
        50% {
          box-shadow: 0 6px 20px rgba(59, 130, 246, 0.5);
        }
        100% {
          box-shadow: 0 4px 16px rgba(59, 130, 246, 0.3);
        }
      }
      
      .scroll-to-top.visible {
        animation: pulse 2s infinite;
      }
      
      /* 箭头图标动画 */
      .scroll-to-top i {
        transition: all 0.3s ease;
      }
      
      .scroll-to-top:hover i {
        transform: translateY(-3px);
      }
    `;
    document.head.appendChild(style);

    return button;
  }

  // 平滑滚动
  function initSmoothScroll() {
    // 锚点平滑滚动
    document.addEventListener('click', function (e) {
      if (e.target.matches('a[href^="#"]')) {
        e.preventDefault();

        const targetId = e.target.getAttribute('href');
        if (targetId === '#') return;

        const target = document.querySelector(targetId);
        if (target) {
          target.scrollIntoView({
            behavior: 'smooth',
            block: 'start'
          });
        }
      }
    });

    // 移动端平滑滚动优化
    if ('scrollBehavior' in document.documentElement.style) {
      // 浏览器支持原生平滑滚动
      // 为所有页面链接添加平滑滚动效果
      document.querySelectorAll('a[href]').forEach(link => {
        link.addEventListener('click', function (e) {
          const href = this.getAttribute('href');
          // 只处理内部链接
          if (href.startsWith('/') || href.startsWith('./') || href.startsWith('../')) {
            // 可以在这里添加页面切换动画
          }
        });
      });
    } else {
      // 浏览器不支持原生平滑滚动，使用polyfill
      console.log('浏览器不支持原生平滑滚动');
    }
  }

  // 添加手势支持
  function initGestureSupport() {
    // 只在移动端添加手势支持
    if (window.innerWidth > 768) return;

    let startX = 0;
    let startY = 0;
    let currentX = 0;
    let currentY = 0;
    let isDragging = false;
    let dragThreshold = 50;

    document.addEventListener('touchstart', function (e) {
      startX = e.touches[0].clientX;
      startY = e.touches[0].clientY;
      isDragging = true;
    });

    document.addEventListener('touchmove', function (e) {
      if (!isDragging) return;

      currentX = e.touches[0].clientX;
      currentY = e.touches[0].clientY;
    });

    document.addEventListener('touchend', function (e) {
      if (!isDragging) return;

      const diffX = currentX - startX;
      const diffY = currentY - startY;

      // 水平滑动检测
      if (Math.abs(diffX) > Math.abs(diffY) && Math.abs(diffX) > dragThreshold) {
        if (diffX > 0) {
          // 向右滑动
          console.log('向右滑动');
          // 可以添加向右滑动的功能，如返回上一页
          if (window.history.length > 1) {
            // window.history.back();
          }
        } else {
          // 向左滑动
          console.log('向左滑动');
          // 可以添加向左滑动的功能，如前进到下一页
          // window.history.forward();
        }
      }

      // 垂直滑动检测
      if (Math.abs(diffY) > Math.abs(diffX) && Math.abs(diffY) > dragThreshold) {
        if (diffY > 0) {
          // 向下滑动
          console.log('向下滑动');
          // 可以添加向下滑动的功能，如显示顶部导航
        } else {
          // 向上滑动
          console.log('向上滑动');
          // 可以添加向上滑动的功能，如隐藏顶部导航
        }
      }

      isDragging = false;
    });
  }

  // 页面加载动画
  function initPageLoadAnimation() {
    // 在CSS中已经定义了相关样式，这里只需要添加loaded类
    window.addEventListener('load', function () {
      // 添加加载完成类
      document.body.classList.add('loaded');

      // 移除骨架屏
      const skeletons = document.querySelectorAll('.skeleton');
      skeletons.forEach((skeleton, index) => {
        // 延迟移除骨架屏，营造更自然的加载效果
        setTimeout(() => {
          skeleton.style.opacity = '0';
          skeleton.style.transform = 'translateY(-10px)';
          setTimeout(() => {
            skeleton.remove();
          }, 300);
        }, index * 100);
      });

      // 显示真实内容
      const realContents = document.querySelectorAll('.real-content');
      realContents.forEach((content, index) => {
        // 延迟显示真实内容，营造更自然的加载效果
        setTimeout(() => {
          content.style.display = 'block';
        }, index * 100);
      });
    });
  }

  // 添加骨架屏功能
  function initSkeletonLoader() {
    // 为帖子列表添加骨架屏
    const postList = document.querySelector('.post-list');
    if (postList) {
      // 创建帖子骨架屏HTML
      const skeletonHTML = `
        <div class="post-skeleton skeleton">
          <div class="post-content">
            <div class="post-info">
              <div class="post-meta-skeleton">
                <div class="post-author-skeleton skeleton"></div>
                <div class="post-time-skeleton skeleton"></div>
                <div class="post-category-skeleton skeleton"></div>
              </div>
              <div class="post-title-skeleton skeleton"></div>
              <div class="post-excerpt-skeleton skeleton"></div>
              <div class="post-actions-skeleton">
                <div class="post-action-skeleton skeleton"></div>
                <div class="post-action-skeleton skeleton"></div>
                <div class="post-action-skeleton skeleton"></div>
                <div class="post-action-skeleton skeleton"></div>
              </div>
            </div>
            <div class="post-image-skeleton skeleton"></div>
          </div>
        </div>
      `;

      // 插入5个骨架屏
      const skeletonContainer = document.createElement('div');
      skeletonContainer.className = 'skeleton-container';
      skeletonContainer.innerHTML = skeletonHTML.repeat(5);

      // 插入到帖子列表中，在真实内容之前
      const postCards = postList.querySelectorAll('.post-card');
      if (postCards.length > 0) {
        postCards[0].parentNode.insertBefore(skeletonContainer, postCards[0]);
      } else {
        postList.appendChild(skeletonContainer);
      }
    }
  }

  // 增强的搜索建议功能
  function enhanceSearchSuggestions() {
    // 桌面端搜索建议
    const searchInput = document.getElementById('search-input');
    const searchSuggestions = document.getElementById('search-suggestions');

    // 移动端搜索建议
    const mobileSearchInput = document.getElementById('mobile-search-input');

    // 共享的搜索建议逻辑
    function initSearchSuggestions(inputElement) {
      if (!inputElement) return;

      // 创建移动端搜索建议容器
      let suggestionsContainer;
      if (inputElement.id === 'mobile-search-input') {
        suggestionsContainer = document.createElement('div');
        suggestionsContainer.className = 'search-suggestions mobile-suggestions';
        suggestionsContainer.style.cssText = `
          position: absolute;
          top: 100%;
          left: 0;
          right: 0;
          background-color: var(--card-bg);
          border: 1px solid var(--border-color);
          border-radius: var(--border-radius);
          box-shadow: var(--shadow-hover);
          margin-top: 4px;
          max-height: 300px;
          overflow-y: auto;
          z-index: 100;
          display: none;
          position: fixed;
          width: calc(100% - 32px);
          left: 16px;
          right: 16px;
        `;
        inputElement.parentNode.appendChild(suggestionsContainer);
      } else {
        suggestionsContainer = searchSuggestions;
      }

      // 模拟搜索建议数据
      const mockSuggestions = [
        { type: 'post', text: '2024年最值得去的十大旅行目的地', url: 'post-detail.html?id=1' },
        { type: 'user', text: '旅行达人小明', url: 'pages/profile.html?user=1' },
        { type: 'tag', text: '国内旅行', url: 'pages/search.html?q=国内旅行' },
        { type: 'post', text: '成都必吃美食攻略', url: 'post-detail.html?id=4' },
        { type: 'tag', text: '自驾游', url: 'pages/search.html?q=自驾游' },
        { type: 'post', text: '一个人背包旅行的实用技巧', url: 'post-detail.html?id=2' },
        { type: 'user', text: '美食探险家', url: 'pages/profile.html?user=3' },
        { type: 'tag', text: '摄影技巧', url: 'pages/search.html?q=摄影技巧' }
      ];

      // 搜索建议渲染函数
      function renderSuggestions(query) {
        if (query.length < 2) {
          suggestionsContainer.style.display = 'none';
          return;
        }

        // 过滤建议
        const filteredSuggestions = mockSuggestions.filter(item =>
          item.text.toLowerCase().includes(query.toLowerCase())
        );

        if (filteredSuggestions.length === 0) {
          suggestionsContainer.innerHTML = '<div class="text-center p-4 text-gray-500">没有找到相关建议</div>';
          suggestionsContainer.style.display = 'block';
          return;
        }

        // 渲染建议列表
        suggestionsContainer.innerHTML = filteredSuggestions.map(item => {
          const iconMap = {
            post: '<i class="fas fa-file-alt mr-2 text-gray-400"></i>',
            user: '<i class="fas fa-user mr-2 text-gray-400"></i>',
            tag: '<i class="fas fa-hashtag mr-2 text-gray-400"></i>'
          };

          return `<a href="${item.url}" class="search-suggestion-item" style="display: block; padding: 10px 12px; text-decoration: none; color: var(--text-color); transition: var(--transition);">
                    ${iconMap[item.type] || ''}${item.text}
                  </a>`;
        }).join('');

        suggestionsContainer.style.display = 'block';
      }

      // 防抖处理的搜索建议
      const debouncedRenderSuggestions = debounce(renderSuggestions, 300);

      // 监听输入事件
      inputElement.addEventListener('input', function (e) {
        debouncedRenderSuggestions(e.target.value.trim());
      });

      // 点击外部关闭搜索建议
      document.addEventListener('click', function (e) {
        if (!inputElement.contains(e.target) && !suggestionsContainer.contains(e.target)) {
          suggestionsContainer.style.display = 'none';
        }
      });

      // 键盘导航支持
      inputElement.addEventListener('keydown', function (e) {
        const activeItem = suggestionsContainer.querySelector('.active');
        const items = suggestionsContainer.querySelectorAll('a');

        if (e.key === 'ArrowDown') {
          e.preventDefault();
          const nextItem = activeItem ? activeItem.nextElementSibling : items[0];
          if (nextItem) {
            if (activeItem) activeItem.classList.remove('active');
            nextItem.classList.add('active');
          }
        } else if (e.key === 'ArrowUp') {
          e.preventDefault();
          const prevItem = activeItem ? activeItem.previousElementSibling : items[items.length - 1];
          if (prevItem) {
            if (activeItem) activeItem.classList.remove('active');
            prevItem.classList.add('active');
          }
        } else if (e.key === 'Enter') {
          e.preventDefault();
          const selectedItem = activeItem || items[0];
          if (selectedItem) {
            window.location.href = selectedItem.getAttribute('href');
          }
        } else if (e.key === 'Escape') {
          suggestionsContainer.style.display = 'none';
        }
      });

      // 触摸事件支持
      suggestionsContainer.addEventListener('touchstart', function (e) {
        e.preventDefault();
      });
    }

    // 初始化桌面端和移动端搜索建议
    if (searchInput && searchSuggestions) {
      initSearchSuggestions(searchInput);
    }

    if (mobileSearchInput) {
      initSearchSuggestions(mobileSearchInput);
    }
  }

  // 添加搜索建议样式
  function addSearchSuggestionStyles() {
    const style = document.createElement('style');
    style.textContent = `
      .search-suggestion-item {
        display: flex;
        align-items: center;
        padding: 10px 12px;
        text-decoration: none;
        color: var(--text-color);
        transition: var(--transition);
      }
      
      .search-suggestion-item:hover,
      .search-suggestion-item.active {
        background-color: var(--bg-color);
      }
      
      body.loaded {
        transition: opacity 0.3s ease;
      }
    `;
    document.head.appendChild(style);
  }

  // 初始化时添加样式
  addSearchSuggestionStyles();

  // 浏览历史功能
  function saveBrowsingHistory() {
    // 获取帖子信息
    const postTitle = document.getElementById('post-detail-title')?.textContent || '';
    if (!postTitle) return;

    const postUrl = window.location.href;
    const postImage = document.querySelector('.post-cover img')?.src || '';
    const postAuthor = document.querySelector('.post-author span')?.textContent || '';
    const postTime = document.querySelector('.post-time time')?.textContent || '';
    const postCategory = document.querySelector('.post-category span')?.textContent || '';

    // 创建历史记录对象
    const historyItem = {
      id: Date.now(),
      title: postTitle,
      url: postUrl,
      image: postImage,
      author: postAuthor,
      time: postTime,
      category: postCategory,
      timestamp: new Date().toISOString()
    };

    // 获取现有历史记录
    let history = JSON.parse(localStorage.getItem('browsingHistory') || '[]');

    // 检查是否已存在相同的帖子（根据URL判断）
    const existingIndex = history.findIndex(item => item.url === postUrl);
    if (existingIndex > -1) {
      // 如果存在，移除旧记录，添加新记录到开头
      history.splice(existingIndex, 1);
    }

    // 添加新记录到开头
    history.unshift(historyItem);

    // 限制历史记录数量为50条
    if (history.length > 50) {
      history = history.slice(0, 50);
    }

    // 保存到localStorage
    localStorage.setItem('browsingHistory', JSON.stringify(history));
  }

  // 初始化浏览历史
  function initBrowsingHistory() {
    // 如果是浏览历史页面，渲染历史记录
    if (document.querySelector('.history-list')) {
      renderBrowsingHistory();

      // 添加清空历史按钮事件监听
      const clearBtn = document.querySelector('.clear-history-btn');
      if (clearBtn) {
        clearBtn.addEventListener('click', clearBrowsingHistory);
      }
    }
  }

  // 渲染浏览历史
  function renderBrowsingHistory() {
    const history = JSON.parse(localStorage.getItem('browsingHistory') || '[]');
    const historyContainer = document.getElementById('history-items');
    const emptyHistory = document.getElementById('empty-history');
    const totalViewsEl = document.getElementById('total-views');
    const todayViewsEl = document.getElementById('today-views');

    if (history.length === 0) {
      // 显示空状态
      emptyHistory.style.display = 'block';
      historyContainer.style.display = 'none';
      if (totalViewsEl) totalViewsEl.textContent = '0';
      if (todayViewsEl) todayViewsEl.textContent = '0';
      return;
    }

    // 隐藏空状态，显示历史记录
    emptyHistory.style.display = 'none';
    historyContainer.style.display = 'block';

    // 更新统计信息
    if (totalViewsEl) totalViewsEl.textContent = history.length;

    // 计算今日浏览次数
    const today = new Date().toDateString();
    const todayViews = history.filter(item => {
      const itemDate = new Date(item.timestamp).toDateString();
      return itemDate === today;
    }).length;
    if (todayViewsEl) todayViewsEl.textContent = todayViews;

    // 渲染历史记录列表
    historyContainer.innerHTML = history.map(item => {
      return `
        <article class="history-item post-card" role="article">
          <div class="post-content">
            <div class="post-info">
              <div class="post-meta">
                <span class="post-author">${item.author}</span>
                <span class="post-time">${formatHistoryTime(item.timestamp)}</span>
                <span class="post-category">${item.category}</span>
              </div>
              <a href="${item.url}" class="post-title-link">${item.title}</a>
            </div>
            ${item.image ? `<img src="${item.image}" alt="${item.title}" class="post-image" loading="lazy">` : ''}
          </div>
        </article>
      `;
    }).join('');
  }

  // 格式化历史时间
  function formatHistoryTime(timestamp) {
    const now = new Date();
    const historyDate = new Date(timestamp);
    const diffMs = now - historyDate;
    const diffMins = Math.floor(diffMs / (1000 * 60));
    const diffHours = Math.floor(diffMs / (1000 * 60 * 60));
    const diffDays = Math.floor(diffMs / (1000 * 60 * 60 * 24));

    if (diffMins < 60) {
      return `${diffMins}分钟前`;
    } else if (diffHours < 24) {
      return `${diffHours}小时前`;
    } else if (diffDays < 7) {
      return `${diffDays}天前`;
    } else {
      return historyDate.toLocaleDateString('zh-CN');
    }
  }

  // 清空浏览历史
  function clearBrowsingHistory() {
    if (confirm('确定要清空所有浏览历史吗？')) {
      localStorage.removeItem('browsingHistory');
      renderBrowsingHistory();

      // 显示成功通知
      if (typeof showNotification === 'function') {
        showNotification('浏览历史已清空', 'success');
      }
    }
  }
})();