document.addEventListener('DOMContentLoaded', function () {
    const navbar = document.querySelector('.navbar');
    const navmenu = document.querySelector('.nav-menu');
    const logoContainer = document.querySelector('.logo-container');
    const overlay = document.querySelector('.overlay');
    const navBgMask = document.querySelector('.nav-bg-mask');
    const navItems = document.querySelectorAll('.nav-item');

    const COLLAPSE_THRESHOLD = 800;
    const SCROLL_THRESHOLD = 20;
    const SCROLL_STOP_DELAY = 100;
    const MASK_TRANSITION_TIMEOUT = 900;
    const OVERLAY_HIDE_DELAY = 150;
    const POINTER_MOVE_ALLOW = 200; // 在滚动中若鼠标在最近 200ms 内移动，允许 hover 强制展开

    let lastScrollY = window.scrollY;
    let isScrolling = false;
    let scrollStopTimer = null;
    let isExpanding = false;
    let menuVisible = true;
    let pointerX = window.innerWidth / 2, pointerY = 10;
    let lastPointerMoveTime = 0;
    let rafScheduled = false;
    let expandedByScroll = false;
    let overlayHideTimer = null;

    // Lenis detection (if present, we subscribe to its events)
    const lenis = (typeof window !== 'undefined') && (window.lenis || window.Lenis || window._lenis || null);
    const hasLenis = !!(lenis && typeof lenis.on === 'function');

    // ---------- pointer tracking (记录位置和时间) ----------
    ['pointermove', 'mousemove', 'touchstart'].forEach(ev => {
        window.addEventListener(ev, e => {
            if (e.touches && e.touches[0]) {
                pointerX = e.touches[0].clientX;
                pointerY = e.touches[0].clientY;
            } else {
                pointerX = (e.clientX === undefined ? pointerX : e.clientX);
                pointerY = (e.clientY === undefined ? pointerY : e.clientY);
            }
            lastPointerMoveTime = Date.now();
        }, { passive: true });
    });

    // ---------- utility: robustly find nav-item under pointer using elementsFromPoint ----------
    function getNavItemUnderPointer(x, y) {
        if (typeof document.elementsFromPoint !== 'function') {
            // fallback to single elementFromPoint
            const el = document.elementFromPoint(x, y);
            return el ? (el.closest ? el.closest('.nav-item') : null) : null;
        }
        const stack = document.elementsFromPoint(x, y);
        for (const el of stack) {
            if (!el) continue;
            const nav = el.closest ? el.closest('.nav-item') : null;
            if (nav) return nav;
        }
        return null;
    }

    // ---------- mask transition helper ----------
    function waitForMaskTransitionThen(cb, timeout = MASK_TRANSITION_TIMEOUT) {
        if (!navBgMask) { setTimeout(cb, 0); return; }
        let called = false;
        const onEnd = e => {
            if (!e.propertyName || /(width|max-width|transform|opacity)/.test(e.propertyName)) {
                navBgMask.removeEventListener('transitionend', onEnd);
                if (!called) { called = true; cb(); }
            }
        };
        navBgMask.addEventListener('transitionend', onEnd);
        setTimeout(() => {
            if (!called) {
                called = true;
                try { navBgMask.removeEventListener('transitionend', onEnd); } catch { }
                cb();
            }
        }, timeout);
    }

    // ---------- dropdown / overlay helpers ----------
    function anyDropdownOpen() {
        for (const item of navItems) {
            const dd = item.querySelector('.dropdown-menu');
            if (dd) {
                const vis = dd.style.visibility || window.getComputedStyle(dd).visibility;
                if (vis === 'visible') return true;
            }
        }
        return false;
    }

    function showOverlay() {
        clearTimeout(overlayHideTimer);
        if (overlay) {
            overlay.style.opacity = '1';
            overlay.style.pointerEvents = 'auto';
        }

        // 🔧 关键补丁：overlay 显示后短延迟检查指针下的 nav-item（使用 elementsFromPoint）
        // 如果找到 nav-item，则强制显示其 dropdown（避免 overlay 已出现但 dropdown 未展示的情况）
        setTimeout(() => {
            // 只有在菜单可见并且 navbar 未 collapsed 时才做检查
            if (!menuVisible || navbar.classList.contains('collapsed')) return;
            const hovered = getNavItemUnderPointer(pointerX, pointerY);
            if (hovered) {
                const dd = hovered.querySelector('.dropdown-menu');
                if (dd) {
                    // 强制显示（绕过 isScrolling 保护），因为这是用户显式把鼠标放到位置
                    showDropdown(dd, { force: true });
                }
            }
        }, 30); // 很短的延迟允许浏览器先完成 overlay 的绘制与层次调整
    }

    function hideOverlay() {
        clearTimeout(overlayHideTimer);
        overlayHideTimer = setTimeout(() => {
            if (!anyDropdownOpen() && overlay) {
                overlay.style.opacity = '0';
                overlay.style.pointerEvents = 'none';
            }
        }, OVERLAY_HIDE_DELAY);
    }

    function allowHoverDuringScroll() {
        // 如果导航栏已展开并且用户在最近 POINTER_MOVE_ALLOW ms 内有移动鼠标，则允许在滚动中 hover
        if (!navbar.classList.contains('collapsed') && (Date.now() - lastPointerMoveTime <= POINTER_MOVE_ALLOW)) {
            return true;
        }
        return false;
    }

    function showDropdown(dropdownMenu, options = {}) {
        const force = !!options.force;
        if (!dropdownMenu) return;
        if (!menuVisible && !force) return;
        if (isExpanding && !force) return;

        // 在滚动中，只有在强制或允许的特例下放行
        if (isScrolling && !force) {
            if (!allowHoverDuringScroll()) return;
        }

        dropdownMenu.style.opacity = '1';
        dropdownMenu.style.visibility = 'visible';
        dropdownMenu.style.transform = 'translateY(0)';
        showOverlay();
    }

    function hideDropdown(dropdownMenu) {
        if (!dropdownMenu) return;
        dropdownMenu.style.opacity = '0';
        dropdownMenu.style.visibility = 'hidden';
        dropdownMenu.style.transform = 'translateY(-10px)';
        hideOverlay();
    }

    // ---------- menu visibility control ----------
    function setMenuVisible(show, immediate = false) {
        if (!navmenu) return;

        // 保证同步：如果 navbar 仍处于 collapsed，禁止把 menu 强制显示（异步展开期间也一致）
        if (show && navbar.classList.contains('collapsed')) {
            return;
        }

        if (menuVisible === show && !immediate) return;

        if (immediate) {
            menuVisible = show;
            navmenu.classList.toggle('navmenu-visible', show);
            navmenu.classList.toggle('navmenu-hidden', !show);
            if (!show) {
                navItems.forEach(it => {
                    const dd = it.querySelector('.dropdown-menu');
                    if (dd) hideDropdown(dd);
                });
                hideOverlay();
            }
            return;
        }

        if (show) {
            if (isExpanding) return;
            isExpanding = true;
            navmenu.classList.add('navmenu-hidden');
            navmenu.classList.remove('navmenu-visible');

            waitForMaskTransitionThen(() => {
                // 如果在等待时用户反向滚动将 navbar 再次 collapsed，取消展开
                if (navbar.classList.contains('collapsed')) {
                    isExpanding = false;
                    return;
                }

                menuVisible = true;
                isExpanding = false;
                navmenu.classList.remove('navmenu-hidden');
                navmenu.classList.add('navmenu-visible');

                if (expandedByScroll) {
                    // expandedByScroll 会在此处触发 hover 检查（保留）
                    triggerHoverCheck();
                    expandedByScroll = false;
                } else {
                    // 额外稳健策略：展开完成后也做一次短延迟的 pointer 检查（若 showOverlay 没被触发）
                    setTimeout(() => {
                        const hovered = getNavItemUnderPointer(pointerX, pointerY);
                        if (hovered) {
                            const dd = hovered.querySelector('.dropdown-menu');
                            if (dd) showDropdown(dd, { force: true });
                        }
                    }, 40);
                }
            });
        } else {
            menuVisible = false;
            isExpanding = false;
            navmenu.classList.add('navmenu-hidden');
            navmenu.classList.remove('navmenu-visible');
            navItems.forEach(it => {
                const dd = it.querySelector('.dropdown-menu');
                if (dd) hideDropdown(dd);
            });
            hideOverlay();
        }
    }

    // 统一的 hover 检查（用于滚动触发/展开触发）
    function triggerHoverCheck() {
        setTimeout(() => {
            const hovered = getNavItemUnderPointer(pointerX, pointerY);
            if (hovered) {
                const dd = hovered.querySelector('.dropdown-menu');
                if (dd) showDropdown(dd, { force: true });
            }
        }, 80);
    }

    // ---------- hover binding ----------
    navItems.forEach(item => {
        const dropdownMenu = item.querySelector('.dropdown-menu');
        if (!dropdownMenu) return;

        item.addEventListener('mouseenter', () => {
            if (isExpanding) return;
            if (!menuVisible) return;
            // 只有在折叠状态中且正在滚动时阻止 hover
            if (isScrolling && navbar.classList.contains('collapsed')) return;
            // 在滚动且 navbar 展开时允许（若最近有 pointer move）
            if (isScrolling && !navbar.classList.contains('collapsed')) {
                if (!allowHoverDuringScroll()) return;
            }
            showDropdown(dropdownMenu);
        });

        item.addEventListener('mouseleave', e => {
            if (e.relatedTarget && dropdownMenu.contains(e.relatedTarget)) return;
            hideDropdown(dropdownMenu);
        });

        dropdownMenu.addEventListener('mouseenter', () => {
            if (isExpanding) return;
            if (!menuVisible) return;
            if (isScrolling && navbar.classList.contains('collapsed')) return;
            if (isScrolling && !navbar.classList.contains('collapsed')) {
                if (!allowHoverDuringScroll()) return;
            }
            showDropdown(dropdownMenu);
        });

        dropdownMenu.addEventListener('mouseleave', e => {
            if (e.relatedTarget && item.contains(e.relatedTarget)) return;
            hideDropdown(dropdownMenu);
        });
    });

    // ---------- navmenu level overlay handling ----------
    if (navmenu) {
        navmenu.addEventListener('mouseenter', showOverlay);
        navmenu.addEventListener('mouseleave', e => {
            let isLeavingToDropdown = false;
            navItems.forEach(item => {
                const dd = item.querySelector('.dropdown-menu');
                if (dd && dd.contains(e.relatedTarget)) isLeavingToDropdown = true;
            });
            if (!isLeavingToDropdown && menuVisible) {
                navItems.forEach(item => {
                    const dd = item.querySelector('.dropdown-menu');
                    if (dd) hideDropdown(dd);
                });
                hideOverlay();
            }
        });
    }

    // ---------- scroll logic ----------
    function handleScrollLogic(currentScrollY = window.scrollY) {
        const directionUp = currentScrollY < lastScrollY;
        const delta = Math.abs(currentScrollY - lastScrollY);

        if (currentScrollY < COLLAPSE_THRESHOLD) {
            navbar.classList.remove('collapsed');
            setMenuVisible(true);
        } else if (directionUp && delta >= SCROLL_THRESHOLD) {
            if (navbar.classList.contains('collapsed')) {
                navbar.classList.remove('collapsed');
                expandedByScroll = true;
                setMenuVisible(true);
            } else {
                // 若原本就是展开，触发 hover 检查
                triggerHoverCheck();
            }
        } else if (!directionUp && delta >= SCROLL_THRESHOLD && currentScrollY >= COLLAPSE_THRESHOLD) {
            if (isExpanding) {
                // 中断展开
                isExpanding = false;
            }
            navbar.classList.add('collapsed');
            setMenuVisible(false);
        }

        lastScrollY = currentScrollY;
    }

    // 原生 scroll
    window.addEventListener('scroll', function () {
        isScrolling = true;
        clearTimeout(scrollStopTimer);
        scrollStopTimer = setTimeout(() => { isScrolling = false; }, SCROLL_STOP_DELAY);
        if (!rafScheduled) {
            rafScheduled = true;
            requestAnimationFrame(() => {
                handleScrollLogic(window.scrollY);
                rafScheduled = false;
            });
        }
    }, { passive: true });

    // If Lenis present, hook into it (more accurate if page uses Lenis)
    if (hasLenis) {
        try {
            lenis.on('scroll', (e) => {
                // Lenis event shape varies; try to find scroll value
                const current = (typeof e === 'object' && (e.scroll ?? e.current ?? e.animatedScroll)) ? (e.scroll ?? e.current ?? e.animatedScroll) : window.scrollY;
                isScrolling = true;
                clearTimeout(scrollStopTimer);
                scrollStopTimer = setTimeout(() => { isScrolling = false; }, SCROLL_STOP_DELAY);
                handleScrollLogic(current);
            });
        } catch (err) {
            console.warn('Lenis detected but subscription failed:', err);
        }
    }

    // ---------- logo click ----------
    if (logoContainer) {
        logoContainer.addEventListener('click', function () {
            if (isScrolling) {
                const waitThenToggle = () => {
                    if (!isScrolling) {
                        navbar.classList.toggle('collapsed');
                        const willBeCollapsed = navbar.classList.contains('collapsed');
                        setMenuVisible(!willBeCollapsed, true);
                    } else requestAnimationFrame(waitThenToggle);
                };
                requestAnimationFrame(waitThenToggle);
                return;
            }
            navbar.classList.toggle('collapsed');
            const willBeCollapsed = navbar.classList.contains('collapsed');
            setMenuVisible(!willBeCollapsed, true);
        });
    }

    // ---------- init ----------
    if (window.scrollY >= COLLAPSE_THRESHOLD) {
        navbar.classList.add('collapsed');
        setMenuVisible(false, true);
    } else {
        navbar.classList.remove('collapsed');
        setMenuVisible(true, true);
    }
});


