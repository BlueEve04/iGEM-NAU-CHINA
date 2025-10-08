// unified typing + graceful removal for loading screen
(function () {
    const TEXT = "Loading......"; // 统一文字（6 个点，按需调整）
    const TYPING_SPEED = 150;
    const DELETING_SPEED = Math.max(40, Math.round(TYPING_SPEED / 3));
    const PAUSE_AFTER_TYPING = 1000;
    const PAUSE_AFTER_DELETING = 500;

    let index = 0;
    let isDeleting = false;
    let timerId = null;

    function tick(typingElement) {
        // 保证 index 在合法范围
        index = Math.max(0, Math.min(index, TEXT.length));
        typingElement.textContent = TEXT.slice(0, index);

        if (!isDeleting) {
            if (index < TEXT.length) {
                index++;
                timerId = setTimeout(() => tick(typingElement), TYPING_SPEED);
            } else {
                // 打完，停顿后开始删除
                timerId = setTimeout(() => {
                    isDeleting = true;
                    tick(typingElement);
                }, PAUSE_AFTER_TYPING);
            }
        } else {
            if (index > 0) {
                index--;
                timerId = setTimeout(() => tick(typingElement), DELETING_SPEED);
            } else {
                // 删完，停顿后开始重新打字
                timerId = setTimeout(() => {
                    isDeleting = false;
                    tick(typingElement);
                }, PAUSE_AFTER_DELETING);
            }
        }
    }

    document.addEventListener('DOMContentLoaded', function () {
        const typingElement = document.querySelector('.typing');
        if (!typingElement) return;

        // 启动打字（延迟让 fade-in 先执行）
        timerId = setTimeout(() => tick(typingElement), 500);

        // 卸载 / 页面刷新时清理定时器
        window.addEventListener('beforeunload', function () {
            if (timerId) clearTimeout(timerId);
        });
    });

    // 监听页面资源完全加载后，优雅销毁加载页（保留你的淡出逻辑）
    window.addEventListener('load', function () {
        setTimeout(() => {
            const loadingScreen = document.getElementById('loading-screen');
            if (loadingScreen) {
                loadingScreen.style.transition = 'opacity 0.8s ease-out';
                loadingScreen.style.opacity = '0';

                setTimeout(() => {
                    // 移除并确保清理定时器（避免内存/并行计时器）
                    if (timerId) clearTimeout(timerId);
                    loadingScreen.remove();
                }, 800);
            }
        }, 1500);
    });
})();
