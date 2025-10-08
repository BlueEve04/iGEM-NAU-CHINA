document.addEventListener('DOMContentLoaded', function() {
    const wrap = document.querySelector('.base-scroll-wrap');
    const strip = wrap.querySelector('.base-strip');
    if (!strip) return;
    const ground = strip.querySelector('.base-ground');
    const cloud = strip.querySelector('.base-cloud');
    if (!ground || !cloud) return;

    // 初始化时补足2组，保证条带长度足够
    strip.appendChild(ground.cloneNode(true));
    strip.appendChild(cloud.cloneNode(true));

    function getImgWidth() {
        const img = strip.querySelector('.base-ground') || strip.querySelector('.base-cloud');
        return img ? img.offsetWidth : 0;
    }

    let offset = 0;
    const speed = 1; // 每帧移动像素，可调整速度

    function animate() {
        offset -= speed;
        strip.style.transform = `translateX(${offset}px)`;
        const imgWidth = getImgWidth();
        const stripWidth = strip.scrollWidth;
        const wrapWidth = wrap.offsetWidth;
        // 条带右侧快要出现空白时，提前补一组图片到末尾
        if (stripWidth - Math.abs(offset) < wrapWidth + imgWidth) {
            strip.appendChild(ground.cloneNode(true));
            strip.appendChild(cloud.cloneNode(true));
        }
        // 当第一组图片完全移出视口时，移除头部并重置 offset
        if (imgWidth > 0 && Math.abs(offset) >= imgWidth) {
            strip.removeChild(strip.firstElementChild);
            strip.removeChild(strip.firstElementChild);
            offset += imgWidth;
            strip.style.transform = `translateX(${offset}px)`;
        }
        requestAnimationFrame(animate);
    }
    animate();
});
