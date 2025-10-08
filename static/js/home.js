// home.js
// 滚动动画：cl-final-dropped 图片随工厂进入视口逐渐显示、移动、消失，可逆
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


document.addEventListener('DOMContentLoaded', function () {
    const droppedImg = document.getElementById('cl-final-dropped');
    const factory = document.querySelector('.sect1-factory');
    const gndFactory = document.querySelector('.sect1-gnd-factory');
    const gndDesc = document.querySelector('.gnd-factory-desc');
    if (!droppedImg || !factory || !gndFactory) return;

    function updateDroppedImg() {
        const gndRect = gndFactory.getBoundingClientRect();
        const vh = window.innerHeight;
        // 计算gnd-factory进入视口顶部后的距离
        const delta = vh - gndRect.top;
        // --- cl-final-dropped 动画逻辑保持不变 ---
        let opacity = 0;
        let top = 20;
        if (delta <= 0) {
            opacity = 0;
            top = 20;
        } else if (delta > 0 && delta <= 300) {
            opacity = delta / 300;
            top = 20;
        } else if (delta > 300 && delta <= 1900) {
            opacity = 1 - (delta - 300) / 1600;
            top = 20 + 40 * ((delta - 300) / 1600);
        } else {
            opacity = 0;
            top = 60;
        }
        droppedImg.style.opacity = Math.max(0, Math.min(1, opacity));
        droppedImg.style.top = top + 'vh';
        droppedImg.style.pointerEvents = 'none';
        // --- gnd-factory-desc 动画逻辑 ---
        if (gndDesc) {
            let descOpacity = 0;
            // 进入视口后再滑动800px才开始渐显
            if (delta <= 800) {
                descOpacity = 0;
            } else if (delta > 800 && delta <= 1000) {
                // 800~1000px区间，渐显，200px内opacity从0到1
                descOpacity = (delta - 800) / 200;
            } else if (delta > 1000 && delta <= 1400) {
                // 1000~1400px区间，渐隐，400px内opacity从1到0
                descOpacity = 1 ;
            } else if (delta > 1400 && delta <= 1800) {
                // 1000~1400px区间，渐隐，400px内opacity从1到0
                descOpacity = 1 - (delta - 1400) / 400;
            } else {
                descOpacity = 0;
            }
            // 边界修正
            if (descOpacity < 0) descOpacity = 0;
            if (descOpacity > 1) descOpacity = 1;
            gndDesc.style.opacity = descOpacity;
        }
    }
    window.addEventListener('scroll', updateDroppedImg);
    window.addEventListener('resize', updateDroppedImg);
    updateDroppedImg(); // 初始调用
    // ground-strip 和 cloud-strip 无限滚动动画
    function startBgScrollWithEase(selector, baseSpeed, fastSpeed, easeDuration) {
        const el = document.querySelector(selector);
        if (!el) return;
        let pos = 0;
        let easing = false;
        let startTime = null;
        let currentSpeed = baseSpeed;
        function isInViewport() {
            const rect = el.getBoundingClientRect();
            return rect.top < window.innerHeight && rect.bottom > 0;
        }
        function animate(ts) {
            // 检测进入视口
            if (!easing && isInViewport()) {
                easing = true;
                startTime = ts;
            }
            // 速度渐变逻辑
            if (easing && startTime !== null) {
                const elapsed = (ts - startTime) / 1000;
                if (elapsed < easeDuration) {
                    // ease-out 插值，速度从 fastSpeed 到 baseSpeed
                    const t = elapsed / easeDuration;
                    currentSpeed = fastSpeed - (fastSpeed - baseSpeed) * t;
                } else {
                    currentSpeed = baseSpeed;
                }
            }
            pos -= currentSpeed;
            el.style.backgroundPositionX = pos + 'px';
            requestAnimationFrame(animate);
        }
        requestAnimationFrame(animate);
    }
    // 地球滚动：进入视口后3秒内由2.0降到0.5
    startBgScrollWithEase('.ground-strip', 2, 20.0, 1.3);
    // 云层滚动：进入视口后3秒内由1.2降到0.3
    startBgScrollWithEase('.cloud-strip', 1, 10.2, 1.3);
    // 泡泡上下浮动动画
    function startBubbleFloat() {
        const bubbles = [
            { el: document.getElementById('bubble-img'), amplitude: 30, speed: 1.2, phase: 0 },
            { el: document.getElementById('bubble-img1'), amplitude: 20, speed: 1.6, phase: Math.PI / 2 },
            { el: document.getElementById('bubble-img2'), amplitude: 25, speed: 1.0, phase: Math.PI }
        ];
        const baseTops = [0, 0, 0];
        // 记录初始top
        bubbles.forEach((b, i) => {
            if (b.el) {
                const rect = b.el.getBoundingClientRect();
                baseTops[i] = b.el.offsetTop;
            }
        });
        function animateBubble() {
            const t = performance.now() / 1000;
            bubbles.forEach((b, i) => {
                if (b.el) {
                    // 计算上下浮动偏移
                    const offset = b.amplitude * Math.sin(t * b.speed + b.phase);
                    b.el.style.transform = `translateY(${offset}px)`;
                }
            });
            requestAnimationFrame(animateBubble);
        }
        animateBubble();
    }
    startBubbleFloat();
    // 橙色颗粒动画（扩散路径平滑，范围更大，初始都在泡泡中心，方向为下方180度）
    function createBubbleParticles() {
        const bubbleImg = document.getElementById('bubble-img');
        const particlesBox = document.getElementById('bubble-particles');
        if (!bubbleImg || !particlesBox) return;
        particlesBox.style.position = 'absolute';
        particlesBox.style.left = bubbleImg.offsetLeft + 'px';
        particlesBox.style.top = bubbleImg.offsetTop + 'px';
        particlesBox.style.width = bubbleImg.offsetWidth + 'px';
        particlesBox.style.height = bubbleImg.offsetHeight + 'px';
        particlesBox.style.pointerEvents = 'none';
        const particles = [];
        const centerX = bubbleImg.offsetWidth / 2;
        const centerY = bubbleImg.offsetHeight / 2;
        let startScrollY = null;
        for (let i = 0; i < 18; i++) {
            const particle = document.createElement('div');
            particle.className = 'bubble-particle';
            // 方向更广（-90°~+90°），主方向下方
            const angle = (90 + (Math.random()-0.5)*180) * Math.PI / 180;
            // 扩散距离更大更随机
            const maxDist = 600 + Math.random()*300;
            // 路径扰动更大
            const curve = (Math.random()-0.5) * 2.0;
            // 终止点额外偏移（x更广，y更远）
            const endOffsetX = (Math.random()-0.5) * 400;
            const endOffsetY = Math.random() * 400;
            // 随机速度
            const speed = 0.08 + Math.random() * 0.10;
            const size = 10 + Math.random() * 8;
            particles.push({
                el: particle,
                angle,
                maxDist,
                curve,
                size,
                baseX: centerX,
                baseY: centerY,
                progress: 0,
                endOffsetX,
                endOffsetY,
                speed
            });
            particle.style.width = size + 'px';
            particle.style.height = size + 'px';
            particle.style.position = 'absolute';
            particle.style.left = (centerX - size/2) + 'px';
            particle.style.top = (centerY - size/2) + 'px';
            particlesBox.appendChild(particle);
        }
        function ease(t) {
            return 0.5 - 0.5 * Math.cos(Math.PI * t);
        }
        function updateParticles() {
            const controller = document.querySelector('.sect-container');
            if (!controller) return;
            const bubbleRect = bubbleImg.getBoundingClientRect();
            const bubbleCenterY = bubbleRect.top + bubbleRect.height / 2;
            const viewportCenterY = window.innerHeight / 2;
            const centerThreshold = window.innerHeight * 0.1;
            const isBubbleCentered = Math.abs(bubbleCenterY - viewportCenterY) < centerThreshold;
            const scrollY = window.scrollY || document.documentElement.scrollTop;
            // 记录首次进入中央的滚动位置
            if (isBubbleCentered && startScrollY === null) {
                startScrollY = scrollY;
            }
            let percent = 0;
            if (startScrollY !== null) {
                percent = (scrollY - startScrollY) / 800;
            }
            percent = Math.max(0, Math.min(1, percent));
            let shouldRecover = false;
            if (scrollY < startScrollY) {
                shouldRecover = true;
            }
            particles.forEach(p => {
                if (shouldRecover) {
                    p.progress += (0 - p.progress) * p.speed;
                } else {
                    p.progress += (percent - p.progress) * p.speed;
                }
                const eased = ease(p.progress);
                const curveOffset = Math.sin(eased * Math.PI) * p.curve * p.maxDist;
                const x = p.baseX + eased * p.maxDist * Math.cos(p.angle) + curveOffset + p.endOffsetX * eased;
                const y = p.baseY + eased * p.maxDist * Math.sin(p.angle) + p.endOffsetY * eased;
                p.el.style.left = (x - p.size/2) + 'px';
                p.el.style.top = (y - p.size/2) + 'px';
            });
            requestAnimationFrame(updateParticles);
        }
        updateParticles();
    }
    createBubbleParticles();

    // solution-1进入视口后切换light-img图片，延迟1秒
    let lightImgSwitched = false;
    function checkSolution1InView() {
        const solution1 = document.querySelector('.solution-1');
        const lightImg = document.querySelector('.light-img');
        if (!solution1 || !lightImg) return;
        const rect = solution1.getBoundingClientRect();
        const inView = rect.top < window.innerHeight && rect.bottom > 0;
        if (inView && !lightImgSwitched) {
            lightImgSwitched = true;
            setTimeout(() => {
                lightImg.src = 'https://static.igem.wiki/teams/5855/home/light-on.webp';
            }, 1000);
        }
    }
    window.addEventListener('scroll', checkSolution1InView);
    window.addEventListener('resize', checkSolution1InView);
    checkSolution1InView();
    // fobbid动画触发逻辑
    const mountFobbid = document.querySelector('.mount-fobbid');
    const machFobbid = document.querySelector('.mach-fobbid');
    let mountFobbidAnimated = false;
    let machFobbidAnimated = false;
    function checkFobbidInView() {
        [
            {el: mountFobbid, animated: () => mountFobbidAnimated, setAnimated: v => mountFobbidAnimated = v},
            {el: machFobbid, animated: () => machFobbidAnimated, setAnimated: v => machFobbidAnimated = v}
        ].forEach(obj => {
            if (!obj.el || obj.animated()) return;
            const rect = obj.el.getBoundingClientRect();
            const centerY = rect.top + rect.height / 2;
            const vh = window.innerHeight;
            // 视口中央区间（40%-60%）
            if (centerY > vh * 0.4 && centerY < vh * 0.6) {
                obj.el.classList.add('fobbid-animate');
                obj.setAnimated(true);
            }
        });
    }
    window.addEventListener('scroll', checkFobbidInView);
    window.addEventListener('resize', checkFobbidInView);
    checkFobbidInView();
});
// 波浪动画
function startWaveAnimation() {
    const canvas = document.getElementById('wave-canvas');
    if (!canvas) return;
    function resizeCanvas() {
        canvas.width = window.innerWidth;
        canvas.height = 400;
    }
    resizeCanvas();
    window.addEventListener('resize', resizeCanvas);
    const ctx = canvas.getContext('2d');
    // 波浪参数组（小波浪在上，大波浪在下）
    const waves = [
        { amplitude: 12, wavelength: 200, speed: 0.3, colorFrom: '#3291ec', colorTo: '#badaf3', offsetY: 60 },
        { amplitude: 24, wavelength: 300, speed: 0.6, colorFrom: '#3291ec', colorTo: '#badaf3', offsetY: 120 },
        { amplitude: 32, wavelength: 500, speed: 1, colorFrom: '#3291ec', colorTo: '#badaf3', offsetY: 200 },
        { amplitude: 40, wavelength: 800, speed: 2, colorFrom: '#3291ec', colorTo: '#54a0ea', offsetY: 300 }
    ];
    function drawWave(amplitude, wavelength, speed, colorFrom, colorTo, offsetY, time) {
        const w = canvas.width;
        const h = canvas.height;
        ctx.save();
        ctx.beginPath();
        ctx.moveTo(0, offsetY);
        for (let x = 0; x <= w; x += 2) {
            const y = amplitude * Math.sin((x / wavelength) * 2 * Math.PI + time * speed) + offsetY;
            ctx.lineTo(x, y);
        }
        ctx.lineTo(w, h);
        ctx.lineTo(0, h);
        ctx.closePath();
        // 渐变填充
        const grad = ctx.createLinearGradient(0, offsetY, 0, h);
        grad.addColorStop(0, colorFrom);
        grad.addColorStop(1, colorTo);
        ctx.fillStyle = grad;
        ctx.globalAlpha = 0.7;
        ctx.fill();
        ctx.restore();
    }
    function animate() {
        ctx.clearRect(0, 0, canvas.width, canvas.height);
        const time = performance.now() / 1000;
        for (let i = 0; i < waves.length; i++) {
            const wv = waves[i];
            drawWave(wv.amplitude, wv.wavelength, wv.speed, wv.colorFrom, wv.colorTo, wv.offsetY, time + i * 0.5);
        }
        requestAnimationFrame(animate);
    }
    animate();
}
startWaveAnimation();
// 鱼和海龟滚动动画
function fishTortScrollAnim() {
    const box = document.getElementById('wave-bg-box');
    const fish = document.getElementById('fish-img');
    const tort = document.getElementById('tort-img');
    if (!box || !fish || !tort) return;
    function updateFishTort() {
        const boxRect = box.getBoundingClientRect();
        const vh = window.innerHeight;
        // 盒子进入视口顶部后的距离
        const delta = vh - boxRect.top;
        // 动画区间 400~800px
        let fishLeft = -40;
        let tortRight = -40;
        if (delta > 400 && delta <= 2800) {
            const progress = (delta - 400) / 400;
            fishLeft = -40 + 50 * progress; // -40vw 到 10vw
            tortRight = -40 + 50 * progress; // -40vw 到 10vw
        }
        // else if (delta > 800) {
        //     fishLeft = 10;
        //     tortRight = 10;
        // }
        // delta <= 400 时，图片始终在页面外
        fish.style.left = fishLeft + 'vw';
        tort.style.right = tortRight + 'vw';
    }
    window.addEventListener('scroll', updateFishTort);
    window.addEventListener('resize', updateFishTort);
    updateFishTort();
}
fishTortScrollAnim();
// 可扩展的背景色渐变逻辑
let currentBg = [255,255,255]; // 当前背景色
let targetBg = [255,255,255];  // 目标背景色
let animatingBg = false;
function lerp(a, b, t) { return a + (b - a) * t; }
function animateBg() {
    let done = true;
    for (let i=0; i<3; i++) {
        if (Math.abs(currentBg[i] - targetBg[i]) > 1) done = false;
        currentBg[i] = lerp(currentBg[i], targetBg[i], 0.15);
    }
    document.body.style.background = `rgb(${currentBg.map(x=>Math.round(x)).join(',')})`;
    if (!done) {
        animatingBg = true;
        requestAnimationFrame(animateBg);
    } else {
        animatingBg = false;
        currentBg = [...targetBg];
    }
}
function setTargetBg(rgb) {
    targetBg = rgb;
    if (!animatingBg) animateBg();
}
// 背景色渐变区间配置
const bgColorRanges = [
    { from: 0, to: 0.02, color1: [256,256,256], color2: [0,0,0] },
    { from: 0.02, to: 0.0672, color1: [0,0,0], color2: [0,0,0] },
    { from: 0.0672, to: 0.07, color1: [0,0,0], color2: [256,256,256] },
    { from: 0.07, to: 0.10, color1: [256,256,256], color2: [256,256,256] },
    { from: 0.10, to: 0.13, color1: [256,256,256], color2: [22,29,44] },
    { from: 0.13, to: 0.18, color1:  [22,29,44], color2:  [22,29,44] },
    { from: 0.18, to: 0.23, color1: [22,29,44], color2: [102,108,109] },
    { from: 0.23, to: 0.30, color1: [102,108,109], color2: [102,108,109] },
    { from: 0.30, to: 0.35, color1: [151,159,160], color2: [152,209,253] },
    { from: 0.35, to: 0.45, color1: [152,209,253], color2: [208,223,237] },
    { from: 0.45, to: 0.80, color1: [208,223,237], color2: [208,223,237] },
    { from: 0.80, to: 0.88, color1: [208,223,237], color2: [256,256,256] },
    { from: 0.88, to: 1, color1: [256,256,256] , color2: [256,256,256]  },
];
function lerpColor(c1, c2, t) {
    return [
        Math.round(c1[0] * (1-t) + c2[0] * t),
        Math.round(c1[1] * (1-t) + c2[1] * t),
        Math.round(c1[2] * (1-t) + c2[2] * t)
    ];
}
function updateBgColor() {
    const controller = document.querySelector('.sect-container');
    if (!controller) return;
    const scrollY = window.scrollY || document.documentElement.scrollTop;
    const top = controller.offsetTop;
    const height = controller.offsetHeight;
    const percent = Math.max(0, Math.min(1, (scrollY - top) / (height - window.innerHeight)));
    let rgb = [255,255,255]; // 默认白色
    for (let i = 0; i < bgColorRanges.length; i++) {
        const range = bgColorRanges[i];
        if (percent >= range.from && percent <= range.to) {
            let t = (percent - range.from) / (range.to - range.from);
            rgb = lerpColor(range.color1, range.color2, t);
            break;
        }
    }
    setTargetBg(rgb);
}
function logScrollPercent() {
    const controller = document.querySelector('.sect-container');
    if (!controller) return;
    const scrollY = window.scrollY || document.documentElement.scrollTop;
    const top = controller.offsetTop;
    const height = controller.offsetHeight;
    const percent = Math.max(0, Math.min(1, (scrollY - top) / (height - window.innerHeight)));
    console.log('当前视口位置百分比:', (percent * 100).toFixed(2) + '%');
}
window.addEventListener('scroll', updateBgColor);
window.addEventListener('resize', updateBgColor);
window.addEventListener('scroll', logScrollPercent);
window.addEventListener('resize', logScrollPercent);
updateBgColor(); // 初始调用
//logScrollPercent();
// --- washing-info-box 渐显动画 ---
const washingImg = document.getElementById('washing-img');
const washingInfoBox = document.getElementById('washing-info-box');
const washingInfoNum = document.querySelector('.washing-info-num');
if (washingImg && washingInfoBox && washingInfoNum) {
    function updateWashingInfoBox() {
        const rect = washingImg.getBoundingClientRect();
        const triggerHeight = window.innerHeight * 0.4;
        let delta = triggerHeight - rect.top;
        // delta < 0 时，未进入区间，隐藏
        if (delta < 100) {
            washingInfoBox.style.opacity = '0';
            washingInfoBox.style.pointerEvents = 'none';
            washingInfoNum.style.fontSize = '2rem';
            return;
        }
        // 字体动画区间：0~1500px
        let fontSize = 3 + Math.min(delta, 1500) / 500; // 2rem~5rem
        washingInfoNum.style.fontSize = fontSize + 'rem';
        // 渐隐区间：1200~1500px
        if (delta <= 1200) {
            washingInfoBox.style.opacity = '1';
            washingInfoBox.style.pointerEvents = 'auto';
        } else if (delta > 1200 && delta <= 1500) {
            let fade = 1 - (delta - 1200) / 300;
            washingInfoBox.style.opacity = fade;
            washingInfoBox.style.pointerEvents = fade > 0.1 ? 'auto' : 'none';
        } else {
            washingInfoBox.style.opacity = '0';
            washingInfoBox.style.pointerEvents = 'none';
        }
    }
    window.addEventListener('scroll', updateWashingInfoBox);
    window.addEventListener('resize', updateWashingInfoBox);
    updateWashingInfoBox(); // 初始调用
}
// 数字滚动动画：cotton-tower-num进入视口后从0滚动到2700L
function animateCottonTowerNum() {
    const numDiv = document.querySelector('.cotton-tower-num');
    const numSpan = document.getElementById('cotton-tower-num-value');
    if (!numDiv || !numSpan) return;
    let animated = false;
    function isInViewport() {
        const rect = numDiv.getBoundingClientRect();
        return rect.top < window.innerHeight && rect.bottom > 0;
    }
    function animateNum() {
        let start = null;
        let duration = 2000; // ms
        let from = 0;
        let to = 2700;
        function step(ts) {
            if (!start) start = ts;
            let progress = Math.min(1, (ts - start) / duration);
            let value = Math.floor(from + (to - from) * progress);
            numSpan.textContent = value;
            if (progress < 1) {
                requestAnimationFrame(step);
            } else {
                numSpan.textContent = to;
            }
        }
        requestAnimationFrame(step);
    }
    function onScroll() {
        if (!animated && isInViewport()) {
            animated = true;
            animateNum();
        }
    }
    window.addEventListener('scroll', onScroll);
    window.addEventListener('resize', onScroll);
    onScroll(); // 初始检测
}
document.addEventListener('DOMContentLoaded', animateCottonTowerNum);
// 污染图片叠加动画：popa1/2随滚动进入视口时逐步滑入，离开时逐步滑出，动画可逆
function pollutionPopaAnim() {
    const wrap = document.querySelector('.pollution-img-wrap');
    const popa1 = document.querySelector('.pollution-popa1');
    const popa2 = document.querySelector('.pollution-popa2');
    if (!wrap || !popa1 || !popa2) return;
    function updateAnim() {
        const rect = wrap.getBoundingClientRect();
        const vh = window.innerHeight;
        // 动画区间：污染区进入视口顶部后，继续向下滚动300px才开始滑入
        const start = Math.min(vh, vh * 0.15); // 进入视口顶部的距离（如100px）
        const delay = 300; // 进入视口后再滑动300px才开始滑入
        const end = start + delay + Math.min(vh, vh * 0.45); // 动画区间（如100+300+400=800px）
        let percent = 0;
        if (rect.top < end && rect.bottom > start) {
            // 计算区间进度（0为未进入，1为完全滑入）
            percent = (end - rect.top) / (end - start);
            percent = Math.max(0, Math.min(1, percent));
        } else if (rect.top >= end) {
            percent = 0;
        } else if (rect.bottom <= start) {
            percent = 1;
        }
        // 只有进入视口并再滑动300px后才开始滑入
        percent = percent < (delay/(end-start)) ? 0 : (percent - (delay/(end-start))) / (1 - (delay/(end-start)));
        percent = Math.max(0, Math.min(1, percent));
        // 插值设置transform
        const popa1X = -100 + 80 * percent; // -100%到0%
        const popa2X = 100 - 80 * percent;  // 100%到0%
        popa1.style.transform = `translate(${popa1X}%, -50%)`;
        popa2.style.transform = `translate(${popa2X}%, -50%)`;
    }
    window.addEventListener('scroll', updateAnim);
    window.addEventListener('resize', updateAnim);
    updateAnim(); // 初始检测
}
document.addEventListener('DOMContentLoaded', pollutionPopaAnim);
// 新增：pp4进入视口后依次显示pp1/2/3
const pp1 = document.querySelector('.pp-img.pp1');
const pp2 = document.querySelector('.pp-img.pp2');
const pp3 = document.querySelector('.pp-img.pp3');
const pp4 = document.querySelector('.pp-img.pp4');
if (pp1 && pp2 && pp3 && pp4) {
    const observer = new IntersectionObserver((entries) => {
        if (entries[0].isIntersecting) {
            setTimeout(() => pp1.classList.add('show'), 200);
            setTimeout(() => pp2.classList.add('show'), 500);
            setTimeout(() => pp3.classList.add('show'), 800);
            observer.disconnect();
        }
    }, { threshold: 0.5 });
    observer.observe(pp4);
}
// bottle-fiber动画：bottle-change进入视口中央时渐显并变色
// 优化bottle-change进入视口中央的判断，扩大触发区间
const bottleFiber = document.querySelector('.bottle-fiber');
const bottleChange = document.querySelector('.bottle-change');
let bottleFiberAnimated = false;
function checkBottleChangeInView() {
    if (!bottleFiber || !bottleChange || bottleFiberAnimated) return;
    const rect = bottleChange.getBoundingClientRect();
    const centerY = window.innerHeight / 2;
    // 允许中心±120px区间触发
    const inCenter = rect.top < centerY + 120 && rect.bottom > centerY - 120;
    if (inCenter) {
        bottleFiber.classList.add('show');
        bottleFiberAnimated = true;
        setTimeout(() => {
            bottleFiber.classList.add('blue');
        }, 300); // 渐显后再变色
    }
}
window.addEventListener('scroll', checkBottleChangeInView);
window.addEventListener('resize', checkBottleChangeInView);
checkBottleChangeInView();
// --- 呼吸+旋转动画 ---
function startBreathRotateAnim() {
    const imgs = [
        document.querySelector('img[alt="tr"]'),
        document.querySelector('img[alt="clothes"]'),
        document.querySelector('img[alt="bttr"]'),
        document.querySelector('img[alt="btcl"]')
    ];
    function animate() {
        const t = performance.now() / 1000;
        // 呼吸：scale 在 0.95~1.05 之间变化，周期 2.5s
        const scale = 1 + 0.05 * Math.sin(t * (2 * Math.PI / 2.5));
        // 旋转：-5°~+5°之间变化，周期 3.5s
        const rotate = 5 * Math.sin(t * (2 * Math.PI / 3.5));
        imgs.forEach(img => {
            if (img) {
                img.style.transform = `scale(${scale}) rotate(${rotate}deg)`;
                img.style.transition = 'transform 0.1s linear';
                img.style.willChange = 'transform';
            }
        });
        requestAnimationFrame(animate);
    }
    animate();
}
document.addEventListener('DOMContentLoaded', startBreathRotateAnim);
// 灰色→金色渐变，最终保持金色
(function(){
  const target = document.getElementById('golden-flash-text');
  if (!target) return;
  let triggered = false;
  const observer = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting && entry.intersectionRatio > 0.7 && !triggered) {
        target.classList.add('golden-fade');
        triggered = true;
        setTimeout(()=>{
          target.classList.remove('golden-fade');
          target.classList.add('golden-final');
        }, 1200); // 动画时长后永久保持金色
      }
    });
  }, {
    threshold: [0.7]
  });
  observer.observe(target);
})();
// animate-text进入视口后每个字跳动动画
function wrapAnimateText() {
  document.querySelectorAll('.animate-text').forEach(el => {
    if (!el.dataset.wrapped) {
      const chars = el.textContent.split('');
      el.innerHTML = chars.map(c => `<span class="animate-char">${c}</span>`).join('');
      el.dataset.wrapped = '1';
    }
  });
}
function animateTextBounce() {
  document.querySelectorAll('.animate-text').forEach(el => {
    const chars = el.querySelectorAll('.animate-char');
    let triggered = false;
    const observer = new IntersectionObserver((entries) => {
      entries.forEach(entry => {
        if (entry.isIntersecting && !triggered) {
          triggered = true;
          chars.forEach((char, i) => {
            setTimeout(() => {
              char.classList.add('bounce');
              setTimeout(() => {
                char.classList.remove('bounce');
              }, 500);
            }, i * 60);
          });
        }
      });
    }, { threshold: 0.7 });
    observer.observe(el);
  });
}
document.addEventListener('DOMContentLoaded', () => {
  wrapAnimateText();
  animateTextBounce();
});
// 动态调整sect-container高度到finalbox-row底部（改进版）
function adjustSectContainerHeight(opts = {}) {
    const sectContainer = document.querySelector('.sect-container');
    const finalboxRow = document.querySelector('.finalbox-row');
    if (!sectContainer || !finalboxRow) return;

    const scrollTop = window.pageYOffset || document.documentElement.scrollTop;
    const containerRect = sectContainer.getBoundingClientRect();
    const finalRect = finalboxRow.getBoundingClientRect();

    // 计算 finalboxRow 底部相对 sectContainer 顶部的距离
    const containerAbsTop = containerRect.top + scrollTop;
    const finalAbsBottom = finalRect.bottom + scrollTop;
    const neededHeight = finalAbsBottom - containerAbsTop; // 期望最小高度

    // 使用 minHeight 而不是硬锁 height，避免后续内容加载撑破需再刷
    const currentH = parseFloat(getComputedStyle(sectContainer).height || '0');
    if (Math.abs(neededHeight - currentH) > 8) {
        sectContainer.style.height = neededHeight + 'px';
        sectContainer.style.removeProperty('max-height');
        sectContainer.style.overflow = 'visible';
        // 刷新 AOS（防抖）
        if (!window._aosRefreshTimer) {
            window._aosRefreshTimer = setTimeout(() => {
                try {
                    if (window.AOS) {
                        if (typeof AOS.refreshHard === 'function') AOS.refreshHard();
                        else if (typeof AOS.refresh === 'function') AOS.refresh();
                        else if (typeof AOS.init === 'function') AOS.init();
                    }
                } catch(e) { console.warn('AOS 刷新异常', e); }
                finally { window._aosRefreshTimer = null; }
            }, 120);
        }
    }
}

