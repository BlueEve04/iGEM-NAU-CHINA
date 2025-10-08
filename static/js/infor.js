// ✅ 推荐写法：只使用 autoRaf，不再手动创建 RAF 循环
window.addEventListener('load', () => {
    // 防止多次初始化（比如在 SPA 或模块重复加载中）
    if (window._lenis) window._lenis.destroy();

    // 初始化 Lenis
    const lenis = new Lenis({
        duration: 1, // 滚动动画持续时间，越大越慢
        easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)), // 缓动函数
        smoothWheel: true, // 让鼠标滚轮也平滑
        autoRaf: true, // ✅ 让 Lenis 自己接管 requestAnimationFrame
    });

    // 保存到全局，防止重复创建或方便调试
    window._lenis = lenis;

    // ✅ resize 事件 + lazyloaded 事件防抖处理，避免频繁触发
    let resizeTimer;
    const debounceResize = () => {
        clearTimeout(resizeTimer);
        resizeTimer = setTimeout(() => lenis.resize(), 150);
    };

    window.addEventListener('resize', debounceResize);
    document.addEventListener('lazyloaded', debounceResize);
});



// 当 DOM 内容完全加载完毕后执行（等同于 $(document).ready()）
document.addEventListener('DOMContentLoaded', function () {

    // 获取左侧导航菜单的 DOM 元素
    const navMenu = document.querySelector('.left-nav-menu');

    // 获取导航菜单中所有导航项（包括一级和二级）
    const allNavItems = navMenu.querySelectorAll('.nav-item');

    // 当前激活的一级导航项（用于记录状态，避免重复操作）
    let currentActiveItem = null;

    // 悬停延迟定时器，用于在鼠标离开后延迟隐藏二级菜单
    let hoverTimeout = null;

    // 构建一个映射表：键为 section 的 id，值为对应的导航项元素
    // 用于快速查找哪个导航项对应哪个页面区域
    const sectionMap = {};

    // 遍历所有一级导航项（.nav-item.level-1），提取其 data-target 属性作为 key
    navMenu.querySelectorAll('.nav-item.level-1').forEach(item => {
        const target = item.getAttribute('data-target'); // 如：data-target="about"
        if (target) { // 确保有 target 属性才添加到映射
            sectionMap[target] = item; // 例如：sectionMap["about"] = <li class="nav-item level-1">...</li>
        }
    });

    const level2SectionMap = {};

    navMenu.querySelectorAll('.nav-item.level-2').forEach(item => {
        const target = item.getAttribute('data-target');
        if (target) level2SectionMap[target] = item;
    });

    // 移除旧的 orderedLevel2Ids / level2Positions 缓存方案，改为实时计算
    const orderedLevel2Ids = Object.keys(level2SectionMap); // 全量顺序（DOM 顺序）

    // === 提前声明锁定变量 ===
    let activeLock = false;
    let lockedTargetId = null;
    let lastActiveSection = null;
    let lastActiveLevel2 = null;

    const LEVEL2_POINTER_OFFSET = 150;   // 指针垂直偏移（视口内逻辑位置）
    const LEVEL2_HYSTERESIS = 40;        // 滞后阈值，减少上/下滚抖动

    window.addEventListener('scroll', function () {
        if (activeLock && lockedTargetId) {
            console.log('[left-nav-menu] activeLock true, lockedTargetId:', lockedTargetId);
            navMenu.querySelectorAll('.nav-item.level-1').forEach(item => item.classList.remove('active'));
            navMenu.querySelectorAll('.nav-item.level-2').forEach(item => item.classList.remove('active'));
            navMenu.querySelectorAll('.nav-item.level-2').forEach(item => item.style.display = 'none');
            let lockedItem = navMenu.querySelector('.nav-item[data-target="' + lockedTargetId + '"]');
            if (lockedItem) {
                if (lockedItem.classList.contains('level-2')) {
                    lockedItem.classList.add('active');
                    let parentLevel1Id = lockedTargetId.split('-')[0];
                    let parentLevel1 = sectionMap[parentLevel1Id];
                    if (parentLevel1) {
                        parentLevel1.classList.add('active');
                        let next = parentLevel1.nextElementSibling;
                        while (next && next.classList.contains('level-2')) {
                            next.style.display = 'flex';
                            next = next.nextElementSibling;
                        }
                    }
                } else {
                    lockedItem.classList.add('active');
                    let next = lockedItem.nextElementSibling;
                    while (next && next.classList.contains('level-2')) {
                        next.style.display = 'flex';
                        next = next.nextElementSibling;
                    }
                }
            }
            return;
        }
        let currentSection = null;
        let minDistance = Infinity;
        Object.keys(sectionMap).forEach(id => {
            const section = document.getElementById(id);
            if (!section) return;
            const rect = section.getBoundingClientRect();
            const distance = Math.abs(rect.top);
            if (rect.top <= 100 && distance < minDistance) {
                minDistance = distance;
                currentSection = id;
            }
        });

        // 若未定位到一级，用上一次
        if (!currentSection && lastActiveSection) currentSection = lastActiveSection;

        // 到达底部优先最后一级
        const atBottom = (window.innerHeight + window.scrollY) >= (document.documentElement.scrollHeight - 2);
        if (atBottom) {
            const sectionIds = Object.keys(sectionMap);
            if (sectionIds.length) currentSection = sectionIds[sectionIds.length - 1];
        }

        // 计算当前一级下二级标题候选
        let currentLevel2Section = null;
        if (currentSection) {
            const pointerAbs = window.scrollY + LEVEL2_POINTER_OFFSET; // 绝对指针位置（页面坐标）
            const siblings = orderedLevel2Ids.filter(id => id.startsWith(currentSection + '-'));
            let candidate = null;
            let candidateTop = -Infinity;
            siblings.forEach(id => {
                const el = document.getElementById(id);
                if (!el) return;
                const absTop = window.scrollY + el.getBoundingClientRect().top; // 该 heading 顶部绝对位置
                // 已经滚过（顶部不高于指针）则成为潜在候选；取最靠近指针的那个
                if (absTop <= pointerAbs + 5 && absTop >= candidateTop) {
                    candidate = id;
                    candidateTop = absTop;
                }
            });

            if (candidate) {
                currentLevel2Section = candidate;
            } else if (lastActiveLevel2 && lastActiveLevel2.startsWith(currentSection + '-')) {
                // 若 pointer 仍在第一个二级标题上方但未进入足够范围，保持原高亮
                const firstEl = siblings.length ? document.getElementById(siblings[0]) : null;
                if (firstEl) {
                    const firstAbsTop = window.scrollY + firstEl.getBoundingClientRect().top;
                    if (pointerAbs < firstAbsTop + LEVEL2_HYSTERESIS) {
                        currentLevel2Section = lastActiveLevel2; // 仍处于上一个二级前区域，保持
                    }
                }
            }

            // 向上快速滚动时增加滞后：如果 pointer 还在当前激活二级标题下方一定范围内，继续保持
            if (!currentLevel2Section && lastActiveLevel2 && lastActiveLevel2.startsWith(currentSection + '-')) {
                const lastEl = document.getElementById(lastActiveLevel2);
                if (lastEl) {
                    const lastAbsTop = window.scrollY + lastEl.getBoundingClientRect().top;
                    if (pointerAbs >= lastAbsTop - LEVEL2_HYSTERESIS) {
                        currentLevel2Section = lastActiveLevel2;
                    }
                }
            }
        }

        // 清理 & 应用高亮
        navMenu.querySelectorAll('.nav-item.level-1').forEach(item => item.classList.remove('active'));
        navMenu.querySelectorAll('.nav-item.level-2').forEach(item => item.classList.remove('active'));
        navMenu.querySelectorAll('.nav-item.level-2').forEach(item => item.style.display = 'none');

        if (currentLevel2Section && level2SectionMap[currentLevel2Section]) {
            const level2Item = level2SectionMap[currentLevel2Section];
            const level1Id = currentLevel2Section.split('-')[0];
            const parentLevel1 = sectionMap[level1Id];
            if (parentLevel1) {
                parentLevel1.classList.add('active');
                level2Item.classList.add('active');
                // 展开同级二级
                let next = parentLevel1.nextElementSibling;
                while (next && next.classList.contains('level-2')) {
                    next.style.display = 'flex';
                    next = next.nextElementSibling;
                }
            }
            lastActiveSection = level1Id;
            lastActiveLevel2 = currentLevel2Section;
        } else if (currentSection && sectionMap[currentSection]) {
            const activeItem = sectionMap[currentSection];
            activeItem.classList.add('active');
            let next = activeItem.nextElementSibling;
            while (next && next.classList.contains('level-2')) {
                next.style.display = 'flex';
                next = next.nextElementSibling;
            }
            lastActiveSection = currentSection;
            // 不修改 lastActiveLevel2 以便回退时仍可保持
        }
    });


    // 页面首次加载时，手动触发一�� scroll 事件
    window.dispatchEvent(new Event('scroll'));

    // 为所有导航项（包括一级和二级）绑定点击事件，实现点击跳转到对应 section
    // （此处去掉重复的 let 声明）
    allNavItems.forEach(item => {
        item.addEventListener('click', function () {
            const targetId = this.getAttribute('data-target');
            if (targetId) {
                const targetElement = document.getElementById(targetId);
                if (targetElement) {
                    const offset = 20;
                    const elementPosition = targetElement.getBoundingClientRect().top + window.scrollY - offset - 130;
                    activeLock = true;
                    lockedTargetId = targetId;
                    console.log('[left-nav-menu] click lock', targetId);
                    window.scrollTo({
                        top: elementPosition,
                        behavior: 'smooth'
                    });
                    navMenu.querySelectorAll('.nav-item.level-1').forEach(item => item.classList.remove('active'));
                    navMenu.querySelectorAll('.nav-item.level-2').forEach(item => item.classList.remove('active'));
                    navMenu.querySelectorAll('.nav-item.level-2').forEach(item => item.style.display = 'none');
                    if (this.classList.contains('level-2')) {
                        this.classList.add('active');
                        let parentLevel1Id = targetId.split('-')[0];
                        let parentLevel1 = sectionMap[parentLevel1Id];
                        if (parentLevel1) {
                            parentLevel1.classList.add('active');
                            let next = parentLevel1.nextElementSibling;
                            while (next && next.classList.contains('level-2')) {
                                next.style.display = 'flex';
                                next = next.nextElementSibling;
                            }
                        }
                    } else {
                        this.classList.add('active');
                        let next = this.nextElementSibling;
                        while (next && next.classList.contains('level-2')) {
                            next.style.display = 'flex';
                            next = next.nextElementSibling;
                        }
                    }
                    setTimeout(() => {
                        activeLock = false;
                        lockedTargetId = null;
                        console.log('[left-nav-menu] unlock');
                    }, 800);
                }
            }
        });
    });

    // 鼠标进入导航项时的处理函数
    const handleMouseEnter = function () {
        if (hoverTimeout) clearTimeout(hoverTimeout); // 清除之前的延迟隐藏定时器（防止抖动）
        // 立即展开，无需延迟
        if (this.classList.contains('level-1')) {
            navMenu.querySelectorAll('.nav-item.level-2').forEach(l2 => l2.style.display = 'none');
            let next = this.nextElementSibling;
            while (next && next.classList.contains('level-2')) {
                next.style.display = 'flex';
                next = next.nextElementSibling;
            }
        }
    };

    // 鼠标离开导航项时的处理函数（带延迟隐藏）
    const handleMouseLeave = function () {
        if (hoverTimeout) clearTimeout(hoverTimeout);
        hoverTimeout = setTimeout(() => {
            console.log('[left-nav-menu] handleMouseLeave triggered');
            // 重新判定当前锚点是否在视口
            let foundVisibleLevel2 = null;
            Object.keys(level2SectionMap).forEach(id => {
                const section = document.getElementById(id);
                if (section) {
                    const rect = section.getBoundingClientRect();
                    console.log('[left-nav-menu] handleMouseLeave check', id, 'rect.top:', rect.top);
                    if (rect.top <= window.innerHeight * 0.5 && rect.top >= 0) {
                        foundVisibleLevel2 = id;
                    }
                }
            });
            if (foundVisibleLevel2) {
                console.log('[left-nav-menu] keep expanded, visibleLevel2:', foundVisibleLevel2);
                let parentLevel1Id = foundVisibleLevel2.split('-')[0];
                let parentLevel1 = sectionMap[parentLevel1Id];
                if (parentLevel1) {
                    let next = parentLevel1.nextElementSibling;
                    while (next && next.classList.contains('level-2')) {
                        next.style.display = 'flex';
                        next = next.nextElementSibling;
                    }
                }
                return;
            }
            console.log('[left-nav-menu] collapse all level-2');
            navMenu.querySelectorAll('.nav-item.level-2').forEach(l2 => l2.style.display = 'none');
        }, 2000); // 延迟2秒后再收回菜单
    };

    allNavItems.forEach(item => {
        item.addEventListener('mouseenter', handleMouseEnter);
        item.addEventListener('mouseleave', handleMouseLeave);
    });
    navMenu.addEventListener('mouseleave', handleMouseLeave);

    // ==================== 进度指示器逻辑 ====================
    function updateProgressPointer() {
        const pointer = document.querySelector('.progress-pointer');
        if (!pointer) return;
        const scrollTop = window.scrollY || document.documentElement.scrollTop;
        const scrollHeight = document.documentElement.scrollHeight;
        const clientHeight = window.innerHeight;
        const progress = scrollTop / (scrollHeight - clientHeight);
        const lineTop = window.innerHeight * 0.20;
        const lineHeight = window.innerHeight * 0.72;
        const pointerHeight = pointer.offsetHeight || 32;
        const maxTop = lineHeight - pointerHeight;
        const top = Math.max(0, Math.min(maxTop, progress * maxTop));
        pointer.style.top = `${lineTop + top}px`;
    }
    window.addEventListener('scroll', updateProgressPointer);
    window.addEventListener('resize', updateProgressPointer);
    updateProgressPointer();
});
