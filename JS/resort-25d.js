/* === An Nhiên Boutique v7.2.0: Khu nghỉ dưỡng ven sông 2.5D === */
(function () {
  'use strict';

  const V = '?v=' + (window.APP_VERSION || '7.2.0');
  const GRID = 12;
  const TILE_W = 84;
  const TILE_H = 42;
  const WALL_H = 124;

  const RESORT_ITEMS = [
    { id: 'reception', label: 'Quầy Lễ tân Resort', kind: 'reception', x: 1, y: 0, w: 2, h: 2, img: 'Assets/Resort/resort_reception.webp' + V, scale: 0.96, oy: 8 },
    { id: 'pool', label: 'Hồ bơi vô cực & Ghế nắng', kind: 'pool', x: 8, y: 0, w: 2, h: 2, img: 'Assets/Resort/pool_lounger.webp' + V, scale: 0.96, oy: 10 },
    { id: 'gazebo', label: 'Vọng lâu Chụp ảnh ven sông', kind: 'gazebo', x: 1, y: 7, w: 2, h: 2, img: 'Assets/Resort/photo_gazebo.webp' + V, scale: 0.95, oy: 8 },
    { id: 'cabana', label: 'Quầy Cocktail Nhiệt đới', kind: 'cabana', x: 8, y: 7, w: 2, h: 2, img: 'Assets/Resort/tropical_cabana.webp' + V, scale: 0.95, oy: 8 }
  ];

  const NPC_SPOTS = [
    { x: 4.0, y: 3.2 },
    { x: 8.2, y: 3.6 },
    { x: 4.6, y: 8.2 },
    { x: 7.6, y: 10.0 }
  ];

  const RESORT_DRINKS = [
    { id: 'coconut', name: 'Dừa xiêm ướp lạnh', price: 40, energy: 22, mood: 14, desc: 'Giải nhiệt ven sông mát lành' },
    { id: 'mango_colada', name: 'Cocktail Dứa Xoài', price: 65, energy: 18, mood: 24, desc: 'Hương trái cây nhiệt đới sảng khoái' },
    { id: 'passion_mint', name: 'Mocktail Chanh dây Bạc hà', price: 55, energy: 20, mood: 19, desc: 'Thức uống signature của khu nghỉ dưỡng' }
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
  function getNpcLife() { if (!npcLife && window.CityNpcLife) npcLife = window.CityNpcLife.createController('resort', isBlocked, GRID); return npcLife; }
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
    selectedType: 'reception',
    selectedId: 'reception',
    dragging: false,
    dragStartX: 0,
    dragStartY: 0,
    dragMoved: false,
    pops: [],
    flashAlpha: 0,
    sparkles: []
  };

  function bridge() { return window.ResortBridge || null; }

  function isBlocked(gx, gy) {
    if (gx < 0 || gy < 0 || gx >= GRID || gy >= GRID) return true;
    for (const it of RESORT_ITEMS) {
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
    rt.pops.push({ gx, gy, text, color: color || '#8bf0e4', t: 0, dur: 1.7 });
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
        color: color || '#b9fff6',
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
    const sched = (window.CityNpcLife && window.CityNpcLife.prioritizeBySchedule) ? window.CityNpcLife.prioritizeBySchedule('resort', list, clk.hour, NPC_SPOTS.length) : list.slice(0, NPC_SPOTS.length);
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
    el.id = 'resort25dOverlay';
    el.className = 'cafe25d-overlay resort25d-theme';
    el.hidden = true;
    el.innerHTML =
      '<header class="c25-topbar">' +
        '<div class="c25-brand">' +
          '<span class="c25-badge">Khu nghỉ dưỡng 2.5D</span>' +
          '<strong>Khu nghỉ dưỡng Ven Sông</strong>' +
          '<span class="c25-pill c25-clock-pill" id="rs25Clock">Ngày 1 · 10:00</span>' +
          '<span class="c25-pill" id="rs25Cash">0đ</span>' +
        '</div>' +
        '<div class="c25-right">' +
          '<button type="button" class="c25-nav-btn" id="rs25GoRest">Nhà hàng</button>' +
          '<button type="button" class="c25-nav-btn" id="rs25GoMarket">Chợ đêm</button>' +
          '<button type="button" class="c25-nav-btn" id="rs25GoHome">Về nhà</button>' +
          '<button type="button" class="c25-nav-btn primary" id="rs25Close">Đóng</button>' +
        '</div>' +
      '</header>' +
      '<div class="c25-body">' +
        '<div class="c25-stage-wrap">' +
          '<canvas id="resort25dCanvas" class="c25-canvas" aria-label="Không gian Khu nghỉ dưỡng ven sông 2.5D"></canvas>' +
          '<div class="c25-hint">Chạm sàn gỗ để di chuyển · Chạm lễ tân, hồ bơi, vọng lâu chụp ảnh, quầy cocktail hoặc NPC</div>' +
          '<div class="c25-stage-tools">' +
            '<button type="button" id="rs25ZoomOut">-</button>' +
            '<button type="button" id="rs25ZoomReset">100%</button>' +
            '<button type="button" id="rs25ZoomIn">+</button>' +
            '<button type="button" id="rs25ToggleLabels" class="active">Nhãn</button>' +
          '</div>' +
        '</div>' +
        '<aside class="c25-side">' +
          '<section class="c25-card">' +
            '<h3 class="c25-card-title">Trạng thái nghỉ dưỡng</h3>' +
            '<div class="c25-stats" id="rs25Stats"></div>' +
          '</section>' +
          '<section class="c25-card" id="rs25ContextCard"></section>' +
          '<section class="c25-card">' +
            '<h3 class="c25-card-title">Người quen đang nghỉ dưỡng</h3>' +
            '<div class="c25-guest-list" id="rs25NpcList"></div>' +
          '</section>' +
        '</aside>' +
      '</div>';
    document.body.appendChild(el);
    overlayEl = el;
    canvas = el.querySelector('#resort25dCanvas');
    ctx = canvas.getContext('2d');

    el.querySelector('#rs25Close').onclick = () => close(false);
    el.querySelector('#rs25GoHome').onclick = () => { close(true); if (window.Home25D && window.Home25D.open) window.Home25D.open(); };
    el.querySelector('#rs25GoRest').onclick = () => { close(true); if (window.Restaurant25D && window.Restaurant25D.open) window.Restaurant25D.open(); };
    el.querySelector('#rs25GoMarket').onclick = () => { close(true); if (window.NightMarket25D && window.NightMarket25D.open) window.NightMarket25D.open(); };
    el.querySelector('#rs25ZoomIn').onclick = () => { rt.zoom = Math.min(1.6, +(rt.zoom + 0.15).toFixed(2)); };
    el.querySelector('#rs25ZoomOut').onclick = () => { rt.zoom = Math.max(0.65, +(rt.zoom - 0.15).toFixed(2)); };
    el.querySelector('#rs25ZoomReset').onclick = () => { rt.zoom = 0.82; rt.panX = 0; rt.panY = 0; };
    el.querySelector('#rs25ToggleLabels').onclick = (e) => {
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
        if (window.HomeChibiRig && window.HomeChibiRig.triggerBounce) window.HomeChibiRig.triggerBounce('resort_npc_' + n.id, (n.rel || 0) >= 50 ? 'love' : 'happy', 2.0);
        if (getNpcLife()) getNpcLife().pauseNpc(n.id, 8, n.x > rt.player.x);
        walkTo(n.x, n.y + 0.8);
        renderSidebar();
        return;
      }
    }

    for (const it of RESORT_ITEMS) {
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
    overlayEl.querySelector('#rs25Clock').textContent = 'Ngày ' + clk.day + ' · ' + clk.label;
    overlayEl.querySelector('#rs25Cash').textContent = B.fmt(B.getCash());
    const checkedIn = B.hasCheckedInToday();
    overlayEl.querySelector('#rs25Stats').innerHTML =
      '<div class="c25-stat"><span>Năng lượng</span><strong>' + Math.round(L.energy) + '/100</strong></div>' +
      '<div class="c25-stat"><span>Tâm trạng</span><strong>' + Math.round(L.mood) + '/100</strong></div>' +
      '<div class="c25-stat"><span>Phòng VIP</span><strong>' + (checkedIn ? 'Đã nhận phòng' : 'Chưa nhận') + '</strong></div>' +
      '<div class="c25-stat"><span>Chụp ảnh</span><strong>' + (B.hasPhotographedToday() ? 'Đã check-in' : 'Sẵn sàng') + '</strong></div>';
  }

  function renderSidebar() {
    const B = bridge();
    if (!B || !overlayEl) return;
    renderTopAndStats();

    const card = overlayEl.querySelector('#rs25ContextCard');
    if (rt.selectedType === 'reception') {
      const done = B.hasCheckedInToday();
      card.innerHTML =
        '<h3 class="c25-card-title">Quầy Lễ tân Resort</h3>' +
        '<p class="c25-note">Nhận phòng nghỉ dưỡng ven sông VIP để hồi phục sâu năng lượng, tâm trạng, tăng Danh tiếng và miễn phí vé hồ bơi vô cực cả ngày.</p>' +
        '<div class="c25-btn-row">' +
          '<button type="button" class="c25-act-btn primary" id="rs25CheckInBtn" ' + (done ? 'disabled' : '') + '>' +
            (done ? 'Đã nhận phòng VIP hôm nay' : 'Nhận phòng nghỉ dưỡng VIP (' + B.fmt(300) + ' · +70 NL, +45 TT, +3 DT)') +
          '</button>' +
        '</div>';
      const btn = card.querySelector('#rs25CheckInBtn');
      if (btn) btn.onclick = () => {
        walkTo(2.0, 2.6, () => {
          const res = B.checkInResort();
          if (res && res.ok) {
            spawnSparkles(2.0, 1.0, '#7ff3e6', 18);
            addPop(2.0, 1.0, '+70 NL · +45 TT · +3 DT', '#8cf7ea');
            renderSidebar();
          }
        });
      };
    } else if (rt.selectedType === 'pool') {
      const done = B.hasSwamToday();
      const vip = B.hasCheckedInToday();
      const cost = vip ? 0 : 80;
      card.innerHTML =
        '<h3 class="c25-card-title">Hồ bơi vô cực & Ghế nắng</h3>' +
        '<p class="c25-note">Thả mình trong làn nước xanh ngọc ven sông và tắm nắng thư giãn.' + (vip ? ' Bạn đã nhận phòng VIP nên được miễn phí vé hồ bơi.' : '') + '</p>' +
        '<div class="c25-btn-row">' +
          '<button type="button" class="c25-act-btn primary" id="rs25SwimBtn" ' + (done ? 'disabled' : '') + '>' +
            (done ? 'Đã bơi thư giãn hôm nay' : 'Bơi lội & Thư giãn (' + (cost ? B.fmt(cost) : 'Miễn phí VIP') + ' · +35 NL, +24 TT · 45 phút)') +
          '</button>' +
        '</div>';
      const btn = card.querySelector('#rs25SwimBtn');
      if (btn) btn.onclick = () => {
        walkTo(8.8, 2.8, () => {
          const res = B.swimPool();
          if (res && res.ok) {
            spawnSparkles(9.0, 1.0, '#72e8ff', 20);
            addPop(9.0, 1.0, '+35 NL · +24 TT', '#85ecff');
            renderSidebar();
          }
        });
      };
    } else if (rt.selectedType === 'gazebo') {
      const done = B.hasPhotographedToday();
      card.innerHTML =
        '<h3 class="c25-card-title">Vọng lâu Chụp ảnh ven sông</h3>' +
        '<p class="c25-note">Lưu giữ bộ ảnh check-in nghỉ dưỡng giữa khung cảnh sông nước và hoa giấy để lan tỏa hình ảnh thương hiệu.</p>' +
        '<div class="c25-btn-row">' +
          '<button type="button" class="c25-act-btn primary" id="rs25PhotoBtn" ' + (done ? 'disabled' : '') + '>' +
            (done ? 'Đã chụp ảnh check-in hôm nay' : 'Chụp ảnh check-in nghỉ dưỡng (' + B.fmt(25) + ' · +2 DT, +15 XP, +14 TT)') +
          '</button>' +
        '</div>';
      const btn = card.querySelector('#rs25PhotoBtn');
      if (btn) btn.onclick = () => {
        walkTo(2.2, 9.4, () => {
          const res = B.takeResortPhoto();
          if (res && res.ok) {
            rt.flashAlpha = 0.88;
            spawnSparkles(2.0, 8.0, '#fff4b8', 22);
            addPop(2.0, 8.0, 'Tách! +2 DT · +15 XP', '#ffe88e');
            renderSidebar();
          }
        });
      };
    } else if (rt.selectedType === 'cabana') {
      card.innerHTML =
        '<h3 class="c25-card-title">Quầy Cocktail Nhiệt đới</h3>' +
        '<p class="c25-note">Chọn một ly đồ uống mát lạnh thưởng thức bên bờ sông.</p>' +
        '<div class="c25-menu-list">' +
          RESORT_DRINKS.map(d =>
            '<button type="button" class="c25-menu-item" data-drink="' + d.id + '">' +
              '<div><strong>' + d.name + '</strong><small>' + d.desc + ' · +' + d.energy + ' NL, +' + d.mood + ' TT</small></div>' +
              '<span>' + B.fmt(d.price) + '</span>' +
            '</button>'
          ).join('') +
        '</div>';
      card.querySelectorAll('[data-drink]').forEach(btn => {
        btn.onclick = () => {
          const item = RESORT_DRINKS.find(x => x.id === btn.dataset.drink);
          if (!item) return;
          walkTo(8.8, 9.4, () => {
            const res = B.orderDrink(item);
            if (res && res.ok) {
              spawnSparkles(9.0, 8.0, '#ffd485', 14);
              addPop(9.0, 8.0, item.name + ' · +' + item.mood + ' TT', '#ffe29c');
              renderSidebar();
            }
          });
        };
      });
    } else if (rt.selectedType === 'npc') {
      const npc = rt.npcs.find(n => n.id === rt.selectedId);
      if (npc) {
        const chatted = B.hasChattedAtResortToday(npc.id);
        card.innerHTML =
          '<h3 class="c25-card-title">' + npc.name + ' · ' + npc.role + '</h3>' +
          '<div class="c25-npc-head">' +
            '<img src="' + npc.portrait + '" alt="' + npc.name + '" class="c25-npc-ava">' +
            '<div><div>Thân thiết: <strong>' + npc.rel + '/100</strong></div><small>' + npc.stageLabel + '</small></div>' +
          '</div>' +
          '<div class="c25-btn-row">' +
            '<button type="button" class="c25-act-btn primary" id="rs25ChatBtn" ' + (chatted ? 'disabled' : '') + '>' +
              (chatted ? 'Đã trò chuyện bên hồ bơi hôm nay' : 'Thư giãn trò chuyện bên hồ bơi (+8 thân thiết, +10 TT)') +
            '</button>' +
            '<button type="button" class="c25-act-btn" id="rs25ProfileBtn">Hồ sơ</button>' +
            '<button type="button" class="c25-act-btn" id="rs25GiftBtn">Tặng quà</button>' +
            (npc.canDate ? '<button type="button" class="c25-act-btn" id="rs25DateBtn">Hẹn hò</button>' : '') +
          '</div>';
        const cb = card.querySelector('#rs25ChatBtn');
        if (cb) cb.onclick = () => {
          walkTo(npc.x, npc.y + 0.8, () => {
            const res = B.chatWithNpc(npc.id);
            if (res && res.ok) {
              addPop(npc.x, npc.y, '+8 thân thiết · +10 TT', '#8cf7ea');
              refreshNpcs();
              renderSidebar();
            }
          });
        };
        card.querySelector('#rs25ProfileBtn').onclick = () => B.openProfile(npc.id);
        card.querySelector('#rs25GiftBtn').onclick = () => B.openGift(npc.id);
        const db = card.querySelector('#rs25DateBtn');
        if (db) db.onclick = () => B.openDate(npc.id);
      }
    }

    const listEl = overlayEl.querySelector('#rs25NpcList');
    if (!rt.npcs.length) {
      listEl.innerHTML = '<div class="c25-note">Hiện chưa có người quen nào đang nghỉ dưỡng trong khung giờ này.</div>';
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

    // Sunlit riverside turquoise sky & water gradient backdrop
    const bg = ctx.createLinearGradient(0, 0, 0, ch);
    bg.addColorStop(0, '#0f2d38');
    bg.addColorStop(0.55, '#154652');
    bg.addColorStop(1, '#0b222a');
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, cw, ch);

    // Gentle riverside water shimmer outside the deck
    ctx.save();
    for (let i = 0; i < 6; i++) {
      const y = ch * (0.14 + i * 0.14) + Math.sin(tSec * 1.1 + i) * 4;
      ctx.strokeStyle = 'rgba(130, 232, 238, 0.08)';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.bezierCurveTo(cw * 0.3, y - 8, cw * 0.7, y + 8, cw, y);
      ctx.stroke();
    }
    ctx.restore();

    // Resort riverside backdrop balustrade walls
    const wh = WALL_H * rt.zoom * 0.72;
    const topC = isoToScreen(0, 0);
    const rightC = isoToScreen(GRID, 0);
    const leftC = isoToScreen(0, GRID);

    // Left scenic river terrace wall
    ctx.beginPath();
    ctx.moveTo(leftC.x, leftC.y);
    ctx.lineTo(topC.x, topC.y);
    ctx.lineTo(topC.x, topC.y - wh);
    ctx.lineTo(leftC.x, leftC.y - wh);
    ctx.closePath();
    const lw = ctx.createLinearGradient(leftC.x, topC.y - wh, leftC.x, leftC.y);
    lw.addColorStop(0, '#2a6f7c');
    lw.addColorStop(1, '#1d525c');
    ctx.fillStyle = lw;
    ctx.fill();

    // Right sunlit timber terrace wall
    ctx.beginPath();
    ctx.moveTo(topC.x, topC.y);
    ctx.lineTo(rightC.x, rightC.y);
    ctx.lineTo(rightC.x, rightC.y - wh);
    ctx.lineTo(topC.x, topC.y - wh);
    ctx.closePath();
    const rw = ctx.createLinearGradient(topC.x, topC.y - wh, rightC.x, rightC.y);
    rw.addColorStop(0, '#36848f');
    rw.addColorStop(1, '#235e69');
    ctx.fillStyle = rw;
    ctx.fill();

    // Warm wooden teak resort deck + turquoise poolside stone tiles
    for (let gy = 0; gy < GRID; gy++) {
      for (let gx = 0; gx < GRID; gx++) {
        const isPoolZone = gx >= 7 && gy <= 4;
        const isWalkway = gx === 5 || gx === 6 || gy === 5;
        let fill = (gx + gy) % 2 === 0 ? '#c8a477' : '#be9869';
        if (isPoolZone) fill = (gx + gy) % 2 === 0 ? '#8ad6dc' : '#7acbd3';
        else if (isWalkway) fill = (gx + gy) % 2 === 0 ? '#d8bc93' : '#cfb186';
        drawIsoTile(gx, gy, fill, 'rgba(32, 66, 72, 0.22)');
      }
    }

    // Depth-sorted draw list
    const drawList = [];

    for (const it of RESORT_ITEMS) {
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
            ctx.strokeStyle = '#8ef5e8';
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

    // Sparkles (check-in / pool / camera flash)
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

    // Floating feedback pops
    for (const pop of rt.pops) {
      const p = isoToScreen(pop.gx, pop.gy);
      const a = Math.max(0, 1 - pop.t / pop.dur);
      ctx.save();
      ctx.globalAlpha = a;
      ctx.font = '700 ' + Math.round(13 * rt.zoom) + 'px system-ui, sans-serif';
      ctx.textAlign = 'center';
      ctx.fillStyle = '#071b20';
      ctx.fillText(pop.text, p.x + 1, p.y - (74 + pop.t * 32) * rt.zoom + 1);
      ctx.fillStyle = pop.color;
      ctx.fillText(pop.text, p.x, p.y - (74 + pop.t * 32) * rt.zoom);
      ctx.restore();
    }

    // Camera flash effect for gazebo photo check-in
    if (rt.flashAlpha > 0.01) {
      ctx.save();
      ctx.fillStyle = 'rgba(255, 252, 238, ' + rt.flashAlpha.toFixed(3) + ')';
      ctx.fillRect(0, 0, cw, ch);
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
    ctx.fillStyle = active ? 'rgba(126, 232, 218, 0.94)' : 'rgba(12, 34, 42, 0.84)';
    ctx.strokeStyle = active ? '#c6fff6' : 'rgba(130, 224, 216, 0.45)';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.roundRect(x - bw * 0.5, y - bh * 0.5, bw, bh, 999);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = active ? '#072226' : '#e6fbf8';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(text, x, y + 0.5);
    ctx.restore();
  }

  function drawPoolRipples(px, py, tSec, z) {
    ctx.save();
    for (let ri = 0; ri < 2; ri++) {
      const ph = (tSec * 0.75 + ri * 0.5) % 1;
      const alpha = (1 - ph) * 0.55;
      const rx = (12 + ph * 18) * z;
      const ry = (5 + ph * 8) * z;
      ctx.strokeStyle = 'rgba(186, 248, 255, ' + alpha.toFixed(2) + ')';
      ctx.lineWidth = Math.max(1, 1.5 * z);
      ctx.beginPath();
      ctx.ellipse(px, py + 2 * z, rx, ry, 0, 0, Math.PI * 2);
      ctx.stroke();
    }
    ctx.restore();
  }

  function drawNpcActor(n, tSec) {
    const p = isoToScreen(n.x, n.y);
    const isSel = rt.selectedType === 'npc' && rt.selectedId === n.id;

    if (window.HomeChibiRig && typeof window.HomeChibiRig.draw === 'function') {
      const aiVis = getNpcLife() ? getNpcLife().getVisual(n) : null;
      if (n.x >= 6.8 && n.y <= 3.4) drawPoolRipples(p.x, p.y, tSec, rt.zoom);
      window.HomeChibiRig.draw(ctx, {
        actorId: 'resort_npc_' + n.id,
        npcSprite: n.id || n.portrait || 'cust1',
        x: p.x,
        y: p.y,
        zoom: rt.zoom,
        facingLeft: aiVis ? aiVis.facingLeft : (n.x > rt.player.x),
        state: aiVis ? aiVis.state : 'idle',
        prop: aiVis ? aiVis.prop : 'drink',
        nowMs: tSec * 1000,
        expr: isSel ? 'happy' : (aiVis ? aiVis.expr : null),
        ambientTint: 'cool'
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
    ctx.fillStyle = '#143842';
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
    ctx.strokeStyle = isSel ? '#8cf7ea' : 'rgba(196, 248, 242, 0.8)';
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
      if (rt.player.x >= 6.8 && rt.player.y <= 3.4) drawPoolRipples(p.x, p.y, tSec, rt.zoom);
      window.HomeChibiRig.draw(ctx, {
        actorId: 'owner',
        npcSprite: null,
        x: p.x,
        y: p.y,
        zoom: rt.zoom,
        facingLeft: !!rt.player.facingLeft,
        state: poseState,
        prop: !moving ? 'drink' : null,
        nowMs: tSec * 1000,
        headImg: sp && sp.loaded ? sp.img : null,
        ambientTint: 'cool'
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
    if (getNpcLife()) { const B = bridge(); const hr = (B && B.getClock) ? B.getClock().hour : 15; getNpcLife().step(rt.npcs, dt, now, rt.player, hr); }

    if (rt.flashAlpha > 0) {
      rt.flashAlpha = Math.max(0, rt.flashAlpha - dt * 2.4);
    }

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
    if (window.Sound) { window.Sound.setScene('resort'); window.Sound.play('door'); }
    window.LocationSafety.closeOthers('Resort25D');
    if(rt.resetInput)rt.resetInput();
    rt.player.x=5.2; rt.player.y=10.6; rt.player.path=[]; rt.player.targetAction=null; rt.pops && (rt.pops.length=0);
    ensureOverlay();
    RESORT_ITEMS.forEach(it => getSprite(it.img));
    getSprite('Assets/Home/Characters/an_nhien_25d.webp' + V);
    refreshNpcs();
    rt.player.x = 5.2;
    rt.player.y = 10.6;
    rt.player.path = [];
    rt.player.targetAction = null;
    rt.selectedType = 'reception';
    rt.selectedId = 'reception';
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

  window.Resort25D = {
    open,
    close,
    isOpen: () => opened,
    refresh: () => { if (opened) { refreshNpcs(); renderSidebar(); } }
  };
})();