// ====== Mobile Navbar Adapter (updated: hide nav-bg-mask on mobile, disable hover, shift submenu right) ======
(function () {
    const MOBILE_BREAKPOINT = 767;
    const STYLE_ID = 'mobile-nav-adapter-inline-style';

    function isMobile() { return window.innerWidth <= MOBILE_BREAKPOINT; }

    function ensureMobileStyleInjected() {
        if (document.getElementById(STYLE_ID)) return;
        const css = `
/* Mobile-only overrides injected by script (do not modify here) */
@media (max-width: ${MOBILE_BREAKPOINT}px) {
  /* Completely hide the nav background mask on mobile (prevents it shrinking to left) */
  .navbar.mobile .nav-bg-mask,
  .navbar.mobile-open .nav-bg-mask {
    display: none !important;
  }

  /* Prevent hover-based dropdown reveal on mobile: make dropdowns hidden by default,
     only visible when the item has .mobile-sub-open */
  .navbar.mobile .nav-item .dropdown-menu {
    opacity: 0 !important;
    visibility: hidden !important;
    transform: translateX(12px) !important; /* nudged to the right */
    pointer-events: auto !important;
  }

  /* When the primary item is activated on mobile, show its submenu (shifted right slightly) */
  .navbar.mobile .nav-item.mobile-sub-open > .dropdown-menu {
    opacity: 1 !important;
    visibility: visible !important;
    transform: translateX(150px) !important;
  }

  /* Explicitly neutralize hover effects on mobile to avoid any hover-based reveal */
  .navbar.mobile .nav-item:hover .dropdown-menu,
  .navbar.mobile .nav-item .dropdown-menu:hover {
    opacity: 0 !important;
    visibility: hidden !important;
  }
}
`;
        const style = document.createElement('style');
        style.id = STYLE_ID;
        style.appendChild(document.createTextNode(css));
        document.head.appendChild(style);
    }

    function setMobileFlagOnNavbar() {
        const navbar = document.querySelector('.navbar');
        if (!navbar) return;
        if (isMobile()) {
            navbar.classList.add('mobile');
        } else {
            navbar.classList.remove('mobile');
            // Also remove any mobile-open state when leaving mobile
            navbar.classList.remove('mobile-open');
        }
    }

    function initMobileToggle() {
        ensureMobileStyleInjected();
        setMobileFlagOnNavbar();

        const navbar = document.querySelector('.navbar');
        if (!navbar) return;

        // 创建或复用移动端按钮
        let toggle = navbar.querySelector('.mobile-toggle');
        if (!toggle) {
            toggle = document.createElement('button');
            toggle.className = 'mobile-toggle';
            toggle.setAttribute('aria-expanded', 'false');
            toggle.setAttribute('aria-label', 'Open menu');
            toggle.innerHTML = '<span class=\"mobile-toggle-icon\"><div></div></span>';
            navbar.appendChild(toggle);
        }

        const navMenu = document.querySelector('.nav-menu');
        const overlay = document.querySelector('.overlay');

        function openMobile() {
            // ensure mobile flag present
            navbar.classList.add('mobile');
            navbar.classList.add('mobile-open');
            toggle.setAttribute('aria-expanded', 'true');
            // prevent page scroll while mobile menu open
            document.documentElement.style.overflow = 'hidden';
            document.body.style.overflow = 'hidden';
            if (overlay) { overlay.style.opacity = '0.35'; overlay.style.pointerEvents = 'auto'; }
            // hide any desktop hover dropdowns just in case
            document.querySelectorAll('.nav-item .dropdown-menu').forEach(dd => {
                // leave inline styles to desktop logic untouched; our CSS override will control visibility on mobile
            });
        }

        function closeMobile() {
            navbar.classList.remove('mobile-open');
            toggle.setAttribute('aria-expanded', 'false');
            document.documentElement.style.overflow = '';
            document.body.style.overflow = '';
            if (overlay) { overlay.style.opacity = '0'; overlay.style.pointerEvents = 'none'; }
            // close any opened sub-panels
            document.querySelectorAll('.nav-item.mobile-sub-open').forEach(n => n.classList.remove('mobile-sub-open'));
        }

        toggle.addEventListener('click', function () {
            if (!isMobile()) return;
            if (navbar.classList.contains('mobile-open')) closeMobile(); else openMobile();
        });

        if (overlay) {
            overlay.addEventListener('click', function () {
                if (navbar.classList.contains('mobile-open')) closeMobile();
            });
        }

        // Bind primary items click-to-open (keeps previous behavior, but now hover won't reveal on mobile because of CSS override)
        function bindPrimaryClicks() {
            const items = document.querySelectorAll('.nav-item');
            items.forEach(item => {
                const dd = item.querySelector('.dropdown-menu');
                const link = item.querySelector('.nav-link');
                if (!link) return;
                if (link._mobileBound) return; // avoid duplicate handlers
                link._mobileBound = true;

                link.addEventListener('click', function (e) {
                    if (!isMobile()) return; // do not interfere on desktop

                    if (dd) {
                        // has submenu: toggle mobile-sub-open; prevent default navigation
                        e.preventDefault();
                        const already = item.classList.contains('mobile-sub-open');
                        // close other open siblings
                        document.querySelectorAll('.nav-item.mobile-sub-open').forEach(sib => { if (sib !== item) sib.classList.remove('mobile-sub-open'); });
                        if (!already) item.classList.add('mobile-sub-open'); else item.classList.remove('mobile-sub-open');
                    } else {
                        // no dropdown -> regular link: close mobile to allow navigation
                        closeMobile();
                        // let the default anchor behavior proceed
                    }
                }, { passive: false });
            });
        }

        bindPrimaryClicks();

        // Handle resize: add/remove mobile flag; close mobile when going to desktop
        let resizeTimer = null;
        window.addEventListener('resize', function () {
            clearTimeout(resizeTimer);
            resizeTimer = setTimeout(() => {
                setMobileFlagOnNavbar(); // add/remove .mobile
                // if leaving mobile and menu was open, ensure we restore desktop state
                if (!isMobile() && navbar.classList.contains('mobile-open')) {
                    // restore scrolling and close mobile panel
                    document.documentElement.style.overflow = '';
                    document.body.style.overflow = '';
                    navbar.classList.remove('mobile-open');
                    if (overlay) { overlay.style.opacity = '0'; overlay.style.pointerEvents = 'none'; }
                }
                bindPrimaryClicks(); // re-bind (no duplicates because of _mobileBound guard)
            }, 120);
        });

        // prevent accidental propagation from nav-menu clicks
        if (navMenu) {
            navMenu.addEventListener('click', function (e) { e.stopPropagation(); });
        }
    }

    // Initialize
    if (document.readyState === 'complete' || document.readyState === 'interactive') {
        setTimeout(initMobileToggle, 20);
    } else {
        document.addEventListener('DOMContentLoaded', initMobileToggle);
    }
})();