let _sectContainerWatchStarted = false;
function startSectContainerAutoWatch() {
    if (_sectContainerWatchStarted) return;
    const finalboxRow = document.querySelector('.finalbox-row');
    if (!finalboxRow) return;
    // ResizeObserver 监听内容尺寸变化
    if (window.ResizeObserver) {
        const ro = new ResizeObserver(() => {
            adjustSectContainerHeight({ reason: 'resize-observer' });
        });
        ro.observe(finalboxRow);
    }
    // MutationObserver 监听子节点/图片懒加载插入
    const mo = new MutationObserver(() => {
        adjustSectContainerHeight({ reason: 'mutation' });
    });
    mo.observe(finalboxRow, { childList: true, subtree: true, attributes: true, attributeFilter: ['style', 'class', 'src'] });
    _sectContainerWatchStarted = true;
}

function waitImagesLoaded(container) {
    const imgs = container ? Array.from(container.querySelectorAll('img')) : [];
    if (!imgs.length) return Promise.resolve();
    const tasks = imgs.map(img => img.complete ? Promise.resolve() : new Promise(res => {
        img.addEventListener('load', res, { once: true });
        img.addEventListener('error', res, { once: true });
    }));
    // 设定超时兜底 2.5s
    const timeout = new Promise(res => setTimeout(res, 2500));
    return Promise.race([Promise.all(tasks), timeout]);
}

