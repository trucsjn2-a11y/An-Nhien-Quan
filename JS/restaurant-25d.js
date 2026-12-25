/* === An Nhiên Boutique v7.0.0: Nhà hàng Minh Khôi 2.5D === */
(function () {
  'use strict';

  const V = '?v=' + (window.APP_VERSION || '7.0.0');
  const GRID = 12;
  const TILE_W = 84;
  const TILE_H = 42;
  const WALL_H = 128;

  const REST_MENU = [
    { id: 'steak_herb', name: 'Bò bít tết sốt tiêu đen', cost: 120, energy: 30, mood: 16, mins: 30, desc: 'Thăn bò áp chảo mềm mọng, đậm vị thảo mộc' },
    { id: 'salmon_butter', name: 'Cá hồi áp chảo bơ chanh', cost: 105, energy: 26, mood: 14, mins: 25, desc: 'Da giòn thơm béo nhẹ, phục hồi thể lực nhanh' },
    { id: 'truffle_pasta', name: 'Mì Ý nấm Truffle kem tươi', cost: 85, energy: 22, mood: 12, mins: 20, desc: 'Món đặc trưng của bếp trưởng Minh Khôi' },
    { id: 'tiramisu_wine', name: 'Tiramisu & Vang nho đỏ', cost: 70, energy: 14, mood: 20, mins: 20, desc: 'Tráng miệng ngọt dịu, thư giãn cuối ngày' }
  ];

  const REST_ITEMS = [
    { id: 'kitchen', label: 'Bếp mở Minh Khôi', kind: 'kitchen', x: 1, y: 0, w: 3, h: 2, img: 'Assets/Restaurant/open_kitchen.webp' + V, scale: 1.02, oy: 10 },
    { id: 'wine', label: 'Tủ rượu vang', kind: 'wine', x: 6, y: 0, w: 1, h: 1, img: 'Assets/Restaurant/wine_cabinet.webp' + V, scale: 1.05, oy: 6 },
    { id: 'piano', label: 'Góc dương cầm', kind: 'piano', x: 9, y: 0, w: 2, h: 2, img: 'Assets/Restaurant/piano_corner.webp' + V, scale: 0.88, oy: 8 },
    { id: 'dtable1', label: 'Bàn nến cửa sổ', kind: 'dtable', x: 1, y: 6, w: 2, h: 2, img: 'Assets/Restaurant/dining_table.webp' + V, scale: 0.86, oy: 8 },
    { id: 'dtable2', label: 'Bàn VIP trung tâm', kind: 'dtable', x: 5, y: 5, w: 2, h: 2, img: 'Assets/Restaurant/dining_table.webp' + V, scale: 0.86, oy: 8 },
    { id: 'dtable3', label: 'Bàn góc lãng mạn', kind: 'dtable', x: 8, y: 8, w: 2, h: 2, img: 'Assets/Restaurant/dining_table.webp' + V, scale: 0.84, oy: 8 }
  ];

  const NPC_SPOTS = [
    { x: 3.6, y: 3.2 },
    { x: 1.6, y: 9.0 },
    { x: 7.8, y: 5.8 },
    { x: 6.4, y: 9.6 }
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
  function getNpcLife() { if (!npcLife && window.CityNpcLife) npcLife = window.CityNpcLife.createController('restaurant', isBlocked, GRID); return npcLife; }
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
    selectedType: 'kitchen',
    selectedId: 'kitchen',
    dragging: false,
    dragStartX: 0,
    dragStartY: 0,
    dragMoved: false,
    pops: []
  };

  function bridge() { return window.RestaurantBridge || null; }

  function isBlocked(gx, gy) {
    if (gx < 0 || gy < 0 || gx >= GRID || gy >= GRID) return true;
    for (const it of REST_ITEMS) {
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
    rt.pops.push({ gx, gy, text, color: color || '#f6d497', t: 0 });
  }

  function syncNpcs() {
    const B = bridge();
    const list = B && B.getRestaurantNpcs ? B.getRestaurantNpcs() : [];
    const clk = B.getClock ? B.getClock() : { hour: 9 };
    const sched = (window.CityNpcLife && window.CityNpcLife.prioritizeBySchedule) ? window.CityNpcLife.prioritizeBySchedule('restaurant', list, clk.hour, NPC_SPOTS.length) : list.slice(0, NPC_SPOTS.length);
    rt.npcs = sched.map((n, i) => ({
      ...n,
      x: NPC_SPOTS[i].x,
      y: NPC_SPOTS[i].y
    }));
    if (getNpcLife()) getNpcLife().sync(rt.npcs);
  }

  function drawRoom() {
    const z = rt.zoom;
    const p00 = gridToScreen(0, 0);
    const pG0 = gridToScreen(GRID, 0);
    const p0G = gridToScreen(0, GRID);
    const wh = WALL_H * z;

    // Back-left warm wainscoting wall
    ctx.fillStyle = '#4e2f35';
    ctx.beginPath();
    ctx.moveTo(p00.x, p00.y); ctx.lineTo(p0G.x, p0G.y);
    ctx.lineTo(p0G.x, p0G.y - wh); ctx.lineTo(p00.x, p00.y - wh);
    ctx.closePath(); ctx.fill();
    ctx.strokeStyle = 'rgba(228,176,118,.35)';
    ctx.lineWidth = 1.4; ctx.stroke();

    // Evening river-view window on back-left wall
    const w1 = gridToScreen(0, 2.0);
    const w2 = gridToScreen(0, 5.2);
    const wGrad = ctx.createLinearGradient(w1.x, w1.y - wh * 0.84, w2.x, w2.y - wh * 0.22);
    wGrad.addColorStop(0, '#2c3d63');
    wGrad.addColorStop(0.6, '#5c4d6e');
    wGrad.addColorStop(1, '#d89b6e');
    ctx.fillStyle = wGrad;
    ctx.beginPath();
    ctx.moveTo(w1.x, w1.y - wh * 0.22); ctx.lineTo(w2.x, w2.y - wh * 0.22);
    ctx.lineTo(w2.x, w2.y - wh * 0.84); ctx.lineTo(w1.x, w1.y - wh * 0.84);
    ctx.closePath(); ctx.fill();
    ctx.strokeStyle = '#c89a64';
    ctx.lineWidth = 2.4 * z; ctx.stroke();

    // Back-right deep cream-walnut wall
    ctx.fillStyle = '#3f242a';
    ctx.beginPath();
    ctx.moveTo(p00.x, p00.y); ctx.lineTo(pG0.x, pG0.y);
    ctx.lineTo(pG0.x, pG0.y - wh); ctx.lineTo(p00.x, p00.y - wh);
    ctx.closePath(); ctx.fill();
    ctx.strokeStyle = 'rgba(228,176,118,.35)';
    ctx.lineWidth = 1.4; ctx.stroke();

    // Fine-dining warm parquet floor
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
        ctx.fillStyle = (gx + gy) % 2 === 0 ? '#d8c2a6' : '#ceb596';
        ctx.fill();
        ctx.strokeStyle = 'rgba(110,74,52,.22)';
        ctx.lineWidth = 1; ctx.stroke();
      }
    }

    // Thick walnut slab border
    const pGG = gridToScreen(GRID, GRID);
    const slab = 15 * z;
    ctx.fillStyle = '#5e3c30';
    ctx.beginPath();
    ctx.moveTo(p0G.x, p0G.y); ctx.lineTo(pGG.x, pGG.y);
    ctx.lineTo(pGG.x, pGG.y + slab); ctx.lineTo(p0G.x, p0G.y + slab);
    ctx.closePath(); ctx.fill();

    ctx.fillStyle = '#472c23';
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
    ctx.fillStyle = active ? 'rgba(228,176,100,.95)' : 'rgba(30,17,22,.9)';
    ctx.strokeStyle = active ? '#fff1d1' : 'rgba(228,176,118,.52)';
    ctx.lineWidth = 1.2;
    ctx.beginPath();
    ctx.roundRect(rx, ry, w, h, 999);
    ctx.fill(); ctx.stroke();
    ctx.fillStyle = active ? '#21110b' : '#faf0e8';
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
      const actorKey = isPlayer ? 'owner' : ('rest_npc_' + String((npcObj && npcObj.id) || name || 'npc'));
      const prop = isPlayer ? (!moving ? 'drink' : null) : (aiVis ? aiVis.prop : null);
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
        ambientTint: 'warm'
      });
      if (rt.showLabels || selected) {
        drawLabel(p.x, p.y - 104 * z, name, selected);
      }
      return;
    }
    ctx.save();
    ctx.fillStyle = 'rgba(20,10,14,.36)';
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
      const baseW = TILE_W * Math.max(it.w, it.h) * (it.scale || 1.2) * z;
      const ratio = rec.img.naturalHeight / Math.max(1, rec.img.naturalWidth);
      const drawW = baseW;
      const drawH = drawW * ratio;
      ctx.drawImage(rec.img, p.x - drawW * 0.5, p.y - drawH + (it.oy || 8) * z + (it.h * TILE_H * 0.25 * z), drawW, drawH);
    }
    const active = rt.selectedType === it.kind && rt.selectedId === it.id;
    if (rt.showLabels) {
      drawLabel(p.x, p.y - (it.kind === 'kitchen' ? 148 : 34) * z, it.label, active);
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
        if (!rt.player.path.length && rt.player.targetAction) {
          const fn = rt.player.targetAction;
          rt.player.targetAction = null;
          fn();
        }
      } else {
        rt.player.x += (dx / dist) * step;
        rt.player.y += (dy / dist) * step;
      }
    }
    if (getNpcLife()) { const B = bridge(); const hr = (B && B.getClock) ? B.getClock().hour : 12; getNpcLife().step(rt.npcs, dt, ts, rt.player, hr); }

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
    bg.addColorStop(0, '#3a2027');
    bg.addColorStop(1, '#150c0f');
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, cw, ch);

    drawRoom();

    const drawables = [];
    for (const it of REST_ITEMS) {
      drawables.push({ depth: it.x + it.w + it.y + it.h - 0.8, run: () => drawProp(it) });
    }
    for (const n of rt.npcs) {
      const sp = n.portrait || 'Assets/iso/chibi_male_minh_khoi.webp';
      drawables.push({
        depth: n.x + n.y + 0.15,
        run: () => drawChibi(n.x, n.y, sp, n.name + (n.id === 'minh_khoi' ? ' · Bếp trưởng' : ''), rt.selectedType === 'npc' && rt.selectedId === n.id)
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
    const clk = B.getClock ? B.getClock() : { label: '19:00 · Tối' };
    const life = B.getLife ? B.getLife() : { energy: 100 };
    overlayEl.querySelector('#r25Clock').textContent = clk.label;
    overlayEl.querySelector('#r25Cash').textContent = B.fmt(B.getCash());
    overlayEl.querySelector('#r25Energy').textContent = 'Năng lượng ' + Math.round(life.energy || 0) + '%';
  }

  function renderSidePanel() {
    const B = bridge();
    if (!overlayEl || !B) return;
    const side = overlayEl.querySelector('#r25Side');
    let html = '';

    if (rt.selectedType === 'npc') {
      const npc = rt.npcs.find(n => n.id === rt.selectedId);
      if (npc) {
        const dinedToday = B.hasDinedWithNpcToday ? B.hasDinedWithNpcToday(npc.id) : false;
        html += '<div class="c25-card">' +
          '<div class="c25-card-title"><h3>' + (npc.id === 'minh_khoi' ? 'Bếp trưởng & Chủ nhà hàng' : 'Khách dùng bữa') + '</h3><span>' + (npc.stageLabel || 'Quen biết') + '</span></div>' +
          '<div class="c25-npc-hero">' +
            '<img src="' + (npc.portraitReal || npc.portrait) + '" alt="' + npc.name + '">' +
            '<div><b>' + npc.name + '</b><small>' + npc.job + '</small><small>Thân thiết: ' + Math.round(npc.rel || 0) + '/100</small></div>' +
          '</div>' +
          '<p class="c25-quote">' + (npc.id === 'minh_khoi'
            ? '"Hôm nay anh chuẩn bị món đặc biệt vừa ra lò, An Nhiên ngồi bàn nến cho anh mang lên nhé."'
            : '"Không gian ở đây ấm cúng quá! An Nhiên có muốn ngồi dùng bữa và bàn chuyện thời trang không?"') + '</p>' +
          '<div class="c25-act-grid">' +
            '<button type="button" class="c25-act-btn primary full" id="r25DineNpcBtn" ' + (dinedToday ? 'disabled' : '') + '>' +
              (dinedToday ? 'Đã dùng bữa cùng nhau hôm nay' : 'Dùng bữa trò chuyện (+8 thân thiết, +10 TT · 25p)') +
            '</button>' +
            '<button type="button" class="c25-act-btn" id="r25GiftNpcBtn">Tặng quà</button>' +
            '<button type="button" class="c25-act-btn" id="r25ProfileNpcBtn">Xem hồ sơ</button>' +
            (npc.canDate ? '<button type="button" class="c25-act-btn full" id="r25DateNpcBtn">Hẹn hò bữa tối lãng mạn</button>' : '') +
          '</div></div>';
      }
    } else if (rt.selectedType === 'wine') {
      const done = B.hasWineTastedToday ? B.hasWineTastedToday() : false;
      html += '<div class="c25-card">' +
        '<div class="c25-card-title"><h3>Tủ rượu vang & Kết giao</h3><span>60.000đ</span></div>' +
        '<p class="c25-quote">Thưởng thức ly vang nho tuyển chọn và trò chuyện cùng giới đối tác, khách VIP tại nhà hàng.</p>' +
        '<button type="button" class="c25-act-btn primary full" id="r25WineBtn" style="width:100%" ' + (done ? 'disabled' : '') + '>' +
          (done ? 'Đã nếm rượu kết giao hôm nay' : 'Nếm rượu kết giao (+2 DT, +10 TT · 60.000đ)') +
        '</button></div>';
    } else if (rt.selectedType === 'piano') {
      const done = B.hasPianoListenedToday ? B.hasPianoListenedToday() : false;
      html += '<div class="c25-card">' +
        '<div class="c25-card-title"><h3>Góc dương cầm cổ điển</h3><span>Miễn phí</span></div>' +
        '<p class="c25-quote">Lắng nghe giai điệu dương cầm nhẹ nhàng dưới ánh đèn vàng giúp khơi nguồn cảm hứng phối đồ.</p>' +
        '<button type="button" class="c25-act-btn primary full" id="r25PianoBtn" style="width:100%" ' + (done ? 'disabled' : '') + '>' +
          (done ? 'Đã thưởng thức nhạc hôm nay' : 'Nghe nhạc dương cầm (+12 TT, +8 XP · 15p)') +
        '</button></div>';
    } else if (rt.selectedType === 'dtable') {
      const it = REST_ITEMS.find(x => x.id === rt.selectedId) || REST_ITEMS[3];
      const rested = B.hasRestedAtRestToday ? B.hasRestedAtRestToday() : false;
      html += '<div class="c25-card">' +
        '<div class="c25-card-title"><h3>' + it.label + '</h3><span>Bàn ăn 2.5D</span></div>' +
        '<p class="c25-quote">Bàn phủ khăn kem thắp nến ấm áp. Bạn có thể nghỉ chân hoặc chọn một vị khách bên dưới để dùng bữa cùng.</p>' +
        '<button type="button" class="c25-act-btn primary full" id="r25TableRestBtn" style="width:100%" ' + (rested ? 'disabled' : '') + '>' +
          (rested ? 'Đã nghỉ chân tại bàn hôm nay' : 'Ngồi thư giãn ánh nến (+10 NL, +10 TT · 15p)') +
        '</button></div>';
    } else {
      html += '<div class="c25-card">' +
        '<div class="c25-card-title"><h3>Thực đơn Nhà hàng</h3><span>Bếp mở Minh Khôi</span></div>' +
        '<div class="c25-menu-list">' +
        REST_MENU.map(m =>
          '<button type="button" class="c25-menu-item" data-rmenu="' + m.id + '">' +
            '<div><b>' + m.name + '</b><small>+' + m.energy + ' NL · +' + m.mood + ' TT · ' + m.mins + ' phút</small></div>' +
            '<span class="c25-price">' + B.fmt(m.cost) + '</span>' +
          '</button>'
        ).join('') +
        '</div></div>';
    }

    html += '<div class="c25-card">' +
      '<div class="c25-card-title"><h3>Đang có mặt tại Nhà hàng</h3><span>' + rt.npcs.length + ' người</span></div>' +
      '<div class="c25-guest-list">' +
      rt.npcs.map(n =>
        '<button type="button" class="c25-guest-chip ' + (rt.selectedType === 'npc' && rt.selectedId === n.id ? 'active' : '') + '" data-rnpc="' + n.id + '">' +
          '<img src="' + (n.portraitReal || n.portrait) + '" alt="' + n.name + '">' +
          '<div><b>' + n.name + (n.id === 'minh_khoi' ? ' · Bếp trưởng' : '') + '</b><small>' + n.job + ' · ' + Math.round(n.rel || 0) + '/100</small></div>' +
        '</button>'
      ).join('') +
      '</div></div>';

    html += '<div class="c25-card">' +
      '<div class="c25-card-title"><h3>Di chuyển nhanh trong nhà hàng</h3><span>Chạm để tới</span></div>' +
      '<div class="c25-act-grid">' +
        '<button type="button" class="c25-act-btn" data-rjump="kitchen">Bếp mở</button>' +
        '<button type="button" class="c25-act-btn" data-rjump="wine">Tủ rượu vang</button>' +
        '<button type="button" class="c25-act-btn" data-rjump="piano">Góc dương cầm</button>' +
        '<button type="button" class="c25-act-btn" data-rjump="dtable1">Bàn nến cửa sổ</button>' +
      '</div></div>';

    side.innerHTML = html;

    side.querySelectorAll('[data-rmenu]').forEach(btn => {
      btn.onclick = () => {
        const m = REST_MENU.find(x => x.id === btn.getAttribute('data-rmenu'));
        if (!m) return;
        const r = B.orderRestaurantDish ? B.orderRestaurantDish(m) : { ok: false };
        if (r && r.ok) addPop(rt.player.x, rt.player.y, '+' + m.energy + ' NL · +' + m.mood + ' TT', '#f6d497');
        refresh();
      };
    });

    side.querySelectorAll('[data-rnpc]').forEach(btn => {
      btn.onclick = () => {
        const id = btn.getAttribute('data-rnpc');
        const npc = rt.npcs.find(x => x.id === id);
        if (!npc) return;
        rt.selectedType = 'npc';
        rt.selectedId = id;
        if (window.HomeChibiRig && window.HomeChibiRig.triggerBounce && npc) window.HomeChibiRig.triggerBounce('rest_npc_' + String(npc.name || 'npc'), (npc.rel || 0) >= 50 ? 'love' : 'happy', 2.0);
        if (getNpcLife() && npc) getNpcLife().pauseNpc(npc.id, 8);
        rt.player.path = findPath(rt.player.x, rt.player.y, npc.x, npc.y + 1);
        renderSidePanel();
      };
    });

    side.querySelectorAll('[data-rjump]').forEach(btn => {
      btn.onclick = () => {
        const id = btn.getAttribute('data-rjump');
        const it = REST_ITEMS.find(x => x.id === id);
        if (!it) return;
        rt.selectedType = it.kind;
        rt.selectedId = it.id;
        rt.player.path = findPath(rt.player.x, rt.player.y, it.x + it.w * 0.5, it.y + it.h);
        renderSidePanel();
      };
    });

    const wineBtn = side.querySelector('#r25WineBtn');
    if (wineBtn) wineBtn.onclick = () => {
      const r = B.tasteWineAtRest ? B.tasteWineAtRest() : { ok: false };
      if (r && r.ok) addPop(rt.player.x, rt.player.y, '+2 DT · +10 TT', '#f6d497');
      refresh();
    };

    const pianoBtn = side.querySelector('#r25PianoBtn');
    if (pianoBtn) pianoBtn.onclick = () => {
      const r = B.listenPianoAtRest ? B.listenPianoAtRest() : { ok: false };
      if (r && r.ok) addPop(rt.player.x, rt.player.y, '+12 TT · +8 XP', '#f9c2d1');
      refresh();
    };

    const restBtn = side.querySelector('#r25TableRestBtn');
    if (restBtn) restBtn.onclick = () => {
      const r = B.restAtRestTable ? B.restAtRestTable() : { ok: false };
      if (r && r.ok) addPop(rt.player.x, rt.player.y, '+10 NL · +10 TT', '#b7f0cc');
      refresh();
    };

    const dineBtn = side.querySelector('#r25DineNpcBtn');
    if (dineBtn) dineBtn.onclick = () => {
      const r = B.dineWithNpcInRest ? B.dineWithNpcInRest(rt.selectedId) : { ok: false };
      if (r && r.ok) addPop(rt.player.x, rt.player.y, '+8 Thân thiết · +10 TT', '#f9c2d1');
      refresh();
    };

    const giftBtn = side.querySelector('#r25GiftNpcBtn');
    if (giftBtn) giftBtn.onclick = () => { if (B.openGift) B.openGift(rt.selectedId); };
    const profBtn = side.querySelector('#r25ProfileNpcBtn');
    if (profBtn) profBtn.onclick = () => { if (B.openProfile) B.openProfile(rt.selectedId); };
    const dateBtn = side.querySelector('#r25DateNpcBtn');
    if (dateBtn) dateBtn.onclick = () => { if (B.openDate) B.openDate(rt.selectedId); };
  }

  function handleCanvasClick(sx, sy) {
    const z = rt.zoom;
    for (const n of rt.npcs) {
      const p = gridToScreen(n.x, n.y);
      if (Math.abs(sx - p.x) < 30 * z && sy >= p.y - 90 * z && sy <= p.y + 12 * z) {
        rt.selectedType = 'npc';
        rt.selectedId = n.id;
        rt.player.path = findPath(rt.player.x, rt.player.y, n.x, n.y + 1);
        renderSidePanel();
        return;
      }
    }
    const g = screenToGrid(sx, sy);
    for (const it of REST_ITEMS) {
      if (g.x >= it.x - 0.3 && g.x <= it.x + it.w + 0.3 && g.y >= it.y - 0.3 && g.y <= it.y + it.h + 0.3) {
        rt.selectedType = it.kind;
        rt.selectedId = it.id;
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
    overlayEl.id = 'rest25dOverlay';
    overlayEl.className = 'cafe25d-overlay rest25d-theme';
    overlayEl.hidden = true;
    overlayEl.innerHTML =
      '<header class="c25-topbar">' +
        '<div class="c25-brand"><b>Nhà hàng Minh Khôi</b><span class="c25-badge">Không gian 2.5D</span></div>' +
        '<div class="c25-clock-pill"><span class="c25-dot" style="background:#e4b064"></span><span id="r25Clock">19:00 · Tối</span></div>' +
        '<div class="c25-right">' +
          '<span class="c25-pill" id="r25Cash">0đ</span>' +
          '<span class="c25-pill" id="r25Energy">Năng lượng 100%</span>' +
          '<button type="button" class="c25-nav-btn" id="r25GoParkBtn">Công viên</button>' +
          '<button type="button" class="c25-nav-btn" id="r25GoCafeBtn">Cà phê</button>' +
          '<button type="button" class="c25-nav-btn" id="r25GoHomeBtn">Về nhà</button>' +
          '<button type="button" class="c25-nav-btn primary" id="r25CloseBtn">Về tiệm</button>' +
        '</div>' +
      '</header>' +
      '<div class="c25-body">' +
        '<div class="c25-stage-wrap">' +
          '<canvas id="rest25dCanvas" class="c25-canvas" aria-label="Không gian Nhà hàng Minh Khôi 2.5D"></canvas>' +
          '<div class="c25-hint">Chạm sàn để đi lại · Chạm bếp mở, tủ rượu, góc dương cầm, bàn ăn hoặc NPC</div>' +
          '<div class="c25-stage-tools">' +
            '<button type="button" id="r25ZoomOut">-</button>' +
            '<button type="button" id="r25ZoomIn">+</button>' +
            '<button type="button" id="r25ResetView">Vừa khung</button>' +
            '<button type="button" id="r25ToggleLabels" class="active">Nhãn đồ</button>' +
          '</div>' +
        '</div>' +
        '<aside class="c25-side" id="r25Side"></aside>' +
      '</div>';

    document.body.appendChild(overlayEl);
    canvas = overlayEl.querySelector('#rest25dCanvas');
    ctx = canvas.getContext('2d');

    overlayEl.querySelector('#r25CloseBtn').onclick = () => close(false);
    overlayEl.querySelector('#r25GoHomeBtn').onclick = () => {
      close(true);
      if (window.Home25D && window.Home25D.open) window.Home25D.open();
    };
    overlayEl.querySelector('#r25GoParkBtn').onclick = () => {
      close(true);
      if (window.Park25D && window.Park25D.open) window.Park25D.open();
    };
    overlayEl.querySelector('#r25GoCafeBtn').onclick = () => {
      close(true);
      if (window.Cafe25D && window.Cafe25D.open) window.Cafe25D.open();
    };
    overlayEl.querySelector('#r25ZoomIn').onclick = () => { rt.zoom = Math.min(1.5, rt.zoom + 0.12); };
    overlayEl.querySelector('#r25ZoomOut').onclick = () => { rt.zoom = Math.max(0.7, rt.zoom - 0.12); };
    overlayEl.querySelector('#r25ResetView').onclick = () => { rt.zoom = 0.82; rt.panX = 0; rt.panY = 0; };
    overlayEl.querySelector('#r25ToggleLabels').onclick = (e) => {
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
    if (window.Sound) { window.Sound.setScene('restaurant'); window.Sound.play('door'); }
    window.LocationSafety.closeOthers('Restaurant25D');
    if(rt.resetInput)rt.resetInput();
    rt.player.x=5.0; rt.player.y=10.6; rt.player.path=[]; rt.player.targetAction=null; rt.pops && (rt.pops.length=0);
    if (window.Home25D && window.Home25D.isOpen && window.Home25D.isOpen()) window.Home25D.close(true);
    if (window.Cafe25D && window.Cafe25D.isOpen && window.Cafe25D.isOpen()) window.Cafe25D.close(true);
    if (window.Park25D && window.Park25D.isOpen && window.Park25D.isOpen()) window.Park25D.close(true);
    ensureOverlay();
    opened = true;
    overlayEl.hidden = false;
    rt.zoom = 0.82; rt.panX = 0; rt.panY = 0;
    rt.selectedType = 'kitchen'; rt.selectedId = 'kitchen';
    for (const it of REST_ITEMS) getSprite(it.img);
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

  window.Restaurant25D = { open, close, isOpen: () => opened, refresh };
})();
