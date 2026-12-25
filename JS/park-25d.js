/* === An Nhiên Boutique v7.0.0: Công viên xanh 2.5D === */
(function () {
  'use strict';

  const V = '?v=' + (window.APP_VERSION || '7.0.0');
  const GRID = 12;
  const TILE_W = 84;
  const TILE_H = 42;
  const BALUSTRADE_H = 34;

  const PARK_ITEMS = [
    { id: 'kiosk', label: 'Lều gieo quẻ Thầy Minh', kind: 'kiosk', x: 1, y: 1, w: 2, h: 2, img: 'Assets/Park/fortune_kiosk.webp' + V, scale: 1.04, oy: 8 },
    { id: 'tree1', label: 'Cây hoa anh đào', kind: 'decor', x: 8, y: 1, w: 2, h: 2, img: 'Assets/Park/tree_blossom.webp' + V, scale: 0.98, oy: 8 },
    { id: 'fountain', label: 'Đài phun nước trung tâm', kind: 'fountain', x: 5, y: 5, w: 2, h: 2, img: 'Assets/Park/fountain.webp' + V, scale: 0.92, oy: 6 },
    { id: 'bench1', label: 'Ghế đá ven hồ', kind: 'bench', x: 1, y: 5, w: 1, h: 2, img: 'Assets/Park/bench_lamp.webp' + V, scale: 0.72, oy: 8 },
    { id: 'bench2', label: 'Ghế dưới tán hoa', kind: 'bench', x: 9, y: 6, w: 1, h: 2, img: 'Assets/Park/bench_lamp.webp' + V, scale: 0.72, oy: 8 },
    { id: 'tree2', label: 'Vườn hoa góc nam', kind: 'decor', x: 1, y: 9, w: 2, h: 2, img: 'Assets/Park/tree_blossom.webp' + V, scale: 0.88, oy: 8 }
  ];

  const NPC_SPOTS = [
    { x: 3.8, y: 3.4 },
    { x: 8.2, y: 3.8 },
    { x: 3.6, y: 8.6 },
    { x: 8.0, y: 9.4 }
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
  function getNpcLife() { if (!npcLife && window.CityNpcLife) npcLife = window.CityNpcLife.createController('park', isBlocked, GRID); return npcLife; }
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
    selectedType: 'fountain',
    selectedId: 'fountain',
    dragging: false,
    dragStartX: 0,
    dragStartY: 0,
    dragMoved: false,
    pops: []
  };

  function bridge() { return window.ParkBridge || null; }

  function isBlocked(gx, gy) {
    if (gx < 0 || gy < 0 || gx >= GRID || gy >= GRID) return true;
    for (const it of PARK_ITEMS) {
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
    const oy = h * 0.20 + rt.panY;
    return {
      x: ox + (gx - gy) * (TILE_W * 0.5) * rt.zoom,
      y: oy + (gx + gy) * (TILE_H * 0.5) * rt.zoom
    };
  }

  function screenToGrid(sx, sy) {
    const w = canvas ? canvas.clientWidth : 900;
    const h = canvas ? canvas.clientHeight : 600;
    const ox = w * 0.5 + rt.panX;
    const oy = h * 0.20 + rt.panY;
    const dx = (sx - ox) / (TILE_W * 0.5 * rt.zoom);
    const dy = (sy - oy) / (TILE_H * 0.5 * rt.zoom);
    return { x: (dx + dy) * 0.5, y: (dy - dx) * 0.5 };
  }

  function addPop(gx, gy, text, color) {
    rt.pops.push({ gx, gy, text, color: color || '#b7f0cc', t: 0 });
  }

  function syncNpcs() {
    const B = bridge();
    const list = B && B.getParkNpcs ? B.getParkNpcs() : [];
    const clk = B.getClock ? B.getClock() : { hour: 9 };
    const sched = (window.CityNpcLife && window.CityNpcLife.prioritizeBySchedule) ? window.CityNpcLife.prioritizeBySchedule('park', list, clk.hour, NPC_SPOTS.length) : list.slice(0, NPC_SPOTS.length);
    rt.npcs = sched.map((n, i) => ({
      ...n,
      x: NPC_SPOTS[i].x,
      y: NPC_SPOTS[i].y
    }));
    if (getNpcLife()) getNpcLife().sync(rt.npcs);
  }

  function drawPlaza() {
    const z = rt.zoom;
    // Soft stone balustrade on back edges (gx=0 & gy=0)
    const p00 = gridToScreen(0, 0);
    const pG0 = gridToScreen(GRID, 0);
    const p0G = gridToScreen(0, GRID);
    const bh = BALUSTRADE_H * z;

    ctx.fillStyle = '#c8d6c2';
    ctx.beginPath();
    ctx.moveTo(p00.x, p00.y);
    ctx.lineTo(p0G.x, p0G.y);
    ctx.lineTo(p0G.x, p0G.y - bh);
    ctx.lineTo(p00.x, p00.y - bh);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = 'rgba(72,96,74,.45)';
    ctx.lineWidth = 1.2;
    ctx.stroke();

    ctx.fillStyle = '#b9c9b3';
    ctx.beginPath();
    ctx.moveTo(p00.x, p00.y);
    ctx.lineTo(pG0.x, pG0.y);
    ctx.lineTo(pG0.x, pG0.y - bh);
    ctx.lineTo(p00.x, p00.y - bh);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Outdoor courtyard tiles: outer lawn grass + inner cream stone plaza
    for (let gy = 0; gy < GRID; gy++) {
      for (let gx = 0; gx < GRID; gx++) {
        const a = gridToScreen(gx, gy);
        const b = gridToScreen(gx + 1, gy);
        const c = gridToScreen(gx + 1, gy + 1);
        const d = gridToScreen(gx, gy + 1);
        const isLawn = (gx === 0 || gy === 0 || gx === GRID - 1 || (gy === GRID - 1 && gx < 2));
        ctx.beginPath();
        ctx.moveTo(a.x, a.y); ctx.lineTo(b.x, b.y);
        ctx.lineTo(c.x, c.y); ctx.lineTo(d.x, d.y);
        ctx.closePath();
        if (isLawn) {
          ctx.fillStyle = (gx + gy) % 2 === 0 ? '#79a878' : '#719f70';
          ctx.strokeStyle = 'rgba(46,78,48,.16)';
        } else {
          ctx.fillStyle = (gx + gy) % 2 === 0 ? '#e6decb' : '#ddd4be';
          ctx.strokeStyle = 'rgba(116,104,84,.22)';
        }
        ctx.fill();
        ctx.lineWidth = 1;
        ctx.stroke();
      }
    }

    // Thick stone base slab edge
    const pGG = gridToScreen(GRID, GRID);
    const slab = 15 * z;
    ctx.fillStyle = '#6f7e6c';
    ctx.beginPath();
    ctx.moveTo(p0G.x, p0G.y); ctx.lineTo(pGG.x, pGG.y);
    ctx.lineTo(pGG.x, pGG.y + slab); ctx.lineTo(p0G.x, p0G.y + slab);
    ctx.closePath(); ctx.fill();

    ctx.fillStyle = '#5a6857';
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
    ctx.fillStyle = active ? 'rgba(102,185,137,.95)' : 'rgba(18,30,25,.88)';
    ctx.strokeStyle = active ? '#daf8e6' : 'rgba(134,196,158,.52)';
    ctx.lineWidth = 1.2;
    ctx.beginPath();
    ctx.roundRect(rx, ry, w, h, 999);
    ctx.fill(); ctx.stroke();
    ctx.fillStyle = active ? '#0d1d14' : '#edf7f1';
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
      const actorKey = isPlayer ? 'owner' : ('park_npc_' + String((npcObj && npcObj.id) || name || 'npc'));
      const prop = isPlayer ? (!moving ? 'flower' : null) : (aiVis ? aiVis.prop : null);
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
    ctx.fillStyle = 'rgba(14,24,18,.32)';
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
    if (rt.showLabels && it.kind !== 'decor') {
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
    if (getNpcLife()) { const B = bridge(); const hr = (B && B.getClock) ? B.getClock().hour : 9; getNpcLife().step(rt.npcs, dt, ts, rt.player, hr); }

    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const cw = canvas.clientWidth || 900;
    const ch = canvas.clientHeight || 600;
    if (canvas.width !== Math.round(cw * dpr) || canvas.height !== Math.round(ch * dpr)) {
      canvas.width = Math.round(cw * dpr);
      canvas.height = Math.round(ch * dpr);
    }
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, cw, ch);

    const bg = ctx.createRadialGradient(cw * 0.48, ch * 0.38, 40, cw * 0.5, ch * 0.5, Math.max(cw, ch) * 0.72);
    bg.addColorStop(0, '#223a2f');
    bg.addColorStop(1, '#0e1914');
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, cw, ch);

    drawPlaza();

    const drawables = [];
    for (const it of PARK_ITEMS) {
      drawables.push({ depth: it.x + it.w + it.y + it.h - 0.8, run: () => drawProp(it) });
    }
    for (const n of rt.npcs) {
      const sp = n.portrait || 'Assets/iso/chibi_cust3.webp';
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
    const clk = B.getClock ? B.getClock() : { label: '08:00 · Sáng' };
    const life = B.getLife ? B.getLife() : { energy: 100 };
    overlayEl.querySelector('#p25Clock').textContent = clk.label;
    overlayEl.querySelector('#p25Cash').textContent = B.fmt(B.getCash());
    overlayEl.querySelector('#p25Energy').textContent = 'Năng lượng ' + Math.round(life.energy || 0) + '%';
  }

  function renderSidePanel() {
    const B = bridge();
    if (!overlayEl || !B) return;
    const side = overlayEl.querySelector('#p25Side');
    let html = '';

    if (rt.selectedType === 'npc') {
      const npc = rt.npcs.find(n => n.id === rt.selectedId);
      if (npc) {
        const satToday = B.hasWalkedWithNpcToday ? B.hasWalkedWithNpcToday(npc.id) : false;
        html += '<div class="c25-card">' +
          '<div class="c25-card-title"><h3>Gặp gỡ tại Công viên</h3><span>' + (npc.stageLabel || 'Quen biết') + '</span></div>' +
          '<div class="c25-npc-hero">' +
            '<img src="' + (npc.portraitReal || npc.portrait) + '" alt="' + npc.name + '">' +
            '<div><b>' + npc.name + '</b><small>' + npc.job + '</small><small>Thân thiết: ' + Math.round(npc.rel || 0) + '/100</small></div>' +
          '</div>' +
          '<p class="c25-quote">"Gió công viên hôm nay mát quá! Thật vui khi tình cờ gặp An Nhiên ở đây."</p>' +
          '<div class="c25-act-grid">' +
            '<button type="button" class="c25-act-btn primary full" id="p25WalkNpcBtn" ' + (satToday ? 'disabled' : '') + '>' +
              (satToday ? 'Đã tản bộ cùng nhau hôm nay' : 'Tản bộ trò chuyện (+6 thân thiết, +8 TT · 20p)') +
            '</button>' +
            '<button type="button" class="c25-act-btn" id="p25GiftNpcBtn">Tặng quà</button>' +
            '<button type="button" class="c25-act-btn" id="p25ProfileNpcBtn">Xem hồ sơ</button>' +
            (npc.canDate ? '<button type="button" class="c25-act-btn full" id="p25DateNpcBtn">Mời hẹn hò công viên</button>' : '') +
          '</div></div>';
      }
    } else if (rt.selectedType === 'kiosk') {
      const done = B.hasFortuneDoneToday ? B.hasFortuneDoneToday() : false;
      html += '<div class="c25-card">' +
        '<div class="c25-card-title"><h3>Lều gieo quẻ Thầy Minh</h3><span>Miễn phí</span></div>' +
        '<p class="c25-quote">Gieo một quẻ đầu ngày để nhận lộc may mắn cho tiệm Boutique và chỉ số tâm trạng.</p>' +
        '<button type="button" class="c25-act-btn primary full" id="p25FortuneBtn" style="width:100%" ' + (done ? 'disabled' : '') + '>' +
          (done ? 'Đã gieo quẻ hôm nay' : 'Gieo quẻ Thầy Minh (Miễn phí)') +
        '</button></div>';
    } else if (rt.selectedType === 'bench') {
      const rested = B.hasRestedAtParkToday ? B.hasRestedAtParkToday() : false;
      html += '<div class="c25-card">' +
        '<div class="c25-card-title"><h3>Ghế đá Công viên</h3><span>Thư giãn</span></div>' +
        '<p class="c25-quote">Ngồi nghỉ dưới tán cây mát, nghe tiếng nước chảy để hồi phục nhanh năng lượng.</p>' +
        '<button type="button" class="c25-act-btn primary full" id="p25BenchRestBtn" style="width:100%" ' + (rested ? 'disabled' : '') + '>' +
          (rested ? 'Đã ngồi nghỉ tại công viên hôm nay' : 'Ngồi nghỉ hóng gió (+10 NL, +8 TT · 15p)') +
        '</button></div>';
    } else {
      const walked = B.hasParkWalkedToday ? B.hasParkWalkedToday() : false;
      html += '<div class="c25-card">' +
        '<div class="c25-card-title"><h3>Đài phun nước trung tâm</h3><span>Tản bộ</span></div>' +
        '<p class="c25-quote">Đi dạo quanh đài phun nước, hít thở không khí trong lành giúp giải tỏa căng thẳng và tăng danh tiếng thân thiện.</p>' +
        '<button type="button" class="c25-act-btn primary full" id="p25ParkWalkBtn" style="width:100%" ' + (walked ? 'disabled' : '') + '>' +
          (walked ? 'Đã dạo công viên hôm nay' : 'Dạo bộ công viên (+14 TT, +1 DT · 25p)') +
        '</button></div>';
    }

    html += '<div class="c25-card">' +
      '<div class="c25-card-title"><h3>Người đang dạo công viên</h3><span>' + rt.npcs.length + ' người</span></div>' +
      '<div class="c25-guest-list">' +
      rt.npcs.map(n =>
        '<button type="button" class="c25-guest-chip ' + (rt.selectedType === 'npc' && rt.selectedId === n.id ? 'active' : '') + '" data-pnpc="' + n.id + '">' +
          '<img src="' + (n.portraitReal || n.portrait) + '" alt="' + n.name + '">' +
          '<div><b>' + n.name + '</b><small>' + n.job + ' · ' + Math.round(n.rel || 0) + '/100</small></div>' +
        '</button>'
      ).join('') +
      '</div></div>';

    html += '<div class="c25-card">' +
      '<div class="c25-card-title"><h3>Di chuyển nhanh trong công viên</h3><span>Chạm để tới</span></div>' +
      '<div class="c25-act-grid">' +
        '<button type="button" class="c25-act-btn" data-pjump="fountain">Đài phun nước</button>' +
        '<button type="button" class="c25-act-btn" data-pjump="kiosk">Lều gieo quẻ</button>' +
        '<button type="button" class="c25-act-btn" data-pjump="bench1">Ghế ven hồ</button>' +
        '<button type="button" class="c25-act-btn" data-pjump="bench2">Ghế tán hoa</button>' +
      '</div></div>';

    side.innerHTML = html;

    side.querySelectorAll('[data-pnpc]').forEach(btn => {
      btn.onclick = () => {
        const id = btn.getAttribute('data-pnpc');
        const npc = rt.npcs.find(x => x.id === id);
        if (!npc) return;
        rt.selectedType = 'npc';
        rt.selectedId = id;
        if (window.HomeChibiRig && window.HomeChibiRig.triggerBounce && npc) window.HomeChibiRig.triggerBounce('park_npc_' + String(npc.name || 'npc'), (npc.rel || 0) >= 50 ? 'love' : 'happy', 2.0);
        if (getNpcLife() && npc) getNpcLife().pauseNpc(npc.id, 8);
        rt.player.path = findPath(rt.player.x, rt.player.y, npc.x, npc.y + 1);
        renderSidePanel();
      };
    });

    side.querySelectorAll('[data-pjump]').forEach(btn => {
      btn.onclick = () => {
        const id = btn.getAttribute('data-pjump');
        const it = PARK_ITEMS.find(x => x.id === id);
        if (!it) return;
        rt.selectedType = it.kind;
        rt.selectedId = it.id;
        rt.player.path = findPath(rt.player.x, rt.player.y, it.x + it.w * 0.5, it.y + it.h);
        renderSidePanel();
      };
    });

    const walkBtn = side.querySelector('#p25ParkWalkBtn');
    if (walkBtn) walkBtn.onclick = () => {
      const r = B.doParkWalk ? B.doParkWalk() : { ok: false };
      if (r && r.ok) addPop(rt.player.x, rt.player.y, '+14 TT · +1 DT', '#9be2b8');
      refresh();
    };

    const fortBtn = side.querySelector('#p25FortuneBtn');
    if (fortBtn) fortBtn.onclick = () => {
      if (B.openFortune) B.openFortune();
    };

    const restBtn = side.querySelector('#p25BenchRestBtn');
    if (restBtn) restBtn.onclick = () => {
      const r = B.restAtParkBench ? B.restAtParkBench() : { ok: false };
      if (r && r.ok) addPop(rt.player.x, rt.player.y, '+10 NL · +8 TT', '#9be2b8');
      refresh();
    };

    const walkNpcBtn = side.querySelector('#p25WalkNpcBtn');
    if (walkNpcBtn) walkNpcBtn.onclick = () => {
      const r = B.walkWithNpcInPark ? B.walkWithNpcInPark(rt.selectedId) : { ok: false };
      if (r && r.ok) addPop(rt.player.x, rt.player.y, '+6 Thân thiết · +8 TT', '#f9c2d1');
      refresh();
    };

    const giftBtn = side.querySelector('#p25GiftNpcBtn');
    if (giftBtn) giftBtn.onclick = () => { if (B.openGift) B.openGift(rt.selectedId); };
    const profBtn = side.querySelector('#p25ProfileNpcBtn');
    if (profBtn) profBtn.onclick = () => { if (B.openProfile) B.openProfile(rt.selectedId); };
    const dateBtn = side.querySelector('#p25DateNpcBtn');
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
    for (const it of PARK_ITEMS) {
      if (it.kind === 'decor') continue;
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
    overlayEl.id = 'park25dOverlay';
    overlayEl.className = 'cafe25d-overlay park25d-theme';
    overlayEl.hidden = true;
    overlayEl.innerHTML =
      '<header class="c25-topbar">' +
        '<div class="c25-brand"><b>Công viên xanh</b><span class="c25-badge">Không gian 2.5D</span></div>' +
        '<div class="c25-clock-pill"><span class="c25-dot" style="background:#7fd4a2"></span><span id="p25Clock">08:00 · Sáng</span></div>' +
        '<div class="c25-right">' +
          '<span class="c25-pill" id="p25Cash">0đ</span>' +
          '<span class="c25-pill" id="p25Energy">Năng lượng 100%</span>' +
          '<button type="button" class="c25-nav-btn" id="p25GoCafeBtn">Cà phê</button>' +
          '<button type="button" class="c25-nav-btn" id="p25GoRestBtn">Nhà hàng</button>' +
          '<button type="button" class="c25-nav-btn" id="p25GoHomeBtn">Về nhà</button>' +
          '<button type="button" class="c25-nav-btn primary" id="p25CloseBtn">Về tiệm</button>' +
        '</div>' +
      '</header>' +
      '<div class="c25-body">' +
        '<div class="c25-stage-wrap">' +
          '<canvas id="park25dCanvas" class="c25-canvas" aria-label="Không gian Công viên 2.5D"></canvas>' +
          '<div class="c25-hint">Chạm lối đi để tản bộ · Chạm đài phun nước, lều gieo quẻ, ghế đá hoặc NPC</div>' +
          '<div class="c25-stage-tools">' +
            '<button type="button" id="p25ZoomOut">-</button>' +
            '<button type="button" id="p25ZoomIn">+</button>' +
            '<button type="button" id="p25ResetView">Vừa khung</button>' +
            '<button type="button" id="p25ToggleLabels" class="active">Nhãn đồ</button>' +
          '</div>' +
        '</div>' +
        '<aside class="c25-side" id="p25Side"></aside>' +
      '</div>';

    document.body.appendChild(overlayEl);
    canvas = overlayEl.querySelector('#park25dCanvas');
    ctx = canvas.getContext('2d');

    overlayEl.querySelector('#p25CloseBtn').onclick = () => close(false);
    overlayEl.querySelector('#p25GoHomeBtn').onclick = () => {
      close(true);
      if (window.Home25D && window.Home25D.open) window.Home25D.open();
    };
    overlayEl.querySelector('#p25GoCafeBtn').onclick = () => {
      close(true);
      if (window.Cafe25D && window.Cafe25D.open) window.Cafe25D.open();
    };
    overlayEl.querySelector('#p25GoRestBtn').onclick = () => {
      close(true);
      if (window.Restaurant25D && window.Restaurant25D.open) window.Restaurant25D.open();
    };
    overlayEl.querySelector('#p25ZoomIn').onclick = () => { rt.zoom = Math.min(1.5, rt.zoom + 0.12); };
    overlayEl.querySelector('#p25ZoomOut').onclick = () => { rt.zoom = Math.max(0.7, rt.zoom - 0.12); };
    overlayEl.querySelector('#p25ResetView').onclick = () => { rt.zoom = 0.82; rt.panX = 0; rt.panY = 0; };
    overlayEl.querySelector('#p25ToggleLabels').onclick = (e) => {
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
    if (window.Sound) { window.Sound.setScene('park'); window.Sound.play('door'); }
    window.LocationSafety.closeOthers('Park25D');
    if(rt.resetInput)rt.resetInput();
    rt.player.x=5.5; rt.player.y=10.6; rt.player.path=[]; rt.player.targetAction=null; rt.pops && (rt.pops.length=0);
    if (window.Home25D && window.Home25D.isOpen && window.Home25D.isOpen()) window.Home25D.close(true);
    if (window.Cafe25D && window.Cafe25D.isOpen && window.Cafe25D.isOpen()) window.Cafe25D.close(true);
    if (window.Restaurant25D && window.Restaurant25D.isOpen && window.Restaurant25D.isOpen()) window.Restaurant25D.close(true);
    ensureOverlay();
    opened = true;
    overlayEl.hidden = false;
    rt.zoom = 0.82; rt.panX = 0; rt.panY = 0;
    rt.selectedType = 'fountain'; rt.selectedId = 'fountain';
    for (const it of PARK_ITEMS) getSprite(it.img);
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

  window.Park25D = { open, close, isOpen: () => opened, refresh };
})();
