/* === An Nhiên Boutique v7.2.0: Chợ đêm Phố cổ 2.5D === */
(function () {
  'use strict';

  const V = '?v=' + (window.APP_VERSION || '7.2.0');
  const GRID = 12;
  const TILE_W = 84;
  const TILE_H = 42;
  const WALL_H = 124;

  const MARKET_ITEMS = [
    { id: 'fabric', label: 'Sạp Vải Lụa & Thổ cẩm', kind: 'fabric', x: 1, y: 0, w: 2, h: 2, img: 'Assets/NightMarket/fabric_stall.webp' + V, scale: 0.96, oy: 8 },
    { id: 'craft', label: 'Gian hàng Thủ công Mỹ nghệ', kind: 'craft', x: 8, y: 0, w: 2, h: 2, img: 'Assets/NightMarket/craft_stall.webp' + V, scale: 0.95, oy: 8 },
    { id: 'food', label: 'Xe Ẩm thực Đường phố', kind: 'food', x: 1, y: 7, w: 2, h: 2, img: 'Assets/NightMarket/streetfood_cart.webp' + V, scale: 0.95, oy: 8 },
    { id: 'arch', label: 'Cổng Đèn lồng Phố cổ', kind: 'arch', x: 8, y: 7, w: 2, h: 2, img: 'Assets/NightMarket/lantern_arch.webp' + V, scale: 0.95, oy: 8 }
  ];

  const NPC_SPOTS = [
    { x: 4.0, y: 3.2 },
    { x: 8.2, y: 3.6 },
    { x: 4.5, y: 8.2 },
    { x: 7.4, y: 10.0 }
  ];

  const STREET_FOODS = [
    { id: 'banh_trang', name: 'Bánh tráng nướng Đà Lạt', price: 25, energy: 18, mood: 14, desc: 'Giòn rụm thơm hành phi trứng cút' },
    { id: 'skewer', name: 'Xiên nướng mật ong', price: 35, energy: 24, mood: 16, desc: 'Nóng hổi đậm vị phố đêm' },
    { id: 'che_co_do', name: 'Chè thập cẩm cố đô', price: 30, energy: 16, mood: 20, desc: 'Ngọt thanh giải nhiệt buổi tối' }
  ];

  const spriteCache = {};
  function getSprite(src) {
    if (!spriteCache[src]) {
      const img = new Image();
      const rec = { img, loaded: false };
      img.onload = () => { rec.loaded = true; };
      img.src = src;
      spriteCache[src] = rec;
    }
    return spriteCache[src];
  }

  let overlayEl = null;
  let npcLife = null;
  function getNpcLife() { if (!npcLife && window.CityNpcLife) npcLife = window.CityNpcLife.createController('nightmarket', isBlocked, GRID); return npcLife; }
  let canvas = null;
  let ctx = null;
  let opened = false;
  let rafId = 0;
  let lastMs = 0;

  const rt = {
    zoom: 0.82,
    panX: 0,
    panY: 0,
    showLabels: true,
    player: { x: 5.2, y: 10.6, path: [], targetAction: null },
    npcs: [],
    selectedType: 'fabric',
    selectedId: 'fabric',
    dragging: false,
    dragStartX: 0,
    dragStartY: 0,
    dragMoved: false,
    pops: [],
    sparkles: [],
    lastHaggleNote: ''
  };

  function bridge() { return window.NightMarketBridge || null; }

  function isBlocked(gx, gy) {
    if (gx < 0 || gy < 0 || gx >= GRID || gy >= GRID) return true;
    for (const it of MARKET_ITEMS) {
      if (gx >= it.x && gx < it.x + it.w && gy >= it.y && gy < it.y + it.h) return true;
    }
    return false;
  }

  function findPath(sx, sy, tx, ty) {
    return window.LocationSafety.path(sx,sy,tx,ty,isBlocked,GRID) || [];
  }

  function isoToScreen(gx, gy) {
    const cw = canvas ? canvas.clientWidth : 900;
    const ch = canvas ? canvas.clientHeight : 600;
    const ox = cw * 0.5 + rt.panX;
    const oy = ch * 0.24 + rt.panY;
    return {
      x: ox + (gx - gy) * (TILE_W * 0.5) * rt.zoom,
      y: oy + (gx + gy) * (TILE_H * 0.5) * rt.zoom
    };
  }

  function screenToIso(sx, sy) {
    const cw = canvas ? canvas.clientWidth : 900;
    const ch = canvas ? canvas.clientHeight : 600;
    const ox = cw * 0.5 + rt.panX;
    const oy = ch * 0.24 + rt.panY;
    const dx = (sx - ox) / (TILE_W * 0.5 * rt.zoom);
    const dy = (sy - oy) / (TILE_H * 0.5 * rt.zoom);
    return { x: (dx + dy) * 0.5, y: (dy - dx) * 0.5 };
  }

  function addPop(gx, gy, text, color) {
    rt.pops.push({ gx, gy, text, color: color || '#ffd485', t: 0, dur: 1.8 });
  }

  function spawnSparkles(gx, gy, color, count) {
    const n = count || 16;
    for (let i = 0; i < n; i++) {
      const ang = (Math.PI * 2 * i) / n + Math.random() * 0.4;
      const spd = 0.6 + Math.random() * 1.1;
      rt.sparkles.push({
        gx: gx + (Math.random() - 0.5) * 0.7,
        gy: gy + (Math.random() - 0.5) * 0.7,
        vx: Math.cos(ang) * spd,
        vy: Math.sin(ang) * spd,
        color: color || '#ffc978',
        t: 0,
        dur: 0.9 + Math.random() * 0.6,
        size: 3 + Math.random() * 3.5
      });
    }
  }

  function refreshNpcs() {
    const B = bridge();
    if (!B) return;
    const list = B.getPresentNpcs ? B.getPresentNpcs() : [];
    const clk = B.getClock ? B.getClock() : { hour: 15 };
    const sched = (window.CityNpcLife && window.CityNpcLife.prioritizeBySchedule) ? window.CityNpcLife.prioritizeBySchedule('nightmarket', list, clk.hour, NPC_SPOTS.length) : list.slice(0, NPC_SPOTS.length);
    rt.npcs = sched.map((n, i) => ({
      ...n,
      x: NPC_SPOTS[i].x,
      y: NPC_SPOTS[i].y
    }));
    if (getNpcLife()) getNpcLife().sync(rt.npcs);
  }

  function ensureOverlay() {
    if (overlayEl) return overlayEl;
    const el = document.createElement('div');
    el.id = 'nightmarket25dOverlay';
    el.className = 'cafe25d-overlay nightmarket25d-theme';
    el.hidden = true;
    el.innerHTML =
      '<header class="c25-topbar">' +
        '<div class="c25-brand">' +
          '<span class="c25-badge">Chợ đêm 2.5D</span>' +
          '<strong>Chợ đêm Phố cổ</strong>' +
          '<span class="c25-pill c25-clock-pill" id="nm25Clock">Ngày 1 · 19:00</span>' +
          '<span class="c25-pill" id="nm25Cash">0đ</span>' +
        '</div>' +
        '<div class="c25-right">' +
          '<button type="button" class="c25-nav-btn" id="nm25GoResort">Nghỉ dưỡng</button>' +
          '<button type="button" class="c25-nav-btn" id="nm25GoMall">TTTM</button>' +
          '<button type="button" class="c25-nav-btn" id="nm25GoHome">Về nhà</button>' +
          '<button type="button" class="c25-nav-btn primary" id="nm25Close">Đóng</button>' +
        '</div>' +
      '</header>' +
      '<div class="c25-body">' +
        '<div class="c25-stage-wrap">' +
          '<canvas id="nightmarket25dCanvas" class="c25-canvas" aria-label="Không gian Chợ đêm Phố cổ 2.5D"></canvas>' +
          '<div class="c25-hint">Chạm phố đá để dạo chợ · Chạm sạp vải, gian thủ công (mặc cả), xe ăn vặt, cổng đèn lồng hoặc NPC</div>' +
          '<div class="c25-stage-tools">' +
            '<button type="button" id="nm25ZoomOut">-</button>' +
            '<button type="button" id="nm25ZoomReset">100%</button>' +
            '<button type="button" id="nm25ZoomIn">+</button>' +
            '<button type="button" id="nm25ToggleLabels" class="active">Nhãn</button>' +
          '</div>' +
        '</div>' +
        '<aside class="c25-side">' +
          '<section class="c25-card">' +
            '<h3 class="c25-card-title">Trạng thái dạo chợ đêm</h3>' +
            '<div class="c25-stats" id="nm25Stats"></div>' +
          '</section>' +
          '<section class="c25-card" id="nm25ContextCard"></section>' +
          '<section class="c25-card">' +
            '<h3 class="c25-card-title">Người quen đang dạo chợ đêm</h3>' +
            '<div class="c25-guest-list" id="nm25NpcList"></div>' +
          '</section>' +
        '</aside>' +
      '</div>';
    document.body.appendChild(el);
    overlayEl = el;
    canvas = el.querySelector('#nightmarket25dCanvas');
    ctx = canvas.getContext('2d');

    el.querySelector('#nm25Close').onclick = () => close(false);
    el.querySelector('#nm25GoHome').onclick = () => { close(true); if (window.Home25D && window.Home25D.open) window.Home25D.open(); };
    el.querySelector('#nm25GoResort').onclick = () => { close(true); if (window.Resort25D && window.Resort25D.open) window.Resort25D.open(); };
    el.querySelector('#nm25GoMall').onclick = () => { close(true); if (window.Mall25D && window.Mall25D.open) window.Mall25D.open(); };
    el.querySelector('#nm25ZoomIn').onclick = () => { rt.zoom = Math.min(1.6, +(rt.zoom + 0.15).toFixed(2)); };
    el.querySelector('#nm25ZoomOut').onclick = () => { rt.zoom = Math.max(0.65, +(rt.zoom - 0.15).toFixed(2)); };
    el.querySelector('#nm25ZoomReset').onclick = () => { rt.zoom = 0.82; rt.panX = 0; rt.panY = 0; };
    el.querySelector('#nm25ToggleLabels').onclick = (e) => {
      rt.showLabels = !rt.showLabels;
      e.currentTarget.classList.toggle('active', rt.showLabels);
    };

    bindCanvasInput();
    return el;
  }

  function bindCanvasInput() {
    rt.resetInput = window.LocationSafety.input(canvas,rt,()=>opened,handleCanvasClick);
  }

  function handleCanvasClick(e) {
    const rect = canvas.getBoundingClientRect();
    const sx = e.clientX - rect.left;
    const sy = e.clientY - rect.top;

    for (const n of rt.npcs) {
      const p = isoToScreen(n.x, n.y);
      if (Math.hypot(sx - p.x, sy - (p.y - 36 * rt.zoom)) < 36 * rt.zoom) {
        rt.selectedType = 'npc';
        rt.selectedId = n.id;
        if (window.HomeChibiRig && window.HomeChibiRig.triggerBounce) window.HomeChibiRig.triggerBounce('nm_npc_' + n.id, (n.rel || 0) >= 50 ? 'love' : 'happy', 2.0);
        if (getNpcLife()) getNpcLife().pauseNpc(n.id, 8, n.x > rt.player.x);
        walkTo(n.x, n.y + 0.8);
        renderSidebar();
        return;
      }
    }

    for (const it of MARKET_ITEMS) {
      const cx = it.x + it.w * 0.5;
      const cy = it.y + it.h * 0.5;
      const p = isoToScreen(cx, cy);
      if (Math.hypot(sx - p.x, sy - (p.y - 26 * rt.zoom)) < 58 * rt.zoom) {
        rt.selectedType = it.kind;
        rt.selectedId = it.id;
        walkTo(cx, it.y + it.h + 0.4);
        renderSidebar();
        return;
      }
    }

    const iso = screenToIso(sx, sy);
    const gx = Math.floor(iso.x);
    const gy = Math.floor(iso.y);
    if (gx >= 0 && gx < GRID && gy >= 0 && gy < GRID) {
      walkTo(gx, gy);
    }
  }

  function walkTo(tx, ty, onArrive) {
    const path = window.LocationSafety.path(rt.player.x, rt.player.y, tx, ty,isBlocked,GRID);
    rt.player.targetAction = null;
    if (path === null) { rt.player.path = []; return; }
    rt.player.path = path;
    rt.player.targetAction = onArrive || null;
    if (!path.length && onArrive) { rt.player.targetAction = null; onArrive(); }
  }

  function renderTopAndStats() {
    const B = bridge();
    if (!B || !overlayEl) return;
    const clk = B.getClock();
    const L = B.getLife();
    overlayEl.querySelector('#nm25Clock').textContent = 'Ngày ' + clk.day + ' · ' + clk.label;
    overlayEl.querySelector('#nm25Cash').textContent = B.fmt(B.getCash());
    overlayEl.querySelector('#nm25Stats').innerHTML =
      '<div class="c25-stat"><span>Năng lượng</span><strong>' + Math.round(L.energy) + '/100</strong></div>' +
      '<div class="c25-stat"><span>Tâm trạng</span><strong>' + Math.round(L.mood) + '/100</strong></div>' +
      '<div class="c25-stat"><span>Ưu đãi sỉ</span><strong>' + (L.wholesaleOutfitBuff ? 'Giảm thêm 5%' : 'Chưa kích hoạt') + '</strong></div>' +
      '<div class="c25-stat"><span>Sạp đã mặc cả</span><strong>' + ((B.hasHaggledFabricToday() ? 1 : 0) + (B.hasHaggledCraftToday() ? 1 : 0)) + '/2</strong></div>';
  }

  function renderSidebar() {
    const B = bridge();
    if (!B || !overlayEl) return;
    renderTopAndStats();

    const card = overlayEl.querySelector('#nm25ContextCard');
    if (rt.selectedType === 'fabric') {
      const done = B.hasHaggledFabricToday();
      card.innerHTML =
        '<h3 class="c25-card-title">Sạp Vải Lụa & Thổ cẩm (Mặc cả)</h3>' +
        '<p class="c25-note">Thương lượng với chủ sạp vải để chốt ưu đãi giảm thêm 5% giá nhập hàng tại Chợ đầu mối và tích lũy kinh nghiệm.</p>' +
        (rt.lastHaggleNote ? '<div class="c25-note" style="color:#ffd899">' + rt.lastHaggleNote + '</div>' : '') +
        '<div class="c25-btn-row">' +
          '<button type="button" class="c25-act-btn primary" data-haggle-fab="gentle" ' + (done ? 'disabled' : '') + '>' +
            (done ? 'Đã thương lượng sạp vải hôm nay' : 'Trả giá nhẹ nhàng -15% (Tỷ lệ cao · Ưu đãi sỉ -5% + 15 XP)') +
          '</button>' +
          '<button type="button" class="c25-act-btn" data-haggle-fab="bold" ' + (done ? 'disabled' : '') + '>' +
            'Mặc cả bằng kiến thức vải -30% (Thưởng thêm ' + B.fmt(45) + ' + 20 XP)' +
          '</button>' +
          '<button type="button" class="c25-act-btn" data-haggle-fab="fair" ' + (done ? 'disabled' : '') + '>' +
            'Mua mẫu vải đúng giá (' + B.fmt(60) + ' · Chắc chắn 100% + 2 DT)' +
          '</button>' +
        '</div>';
      card.querySelectorAll('[data-haggle-fab]').forEach(btn => {
        btn.onclick = () => {
          const mode = btn.dataset.haggleFab;
          walkTo(2.2, 2.6, () => {
            const res = B.haggleFabric(mode);
            if (res && res.ok) {
              rt.lastHaggleNote = res.note || '';
              spawnSparkles(2.0, 1.0, res.won ? '#ffd67a' : '#ff9b85', 18);
              addPop(2.0, 1.0, res.pop || 'Hoàn tất mặc cả', res.won ? '#ffe08a' : '#ffad99');
              renderSidebar();
            }
          });
        };
      });
    } else if (rt.selectedType === 'craft') {
      const done = B.hasHaggledCraftToday();
      card.innerHTML =
        '<h3 class="c25-card-title">Gian hàng Thủ công & Lưu niệm (Mặc cả)</h3>' +
        '<p class="c25-note">Săn phụ kiện thủ công độc bản như trâm ngọc trai, quạt lụa vẽ tay và đèn lồng mini làm cảm hứng phối đồ.</p>' +
        (rt.lastHaggleNote ? '<div class="c25-note" style="color:#ffd899">' + rt.lastHaggleNote + '</div>' : '') +
        '<div class="c25-btn-row">' +
          '<button type="button" class="c25-act-btn primary" data-haggle-craft="mid" ' + (done ? 'disabled' : '') + '>' +
            (done ? 'Đã mặc cả gian thủ công hôm nay' : 'Mặc cả vừa phải (' + B.fmt(45) + ' · +18 TT, +2 DT, +12 XP)') +
          '</button>' +
          '<button type="button" class="c25-act-btn" data-haggle-craft="hard" ' + (done ? 'disabled' : '') + '>' +
            'Mặc cả mạnh tay (' + B.fmt(30) + ' · Nếu chốt +22 TT, +3 DT)' +
          '</button>' +
          '<button type="button" class="c25-act-btn" data-haggle-craft="vip" ' + (done ? 'disabled' : '') + '>' +
            'Mua gói quà thủ công cao cấp (' + B.fmt(75) + ' · +25 TT, +3 DT)' +
          '</button>' +
        '</div>';
      card.querySelectorAll('[data-haggle-craft]').forEach(btn => {
        btn.onclick = () => {
          const mode = btn.dataset.haggleCraft;
          walkTo(8.8, 2.6, () => {
            const res = B.haggleCraft(mode);
            if (res && res.ok) {
              rt.lastHaggleNote = res.note || '';
              spawnSparkles(9.0, 1.0, res.won ? '#ffd67a' : '#ff9b85', 18);
              addPop(9.0, 1.0, res.pop || 'Hoàn tất mặc cả', res.won ? '#ffe08a' : '#ffad99');
              renderSidebar();
            }
          });
        };
      });
    } else if (rt.selectedType === 'food') {
      card.innerHTML =
        '<h3 class="c25-card-title">Xe Ẩm thực Đường phố</h3>' +
        '<p class="c25-note">Thưởng thức món ăn vặt nóng hổi đặc trưng của chợ đêm phố cổ.</p>' +
        '<div class="c25-menu-list">' +
          STREET_FOODS.map(f =>
            '<button type="button" class="c25-menu-item" data-food="' + f.id + '">' +
              '<div><strong>' + f.name + '</strong><small>' + f.desc + ' · +' + f.energy + ' NL, +' + f.mood + ' TT</small></div>' +
              '<span>' + B.fmt(f.price) + '</span>' +
            '</button>'
          ).join('') +
        '</div>';
      card.querySelectorAll('[data-food]').forEach(btn => {
        btn.onclick = () => {
          const item = STREET_FOODS.find(x => x.id === btn.dataset.food);
          if (!item) return;
          walkTo(2.2, 9.4, () => {
            const res = B.buyStreetFood(item);
            if (res && res.ok) {
              spawnSparkles(2.0, 8.0, '#ffcb77', 14);
              addPop(2.0, 8.0, item.name + ' · +' + item.energy + ' NL', '#ffd789');
              renderSidebar();
            }
          });
        };
      });
    } else if (rt.selectedType === 'arch') {
      const done = B.hasStrolledLanternsToday();
      card.innerHTML =
        '<h3 class="c25-card-title">Cổng Đèn lồng Phố cổ</h3>' +
        '<p class="c25-note">Dạo bước dưới hàng đèn lồng lụa đỏ vàng rực rỡ và tìm cảm hứng thiết kế áo dài truyền thống.</p>' +
        '<div class="c25-btn-row">' +
          '<button type="button" class="c25-act-btn primary" id="nm25LanternBtn" ' + (done ? 'disabled' : '') + '>' +
            (done ? 'Đã ngắm đèn lồng hôm nay' : 'Dạo ngắm đèn lồng & thả hoa đăng (' + B.fmt(20) + ' · +16 TT, +2 DT)') +
          '</button>' +
        '</div>';
      const btn = card.querySelector('#nm25LanternBtn');
      if (btn) btn.onclick = () => {
        walkTo(8.8, 9.4, () => {
          const res = B.strollLanterns();
          if (res && res.ok) {
            spawnSparkles(9.0, 8.0, '#ff9d5c', 22);
            addPop(9.0, 8.0, '+16 TT · +2 DT', '#ffd485');
            renderSidebar();
          }
        });
      };
    } else if (rt.selectedType === 'npc') {
      const npc = rt.npcs.find(n => n.id === rt.selectedId);
      if (npc) {
        const chatted = B.hasChattedAtMarketToday(npc.id);
        card.innerHTML =
          '<h3 class="c25-card-title">' + npc.name + ' · ' + npc.role + '</h3>' +
          '<div class="c25-npc-head">' +
            '<img src="' + npc.portrait + '" alt="' + npc.name + '" class="c25-npc-ava">' +
            '<div><div>Thân thiết: <strong>' + npc.rel + '/100</strong></div><small>' + npc.stageLabel + '</small></div>' +
          '</div>' +
          '<div class="c25-btn-row">' +
            '<button type="button" class="c25-act-btn primary" id="nm25ChatBtn" ' + (chatted ? 'disabled' : '') + '>' +
              (chatted ? 'Đã dạo chợ cùng nhau hôm nay' : 'Dạo chợ đêm ăn vặt cùng nhau (+7 thân thiết, +10 TT)') +
            '</button>' +
            '<button type="button" class="c25-act-btn" id="nm25ProfileBtn">Hồ sơ</button>' +
            '<button type="button" class="c25-act-btn" id="nm25GiftBtn">Tặng quà</button>' +
            (npc.canDate ? '<button type="button" class="c25-act-btn" id="nm25DateBtn">Hẹn hò</button>' : '') +
          '</div>';
        const cb = card.querySelector('#nm25ChatBtn');
        if (cb) cb.onclick = () => {
          walkTo(npc.x, npc.y + 0.8, () => {
            const res = B.chatWithNpc(npc.id);
            if (res && res.ok) {
              addPop(npc.x, npc.y, '+7 thân thiết · +10 TT', '#ffd98e');
              refreshNpcs();
              renderSidebar();
            }
          });
        };
        card.querySelector('#nm25ProfileBtn').onclick = () => B.openProfile(npc.id);
        card.querySelector('#nm25GiftBtn').onclick = () => B.openGift(npc.id);
        const db = card.querySelector('#nm25DateBtn');
        if (db) db.onclick = () => B.openDate(npc.id);
      }
    }

    const listEl = overlayEl.querySelector('#nm25NpcList');
    if (!rt.npcs.length) {
      listEl.innerHTML = '<div class="c25-note">Hiện chưa có người quen nào đang dạo chợ đêm.</div>';
    } else {
      listEl.innerHTML = rt.npcs.map(n =>
        '<button type="button" class="c25-guest-chip ' + (rt.selectedType === 'npc' && rt.selectedId === n.id ? 'active' : '') + '" data-npc="' + n.id + '">' +
          '<img src="' + n.portrait + '" alt="' + n.name + '">' +
          '<div><strong>' + n.name + '</strong><small>' + n.role + ' · ' + n.rel + '/100</small></div>' +
        '</button>'
      ).join('');
      listEl.querySelectorAll('[data-npc]').forEach(btn => {
        btn.onclick = () => {
          rt.selectedType = 'npc';
          rt.selectedId = btn.dataset.npc;
          const n = rt.npcs.find(x => x.id === btn.dataset.npc);
          if (n) walkTo(n.x, n.y + 0.8);
          renderSidebar();
        };
      });
    }
  }

  function resizeCanvas() {
    if (!canvas) return;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const w = Math.max(320, canvas.clientWidth);
    const h = Math.max(240, canvas.clientHeight);
    if (canvas.width !== Math.round(w * dpr) || canvas.height !== Math.round(h * dpr)) {
      canvas.width = Math.round(w * dpr);
      canvas.height = Math.round(h * dpr);
    }
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }

  function drawIsoTile(gx, gy, fill, stroke) {
    const p0 = isoToScreen(gx, gy);
    const p1 = isoToScreen(gx + 1, gy);
    const p2 = isoToScreen(gx + 1, gy + 1);
    const p3 = isoToScreen(gx, gy + 1);
    ctx.beginPath();
    ctx.moveTo(p0.x, p0.y);
    ctx.lineTo(p1.x, p1.y);
    ctx.lineTo(p2.x, p2.y);
    ctx.lineTo(p3.x, p3.y);
    ctx.closePath();
    ctx.fillStyle = fill;
    ctx.fill();
    if (stroke) {
      ctx.strokeStyle = stroke;
      ctx.lineWidth = 1;
      ctx.stroke();
    }
  }

  function drawScene(tSec) {
    resizeCanvas();
    const cw = canvas.clientWidth;
    const ch = canvas.clientHeight;
    ctx.clearRect(0, 0, cw, ch);

    // Warm evening indigo & lantern-glow sky backdrop
    const bg = ctx.createLinearGradient(0, 0, 0, ch);
    bg.addColorStop(0, '#18101e');
    bg.addColorStop(0.55, '#2b1622');
    bg.addColorStop(1, '#140c16');
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, cw, ch);

    // Warm lantern ambient halo glow
    const glow = ctx.createRadialGradient(cw * 0.5, ch * 0.32, 20, cw * 0.5, ch * 0.42, cw * 0.55);
    glow.addColorStop(0, 'rgba(255, 168, 76, 0.16)');
    glow.addColorStop(1, 'rgba(255, 120, 60, 0)');
    ctx.fillStyle = glow;
    ctx.fillRect(0, 0, cw, ch);

    // Old-quarter ochre heritage walls with warm string lanterns
    const wh = WALL_H * rt.zoom * 0.78;
    const topC = isoToScreen(0, 0);
    const rightC = isoToScreen(GRID, 0);
    const leftC = isoToScreen(0, GRID);

    ctx.beginPath();
    ctx.moveTo(leftC.x, leftC.y);
    ctx.lineTo(topC.x, topC.y);
    ctx.lineTo(topC.x, topC.y - wh);
    ctx.lineTo(leftC.x, leftC.y - wh);
    ctx.closePath();
    const lw = ctx.createLinearGradient(leftC.x, topC.y - wh, leftC.x, leftC.y);
    lw.addColorStop(0, '#4f2c26');
    lw.addColorStop(1, '#361c1a');
    ctx.fillStyle = lw;
    ctx.fill();

    ctx.beginPath();
    ctx.moveTo(topC.x, topC.y);
    ctx.lineTo(rightC.x, rightC.y);
    ctx.lineTo(rightC.x, rightC.y - wh);
    ctx.lineTo(topC.x, topC.y - wh);
    ctx.closePath();
    const rw = ctx.createLinearGradient(topC.x, topC.y - wh, rightC.x, rightC.y);
    rw.addColorStop(0, '#62362a');
    rw.addColorStop(1, '#44231e');
    ctx.fillStyle = rw;
    ctx.fill();

    // Glowing lantern string dots along upper wall eaves
    for (let i = 1; i <= 7; i++) {
      const f = i / 8;
      const lx = leftC.x + (topC.x - leftC.x) * f;
      const ly = leftC.y + (topC.y - leftC.y) * f - wh * 0.72 + Math.sin(tSec * 2 + i) * 2;
      const rx = topC.x + (rightC.x - topC.x) * f;
      const ry = topC.y + (rightC.y - topC.y) * f - wh * 0.72 + Math.cos(tSec * 2 + i) * 2;
      ctx.fillStyle = i % 2 === 0 ? '#ff6b4a' : '#ffcf66';
      ctx.beginPath(); ctx.arc(lx, ly, 4.5 * rt.zoom, 0, Math.PI * 2); ctx.fill();
      ctx.beginPath(); ctx.arc(rx, ry, 4.5 * rt.zoom, 0, Math.PI * 2); ctx.fill();
    }

    // Cobblestone old-quarter street tiles
    for (let gy = 0; gy < GRID; gy++) {
      for (let gx = 0; gx < GRID; gx++) {
        const isMainLane = gx === 5 || gx === 6 || gy === 5;
        let fill = (gx + gy) % 2 === 0 ? '#5c4948' : '#524040';
        if (isMainLane) fill = (gx + gy) % 2 === 0 ? '#745a52' : '#685049';
        drawIsoTile(gx, gy, fill, 'rgba(30, 16, 20, 0.34)');
      }
    }

    const drawList = [];

    for (const it of MARKET_ITEMS) {
      drawList.push({
        depth: it.x + it.w + it.y + it.h - 0.8,
        draw: () => {
          const sp = getSprite(it.img);
          const anchor = isoToScreen(it.x + it.w * 0.5, it.y + it.h * 0.5);
          const isSel = rt.selectedType === it.kind && rt.selectedId === it.id;
          if (isSel) {
            ctx.save();
            ctx.beginPath();
            ctx.ellipse(anchor.x, anchor.y + 8 * rt.zoom, 62 * rt.zoom, 30 * rt.zoom, 0, 0, Math.PI * 2);
            ctx.strokeStyle = '#ffcf70';
            ctx.lineWidth = 2.5;
            ctx.stroke();
            ctx.restore();
          }
          if (sp.loaded) {
            const targetW = TILE_W * it.w * it.scale * rt.zoom;
            const ratio = sp.img.naturalHeight / Math.max(1, sp.img.naturalWidth);
            const targetH = targetW * ratio;
            ctx.drawImage(sp.img, anchor.x - targetW * 0.5, anchor.y - targetH + (it.oy + 28) * rt.zoom, targetW, targetH);
          }
          if (rt.showLabels) {
            drawLabel(anchor.x, anchor.y - 78 * rt.zoom, it.label, isSel);
          }
        }
      });
    }

    for (const n of rt.npcs) {
      drawList.push({
        depth: n.x + n.y + 0.15,
        draw: () => drawNpcActor(n, tSec)
      });
    }

    drawList.push({
      depth: rt.player.x + rt.player.y + 0.15,
      draw: () => drawPlayerActor(tSec)
    });

    drawList.sort((a, b) => a.depth - b.depth);
    for (const d of drawList) d.draw();
    if (getNpcLife()) getNpcLife().drawBubbles(ctx, rt.npcs, isoToScreen, rt.zoom, tSec * 1000);

    for (const sp of rt.sparkles) {
      const p = isoToScreen(sp.gx, sp.gy);
      const a = Math.max(0, 1 - sp.t / sp.dur);
      ctx.save();
      ctx.globalAlpha = a;
      ctx.fillStyle = sp.color;
      ctx.beginPath();
      ctx.arc(p.x, p.y - 38 * rt.zoom - sp.t * 28 * rt.zoom, sp.size * rt.zoom * a, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }

    for (const pop of rt.pops) {
      const p = isoToScreen(pop.gx, pop.gy);
      const a = Math.max(0, 1 - pop.t / pop.dur);
      ctx.save();
      ctx.globalAlpha = a;
      ctx.font = '700 ' + Math.round(13 * rt.zoom) + 'px system-ui, sans-serif';
      ctx.textAlign = 'center';
      ctx.fillStyle = '#1b0a0c';
      ctx.fillText(pop.text, p.x + 1, p.y - (74 + pop.t * 32) * rt.zoom + 1);
      ctx.fillStyle = pop.color;
      ctx.fillText(pop.text, p.x, p.y - (74 + pop.t * 32) * rt.zoom);
      ctx.restore();
    }
  }

  function drawLabel(x, y, text, active) {
    ctx.save();
    ctx.font = '600 11px system-ui, sans-serif';
    const pad = 8;
    const tw = ctx.measureText(text).width;
    const bw = tw + pad * 2;
    const bh = 20;
    ctx.fillStyle = active ? 'rgba(255, 198, 102, 0.95)' : 'rgba(34, 16, 20, 0.86)';
    ctx.strokeStyle = active ? '#ffe9b8' : 'rgba(255, 196, 118, 0.45)';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.roundRect(x - bw * 0.5, y - bh * 0.5, bw, bh, 999);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = active ? '#250e0a' : '#fff0db';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(text, x, y + 0.5);
    ctx.restore();
  }

  function drawNpcActor(n, tSec) {
    const p = isoToScreen(n.x, n.y);
    const isSel = rt.selectedType === 'npc' && rt.selectedId === n.id;

    if (window.HomeChibiRig && typeof window.HomeChibiRig.draw === 'function') {
      const aiVis = getNpcLife() ? getNpcLife().getVisual(n) : null;
      window.HomeChibiRig.draw(ctx, {
        actorId: 'nm_npc_' + n.id,
        npcSprite: n.id || n.portrait || 'cust1',
        x: p.x,
        y: p.y,
        zoom: rt.zoom,
        facingLeft: aiVis ? aiVis.facingLeft : (n.x > rt.player.x),
        state: aiVis ? aiVis.state : 'idle',
        prop: aiVis ? aiVis.prop : 'lantern',
        nowMs: tSec * 1000,
        expr: isSel ? 'happy' : (aiVis ? aiVis.expr : null),
        ambientTint: 'warm'
      });
      if (rt.showLabels || isSel) drawLabel(p.x, p.y - 104 * rt.zoom, n.name, isSel);
      return;
    }

    const bob = Math.sin(tSec * 2.2 + n.x) * 2 * rt.zoom;
    ctx.save();
    ctx.beginPath();
    ctx.ellipse(p.x, p.y + 4 * rt.zoom, 18 * rt.zoom, 9 * rt.zoom, 0, 0, Math.PI * 2);
    ctx.fillStyle = 'rgba(0,0,0,0.28)';
    ctx.fill();
    const r = 22 * rt.zoom;
    const cy = p.y - 34 * rt.zoom + bob;
    const sp = getSprite(n.portrait);
    ctx.beginPath();
    ctx.arc(p.x, cy, r, 0, Math.PI * 2);
    ctx.fillStyle = '#33191f';
    ctx.fill();
    if (sp.loaded) {
      ctx.save();
      ctx.beginPath();
      ctx.arc(p.x, cy, r - 2, 0, Math.PI * 2);
      ctx.clip();
      ctx.drawImage(sp.img, p.x - r, cy - r, r * 2, r * 2);
      ctx.restore();
    }
    ctx.beginPath();
    ctx.arc(p.x, cy, r, 0, Math.PI * 2);
    ctx.strokeStyle = isSel ? '#ffd27a' : 'rgba(255, 224, 174, 0.8)';
    ctx.lineWidth = isSel ? 3 : 2;
    ctx.stroke();
    if (rt.showLabels) drawLabel(p.x, cy - r - 12 * rt.zoom, n.name, isSel);
    ctx.restore();
  }

  function drawPlayerActor(tSec) {
    const p = isoToScreen(rt.player.x, rt.player.y);
    const moving = rt.player.path.length > 0;
    const sp = getSprite('Assets/Home/Characters/an_nhien_25d.webp' + V);

    if (window.HomeChibiRig && typeof window.HomeChibiRig.draw === 'function') {
      const poseState = moving ? (rt.player.path.length >= 4 ? 'run' : 'walk') : 'idle';
      window.HomeChibiRig.draw(ctx, {
        actorId: 'owner',
        npcSprite: null,
        x: p.x,
        y: p.y,
        zoom: rt.zoom,
        facingLeft: !!rt.player.facingLeft,
        state: poseState,
        prop: !moving ? 'lantern' : null,
        nowMs: tSec * 1000,
        headImg: sp && sp.loaded ? sp.img : null,
        ambientTint: 'warm'
      });
      if (rt.showLabels) drawLabel(p.x, p.y - 104 * rt.zoom, 'An Nhiên', true);
      return;
    }

    const bob = moving ? Math.abs(Math.sin(tSec * 10)) * 4 * rt.zoom : Math.sin(tSec * 2.4) * 1.5 * rt.zoom;
    ctx.save();
    ctx.beginPath();
    ctx.ellipse(p.x, p.y + 4 * rt.zoom, 18 * rt.zoom, 9 * rt.zoom, 0, 0, Math.PI * 2);
    ctx.fillStyle = 'rgba(0,0,0,0.3)';
    ctx.fill();
    if (sp.loaded) {
      const h = 84 * rt.zoom;
      const w = h * (sp.img.naturalWidth / Math.max(1, sp.img.naturalHeight));
      ctx.drawImage(sp.img, p.x - w * 0.5, p.y - h + 8 * rt.zoom - bob, w, h);
    }
    if (rt.showLabels) drawLabel(p.x, p.y - 84 * rt.zoom, 'An Nhiên', true);
    ctx.restore();
  }

  function step(now) {
    if (!opened) return;
    const dt = Math.min(0.05, (now - lastMs) / 1000 || 0.016);
    lastMs = now;

    if (rt.player.path.length) {
      const nxt = rt.player.path[0];
      const dx = nxt.x - rt.player.x;
      const dy = nxt.y - rt.player.y;
      if (Math.abs(dx - dy) > 0.02) rt.player.facingLeft = (dx - dy) < 0;
      const d = Math.hypot(dx, dy);
      const spd = 3.6;
      if (d <= spd * dt) {
        rt.player.x = nxt.x;
        rt.player.y = nxt.y;
        rt.player.path.shift();
        if (!rt.player.path.length && rt.player.targetAction) {
          const fn = rt.player.targetAction;
          rt.player.targetAction = null;
          fn();
        }
      } else {
        rt.player.x += (dx / d) * spd * dt;
        rt.player.y += (dy / d) * spd * dt;
      }
    }
    if (getNpcLife()) { const B = bridge(); const hr = (B && B.getClock) ? B.getClock().hour : 19; getNpcLife().step(rt.npcs, dt, now, rt.player, hr); }

    for (let i = rt.sparkles.length - 1; i >= 0; i--) {
      const sp = rt.sparkles[i];
      sp.t += dt;
      sp.gx += sp.vx * dt * 0.45;
      sp.gy += sp.vy * dt * 0.45;
      if (sp.t >= sp.dur) rt.sparkles.splice(i, 1);
    }

    for (let i = rt.pops.length - 1; i >= 0; i--) {
      rt.pops[i].t += dt;
      if (rt.pops[i].t >= rt.pops[i].dur) rt.pops.splice(i, 1);
    }

    drawScene(now / 1000);
    rafId = requestAnimationFrame(step);
  }

  function open() {
    if (window.Sound) { window.Sound.setScene('nightmarket'); window.Sound.play('door'); }
    window.LocationSafety.closeOthers('NightMarket25D');
    if(rt.resetInput)rt.resetInput();
    rt.player.x=5.2; rt.player.y=10.6; rt.player.path=[]; rt.player.targetAction=null; rt.pops && (rt.pops.length=0);
    ensureOverlay();
    MARKET_ITEMS.forEach(it => getSprite(it.img));
    getSprite('Assets/Home/Characters/an_nhien_25d.webp' + V);
    refreshNpcs();
    rt.player.x = 5.2;
    rt.player.y = 10.6;
    rt.player.path = [];
    rt.player.targetAction = null;
    rt.selectedType = 'fabric';
    rt.selectedId = 'fabric';
    rt.lastHaggleNote = '';
    overlayEl.hidden = false;
    opened = true;
    renderSidebar();
    lastMs = performance.now();
    cancelAnimationFrame(rafId);
    rafId = requestAnimationFrame(step);
  }

  function close(silent) {
    if (window.Sound) { window.Sound.setScene('shop'); window.Sound.play('close'); }
    if (!overlayEl) return;
    opened = false;
    if(rt.resetInput)rt.resetInput();
    rt.player.path=[]; rt.player.targetAction=null;
    cancelAnimationFrame(rafId);
    overlayEl.hidden = true;
    const B = bridge();
    if (!silent && B && B.render) B.render();
  }

  window.NightMarket25D = {
    open,
    close,
    isOpen: () => opened,
    refresh: () => { if (opened) { refreshNpcs(); renderSidebar(); } }
  };
})();
