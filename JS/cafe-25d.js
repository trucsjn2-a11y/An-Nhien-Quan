/* === An Nhiên Boutique v6.9.0: Quán cà phê 2.5D (Bảo Ngọc Cafe) === */
(function () {
  'use strict';

  const V = '?v=' + (window.APP_VERSION || '6.9.0');
  const GRID = 12;
  const TILE_W = 84;
  const TILE_H = 42;
  const WALL_H = 128;

  const CAFE_MENU = [
    { id: 'iced_coffee', name: 'Cà phê sữa đá', cost: 35, energy: 15, mood: 6, mins: 15, desc: 'Thơm béo tỉnh táo tức thì' },
    { id: 'matcha_latte', name: 'Matcha Latte kem mặn', cost: 45, energy: 18, mood: 10, mins: 20, desc: 'Vị trà xanh dịu nhẹ, thư thái' },
    { id: 'croissant', name: 'Bánh Croissant bơ & Cacao', cost: 55, energy: 22, mood: 12, mins: 25, desc: 'Nóng giòn thơm bơ, hồi sức nhanh' },
    { id: 'chamomile', name: 'Trà hoa cúc mật ong', cost: 40, energy: 12, mood: 14, mins: 15, desc: 'Êm dịu tinh thần, tăng cảm hứng' }
  ];

  const CAFE_ITEMS = [
    { id: 'counter', label: 'Quầy pha chế', kind: 'counter', x: 1, y: 0, w: 3, h: 2, img: 'Assets/Cafe/counter.webp' + V, scale: 1.55, oy: 12 },
    { id: 'shelf', label: 'Kệ tạp chí & hạt rang', kind: 'shelf', x: 6, y: 0, w: 1, h: 1, img: 'Assets/Cafe/bookshelf.webp' + V, scale: 1.48, oy: 8 },
    { id: 'plant1', label: 'Góc cây & đèn vàng', kind: 'decor', x: 10, y: 0, w: 1, h: 1, img: 'Assets/Cafe/plant_lamp.webp' + V, scale: 1.32, oy: 6 },
    { id: 'plant2', label: 'Chậu cây xanh', kind: 'decor', x: 0, y: 10, w: 1, h: 1, img: 'Assets/Cafe/plant_lamp.webp' + V, scale: 1.22, oy: 6 },
    { id: 'table1', label: 'Bàn cửa sổ', kind: 'table', x: 1, y: 6, w: 2, h: 2, img: 'Assets/Cafe/table_set.webp' + V, scale: 1.32, oy: 10 },
    { id: 'table2', label: 'Bàn trung tâm', kind: 'table', x: 5, y: 5, w: 2, h: 2, img: 'Assets/Cafe/table_set.webp' + V, scale: 1.32, oy: 10 },
    { id: 'table3', label: 'Bàn góc yên tĩnh', kind: 'table', x: 8, y: 8, w: 2, h: 2, img: 'Assets/Cafe/table_set.webp' + V, scale: 1.28, oy: 10 }
  ];

  const NPC_SPOTS = [
    { x: 3.4, y: 3.0 },
    { x: 1.6, y: 9.0 },
    { x: 7.8, y: 5.8 },
    { x: 6.4, y: 9.4 }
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
  function getNpcLife() { if (!npcLife && window.CityNpcLife) npcLife = window.CityNpcLife.createController('cafe', isBlocked, GRID); return npcLife; }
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
    player: { x: 5.0, y: 10.6, path: [], targetAction: null },
    npcs: [],
    selectedType: 'counter', // 'counter' | 'table' | 'shelf' | 'npc'
    selectedId: 'counter',
    dragging: false,
    dragStartX: 0,
    dragStartY: 0,
    dragMoved: false,
    pops: []
  };

  function bridge() {
    return window.CafeBridge || null;
  }

  function isBlocked(gx, gy) {
    if (gx < 0 || gy < 0 || gx >= GRID || gy >= GRID) return true;
    for (const it of CAFE_ITEMS) {
      if (gx >= it.x && gx < it.x + it.w && gy >= it.y && gy < it.y + it.h) return true;
    }
    return false;
  }

  function findPath(sx, sy, tx, ty) {
    return window.LocationSafety.path(sx,sy,tx,ty,isBlocked,GRID) || [];
  }

  function gridToScreen(gx, gy) {
    const w = canvas ? canvas.clientWidth : 900;
    const h = canvas ? canvas.clientHeight : 650;
    const ox = w * 0.5 + rt.panX;
    const oy = h * 0.5 - (GRID * TILE_H * rt.zoom) * 0.42 + 48 + rt.panY;
    return {
      x: ox + (gx - gy) * (TILE_W * 0.5) * rt.zoom,
      y: oy + (gx + gy) * (TILE_H * 0.5) * rt.zoom
    };
  }

  function screenToGrid(sx, sy) {
    const w = canvas ? canvas.clientWidth : 900;
    const h = canvas ? canvas.clientHeight : 650;
    const ox = w * 0.5 + rt.panX;
    const oy = h * 0.5 - (GRID * TILE_H * rt.zoom) * 0.42 + 48 + rt.panY;
    const dx = (sx - ox) / ((TILE_W * 0.5) * rt.zoom);
    const dy = (sy - oy) / ((TILE_H * 0.5) * rt.zoom);
    return { x: (dx + dy) * 0.5, y: (dy - dx) * 0.5 };
  }

  function addPop(text, color) {
    const p = gridToScreen(rt.player.x, rt.player.y);
    rt.pops.push({ text, color: color || '#f6d186', x: p.x, y: p.y - 78 * rt.zoom, born: performance.now() });
  }

  function refreshCafeNpcs() {
    const B = bridge();
    if (!B || !B.getCafeNpcs) { rt.npcs = []; return; }
    const rawList = B.getCafeNpcs();
    const clk = B.getClock ? B.getClock() : { hour: 9 };
    const list = (window.CityNpcLife && window.CityNpcLife.prioritizeBySchedule) ? window.CityNpcLife.prioritizeBySchedule('cafe', rawList, clk.hour, NPC_SPOTS.length) : rawList.slice(0, NPC_SPOTS.length);
    rt.npcs = list.map((npc, idx) => ({
      npc,
      pos: { x: NPC_SPOTS[idx].x, y: NPC_SPOTS[idx].y },
      isOwner: npc.id === 'bao_ngoc'
    }));
    if (getNpcLife()) getNpcLife().sync(rt.npcs);
    rt.npcs.forEach(entry => {
      if (entry.npc.portrait) getSprite(entry.npc.portrait + V);
    });
  }

  function walkToAndSelect(gx, gy, type, id) {
    rt.selectedType = type;
    rt.selectedId = id;
    rt.player.path = findPath(rt.player.x, rt.player.y, gx, gy);
    renderSidePanel();
  }

  function updateTopBar() {
    const B = bridge();
    if (!B || !overlayEl) return;
    const clk = B.getClock ? B.getClock() : { day: 1, label: '09:00 · Sáng' };
    const life = B.getLife ? B.getLife() : { energy: 85, mood: 80 };
    const clkEl = overlayEl.querySelector('#c25ClockText');
    const cashEl = overlayEl.querySelector('#c25CashVal');
    const enEl = overlayEl.querySelector('#c25EnergyVal');
    if (clkEl) clkEl.textContent = clk.label;
    if (cashEl) cashEl.textContent = B.fmt ? B.fmt(B.getCash()) : '0đ';
    if (enEl) enEl.textContent = Math.round(life.energy || 0) + '%';
  }

  function renderSidePanel() {
    const B = bridge();
    const panel = overlayEl && overlayEl.querySelector('#c25Side');
    if (!panel || !B) return;

    let mainCardHtml = '';
    if (rt.selectedType === 'npc') {
      const entry = rt.npcs.find(n => n.npc.id === rt.selectedId) || rt.npcs[0];
      if (entry) {
        const npc = entry.npc;
        const realImg = (npc.portraitReal || npc.portrait) + V;
        const satToday = B.hasSatWithNpcToday && B.hasSatWithNpcToday(npc.id);
        const quote = entry.isOwner
          ? 'Chào An Nhiên! Hôm nay quán mới rang mẻ hạt mới thơm lắm, cứ chọn bàn thoải mái nhé.'
          : (npc.isSpouse
            ? 'Gặp em ở quán cà phê cũng thấy vui hẳn ra. Ngồi chung bàn nghỉ chút với anh nhé!'
            : 'Trùng hợp quá, gặp bạn ở quán cà phê! Ngồi xuống làm một ly trò chuyện chút không?');
        mainCardHtml =
          '<div class="c25-card">' +
            '<div class="c25-card-head"><h3>' + (entry.isOwner ? 'Chủ quán cà phê' : 'Khách đang ngồi quán') + '</h3><small>' + (npc.stageLabel || 'Quen biết') + '</small></div>' +
            '<div class="c25-npc-hero">' +
              '<div class="c25-npc-photo"><img src="' + realImg + '" alt="' + npc.name + '"></div>' +
              '<div class="c25-npc-meta"><h4>' + npc.name + '</h4><small>' + npc.job + '</small><small>Thân thiết: ' + (npc.rel || 0) + '/100</small></div>' +
            '</div>' +
            '<div class="c25-quote">"' + quote + '"</div>' +
            '<div class="c25-act-grid">' +
              '<button type="button" class="c25-act-btn primary full" id="c25SitNpcBtn" ' + (satToday ? 'disabled' : '') + '>' + (satToday ? 'Đã ngồi uống cà phê chung hôm nay' : 'Rủ ngồi chung bàn (+6 thân thiết, +8 TT · 20p)') + '</button>' +
              '<button type="button" class="c25-act-btn" id="c25GiftNpcBtn">Tặng quà</button>' +
              '<button type="button" class="c25-act-btn" id="c25ProfileNpcBtn">Xem hồ sơ</button>' +
              (npc.canDate ? '<button type="button" class="c25-act-btn primary full" id="c25DateNpcBtn">Rủ đi hẹn hò</button>' : '') +
            '</div>' +
          '</div>';
      }
    } else if (rt.selectedType === 'table') {
      const it = CAFE_ITEMS.find(x => x.id === rt.selectedId) || CAFE_ITEMS[4];
      const rested = B.hasRestedAtCafeToday && B.hasRestedAtCafeToday();
      mainCardHtml =
        '<div class="c25-card">' +
          '<div class="c25-card-head"><h3>' + it.label + '</h3><small>Không gian thư giãn</small></div>' +
          '<div class="c25-quote">Ánh nắng nhẹ hắt qua khung cửa sổ, tiếng nhạc acoustic dịu êm rất hợp để nghỉ ngơi giữa ngày.</div>' +
          '<button type="button" class="c25-act-btn primary full" id="c25SitTableBtn" ' + (rested ? 'disabled' : '') + '>' + (rested ? 'Đã ngồi nghỉ tại quán hôm nay' : 'Ngồi nghỉ tại bàn (+8 NL, +6 TT · Miễn phí · 15p)') + '</button>' +
        '</div>';
    } else if (rt.selectedType === 'shelf') {
      const peeked = B.hasTrendPeekedToday && B.hasTrendPeekedToday();
      const tr = B.getTomorrowTrend ? B.getTomorrowTrend() : null;
      mainCardHtml =
        '<div class="c25-card">' +
          '<div class="c25-card-head"><h3>Kệ tạp chí thời trang</h3><small>Bắt nhịp xu hướng</small></div>' +
          (peeked && tr
            ? '<div class="c25-quote">Tin thời trang ngày mai: Khách sẽ chuộng phong cách <b>' + (tr.name || (tr.styles && tr.styles.join(', ')) || 'Cơ bản') + '</b>' + (tr.bonus ? ' (+' + Math.round(tr.bonus * 100) + '%)' : '') + '!</div>'
            : '<div class="c25-quote">Kệ gỗ trưng bày nhiều ấn phẩm tạp chí thời trang mới nhất và túi hạt cà phê rang mộc.</div>') +
          '<button type="button" class="c25-act-btn primary full" id="c25ReadMagBtn" ' + (peeked ? 'disabled' : '') + '>' + (peeked ? 'Đã đọc tạp chí hôm nay' : 'Đọc tạp chí & xem xu hướng ngày mai (+10 XP · 15p)') + '</button>' +
        '</div>';
    } else {
      mainCardHtml =
        '<div class="c25-card">' +
          '<div class="c25-card-head"><h3>Thực đơn Quán cà phê</h3><small>Gọi món tại quầy</small></div>' +
          '<div class="c25-menu-list">' +
            CAFE_MENU.map(m =>
              '<button type="button" class="c25-menu-item" data-cmenu="' + m.id + '">' +
                '<div><b>' + m.name + '</b><small>+' + m.energy + ' NL · +' + m.mood + ' TT · ' + m.mins + ' phút</small></div>' +
                '<span class="c25-menu-price">' + (B.fmt ? B.fmt(m.cost) : m.cost + 'k') + '</span>' +
              '</button>'
            ).join('') +
          '</div>' +
        '</div>';
    }

    const npcsListHtml =
      '<div class="c25-card">' +
        '<div class="c25-card-head"><h3>Đang có mặt trong quán</h3><small>' + rt.npcs.length + ' người</small></div>' +
        '<div class="c25-guest-list">' +
          rt.npcs.map(e => {
            const img = (e.npc.portraitReal || e.npc.portrait) + V;
            const act = rt.selectedType === 'npc' && rt.selectedId === e.npc.id;
            return '<button type="button" class="c25-guest-chip' + (act ? ' active' : '') + '" data-cnpc="' + e.npc.id + '">' +
              '<img src="' + img + '" alt="' + e.npc.name + '">' +
              '<div><b>' + e.npc.name + (e.isOwner ? ' · Chủ quán' : '') + '</b><small>' + e.npc.job + ' · ' + (e.npc.rel || 0) + '/100</small></div>' +
            '</button>';
          }).join('') +
        '</div>' +
      '</div>';

    const quickSpotsHtml =
      '<div class="c25-card">' +
        '<div class="c25-card-head"><h3>Di chuyển nhanh trong quán</h3></div>' +
        '<div class="c25-act-grid">' +
          '<button type="button" class="c25-act-btn" data-cspot="counter">Quầy pha chế</button>' +
          '<button type="button" class="c25-act-btn" data-cspot="table1">Bàn cửa sổ</button>' +
          '<button type="button" class="c25-act-btn" data-cspot="table2">Bàn trung tâm</button>' +
          '<button type="button" class="c25-act-btn" data-cspot="shelf">Kệ tạp chí</button>' +
        '</div>' +
      '</div>';

    panel.innerHTML = mainCardHtml + npcsListHtml + quickSpotsHtml;

    panel.querySelectorAll('[data-cmenu]').forEach(btn => {
      btn.onclick = () => {
        const item = CAFE_MENU.find(x => x.id === btn.dataset.cmenu);
        if (!item) return;
        const res = B.orderCafeItem(item);
        if (res && res.ok) {
          addPop('+' + item.energy + ' NL  +' + item.mood + ' TT', '#7ee0a8');
          updateTopBar();
          renderSidePanel();
        }
      };
    });

    panel.querySelectorAll('[data-cnpc]').forEach(btn => {
      btn.onclick = () => {
        const entry = rt.npcs.find(x => x.npc.id === btn.dataset.cnpc);
        if (!entry) return;
        walkToAndSelect(entry.pos.x, entry.pos.y + 1, 'npc', entry.npc.id);
      };
    });

    panel.querySelectorAll('[data-cspot]').forEach(btn => {
      btn.onclick = () => {
        const it = CAFE_ITEMS.find(x => x.id === btn.dataset.cspot);
        if (!it) return;
        walkToAndSelect(it.x, it.y + it.h, it.kind, it.id);
      };
    });

    const sitNpc = panel.querySelector('#c25SitNpcBtn');
    if (sitNpc) sitNpc.onclick = () => {
      const res = B.sitWithNpcInCafe(rt.selectedId);
      if (res && res.ok) {
        addPop('+6 Thân thiết  +8 TT', '#f4a4c0');
        refreshCafeNpcs();
        updateTopBar();
        renderSidePanel();
      }
    };

    const giftNpc = panel.querySelector('#c25GiftNpcBtn');
    if (giftNpc) giftNpc.onclick = () => {
      if (B.openGift) B.openGift(rt.selectedId);
    };

    const profNpc = panel.querySelector('#c25ProfileNpcBtn');
    if (profNpc) profNpc.onclick = () => {
      if (B.openProfile) B.openProfile(rt.selectedId);
    };

    const dateNpc = panel.querySelector('#c25DateNpcBtn');
    if (dateNpc) dateNpc.onclick = () => {
      if (B.openDate) B.openDate(rt.selectedId);
    };

    const sitTable = panel.querySelector('#c25SitTableBtn');
    if (sitTable) sitTable.onclick = () => {
      const res = B.restAtCafeTable();
      if (res && res.ok) {
        addPop('+8 NL  +6 TT', '#7ee0a8');
        updateTopBar();
        renderSidePanel();
      }
    };

    const readMag = panel.querySelector('#c25ReadMagBtn');
    if (readMag) readMag.onclick = () => {
      const res = B.readCafeMagazine();
      if (res && res.ok) {
        addPop('+10 XP · Tin xu hướng', '#f5d27a');
        updateTopBar();
        renderSidePanel();
      }
    };
  }

  function drawScene(nowMs) {
    if (!canvas || !ctx) return;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const cw = canvas.clientWidth;
    const ch = canvas.clientHeight;
    if (canvas.width !== Math.round(cw * dpr) || canvas.height !== Math.round(ch * dpr)) {
      canvas.width = Math.round(cw * dpr);
      canvas.height = Math.round(ch * dpr);
    }
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, cw, ch);

    const z = rt.zoom;
    const topC = gridToScreen(0, 0);
    const rightC = gridToScreen(GRID, 0);
    const bottomC = gridToScreen(GRID, GRID);
    const leftC = gridToScreen(0, GRID);
    const wh = WALL_H * z;

    // Back-left wall (warm cream plaster)
    ctx.beginPath();
    ctx.moveTo(leftC.x, leftC.y);
    ctx.lineTo(topC.x, topC.y);
    ctx.lineTo(topC.x, topC.y - wh);
    ctx.lineTo(leftC.x, leftC.y - wh);
    ctx.closePath();
    const wlGrad = ctx.createLinearGradient(leftC.x, topC.y - wh, topC.x, leftC.y);
    wlGrad.addColorStop(0, '#f3e5cf');
    wlGrad.addColorStop(1, '#dfc6a4');
    ctx.fillStyle = wlGrad;
    ctx.fill();
    ctx.strokeStyle = 'rgba(130,90,52,.35)';
    ctx.lineWidth = 1.2;
    ctx.stroke();

    // Sunlit cafe window on left wall
    const wA = gridToScreen(0, 3.2), wB = gridToScreen(0, 5.8);
    ctx.save();
    ctx.beginPath();
    ctx.moveTo(wA.x, wA.y - wh * 0.22);
    ctx.lineTo(wB.x, wB.y - wh * 0.22);
    ctx.lineTo(wB.x, wB.y - wh * 0.78);
    ctx.lineTo(wA.x, wA.y - wh * 0.78);
    ctx.closePath();
    const winGrad = ctx.createLinearGradient(wA.x, wA.y - wh * 0.78, wB.x, wB.y - wh * 0.22);
    winGrad.addColorStop(0, '#cde6f7');
    winGrad.addColorStop(1, '#fff3d6');
    ctx.fillStyle = winGrad;
    ctx.fill();
    ctx.strokeStyle = '#9a6d42';
    ctx.lineWidth = 2.4 * z;
    ctx.stroke();
    ctx.restore();

    // Back-right wall
    ctx.beginPath();
    ctx.moveTo(topC.x, topC.y);
    ctx.lineTo(rightC.x, rightC.y);
    ctx.lineTo(rightC.x, rightC.y - wh);
    ctx.lineTo(topC.x, topC.y - wh);
    ctx.closePath();
    const wrGrad = ctx.createLinearGradient(topC.x, topC.y - wh, rightC.x, rightC.y);
    wrGrad.addColorStop(0, '#ead8bc');
    wrGrad.addColorStop(1, '#cfb38e');
    ctx.fillStyle = wrGrad;
    ctx.fill();
    ctx.strokeStyle = 'rgba(130,90,52,.35)';
    ctx.lineWidth = 1.2;
    ctx.stroke();

    // Floor slab thickness
    const thick = 14 * z;
    ctx.beginPath();
    ctx.moveTo(leftC.x, leftC.y);
    ctx.lineTo(bottomC.x, bottomC.y);
    ctx.lineTo(bottomC.x, bottomC.y + thick);
    ctx.lineTo(leftC.x, leftC.y + thick);
    ctx.closePath();
    ctx.fillStyle = '#8d6a49';
    ctx.fill();

    ctx.beginPath();
    ctx.moveTo(bottomC.x, bottomC.y);
    ctx.lineTo(rightC.x, rightC.y);
    ctx.lineTo(rightC.x, rightC.y + thick);
    ctx.lineTo(bottomC.x, bottomC.y + thick);
    ctx.closePath();
    ctx.fillStyle = '#6f5136';
    ctx.fill();

    // Isometric wood-tile floor
    for (let y = 0; y < GRID; y++) {
      for (let x = 0; x < GRID; x++) {
        const p0 = gridToScreen(x, y);
        const p1 = gridToScreen(x + 1, y);
        const p2 = gridToScreen(x + 1, y + 1);
        const p3 = gridToScreen(x, y + 1);
        ctx.beginPath();
        ctx.moveTo(p0.x, p0.y);
        ctx.lineTo(p1.x, p1.y);
        ctx.lineTo(p2.x, p2.y);
        ctx.lineTo(p3.x, p3.y);
        ctx.closePath();
        ctx.fillStyle = ((x + y) % 2 === 0) ? '#ead7bc' : '#e2ccb0';
        ctx.fill();
        ctx.strokeStyle = 'rgba(135,96,58,.20)';
        ctx.lineWidth = 1;
        ctx.stroke();
      }
    }

    // Depth-sorted draw list (furniture + NPCs + player)
    const drawList = [];
    for (const it of CAFE_ITEMS) {
      drawList.push({
        depth: (it.x + it.w * 0.5) + (it.y + it.h * 0.5),
        draw: () => {
          const cx = it.x + it.w * 0.5;
          const cy = it.y + it.h * 0.5;
          const pt = gridToScreen(cx, cy);
          const sp = getSprite(it.img);
          if (sp.loaded && sp.img.naturalWidth > 0) {
            const baseW = Math.max(it.w, it.h) * TILE_W * 0.62 * it.scale * z;
            const drawH = baseW * (sp.img.naturalHeight / sp.img.naturalWidth);
            ctx.drawImage(sp.img, pt.x - baseW * 0.5, pt.y - drawH + (it.oy || 8) * z + (it.h * 8 * z), baseW, drawH);
          }
          if (rt.showLabels && it.kind !== 'decor') {
            drawPill(pt.x, pt.y - 68 * z, it.label, rt.selectedId === it.id);
          }
        }
      });
    }

    for (const entry of rt.npcs) {
      drawList.push({
        depth: entry.pos.x + entry.pos.y + 0.4,
        draw: () => {
          const pt = gridToScreen(entry.pos.x + 0.5, entry.pos.y + 0.5);
          const sp = getSprite(entry.npc.portrait + V);
          drawActor(pt, sp, 'cafe_npc_' + entry.npc.id, entry.npc.name + (entry.isOwner ? ' · Chủ quán' : ''), rt.selectedType === 'npc' && rt.selectedId === entry.npc.id, nowMs, false);
        }
      });
    }

    drawList.push({
      depth: rt.player.x + rt.player.y + 0.35,
      draw: () => {
        const pt = gridToScreen(rt.player.x, rt.player.y);
        const sp = getSprite('Assets/Home/Characters/an_nhien_25d.webp' + V);
        const walking = rt.player.path.length > 0;
        drawActor(pt, sp, 'cafe_player_an_nhien', 'An Nhiên', false, nowMs, walking);
      }
    });

    drawList.sort((a, b) => a.depth - b.depth);
    for (const d of drawList) d.draw();
    if (getNpcLife()) getNpcLife().drawBubbles(ctx, rt.npcs, (x, y) => gridToScreen(x + 0.5, y + 0.5), rt.zoom, nowMs);

    // Floating stat pops
    rt.pops = rt.pops.filter(p => nowMs - p.born < 1400);
    for (const p of rt.pops) {
      const t = (nowMs - p.born) / 1400;
      ctx.save();
      ctx.globalAlpha = 1 - t;
      ctx.font = '700 13px "Be Vietnam Pro", sans-serif';
      ctx.textAlign = 'center';
      ctx.fillStyle = p.color;
      ctx.fillText(p.text, p.x, p.y - t * 34);
      ctx.restore();
    }
  }

  function drawActor(pt, sp, actorId, label, isSelected, nowMs, walking) {
    const z = rt.zoom;
    const isPlayer = actorId === 'cafe_player_an_nhien';
    if (window.HomeChibiRig && typeof window.HomeChibiRig.draw === 'function') {
      const npcKey = isPlayer ? null : actorId.replace(/^cafe_npc_/, '');
      const npcEntry = !isPlayer ? rt.npcs.find(e => e.npc && e.npc.id === npcKey) : null;
      const aiVis = (npcEntry && getNpcLife()) ? getNpcLife().getVisual(npcEntry) : null;
      const poseState = isPlayer ? (walking ? (rt.player.path.length >= 4 ? 'run' : 'walk') : 'idle') : (aiVis ? aiVis.state : 'idle');
      const prop = isPlayer ? (!walking ? 'cup' : null) : (aiVis ? aiVis.prop : (npcKey === 'bao_ngoc' ? 'cup' : null));
      const fLeft = isPlayer ? !!rt.player.facingLeft : (aiVis ? aiVis.facingLeft : false);
      const expr = isSelected ? 'happy' : (aiVis ? aiVis.expr : null);
      window.HomeChibiRig.draw(ctx, {
        actorId: isPlayer ? 'owner' : actorId,
        npcSprite: npcKey,
        x: pt.x,
        y: pt.y,
        zoom: z,
        facingLeft: fLeft,
        state: poseState,
        prop: prop,
        nowMs: nowMs || performance.now(),
        headImg: isPlayer && sp && sp.loaded ? sp.img : null,
        expr: expr,
        ambientTint: 'warm'
      });
      drawPill(pt.x, pt.y - 108 * z, label, isSelected);
      return;
    }
    const bob = Math.sin((nowMs || 0) * (walking ? 0.014 : 0.003)) * (walking ? 3 : 1.3) * z;
    const baseY = pt.y - bob;

    ctx.save();
    ctx.fillStyle = 'rgba(34,20,10,.28)';
    ctx.beginPath();
    ctx.ellipse(pt.x, pt.y + 2 * z, 16 * z, 8 * z, 0, 0, Math.PI * 2);
    ctx.fill();

    if (sp && sp.loaded && sp.img.naturalWidth > 0) {
      const targetH = 88 * z;
      const targetW = targetH * (sp.img.naturalWidth / sp.img.naturalHeight);
      ctx.drawImage(sp.img, pt.x - targetW * 0.5, baseY - targetH + 6 * z, targetW, targetH);
    }
    drawPill(pt.x, baseY - 96 * z, label, isSelected);
    ctx.restore();
  }

  function drawPill(x, y, text, active) {
    ctx.save();
    ctx.font = '700 11px "Be Vietnam Pro", sans-serif';
    const tw = ctx.measureText(text).width;
    const pw = tw + 16, ph = 20;
    ctx.fillStyle = active ? 'rgba(218,162,64,.95)' : 'rgba(28,19,14,.88)';
    ctx.beginPath();
    ctx.roundRect(x - pw * 0.5, y, pw, ph, 10);
    ctx.fill();
    ctx.strokeStyle = active ? '#fff2d0' : 'rgba(232,192,120,.65)';
    ctx.lineWidth = 1.2;
    ctx.stroke();
    ctx.fillStyle = active ? '#21130b' : '#fae8c8';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(text, x, y + ph * 0.5 + 0.5);
    ctx.restore();
  }

  function stepWalk(dt) {
    if (!rt.player.path.length) return;
    const next = rt.player.path[0];
    const dx = next.x - rt.player.x;
    const dy = next.y - rt.player.y;
    if (Math.abs(dx - dy) > 0.02) rt.player.facingLeft = (dx - dy) < 0;
    const dist = Math.hypot(dx, dy);
    const speed = 3.2 * dt;
    if (dist <= speed) {
      rt.player.x = next.x;
      rt.player.y = next.y;
      rt.player.path.shift();
    } else {
      rt.player.x += (dx / dist) * speed;
      rt.player.y += (dy / dist) * speed;
    }
  }

  function loop(nowMs) {
    if (!opened) return;
    const dt = lastMs ? Math.min(0.05, (nowMs - lastMs) / 1000) : 0.016;
    lastMs = nowMs;
    stepWalk(dt);
    if (getNpcLife()) { const B = bridge(); const hr = (B && B.getClock) ? B.getClock().hour : 9; getNpcLife().step(rt.npcs, dt, nowMs, rt.player, hr); }
    drawScene(nowMs);
    rafId = requestAnimationFrame(loop);
  }

  function handleClick(cx, cy) {
    // 1. Check NPCs first
    for (const entry of rt.npcs) {
      const pt = gridToScreen(entry.pos.x + 0.5, entry.pos.y + 0.5);
      if (Math.abs(cx - pt.x) < 28 * rt.zoom && cy >= pt.y - 96 * rt.zoom && cy <= pt.y + 12 * rt.zoom) {
        walkToAndSelect(entry.pos.x, entry.pos.y + 1, 'npc', entry.npc.id);
        return;
      }
    }
    // 2. Check furniture
    const g = screenToGrid(cx, cy);
    for (const it of CAFE_ITEMS) {
      if (g.x >= it.x - 0.2 && g.x <= it.x + it.w + 0.2 && g.y >= it.y - 0.2 && g.y <= it.y + it.h + 0.2) {
        if (it.kind !== 'decor') {
          walkToAndSelect(it.x, it.y + it.h, it.kind, it.id);
          return;
        }
      }
    }
    // 3. Walk to floor tile
    if (g.x >= 0 && g.y >= 0 && g.x < GRID && g.y < GRID && !isBlocked(Math.floor(g.x), Math.floor(g.y))) {
      rt.player.path = findPath(rt.player.x, rt.player.y, Math.floor(g.x), Math.floor(g.y));
    }
  }

  function ensureDom() {
    if (overlayEl) return;
    overlayEl = document.createElement('div');
    overlayEl.id = 'cafe25dOverlay';
    overlayEl.hidden = true;
    overlayEl.innerHTML =
      '<header class="c25-topbar">' +
        '<div class="c25-top-left">' +
          '<span class="c25-title">Quán cà phê Bảo Ngọc</span>' +
          '<span class="c25-badge">Không gian 2.5D</span>' +
        '</div>' +
        '<div class="c25-top-center"><span class="c25-dot"></span><span id="c25ClockText">09:00 · Sáng</span></div>' +
        '<div class="c25-top-right">' +
          '<span class="c25-pill"><b id="c25CashVal">0đ</b></span>' +
          '<span class="c25-pill">Năng lượng <b id="c25EnergyVal">85%</b></span>' +
          '<button type="button" class="c25-nav-btn" id="c25GoParkBtn">Công viên</button><button type="button" class="c25-nav-btn" id="c25GoRestBtn">Nhà hàng</button><button type="button" class="c25-nav-btn" id="c25GoHomeBtn">Về nhà</button>' +
          '<button type="button" class="c25-nav-btn primary" id="c25GoShopBtn">Về tiệm</button>' +
        '</div>' +
      '</header>' +
      '<div class="c25-body">' +
        '<div class="c25-stage">' +
          '<canvas id="cafe25dCanvas" aria-label="Không gian Quán cà phê 2.5D"></canvas>' +
          '<div class="c25-hint-bar">Chạm sàn để đi lại · Chạm quầy pha chế, bàn cà phê hoặc NPC để tương tác</div>' +
          '<div class="c25-zoom-bar">' +
            '<button type="button" id="c25ZoomOut">-</button>' +
            '<button type="button" id="c25ZoomIn">+</button>' +
            '<button type="button" id="c25ZoomReset">Vừa khung</button>' +
            '<button type="button" id="c25ToggleLbl" class="active">Nhãn đồ</button>' +
          '</div>' +
        '</div>' +
        '<aside class="c25-side" id="c25Side"></aside>' +
      '</div>';
    document.body.appendChild(overlayEl);

    canvas = overlayEl.querySelector('#cafe25dCanvas');
    ctx = canvas.getContext('2d');

    overlayEl.querySelector('#c25GoShopBtn').onclick = () => close(false);
    overlayEl.querySelector('#c25GoParkBtn').onclick = () => {
      close(true);
      if (window.Park25D && window.Park25D.open) window.Park25D.open();
    };
    overlayEl.querySelector('#c25GoRestBtn').onclick = () => {
      close(true);
      if (window.Restaurant25D && window.Restaurant25D.open) window.Restaurant25D.open();
    };
    overlayEl.querySelector('#c25GoHomeBtn').onclick = () => {
      close(true);
      const B = bridge();
      if (B && B.openHome) B.openHome();
    };
    overlayEl.querySelector('#c25ZoomIn').onclick = () => { rt.zoom = Math.min(1.45, rt.zoom + 0.12); };
    overlayEl.querySelector('#c25ZoomOut').onclick = () => { rt.zoom = Math.max(0.72, rt.zoom - 0.12); };
    overlayEl.querySelector('#c25ZoomReset').onclick = () => { rt.zoom = 0.82; rt.panX = 0; rt.panY = 0; };
    const lblBtn = overlayEl.querySelector('#c25ToggleLbl');
    lblBtn.onclick = () => { rt.showLabels = !rt.showLabels; lblBtn.classList.toggle('active', rt.showLabels); };

    rt.resetInput = window.LocationSafety.input(canvas,rt,()=>opened,e=>{const r=canvas.getBoundingClientRect();handleClick(e.clientX-r.left,e.clientY-r.top);});
  }

  function open() {
    if (window.Sound) { window.Sound.setScene('cafe'); window.Sound.play('door'); }
    window.LocationSafety.closeOthers('Cafe25D');
    if(rt.resetInput)rt.resetInput();
    rt.player.x=5.0; rt.player.y=10.6; rt.player.path=[]; rt.player.targetAction=null; rt.pops && (rt.pops.length=0);
    if (window.Park25D && window.Park25D.isOpen && window.Park25D.isOpen()) window.Park25D.close(true);
    if (window.Restaurant25D && window.Restaurant25D.isOpen && window.Restaurant25D.isOpen()) window.Restaurant25D.close(true);
    ensureDom();
    CAFE_ITEMS.forEach(it => getSprite(it.img));
    getSprite('Assets/Home/Characters/an_nhien_25d.webp' + V);
    refreshCafeNpcs();
    rt.player.x = 5.0;
    rt.player.y = 10.6;
    rt.player.path = [];
    rt.selectedType = 'counter';
    rt.selectedId = 'counter';
    rt.zoom = 0.82;
    rt.panX = 0;
    rt.panY = 0;
    overlayEl.hidden = false;
    opened = true;
    updateTopBar();
    renderSidePanel();
    lastMs = 0;
    cancelAnimationFrame(rafId);
    rafId = requestAnimationFrame(loop);
  }

  function close(silent) {
    if (window.Sound) { window.Sound.setScene('shop'); window.Sound.play('close'); }
    if (!opened) return;
    opened = false;
    if(rt.resetInput)rt.resetInput();
    rt.player.path=[]; rt.player.targetAction=null;
    cancelAnimationFrame(rafId);
    rafId = 0;
    if (overlayEl) overlayEl.hidden = true;
    const B = bridge();
    if (!silent && B && B.render) B.render();
  }

  window.Cafe25D = {
    open,
    close,
    isOpen: () => opened,
    refresh: () => { if (opened) { refreshCafeNpcs(); updateTopBar(); renderSidePanel(); } }
  };
})();
