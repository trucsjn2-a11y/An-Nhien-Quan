/* === An Nhiên Boutique v7.1.0: Trung tâm thương mại 2.5D === */
(function () {
  'use strict';

  const V = '?v=' + (window.APP_VERSION || '7.1.0');
  const GRID = 12;
  const TILE_W = 84;
  const TILE_H = 42;
  const WALL_H = 128;

  const MALL_GOODS = [
    { id: 'perfume_bergamot', name: 'Nước hoa Cam Bergamot', cost: 80, mood: 16, rep: 1, xp: 0, mins: 15, desc: 'Hương thanh lịch giúp tự tin giao tiếp khách VIP' },
    { id: 'silk_scarf', name: 'Khăn lụa thiết kế giới hạn', cost: 95, mood: 12, rep: 0, xp: 12, mins: 15, desc: 'Tăng cảm hứng phối đồ và kinh nghiệm thời trang' },
    { id: 'vintage_shades', name: 'Kính mát gọng vàng Vintage', cost: 75, mood: 10, rep: 1, xp: 6, mins: 15, desc: 'Phụ kiện tạo điểm nhấn cá tính giữa phố' }
  ];

  const MALL_ITEMS = [
    { id: 'boutique', label: 'Gian hàng Thời trang', kind: 'boutique', x: 1, y: 0, w: 3, h: 2, img: 'Assets/Mall/luxury_boutique.webp' + V, scale: 0.96, oy: 10 },
    { id: 'blindbox', label: 'Quầy Túi mù Bé My', kind: 'blindbox', x: 8, y: 0, w: 2, h: 2, img: 'Assets/Mall/blindbox_booth.webp' + V, scale: 0.96, oy: 10 },
    { id: 'perfume', label: 'Quầy Nước hoa & Trang sức', kind: 'perfume', x: 1, y: 7, w: 2, h: 2, img: 'Assets/Mall/perfume_counter.webp' + V, scale: 0.96, oy: 8 },
    { id: 'lounge', label: 'Ghế nghỉ Sảnh trung tâm', kind: 'lounge', x: 8, y: 7, w: 2, h: 2, img: 'Assets/Mall/mall_atrium_bench.webp' + V, scale: 0.92, oy: 8 }
  ];

  const NPC_SPOTS = [
    { x: 3.8, y: 3.4 },
    { x: 8.6, y: 3.4 },
    { x: 4.8, y: 7.8 },
    { x: 7.6, y: 10.0 }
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
  function getNpcLife() { if (!npcLife && window.CityNpcLife) npcLife = window.CityNpcLife.createController('mall', isBlocked, GRID); return npcLife; }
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
    player: { x: 5.5, y: 10.6, path: [], targetAction: null },
    npcs: [],
    selectedType: 'boutique',
    selectedId: 'boutique',
    dragging: false,
    dragStartX: 0,
    dragStartY: 0,
    dragMoved: false,
    pops: []
  };

  function bridge() { return window.MallBridge || null; }

  function isBlocked(gx, gy) {
    if (gx < 0 || gy < 0 || gx >= GRID || gy >= GRID) return true;
    for (const it of MALL_ITEMS) {
      if (gx >= it.x && gx < it.x + it.w && gy >= it.y && gy < it.y + it.h) return true;
    }
    return false;
  }

  function findPath(sx, sy, tx, ty) {
    return window.LocationSafety.path(sx,sy,tx,ty,isBlocked,GRID) || [];
  }

  function gridToScreen(gx, gy) {
    const w = canvas ? canvas.clientWidth : 900;
    const h = canvas ? canvas.clientHeight : 600;
    const ox = w * 0.5 + rt.panX;
    const oy = h * 0.24 + rt.panY;
    return {
      x: ox + (gx - gy) * (TILE_W * 0.5) * rt.zoom,
      y: oy + (gx + gy) * (TILE_H * 0.5) * rt.zoom
    };
  }

  function screenToGrid(sx, sy) {
    const w = canvas ? canvas.clientWidth : 900;
    const h = canvas ? canvas.clientHeight : 600;
    const ox = w * 0.5 + rt.panX;
    const oy = h * 0.24 + rt.panY;
    const dx = (sx - ox) / (TILE_W * 0.5 * rt.zoom);
    const dy = (sy - oy) / (TILE_H * 0.5 * rt.zoom);
    return { x: (dx + dy) * 0.5, y: (dy - dx) * 0.5 };
  }

  function addPop(gx, gy, text, color) {
    rt.pops.push({ gx, gy, text, color: color || '#f8dfa5', t: 0 });
  }

  function syncNpcs() {
    const B = bridge();
    const list = B && B.getMallNpcs ? B.getMallNpcs() : [];
    const clk = B.getClock ? B.getClock() : { hour: 9 };
    const sched = (window.CityNpcLife && window.CityNpcLife.prioritizeBySchedule) ? window.CityNpcLife.prioritizeBySchedule('mall', list, clk.hour, NPC_SPOTS.length) : list.slice(0, NPC_SPOTS.length);
    rt.npcs = sched.map((n, i) => ({
      ...n,
      x: NPC_SPOTS[i].x,
      y: NPC_SPOTS[i].y
    }));
    if (getNpcLife()) getNpcLife().sync(rt.npcs);
  }

  function drawAtrium() {
    const z = rt.zoom;
    const p00 = gridToScreen(0, 0);
    const pG0 = gridToScreen(GRID, 0);
    const p0G = gridToScreen(0, GRID);
    const wh = WALL_H * z;

    // Back-left bright marble wall with wide glass skylight panel
    ctx.fillStyle = '#e7dfd3';
    ctx.beginPath();
    ctx.moveTo(p00.x, p00.y); ctx.lineTo(p0G.x, p0G.y);
    ctx.lineTo(p0G.x, p0G.y - wh); ctx.lineTo(p00.x, p00.y - wh);
    ctx.closePath(); ctx.fill();
    ctx.strokeStyle = 'rgba(184,148,86,.45)';
    ctx.lineWidth = 1.4; ctx.stroke();

    // Tall luxury glass storefront window
    const w1 = gridToScreen(0, 1.8);
    const w2 = gridToScreen(0, 5.4);
    const wGrad = ctx.createLinearGradient(w1.x, w1.y - wh * 0.85, w2.x, w2.y - wh * 0.15);
    wGrad.addColorStop(0, '#c6dcf0');
    wGrad.addColorStop(1, '#eef5fc');
    ctx.fillStyle = wGrad;
    ctx.beginPath();
    ctx.moveTo(w1.x, w1.y - wh * 0.16); ctx.lineTo(w2.x, w2.y - wh * 0.16);
    ctx.lineTo(w2.x, w2.y - wh * 0.86); ctx.lineTo(w1.x, w1.y - wh * 0.86);
    ctx.closePath(); ctx.fill();
    ctx.strokeStyle = '#c5a264';
    ctx.lineWidth = 2.4 * z; ctx.stroke();

    // Back-right champagne marble wall
    ctx.fillStyle = '#dcd2c4';
    ctx.beginPath();
    ctx.moveTo(p00.x, p00.y); ctx.lineTo(pG0.x, pG0.y);
    ctx.lineTo(pG0.x, pG0.y - wh); ctx.lineTo(p00.x, p00.y - wh);
    ctx.closePath(); ctx.fill();
    ctx.strokeStyle = 'rgba(184,148,86,.45)';
    ctx.lineWidth = 1.4; ctx.stroke();

    // Polished cream marble atrium floor
    for (let gy = 0; gy < GRID; gy++) {
      for (let gx = 0; gx < GRID; gx++) {
        const a = gridToScreen(gx, gy);
        const b = gridToScreen(gx + 1, gy);
        const c = gridToScreen(gx + 1, gy + 1);
        const d = gridToScreen(gx, gy + 1);
        ctx.beginPath();
        ctx.moveTo(a.x, a.y); ctx.lineTo(b.x, b.y);
        ctx.lineTo(c.x, c.y); ctx.lineTo(d.x, d.y);
        ctx.closePath();
        ctx.fillStyle = (gx + gy) % 2 === 0 ? '#f1ece4' : '#e7e0d5';
        ctx.fill();
        ctx.strokeStyle = 'rgba(176,154,120,.25)';
        ctx.lineWidth = 1; ctx.stroke();
      }
    }

    const pGG = gridToScreen(GRID, GRID);
    const slab = 15 * z;
    ctx.fillStyle = '#8b7b63';
    ctx.beginPath();
    ctx.moveTo(p0G.x, p0G.y); ctx.lineTo(pGG.x, pGG.y);
    ctx.lineTo(pGG.x, pGG.y + slab); ctx.lineTo(p0G.x, p0G.y + slab);
    ctx.closePath(); ctx.fill();

    ctx.fillStyle = '#6d5f4b';
    ctx.beginPath();
    ctx.moveTo(pGG.x, pGG.y); ctx.lineTo(pG0.x, pG0.y);
    ctx.lineTo(pG0.x, pG0.y + slab); ctx.lineTo(pGG.x, pGG.y + slab);
    ctx.closePath(); ctx.fill();
  }

  function drawLabel(sx, sy, text, active) {
    ctx.save();
    ctx.font = '700 ' + Math.max(10, Math.round(11 * rt.zoom)) + 'px system-ui,sans-serif';
    const tw = ctx.measureText(text).width;
    const padX = 8, h = 20, w = tw + padX * 2;
    const rx = sx - w / 2, ry = sy - h / 2;
    ctx.fillStyle = active ? 'rgba(229,193,118,.95)' : 'rgba(20,27,41,.9)';
    ctx.strokeStyle = active ? '#fff4d6' : 'rgba(218,190,136,.52)';
    ctx.lineWidth = 1.2;
    ctx.beginPath();
    ctx.roundRect(rx, ry, w, h, 999);
    ctx.fill(); ctx.stroke();
    ctx.fillStyle = active ? '#18130a' : '#f2f5fb';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(text, sx, sy + 0.5);
    ctx.restore();
  }

  function drawChibi(gx, gy, spriteSrc, name, selected) {
    const p = gridToScreen(gx, gy);
    const z = rt.zoom;
    const isPlayer = (name === 'An Nhiên');
    if (window.HomeChibiRig && typeof window.HomeChibiRig.draw === 'function') {
      const moving = isPlayer && rt.player.path.length > 0;
      const npcObj = !isPlayer ? rt.npcs.find(x => x.x === gx && x.y === gy) : null;
      const aiVis = (npcObj && getNpcLife()) ? getNpcLife().getVisual(npcObj) : null;
      const poseState = isPlayer ? (moving ? (rt.player.path.length >= 4 ? 'run' : 'walk') : 'idle') : (aiVis ? aiVis.state : 'idle');
      const rec = getSprite(spriteSrc);
      const actorKey = isPlayer ? 'owner' : ('mall_npc_' + String((npcObj && npcObj.id) || name || 'npc'));
      const prop = isPlayer ? (!moving ? 'bag' : null) : (aiVis ? aiVis.prop : 'bag');
      const fLeft = isPlayer ? !!rt.player.facingLeft : (aiVis ? aiVis.facingLeft : false);
      const expr = selected ? 'happy' : (aiVis ? aiVis.expr : null);
      window.HomeChibiRig.draw(ctx, {
        actorId: actorKey,
        npcSprite: isPlayer ? null : ((npcObj && npcObj.id) || spriteSrc),
        x: p.x,
        y: p.y,
        zoom: z,
        facingLeft: fLeft,
        state: poseState,
        prop: prop,
        nowMs: performance.now(),
        headImg: isPlayer && rec && rec.loaded ? rec.img : null,
        expr: expr,
        ambientTint: 'cool'
      });
      if (rt.showLabels || selected) {
        drawLabel(p.x, p.y - 104 * z, name, selected);
      }
      return;
    }
    ctx.save();
    ctx.fillStyle = 'rgba(18,24,36,.3)';
    ctx.beginPath();
    ctx.ellipse(p.x, p.y + 2 * z, 18 * z, 8 * z, 0, 0, Math.PI * 2);
    ctx.fill();
    const rec = getSprite(spriteSrc);
    if (rec.loaded) {
      const targetH = 88 * z;
      const ratio = rec.img.naturalWidth / Math.max(1, rec.img.naturalHeight);
      const targetW = targetH * ratio;
      ctx.drawImage(rec.img, p.x - targetW / 2, p.y - targetH + (8) * z, targetW, targetH);
    }
    if (rt.showLabels || selected) {
      drawLabel(p.x, p.y - 90 * z, name, selected);
    }
    ctx.restore();
  }

  function drawProp(it) {
    const cx = it.x + it.w * 0.5;
    const cy = it.y + it.h * 0.5;
    const p = gridToScreen(cx, cy);
    const z = rt.zoom;
    const rec = getSprite(it.img);
    if (rec.loaded) {
      const baseW = TILE_W * Math.max(it.w, it.h) * (it.scale || 0.95) * z;
      const ratio = rec.img.naturalHeight / Math.max(1, rec.img.naturalWidth);
      const drawW = baseW;
      const drawH = drawW * ratio;
      ctx.drawImage(rec.img, p.x - drawW * 0.5, p.y - drawH + (it.oy || 8) * z + (it.h * TILE_H * 0.25 * z), drawW, drawH);
    }
    const active = rt.selectedType === it.kind && rt.selectedId === it.id;
    if (rt.showLabels) {
      drawLabel(p.x, p.y - 34 * z, it.label, active);
    }
  }

  function renderFrame(ts) {
    if (!opened) return;
    const dt = Math.min(0.05, (ts - lastMs) / 1000 || 0.016);
    lastMs = ts;

    if (rt.player.path.length) {
      const next = rt.player.path[0];
      const dx = next.x - rt.player.x;
      const dy = next.y - rt.player.y;
      if (Math.abs(dx - dy) > 0.02) rt.player.facingLeft = (dx - dy) < 0;
      const dist = Math.hypot(dx, dy);
      const step = 3.2 * dt;
      if (dist <= step) {
        rt.player.x = next.x; rt.player.y = next.y;
        rt.player.path.shift();
      } else {
        rt.player.x += (dx / dist) * step;
        rt.player.y += (dy / dist) * step;
      }
    }
    if (getNpcLife()) { const B = bridge(); const hr = (B && B.getClock) ? B.getClock().hour : 14; getNpcLife().step(rt.npcs, dt, ts, rt.player, hr); }

    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const cw = canvas.clientWidth || 900;
    const ch = canvas.clientHeight || 600;
    if (canvas.width !== Math.round(cw * dpr) || canvas.height !== Math.round(ch * dpr)) {
      canvas.width = Math.round(cw * dpr);
      canvas.height = Math.round(ch * dpr);
    }
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, cw, ch);

    const bg = ctx.createRadialGradient(cw * 0.48, ch * 0.36, 40, cw * 0.5, ch * 0.5, Math.max(cw, ch) * 0.72);
    bg.addColorStop(0, '#232e44');
    bg.addColorStop(1, '#0f141f');
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, cw, ch);

    drawAtrium();

    const drawables = [];
    for (const it of MALL_ITEMS) {
      drawables.push({ depth: it.x + it.w + it.y + it.h - 0.8, run: () => drawProp(it) });
    }
    for (const n of rt.npcs) {
      const sp = n.portrait || 'Assets/iso/chibi_cust2.webp';
      drawables.push({
        depth: n.x + n.y + 0.15,
        run: () => drawChibi(n.x, n.y, sp, n.name, rt.selectedType === 'npc' && rt.selectedId === n.id)
      });
    }
    drawables.push({
      depth: rt.player.x + rt.player.y + 0.2,
      run: () => drawChibi(rt.player.x, rt.player.y, 'Assets/Home/Characters/an_nhien_25d.webp' + V, 'An Nhiên', false)
    });

    drawables.sort((a, b) => a.depth - b.depth);
    for (const d of drawables) d.run();
    if (getNpcLife()) getNpcLife().drawBubbles(ctx, rt.npcs, gridToScreen, rt.zoom, ts);

    for (let i = rt.pops.length - 1; i >= 0; i--) {
      const pop = rt.pops[i];
      pop.t += dt;
      if (pop.t > 1.8) { rt.pops.splice(i, 1); continue; }
      const p = gridToScreen(pop.gx, pop.gy);
      ctx.save();
      ctx.globalAlpha = Math.max(0, 1 - pop.t / 1.8);
      ctx.font = '700 13px system-ui,sans-serif';
      ctx.fillStyle = pop.color;
      ctx.textAlign = 'center';
      ctx.fillText(pop.text, p.x, p.y - 84 * rt.zoom - pop.t * 34);
      ctx.restore();
    }

    rafId = requestAnimationFrame(renderFrame);
  }

  function renderTopBar() {
    const B = bridge();
    if (!overlayEl || !B) return;
    const clk = B.getClock ? B.getClock() : { label: '10:00 · Sáng' };
    const life = B.getLife ? B.getLife() : { energy: 100 };
    overlayEl.querySelector('#m25Clock').textContent = clk.label;
    overlayEl.querySelector('#m25Cash').textContent = B.fmt(B.getCash());
    overlayEl.querySelector('#m25Energy').textContent = 'Năng lượng ' + Math.round(life.energy || 0) + '%';
  }

  function renderSidePanel() {
    const B = bridge();
    if (!overlayEl || !B) return;
    const side = overlayEl.querySelector('#m25Side');
    let html = '';

    if (rt.selectedType === 'npc') {
      const npc = rt.npcs.find(n => n.id === rt.selectedId);
      if (npc) {
        const shopped = B.hasShoppedWithNpcToday ? B.hasShoppedWithNpcToday(npc.id) : false;
        html += '<div class="c25-card">' +
          '<div class="c25-card-title"><h3>Gặp gỡ tại TTTM</h3><span>' + (npc.stageLabel || 'Quen biết') + '</span></div>' +
          '<div class="c25-npc-hero">' +
            '<img src="' + (npc.portraitReal || npc.portrait) + '" alt="' + npc.name + '">' +
            '<div><b>' + npc.name + '</b><small>' + npc.job + '</small><small>Thân thiết: ' + Math.round(npc.rel || 0) + '/100</small></div>' +
          '</div>' +
          '<p class="c25-quote">"An Nhiên cũng ghé TTTM xem bộ sưu tập mới à? Đi dạo xem đồ cùng nhau một lát nhé!"</p>' +
          '<div class="c25-act-grid">' +
            '<button type="button" class="c25-act-btn primary full" id="m25ShopNpcBtn" ' + (shopped ? 'disabled' : '') + '>' +
              (shopped ? 'Đã đi mua sắm cùng nhau hôm nay' : 'Dạo mua sắm cùng nhau (+6 thân thiết, +8 TT · 20p)') +
            '</button>' +
            '<button type="button" class="c25-act-btn" id="m25GiftNpcBtn">Tặng quà</button>' +
            '<button type="button" class="c25-act-btn" id="m25ProfileNpcBtn">Xem hồ sơ</button>' +
            (npc.canDate ? '<button type="button" class="c25-act-btn full" id="m25DateNpcBtn">Mời hẹn hò</button>' : '') +
          '</div></div>';
      }
    } else if (rt.selectedType === 'blindbox') {
      const done = B.hasBlindBoxDoneToday ? B.hasBlindBoxDoneToday() : false;
      html += '<div class="c25-card">' +
        '<div class="c25-card-title"><h3>Quầy Túi mù Bé My</h3><span>90.000đ</span></div>' +
        '<p class="c25-quote">Thử vận may bóc túi mù phụ kiện phiên bản giới hạn cùng Bé My để nhận quà bất ngờ và tăng tâm trạng.</p>' +
        '<button type="button" class="c25-act-btn primary full" id="m25BlindBoxBtn" style="width:100%" ' + (done ? 'disabled' : '') + '>' +
          (done ? 'Đã mở Túi mù hôm nay' : 'Bóc Túi mù phụ kiện cùng Bé My (90.000đ)') +
        '</button></div>';
    } else if (rt.selectedType === 'perfume') {
      html += '<div class="c25-card">' +
        '<div class="c25-card-title"><h3>Nước hoa & Phụ kiện</h3><span>Mua sắm nhanh</span></div>' +
        '<div class="c25-menu-list">' +
        MALL_GOODS.map(g =>
          '<button type="button" class="c25-menu-item" data-mgood="' + g.id + '">' +
            '<div><b>' + g.name + '</b><small>+' + g.mood + ' TT' + (g.rep ? ' · +' + g.rep + ' DT' : '') + (g.xp ? ' · +' + g.xp + ' XP' : '') + '</small></div>' +
            '<span class="c25-price">' + B.fmt(g.cost) + '</span>' +
          '</button>'
        ).join('') +
        '</div></div>';
    } else if (rt.selectedType === 'lounge') {
      const rested = B.hasRestedAtMallToday ? B.hasRestedAtMallToday() : false;
      html += '<div class="c25-card">' +
        '<div class="c25-card-title"><h3>Ghế nghỉ Sảnh trung tâm</h3><span>Miễn phí</span></div>' +
        '<p class="c25-quote">Nghỉ chân giữa sảnh điều hòa mát lạnh sau khi đi khảo sát các gian hàng.</p>' +
        '<button type="button" class="c25-act-btn primary full" id="m25LoungeRestBtn" style="width:100%" ' + (rested ? 'disabled' : '') + '>' +
          (rested ? 'Đã nghỉ chân tại TTTM hôm nay' : 'Ngồi nghỉ chân (+10 NL, +6 TT · 15p)') +
        '</button></div>';
    } else {
      const studied = B.hasMallStudiedToday ? B.hasMallStudiedToday() : false;
      html += '<div class="c25-card">' +
        '<div class="c25-card-title"><h3>Gian hàng Thời trang Cao cấp</h3><span>Khảo sát</span></div>' +
        '<p class="c25-quote">Quan sát cách trưng bày và phối đồ của các thương hiệu lớn để nâng cao danh tiếng và kinh nghiệm phối đồ.</p>' +
        '<div class="c25-act-grid">' +
          '<button type="button" class="c25-act-btn primary full" id="m25StudyBtn" ' + (studied ? 'disabled' : '') + '>' +
            (studied ? 'Đã khảo sát thương hiệu hôm nay' : 'Khảo sát thương hiệu (+2 DT, +18 XP · 15 NL)') +
          '</button>' +
          '<button type="button" class="c25-act-btn full" id="m25OpenShopBtn">Mở Cửa hàng đồ dùng cá nhân</button>' +
        '</div></div>';
    }

    html += '<div class="c25-card">' +
      '<div class="c25-card-title"><h3>Đang dạo Trung tâm thương mại</h3><span>' + rt.npcs.length + ' người</span></div>' +
      '<div class="c25-guest-list">' +
      rt.npcs.map(n =>
        '<button type="button" class="c25-guest-chip ' + (rt.selectedType === 'npc' && rt.selectedId === n.id ? 'active' : '') + '" data-mnpc="' + n.id + '">' +
          '<img src="' + (n.portraitReal || n.portrait) + '" alt="' + n.name + '">' +
          '<div><b>' + n.name + '</b><small>' + n.job + ' · ' + Math.round(n.rel || 0) + '/100</small></div>' +
        '</button>'
      ).join('') +
      '</div></div>';

    html += '<div class="c25-card">' +
      '<div class="c25-card-title"><h3>Di chuyển nhanh trong TTTM</h3><span>Chạm để tới</span></div>' +
      '<div class="c25-act-grid">' +
        '<button type="button" class="c25-act-btn" data-mjump="boutique">Gian hàng Thời trang</button>' +
        '<button type="button" class="c25-act-btn" data-mjump="blindbox">Quầy Túi mù</button>' +
        '<button type="button" class="c25-act-btn" data-mjump="perfume">Quầy Nước hoa</button>' +
        '<button type="button" class="c25-act-btn" data-mjump="lounge">Ghế nghỉ Sảnh</button>' +
      '</div></div>';

    side.innerHTML = html;

    side.querySelectorAll('[data-mgood]').forEach(btn => {
      btn.onclick = () => {
        const g = MALL_GOODS.find(x => x.id === btn.getAttribute('data-mgood'));
        if (!g) return;
        const r = B.buyMallGood ? B.buyMallGood(g) : { ok: false };
        if (r && r.ok) addPop(rt.player.x, rt.player.y, '+' + g.mood + ' TT' + (g.rep ? ' · +' + g.rep + ' DT' : ''), '#f8dfa5');
        refresh();
      };
    });

    side.querySelectorAll('[data-mnpc]').forEach(btn => {
      btn.onclick = () => {
        const id = btn.getAttribute('data-mnpc');
        const npc = rt.npcs.find(x => x.id === id);
        if (!npc) return;
        rt.selectedType = 'npc'; rt.selectedId = id;
        if (window.HomeChibiRig && window.HomeChibiRig.triggerBounce && npc) window.HomeChibiRig.triggerBounce('mall_npc_' + String(npc.name || 'npc'), (npc.rel || 0) >= 50 ? 'love' : 'happy', 2.0);
        if (getNpcLife() && npc) getNpcLife().pauseNpc(npc.id, 8);
        rt.player.path = findPath(rt.player.x, rt.player.y, npc.x, npc.y + 1);
        renderSidePanel();
      };
    });

    side.querySelectorAll('[data-mjump]').forEach(btn => {
      btn.onclick = () => {
        const id = btn.getAttribute('data-mjump');
        const it = MALL_ITEMS.find(x => x.id === id);
        if (!it) return;
        rt.selectedType = it.kind; rt.selectedId = it.id;
        rt.player.path = findPath(rt.player.x, rt.player.y, it.x + it.w * 0.5, it.y + it.h);
        renderSidePanel();
      };
    });

    const studyBtn = side.querySelector('#m25StudyBtn');
    if (studyBtn) studyBtn.onclick = () => {
      const r = B.doMallStudy ? B.doMallStudy() : { ok: false };
      if (r && r.ok) addPop(rt.player.x, rt.player.y, '+2 DT · +18 XP', '#f8dfa5');
      refresh();
    };
    const openShopBtn = side.querySelector('#m25OpenShopBtn');
    if (openShopBtn) openShopBtn.onclick = () => { if (B.openPersonalShop) B.openPersonalShop(); };
    const bbBtn = side.querySelector('#m25BlindBoxBtn');
    if (bbBtn) bbBtn.onclick = () => { if (B.openBlindBox) B.openBlindBox(); };
    const restBtn = side.querySelector('#m25LoungeRestBtn');
    if (restBtn) restBtn.onclick = () => {
      const r = B.restAtMallLounge ? B.restAtMallLounge() : { ok: false };
      if (r && r.ok) addPop(rt.player.x, rt.player.y, '+10 NL · +6 TT', '#b7f0cc');
      refresh();
    };
    const shopNpcBtn = side.querySelector('#m25ShopNpcBtn');
    if (shopNpcBtn) shopNpcBtn.onclick = () => {
      const r = B.shopWithNpcInMall ? B.shopWithNpcInMall(rt.selectedId) : { ok: false };
      if (r && r.ok) addPop(rt.player.x, rt.player.y, '+6 Thân thiết · +8 TT', '#f9c2d1');
      refresh();
    };
    const giftBtn = side.querySelector('#m25GiftNpcBtn');
    if (giftBtn) giftBtn.onclick = () => { if (B.openGift) B.openGift(rt.selectedId); };
    const profBtn = side.querySelector('#m25ProfileNpcBtn');
    if (profBtn) profBtn.onclick = () => { if (B.openProfile) B.openProfile(rt.selectedId); };
    const dateBtn = side.querySelector('#m25DateNpcBtn');
    if (dateBtn) dateBtn.onclick = () => { if (B.openDate) B.openDate(rt.selectedId); };
  }

  function handleCanvasClick(sx, sy) {
    const z = rt.zoom;
    for (const n of rt.npcs) {
      const p = gridToScreen(n.x, n.y);
      if (Math.abs(sx - p.x) < 30 * z && sy >= p.y - 90 * z && sy <= p.y + 12 * z) {
        rt.selectedType = 'npc'; rt.selectedId = n.id;
        rt.player.path = findPath(rt.player.x, rt.player.y, n.x, n.y + 1);
        renderSidePanel();
        return;
      }
    }
    const g = screenToGrid(sx, sy);
    for (const it of MALL_ITEMS) {
      if (g.x >= it.x - 0.3 && g.x <= it.x + it.w + 0.3 && g.y >= it.y - 0.3 && g.y <= it.y + it.h + 0.3) {
        rt.selectedType = it.kind; rt.selectedId = it.id;
        rt.player.path = findPath(rt.player.x, rt.player.y, it.x + it.w * 0.5, it.y + it.h);
        renderSidePanel();
        return;
      }
    }
    if (g.x >= 0 && g.x < GRID && g.y >= 0 && g.y < GRID) {
      rt.player.path = findPath(rt.player.x, rt.player.y, g.x, g.y);
    }
  }

  function ensureOverlay() {
    if (overlayEl) return overlayEl;
    overlayEl = document.createElement('div');
    overlayEl.id = 'mall25dOverlay';
    overlayEl.className = 'cafe25d-overlay mall25d-theme';
    overlayEl.hidden = true;
    overlayEl.innerHTML =
      '<header class="c25-topbar">' +
        '<div class="c25-brand"><b>Trung tâm thương mại</b><span class="c25-badge">Không gian 2.5D</span></div>' +
        '<div class="c25-clock-pill"><span class="c25-dot" style="background:#e5c176"></span><span id="m25Clock">10:00 · Sáng</span></div>' +
        '<div class="c25-right">' +
          '<span class="c25-pill" id="m25Cash">0đ</span>' +
          '<span class="c25-pill" id="m25Energy">Năng lượng 100%</span>' +
          '<button type="button" class="c25-nav-btn" id="m25GoSalonBtn">Salon</button>' +
          '<button type="button" class="c25-nav-btn" id="m25GoCafeBtn">Cà phê</button>' +
          '<button type="button" class="c25-nav-btn" id="m25GoHomeBtn">Về nhà</button>' +
          '<button type="button" class="c25-nav-btn primary" id="m25CloseBtn">Về tiệm</button>' +
        '</div>' +
      '</header>' +
      '<div class="c25-body">' +
        '<div class="c25-stage-wrap">' +
          '<canvas id="mall25dCanvas" class="c25-canvas" aria-label="Không gian Trung tâm thương mại 2.5D"></canvas>' +
          '<div class="c25-hint">Chạm sảnh để dạo quanh · Chạm gian hàng, quầy túi mù, nước hoa hoặc NPC</div>' +
          '<div class="c25-stage-tools">' +
            '<button type="button" id="m25ZoomOut">-</button>' +
            '<button type="button" id="m25ZoomIn">+</button>' +
            '<button type="button" id="m25ResetView">Vừa khung</button>' +
            '<button type="button" id="m25ToggleLabels" class="active">Nhãn đồ</button>' +
          '</div>' +
        '</div>' +
        '<aside class="c25-side" id="m25Side"></aside>' +
      '</div>';

    document.body.appendChild(overlayEl);
    canvas = overlayEl.querySelector('#mall25dCanvas');
    ctx = canvas.getContext('2d');

    overlayEl.querySelector('#m25CloseBtn').onclick = () => close(false);
    overlayEl.querySelector('#m25GoHomeBtn').onclick = () => { close(true); if (window.Home25D && window.Home25D.open) window.Home25D.open(); };
    overlayEl.querySelector('#m25GoCafeBtn').onclick = () => { close(true); if (window.Cafe25D && window.Cafe25D.open) window.Cafe25D.open(); };
    overlayEl.querySelector('#m25GoSalonBtn').onclick = () => { close(true); if (window.Salon25D && window.Salon25D.open) window.Salon25D.open(); };
    overlayEl.querySelector('#m25ZoomIn').onclick = () => { rt.zoom = Math.min(1.5, rt.zoom + 0.12); };
    overlayEl.querySelector('#m25ZoomOut').onclick = () => { rt.zoom = Math.max(0.7, rt.zoom - 0.12); };
    overlayEl.querySelector('#m25ResetView').onclick = () => { rt.zoom = 0.82; rt.panX = 0; rt.panY = 0; };
    overlayEl.querySelector('#m25ToggleLabels').onclick = (e) => {
      rt.showLabels = !rt.showLabels;
      e.currentTarget.classList.toggle('active', rt.showLabels);
    };

    rt.resetInput = window.LocationSafety.input(canvas,rt,()=>opened,e=>{const r=canvas.getBoundingClientRect();handleCanvasClick(e.clientX-r.left,e.clientY-r.top);});
    return overlayEl;
  }

  function refresh() {
    if (!opened) return;
    syncNpcs();
    renderTopBar();
    renderSidePanel();
  }

  function open() {
    if (window.Sound) { window.Sound.setScene('mall'); window.Sound.play('door'); }
    window.LocationSafety.closeOthers('Mall25D');
    if(rt.resetInput)rt.resetInput();
    rt.player.x=5.5; rt.player.y=10.6; rt.player.path=[]; rt.player.targetAction=null; rt.pops && (rt.pops.length=0);
    ['Home25D', 'Cafe25D', 'Park25D', 'Restaurant25D', 'Salon25D'].forEach(k => {
      if (window[k] && window[k].isOpen && window[k].isOpen()) window[k].close(true);
    });
    ensureOverlay();
    opened = true;
    overlayEl.hidden = false;
    rt.zoom = 0.82; rt.panX = 0; rt.panY = 0;
    rt.selectedType = 'boutique'; rt.selectedId = 'boutique';
    for (const it of MALL_ITEMS) getSprite(it.img);
    getSprite('Assets/Home/Characters/an_nhien_25d.webp' + V);
    syncNpcs();
    renderTopBar();
    renderSidePanel();
    lastMs = performance.now();
    cancelAnimationFrame(rafId);
    rafId = requestAnimationFrame(renderFrame);
  }

  function close(silent) {
    if (window.Sound) { window.Sound.setScene('shop'); window.Sound.play('close'); }
    if (!opened) return;
    opened = false;
    if(rt.resetInput)rt.resetInput();
    rt.player.path=[]; rt.player.targetAction=null;
    cancelAnimationFrame(rafId);
    if (overlayEl) overlayEl.hidden = true;
    const B = bridge();
    if (!silent && B && B.render) B.render();
  }

  window.Mall25D = { open, close, isOpen: () => opened, refresh };
})();
