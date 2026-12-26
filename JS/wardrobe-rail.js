/* An Nhien Boutique v5.8.7 — Full-Size Interactive Wardrobe Rail
 * Features:
 * - Normal full-proportion garments hanging on wooden/clip hangers (zero squishing)
 * - Smooth spring-physics pendulum sway when dragging/scrolling the rail + gentle hover lift
 * - Desktop mouse-wheel / click-drag horizontal scroll + 1-click wear
 * - Mobile touch swipe-scroll + 1-tap wear + bottom detail inspector bar
 * - Preserves scroll position & focused item across outfit re-renders
 * - Auto-sleeps rAF loop when settled for zero idle CPU usage
 */
(()=>{
'use strict';

const STORE_KEY = 'an_nhien_ward_view_v1';

let viewMode = 'rail';
try {
  const saved = localStorage.getItem(STORE_KEY);
  if (saved === 'grid' || saved === 'rail') viewMode = saved;
} catch (_) {}

let rafId = 0;
let state = null;
let lastRailState = { filterKey: '', scrollLeft: 0, activeId: '' };

function clamp(v, lo, hi){ return v < lo ? lo : (v > hi ? hi : v); }

function escapeHtml(s){
  return String(s == null ? '' : s)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function hangerSvg(layer){
  if (layer === 'bottom') {
    return '<svg class="wrail-hanger-svg" viewBox="0 0 120 44" aria-hidden="true">'
      + '<path d="M60 3 C60 1 65 1 65 6 C65 10 60 11 60 16" fill="none" stroke="#8d6e4a" stroke-width="2.4" stroke-linecap="round"/>'
      + '<rect x="18" y="17" width="84" height="7" rx="3.5" fill="#c9a06c" stroke="#8d653a" stroke-width="1.2"/>'
      + '<rect x="26" y="22" width="8" height="11" rx="2" fill="#9a7952" stroke="#6b4e2f" stroke-width="1"/>'
      + '<rect x="86" y="22" width="8" height="11" rx="2" fill="#9a7952" stroke="#6b4e2f" stroke-width="1"/>'
      + '</svg>';
  }
  if (layer === 'bag' || layer === 'shoes' || layer === 'accessory' || layer === 'earring' || layer === 'headwear') {
    return '<svg class="wrail-hanger-svg is-hook" viewBox="0 0 120 44" aria-hidden="true">'
      + '<path d="M60 3 C60 1 65 1 65 6 C65 10 60 12 60 22 C60 27 55 29 55 25" fill="none" stroke="#a6814e" stroke-width="2.6" stroke-linecap="round"/>'
      + '<circle cx="60" cy="24" r="3" fill="#cfa76c"/>'
      + '</svg>';
  }
  return '<svg class="wrail-hanger-svg" viewBox="0 0 120 44" aria-hidden="true">'
    + '<path d="M60 3 C60 1 65 1 65 6 C65 10 60 11 60 16" fill="none" stroke="#8d6e4a" stroke-width="2.4" stroke-linecap="round"/>'
    + '<path d="M60 15 L14 35 C10 37 11 41 16 41 L104 41 C109 41 110 37 106 35 Z" fill="none" stroke="#c79b63" stroke-width="5.2" stroke-linejoin="round"/>'
    + '<path d="M60 15 L14 35 C10 37 11 41 16 41 L104 41 C109 41 110 37 106 35 Z" fill="none" stroke="#8f6538" stroke-width="1.1" stroke-linejoin="round" opacity="0.65"/>'
    + '</svg>';
}

function stopLoop(){
  if (rafId) {
    cancelAnimationFrame(rafId);
    rafId = 0;
  }
}

function wakeLoop(){
  if (!state || rafId) return;
  rafId = requestAnimationFrame(tick);
}

function tick(){
  rafId = 0;
  if (!state || !state.root || !state.root.isConnected) {
    state = null;
    return;
  }

  // Decay scroll inertia impulse
  state.scrollImpulse *= 0.80;
  if (Math.abs(state.scrollImpulse) < 0.02) state.scrollImpulse = 0;

  const items = state.items;
  const activeIdx = state.activeIdx;
  let moving = Math.abs(state.scrollImpulse) > 0.02;

  for (let i = 0; i < items.length; i++) {
    const it = items[i];
    const target = (i === activeIdx) ? 1 : 0;

    // Gentle spring lift/scale on focus
    it.pv = (it.pv + (target - it.p) * 0.14) * 0.72;
    it.p += it.pv;

    // Subtle neighbor breathing room when hovered
    let targetDx = 0;
    if (activeIdx >= 0 && i !== activeIdx) {
      const dist = Math.abs(i - activeIdx);
      if (dist <= 2) {
        targetDx = (i < activeIdx ? -1 : 1) * (dist === 1 ? 10 : 5) * clamp(items[activeIdx].p, 0, 1);
      }
    }
    it.dxv = (it.dxv + (targetDx - it.dx) * 0.16) * 0.72;
    it.dx += it.dxv;

    // Physical hanger pendulum sway from scroll velocity + focus impulse
    const swayTarget = clamp(state.scrollImpulse * 0.55 + it.pv * 8, -9, 9);
    it.swayV = (it.swayV + (swayTarget - it.sway) * 0.12) * 0.78;
    it.sway += it.swayV;

    if (
      Math.abs(it.pv) > 0.0005 ||
      Math.abs(target - it.p) > 0.0005 ||
      Math.abs(it.dxv) > 0.03 ||
      Math.abs(targetDx - it.dx) > 0.05 ||
      Math.abs(it.swayV) > 0.02 ||
      Math.abs(it.sway) > 0.03
    ) {
      moving = true;
    } else {
      it.p = target;
      it.pv = 0;
      it.dx = targetDx;
      it.dxv = 0;
      it.sway = 0;
      it.swayV = 0;
    }

    const e = clamp(it.p, 0, 1);
    const liftY = -e * 7;
    const scale = 0.96 + e * 0.10;

    it.el.style.transform = `translate3d(${(it.baseX + it.dx).toFixed(2)}px, ${liftY.toFixed(2)}px, 0) rotate(${it.sway.toFixed(2)}deg) scale(${scale.toFixed(4)})`;
    it.el.style.zIndex = (i === activeIdx) ? '30' : '10';
  }

  if (moving) {
    rafId = requestAnimationFrame(tick);
  }
}

function updateInspector(){
  if (!state || !state.inspectorEl) return;
  const idx = state.activeIdx >= 0 ? state.activeIdx : state.defaultIdx;
  const it = state.items[idx];
  if (!it) {
    state.inspectorEl.innerHTML = '';
    return;
  }
  const p = it.data;
  const ctx = state.ctx;
  const active = ctx.wornIds.includes(p.id);
  const qty = ctx.getStock(p.id);
  const out = !active && qty <= 0;
  const fav = ctx.isFav(p.id);
  const priceStr = ctx.fmtPrice(p.id);
  const meta = [p.style, p.color, p.season].filter(Boolean).join(' · ');

  const btnLabel = active ? 'Đang mặc · Cởi ra' : (out ? 'Hết trong kho' : 'Mặc lên người');
  const stockBadge = active
    ? '<span class="wrail-pill is-worn">Đang mặc</span>'
    : (qty > 0
      ? '<span class="wrail-pill">Kho ' + qty + '</span>'
      : '<span class="wrail-pill is-empty">Kho 0</span>');

  state.inspectorEl.innerHTML =
    '<div class="wrail-insp-main">'
      + '<div class="wrail-insp-title-row">'
        + '<b>' + escapeHtml(p.name) + '</b>'
        + stockBadge
      + '</div>'
      + '<div class="wrail-insp-sub">' + escapeHtml(meta) + '</div>'
    + '</div>'
    + '<div class="wrail-insp-actions">'
      + '<span class="wrail-insp-price">' + escapeHtml(out ? 'Hết hàng' : priceStr) + '</span>'
      + '<button type="button" class="wrail-insp-fav' + (fav ? ' active' : '') + '" data-rail-fav="' + escapeHtml(p.id) + '" aria-label="' + (fav ? 'Bỏ yêu thích' : 'Yêu thích') + '">★</button>'
      + '<button type="button" class="wrail-insp-wear' + (active ? ' is-worn' : '') + (out ? ' is-out' : '') + '" data-rail-wear="' + escapeHtml(p.id) + '">' + btnLabel + '</button>'
    + '</div>';

  const favBtn = state.inspectorEl.querySelector('[data-rail-fav]');
  if (favBtn) {
    favBtn.onclick = (e) => {
      e.stopPropagation();
      ctx.onToggleFav(p.id);
    };
  }
  const wearBtn = state.inspectorEl.querySelector('[data-rail-wear]');
  if (wearBtn) {
    wearBtn.onclick = (e) => {
      e.stopPropagation();
      ctx.onWear(p.id);
    };
  }
}

function setActiveIndex(idx){
  if (!state) return;
  if (idx < -1 || idx >= state.items.length) idx = -1;
  if (state.activeIdx === idx) return;

  state.items.forEach((it, i) => {
    it.el.classList.toggle('is-active', i === idx);
  });
  state.activeIdx = idx;
  if (idx >= 0 && state.items[idx]) {
    lastRailState.activeId = state.items[idx].data.id;
  }
  updateInspector();
  wakeLoop();
}

function supportsRail(wardMode, wardFilter){
  if (wardMode !== 'clothes') return false;
  if (wardFilter === 'Giày' || wardFilter === 'Túi xách' || wardFilter === 'Trang sức') return false;
  return true;
}

function getMode(){ return viewMode; }

function setMode(next){
  viewMode = (next === 'grid') ? 'grid' : 'rail';
  try { localStorage.setItem(STORE_KEY, viewMode); } catch (_) {}
  if (viewMode !== 'rail') destroy();
}

function destroy(){
  stopLoop();
  if (state && typeof state.cleanup === 'function') {
    try { state.cleanup(); } catch (_) {}
  }
  state = null;
}

function render(containerEl, list, ctx){
  destroy();
  if (!containerEl) return;

  containerEl.classList.add('is-rail-mode');
  if (!list || !list.length) {
    containerEl.innerHTML = '<p class="muted wrail-empty">Không có mẫu nào khớp bộ lọc hiện tại.</p>';
    return;
  }

  const isMobile = window.innerWidth < 860;
  const slotStep = isMobile ? 124 : 148;
  const padX = isMobile ? 76 : 92;

  const filterKey = ctx.filterKey || '';
  const sameFilter = lastRailState.filterKey === filterKey;
  const trackWidth = Math.max(360, padX * 2 + Math.max(0, list.length - 1) * slotStep);

  const itemsHtml = list.map((p, idx) => {
    const worn = ctx.wornIds.includes(p.id);
    const qty = ctx.getStock(p.id);
    const out = !worn && qty <= 0;
    const fav = ctx.isFav(p.id);
    const src = ctx.getAsset(p.id);
    const shortTag = worn ? 'Đang mặc' : (out ? 'Hết' : ctx.fmtShortPrice(p.id));
    const hanger = hangerSvg(p.layer);

    return '<div class="wrail-item' + (worn ? ' is-worn' : '') + (out ? ' is-out' : '') + '" data-ridx="' + idx + '" data-rid="' + escapeHtml(p.id) + '" role="button" tabindex="0" aria-label="' + escapeHtml(p.name) + '">'
      + hanger
      + '<span class="wrail-tag' + (worn ? ' is-worn' : '') + (out ? ' is-out' : '') + '">' + escapeHtml(shortTag) + '</span>'
      + '<div class="wrail-front-garment">'
        + '<img loading="lazy" decoding="async" src="' + escapeHtml(src) + '" alt="' + escapeHtml(p.name) + '" draggable="false">'
        + (fav ? '<span class="wrail-fav-dot" aria-hidden="true">★</span>' : '')
        + (p.festival ? '<span class="wrail-fest-chip">' + escapeHtml(p.festival) + '</span>' : '')
      + '</div>'
    + '</div>';
  }).join('');

  containerEl.innerHTML =
    '<div class="wrail-stage">'
      + '<div class="wrail-scroller" id="wrailScroller">'
        + '<div class="wrail-track" style="width:' + trackWidth + 'px">'
          + '<div class="wrail-bar" aria-hidden="true"><span class="wrail-bracket left"></span><span class="wrail-bracket right"></span></div>'
          + itemsHtml
        + '</div>'
      + '</div>'
      + '<div class="wrail-tip">Kéo ngang hoặc lăn chuột để lướt thanh treo · Bấm trực tiếp vào đồ để mặc</div>'
    + '</div>'
    + '<div class="wrail-inspector" id="wrailInspector"></div>';

  const scrollerEl = containerEl.querySelector('#wrailScroller');
  const inspectorEl = containerEl.querySelector('#wrailInspector');
  const itemEls = Array.from(containerEl.querySelectorAll('.wrail-item'));

  const railItems = itemEls.map((el, i) => ({
    data: list[i],
    el,
    baseX: padX + i * slotStep,
    p: 0,
    pv: 0,
    dx: 0,
    dxv: 0,
    sway: 0,
    swayV: 0
  }));

  let initialIdx = 0;
  if (sameFilter && lastRailState.activeId) {
    const found = list.findIndex(p => p.id === lastRailState.activeId);
    if (found >= 0) initialIdx = found;
  } else {
    const wornIdx = list.findIndex(p => ctx.wornIds.includes(p.id));
    if (wornIdx >= 0) initialIdx = wornIdx;
  }

  state = {
    root: containerEl,
    scrollerEl,
    inspectorEl,
    items: railItems,
    activeIdx: initialIdx,
    defaultIdx: initialIdx,
    ctx,
    scrollImpulse: 0,
    lastScrollLeft: 0,
    cleanup: null
  };

  railItems.forEach((it, i) => {
    const isInit = (i === initialIdx);
    it.p = isInit ? 1 : 0;
    it.el.classList.toggle('is-active', isInit);
  });
  lastRailState.filterKey = filterKey;
  lastRailState.activeId = list[initialIdx] ? list[initialIdx].id : '';

  if (scrollerEl) {
    if (sameFilter) {
      scrollerEl.scrollLeft = lastRailState.scrollLeft || 0;
    } else {
      const viewW = scrollerEl.clientWidth || 380;
      const centerX = railItems[initialIdx] ? railItems[initialIdx].baseX - viewW * 0.5 : 0;
      scrollerEl.scrollLeft = clamp(centerX, 0, Math.max(0, trackWidth - viewW));
      lastRailState.scrollLeft = scrollerEl.scrollLeft;
    }
    state.lastScrollLeft = scrollerEl.scrollLeft;

    scrollerEl.addEventListener('scroll', () => {
      if (!state) return;
      const cur = scrollerEl.scrollLeft;
      const delta = cur - state.lastScrollLeft;
      state.lastScrollLeft = cur;
      lastRailState.scrollLeft = cur;
      state.scrollImpulse = clamp(state.scrollImpulse + delta * 0.22, -16, 16);
      wakeLoop();
    }, { passive: true });

    scrollerEl.addEventListener('wheel', (e) => {
      if (Math.abs(e.deltaY) > Math.abs(e.deltaX)) {
        scrollerEl.scrollLeft += e.deltaY * 0.95;
        e.preventDefault();
      }
    }, { passive: false });

    let dragStartX = 0, dragScrollStart = 0, dragging = false, moved = false;
    const onWinMove = (e) => {
      if (!dragging || !state || state.scrollerEl !== scrollerEl) return;
      const delta = e.clientX - dragStartX;
      if (Math.abs(delta) > 6) moved = true;
      if (moved) scrollerEl.scrollLeft = dragScrollStart - delta;
    };
    const onWinUp = () => {
      if (dragging) {
        dragging = false;
        if (moved) scrollerEl.dataset.justDragged = String(Date.now());
      }
    };
    scrollerEl.addEventListener('pointerdown', (e) => {
      if (e.pointerType === 'touch') return;
      if (e.button !== 0) return;
      dragging = true;
      moved = false;
      dragStartX = e.clientX;
      dragScrollStart = scrollerEl.scrollLeft;
    });
    window.addEventListener('pointermove', onWinMove);
    window.addEventListener('pointerup', onWinUp);
    state.cleanup = () => {
      window.removeEventListener('pointermove', onWinMove);
      window.removeEventListener('pointerup', onWinUp);
    };
  }

  railItems.forEach((it, idx) => {
    it.el.addEventListener('pointerenter', (e) => {
      if (e.pointerType === 'touch') return;
      setActiveIndex(idx);
    });

    it.el.addEventListener('click', (e) => {
      e.stopPropagation();
      const draggedAt = Number(scrollerEl && scrollerEl.dataset.justDragged || 0);
      if (Date.now() - draggedAt < 180) return;
      setActiveIndex(idx);
      ctx.onWear(it.data.id);
    });

    it.el.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        setActiveIndex(idx);
        ctx.onWear(it.data.id);
      } else if (e.key === 'ArrowRight' && idx + 1 < railItems.length) {
        e.preventDefault();
        setActiveIndex(idx + 1);
        railItems[idx + 1].el.focus();
      } else if (e.key === 'ArrowLeft' && idx - 1 >= 0) {
        e.preventDefault();
        setActiveIndex(idx - 1);
        railItems[idx - 1].el.focus();
      }
    });
  });

  tick();
  updateInspector();
}

window.WardrobeRail = {
  getMode,
  setMode,
  supportsRail,
  render,
  destroy
};
})();