// 页面加载完成后执行（改进）
function initializeSectContainerHeight() {
    const sectContainer = document.querySelector('.sect-container');
    if (!sectContainer) return;
    // 初次快速计算（首屏尽快）
    adjustSectContainerHeight({ reason: 'initial-fast' });
    // 等一帧再算
    requestAnimationFrame(() => adjustSectContainerHeight({ reason: 'raf' }));
    // 等相关图片加载完成再精确计算
    waitImagesLoaded(sectContainer).then(() => {
        adjustSectContainerHeight({ reason: 'images-loaded' });
        // 再链两帧保证回流稳定
        requestAnimationFrame(() => requestAnimationFrame(() => adjustSectContainerHeight({ reason: 'double-raf-after-images' })));
    });
    // 启动自动监听
    startSectContainerAutoWatch();
}

// 监听窗口尺寸变化
window.addEventListener('resize', () => {
    clearTimeout(window._sectResizeDebounce);
    window._sectResizeDebounce = setTimeout(() => adjustSectContainerHeight({ reason: 'window-resize' }), 180);
});

// 图片加载/懒加载事件（如果使用 lazySizes 等库可监听 lazyloaded）
['load'].forEach(evt => window.addEventListener(evt, () => adjustSectContainerHeight({ reason: 'global-' + evt })));

document.addEventListener('lazyloaded', () => adjustSectContainerHeight({ reason: 'lazyloaded' }));

// 初始化（若已调用不冲突，会复用逻辑）
initializeSectContainerHeight();

// 加载遮罩移除后再执行一次高度计算与 AOS 刷新
window.addEventListener('loading-screen-removed', () => {
    initializeSectContainerHeight();
    setTimeout(() => adjustSectContainerHeight({ reason: 'after-loading-screen' }), 100);
    setTimeout(() => adjustSectContainerHeight({ reason: 'after-loading-screen-late' }), 400);
});
