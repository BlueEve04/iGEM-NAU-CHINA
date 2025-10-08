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


document.addEventListener('DOMContentLoaded', () => {
  const cards = document.querySelectorAll('.member-card');
  let memberDataMap = null;
  let activeHotspotRef = null;
  (function loadDynamicMemberCards(){
    const dynamicCards = document.querySelectorAll('.member-card[data-member-id]');
    if(!dynamicCards.length) return;
    const TEAM_JSON_URL = 'https://static.igem.wiki/teams/5855/members/team.json';
    const IMG_BASE = 'https://static.igem.wiki/teams/5855/members/';
    fetch(TEAM_JSON_URL).then(r=>{
      if(!r.ok) throw new Error('加载成员JSON失败');
      return r.json();
    }).then(list=>{
      memberDataMap = new Map();
      list.forEach(m=>{ if(memberDataMap.has(m.id)) console.warn('[team] 重复 id:', m.id); memberDataMap.set(m.id, m); });
      dynamicCards.forEach(card=>{
        const id = parseInt(card.getAttribute('data-member-id'),10);
        if(Number.isNaN(id)) return;
        const data = memberDataMap.get(id);
        if(!data){ console.warn('[team] 未找到成员 id', id); return; }
        const imgEl = card.querySelector('.dynamic-photo');
        const nameEl = card.querySelector('.member-name');
        const titleEl = card.querySelector('.member-title');
        const msgEl = card.querySelector('.member-message');
        const displayName = data.truename || data.name || '';
        if(imgEl){
          const url = IMG_BASE + data.name + '.webp';
          imgEl.src = url;
          imgEl.alt = displayName;
          imgEl.onerror = ()=>{ imgEl.onerror=null; imgEl.src='/static/imgs/logo.png'; };
        }
        if(nameEl) nameEl.textContent = displayName;
        if(titleEl) titleEl.textContent = displayName;
        if(msgEl){
          msgEl.innerHTML='';
            (data.message||'').split(/\n+/).forEach((line,i)=>{
              if(i>0) msgEl.appendChild(document.createElement('br'));
              msgEl.appendChild(document.createTextNode(line));
            });
        }
      });
      // 不在此调用 updateHotspotFloat，避免函数未定义导致错误；鼠标移动时会自动刷新
    }).catch(err=>{
      console.error('[team] 成员数据加载失败', err);
    });
  })();

  function closeOthers(except){
    cards.forEach(c=>{ if(c!==except && c.classList.contains('open')){ toggleCard(c,false);} });
  }
  function toggleCard(card, open){
    const btn = card.querySelector('.member-toggle-bar');
    const info = card.querySelector('.member-info');
    if(!btn || !info) return;
    if(open){
      card.classList.add('open');
      btn.setAttribute('aria-expanded','true');
      info.setAttribute('aria-hidden','false');
    }else{
      card.classList.remove('open');
      btn.setAttribute('aria-expanded','false');
      info.setAttribute('aria-hidden','true');
    }
  }
  cards.forEach(card=>{
    const btn = card.querySelector('.member-toggle-bar');
    const info = card.querySelector('.member-info');
    if(!btn || !info) return;
    btn.addEventListener('click',()=>{
      const willOpen = !card.classList.contains('open');
      closeOthers(card);
      toggleCard(card, willOpen);
    });
    info.addEventListener('click', ()=>{ if(card.classList.contains('open')) toggleCard(card,false); });
  });

  /* 侧边导航平滑滚动 */
  const NAV_OFFSET = 150;
  document.querySelectorAll('.team-nav a[href^="#"]').forEach(link=>{
    link.addEventListener('click', e=>{
      if(e.button!==0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
      const id = link.getAttribute('href').slice(1);
      const target = document.getElementById(id);
      if(!target) return;
      e.preventDefault();
      const y = target.getBoundingClientRect().top + window.pageYOffset - NAV_OFFSET;
      window.scrollTo({ top: y < 0 ? 0 : y, behavior: 'smooth' });
      if(history.replaceState){ history.replaceState(null,'','#'+id); }
    });
  });

  /* 头图热点浮层 */
  const hotspotContainer = document.querySelector('.team-hotspots');
  if(hotspotContainer){
    let floatEl = document.createElement('div');
    floatEl.className='hotspot-float';
    document.body.appendChild(floatEl);
    let activeHotspot=null;
    let hideTimer=null;

    function buildMessageHTML(data){
      if(!data) return '';
      const name = data.truename || data.name || '';
      const msgLines = (data.message||'').split(/\n+/).map(l=>l.trim());
      const msgHTML = msgLines.map(l=> l.length? `<div>${l.replace(/</g,'&lt;')}</div>` : '<div style="height:0.4em"></div>').join('');
      return `<div style="font-weight:600; margin-bottom:.55rem; font-size:1.05rem;">${name}</div><div style="font-size:.85rem; line-height:1.45;">${msgHTML}</div>`;
    }

    function updateHotspotFloat(hs){
      if(!hs) return;
      const mid = parseInt(hs.getAttribute('data-member-id'),10);
      if(memberDataMap && memberDataMap.has(mid)){
        floatEl.innerHTML = buildMessageHTML(memberDataMap.get(mid));
      }else{
        floatEl.innerHTML = '<div style="font-size:.9rem;">loading...</div>';
      }
    }

    function showFloat(hs, evt){
      if(hideTimer){ clearTimeout(hideTimer); hideTimer=null; }
      activeHotspot=hs; activeHotspotRef = hs;
      updateHotspotFloat(hs);
      if(!floatEl.classList.contains('visible')){
        floatEl.classList.add('visible');
      }
      if(evt) positionAtMouse(evt); // 初次进入即定位
    }
    function hideFloat(immediate=false){
      if(immediate){
        if(hideTimer){ clearTimeout(hideTimer); hideTimer=null; }
        activeHotspot=null; activeHotspotRef=null; floatEl.classList.remove('visible');
      }else{
        if(hideTimer){ clearTimeout(hideTimer); }
        hideTimer = setTimeout(()=>{ activeHotspot=null; activeHotspotRef=null; floatEl.classList.remove('visible'); },140);
      }
    }
    function positionAtMouse(e){
      if(!activeHotspot) return;
      const offsetX = 14;
      const offsetY = 18;
      floatEl.style.left = (e.clientX + offsetX) + 'px';
      floatEl.style.top  = (e.clientY + offsetY) + 'px';
      const rect = floatEl.getBoundingClientRect();
      const pad = 8;
      let x = e.clientX + offsetX;
      let y = e.clientY + offsetY;
      if(x + rect.width + pad > window.innerWidth){ x = e.clientX - rect.width - offsetX; }
      if(y + rect.height + pad > window.innerHeight){ y = e.clientY - rect.height - offsetY; }
      if(x < pad) x = pad; if(y < pad) y = pad;
      floatEl.style.left = x + 'px';
      floatEl.style.top  = y + 'px';
    }

    hotspotContainer.addEventListener('mouseenter', e=>{
      const t = e.target.closest('.hotspot');
      if(!t) return; showFloat(t, e);
    }, true);
    hotspotContainer.addEventListener('mouseleave', e=>{
      const t = e.target.closest('.hotspot');
      if(t && activeHotspot===t){ hideFloat(false); }
    }, true);
    hotspotContainer.addEventListener('mousemove', e=>{
      const t = e.target.closest('.hotspot');
      if(t){
        if(activeHotspot!==t){ showFloat(t, e); } else { positionAtMouse(e); }
      }
    });

    floatEl.addEventListener('mouseenter', ()=>{ if(hideTimer){ clearTimeout(hideTimer); hideTimer=null; } });
    floatEl.addEventListener('mouseleave', ()=>{ hideFloat(true); });
  }

  /* 锁定头图初始尺寸（team-full） */
  (function(){
    const pic = document.querySelector('.pic-container');
    if(!pic) return;
    const img = pic.querySelector('.top-img');
    if(!img) return;
    function lock(){
      const rect = pic.getBoundingClientRect();
      pic.style.width = rect.width + 'px';
      pic.style.height = rect.height + 'px';
      pic.classList.add('pic-locked');
    }
    function ensureOnce(){
      if(img.complete){ lock(); }
      else img.addEventListener('load', lock, { once:true });
    }
    ensureOnce();
    pic.addEventListener('dblclick', e=>{
      if(!e.shiftKey) return;
      pic.style.width = '';
      pic.style.height = '';
      pic.classList.remove('pic-locked');
      requestAnimationFrame(()=>lock());
    });
  })();
});
