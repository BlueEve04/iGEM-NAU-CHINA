document.addEventListener('DOMContentLoaded', function () {
    const backToTopButton = document.querySelector('.back-to-top');
    const showThreshold = 800;

    // ===================== 新增：滚动停止检测器 =====================
    let isScrolling = false;
    let lastScrollTime = 0;

    function checkScrollStop() {
        const now = Date.now();
        if (now - lastScrollTime > 100) {
            isScrolling = false;
        } else {
            isScrolling = true;
            requestAnimationFrame(checkScrollStop);
        }
    }

    window.addEventListener('scroll', () => {
        lastScrollTime = Date.now();
        if (!isScrolling) {
            isScrolling = true;
            requestAnimationFrame(checkScrollStop);
        }
    });

    // ===================== 滚动显示/隐藏按钮 =====================
    function toggleBackToTop() {
        if (window.scrollY > showThreshold) {
            backToTopButton.classList.add('show');
        } else {
            backToTopButton.classList.remove('show');
        }
    }

    window.addEventListener('scroll', toggleBackToTop);
    toggleBackToTop(); // 初始化检查

    // ===================== 优化后的点击返回顶部逻辑 =====================
    backToTopButton.addEventListener('click', function (e) {
        e.preventDefault();

        // ✅ 关键：如果正在滚动，等待滚动真正停止后再执行
        if (isScrolling) {
            const attemptScroll = () => {
                if (!isScrolling) {
                    window.scrollTo({
                        top: 0,
                        behavior: 'smooth'
                    });
                } else {
                    requestAnimationFrame(attemptScroll); // 继续等待
                }
            };
            requestAnimationFrame(attemptScroll);
            return; // 阻止立即执行
        }

        // ✅ 如果没在滚动，直接执行
        window.scrollTo({
            top: 0,
            behavior: 'smooth'
        });
    });
});