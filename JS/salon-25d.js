/* === An Nhiên Boutique v7.1.0: Salon Làm đẹp 2.5D === */
(function () {
  'use strict';

  const V = '?v=' + (window.APP_VERSION || '7.1.0');
  const GRID = 12;
  const TILE_W = 84;
  const TILE_H = 42;
  const WALL_H = 128;

  const SALON_ITEMS = [
    { id: 'styling1', label: 'Ghế tạo mẫu tóc', kind: 'styling', x: 1, y: 0, w: 2, h: 2, img: 'Assets/Salon/styling_station.webp' + V, scale: 0.96, oy: 8 },
    { id: 'shampoo', label: 'Bồn gội dưỡng sinh', kind: 'shampoo', x: 8, y: 0, w: 2, h: 2, img: 'Assets/Salon/shampoo_bed.webp' + V, scale: 0.96, oy: 8 },
    { id: 'skincare', label: 'Quầy mỹ phẩm & Skincare', kind: 'skincare', x: 1, y: 7, w: 2, h: 2, img: 'Assets/Salon/skincare_bar.webp' + V, scale: 0.96, oy: 8 },
    { id: 'lounge', label: 'Sofa chờ & Catalogue tóc', kind: 'lounge', x: 8, y: 7, w: 2, h: 2, img: 'Assets/Salon/salon_lounge.webp' + V, scale: 0.94, oy: 8 }
  ];

  const NPC_SPOTS = [
    { x: 3.8, y: 3.0 },
    { x: 8.2, y: 3.4 },
    { x: 4.8, y: 7.6 },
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
  function getNpcLife() { if (!npcLife && window.CityNpcLife) npcLife = window.CityNpcLife.createController('salon', isBlocked, GRID); return npcLife; }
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
    selectedType: 'styling',
    selectedId: 'styling1',
    dragging: false,
    dragStartX: 0,
    dragStartY: 0,
    dragMoved: false,
    pops: [],
    stylingAnim: 0, // >0 while stylist performs hair animation
    sparkles: []
  };

  function bridge() { return window.SalonBridge || null; }

  function isBlocked(gx, gy) {
    if (gx < 0 || gy < 0 || gx >= GRID || gy >= GRID) return true;
    for (const it of SALON_ITEMS) {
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
    rt.pops.push({ gx, gy, text, color: color || '#ffc7d8', t: 0 });
  }

  function startStylingAnimation(onComplete) {
    rt.stylingAnim = 1.8;
    rt.sparkles = [];
    for (let i = 0; i < 16; i++) {
      rt.sparkles.push({
        ang: (Math.PI * 2 * i) / 16,
        r: 18 + Math.random() * 28,
        yOff: -25 - Math.random() * 55,
        phase: Math.random() * Math.PI * 2
      });
    }
    rt.player.x = 5.2;
    rt.player.y = 2.3;
    rt.player.path = [];
    addPop(2.2, 2.3, 'Đang tạo kiểu tóc & trang điểm...', '#ffd5e2');
    setTimeout(() => {
      if (onComplete) onComplete();
    }, 1500);
  }

  function syncNpcs() {
    const B = bridge();
    const list = B && B.getSalonNpcs ? B.getSalonNpcs() : [];
    const clk = B.getClock ? B.getClock() : { hour: 9 };
    const sched = (window.CityNpcLife && window.CityNpcLife.prioritizeBySchedule) ? window.CityNpcLife.prioritizeBySchedule('salon', list, clk.hour, NPC_SPOTS.length) : list.slice(0, NPC_SPOTS.length);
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

    // Back-left soft blush-cream wall
    ctx.fillStyle = '#f2e4e8';
    ctx.beginPath();
    ctx.moveTo(p00.x, p00.y); ctx.lineTo(p0G.x, p0G.y);
    ctx.lineTo(p0G.x, p0G.y - wh); ctx.lineTo(p00.x, p00.y - wh);
    ctx.closePath(); ctx.fill();
    ctx.strokeStyle = 'rgba(202,150,166,.45)';
    ctx.lineWidth = 1.4; ctx.stroke();

    // Tall sunlit frosted boutique window
    const w1 = gridToScreen(0, 1.9);
    const w2 = gridToScreen(0, 5.1);
    const wGrad = ctx.createLinearGradient(w1.x, w1.y - wh * 0.85, w2.x, w2.y - wh * 0.18);
    wGrad.addColorStop(0, '#ffeef3');
    wGrad.addColorStop(1, '#f9d9e4');
    ctx.fillStyle = wGrad;
    ctx.beginPath();
    ctx.moveTo(w1.x, w1.y - wh * 0.18); ctx.lineTo(w2.x, w2.y - wh * 0.18);
    ctx.lineTo(w2.x, w2.y - wh * 0.85); ctx.lineTo(w1.x, w1.y - wh * 0.85);
    ctx.closePath(); ctx.fill();
    ctx.strokeStyle = '#d4a373';
    ctx.lineWidth = 2.4 * z; ctx.stroke();

    // Back-right warm rose-ivory wall
    ctx.fillStyle = '#e8d7dc';
    ctx.beginPath();
    ctx.moveTo(p00.x, p00.y); ctx.lineTo(pG0.x, pG0.y);
    ctx.lineTo(pG0.x, pG0.y - wh); ctx.lineTo(p00.x, p00.y - wh);
    ctx.closePath(); ctx.fill();
    ctx.strokeStyle = 'rgba(202,150,166,.45)';
    ctx.lineWidth = 1.4; ctx.stroke();

    // Soft terrazzo cream-blush floor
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
        ctx.fillStyle = (gx + gy) % 2 === 0 ? '#f6ecee' : '#eee0e3';
        ctx.fill();
        ctx.strokeStyle = 'rgba(186,142,154,.24)';
        ctx.lineWidth = 1; ctx.stroke();
      }
    }

    const pGG = gridToScreen(GRID, GRID);
    const slab = 15 * z;
    ctx.fillStyle = '#9c7280';
    ctx.beginPath();
    ctx.moveTo(p0G.x, p0G.y); ctx.lineTo(pGG.x, pGG.y);
    ctx.lineTo(pGG.x, pGG.y + slab); ctx.lineTo(p0G.x, p0G.y + slab);
    ctx.closePath(); ctx.fill();

    ctx.fillStyle = '#7d5966';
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
    ctx.fillStyle = active ? 'rgba(234,154,179,.95)' : 'rgba(34,20,29,.9)';
    ctx.strokeStyle = active ? '#ffe8f0' : 'rgba(235,172,190,.55)';
    ctx.lineWidth = 1.2;
    ctx.beginPath();
    ctx.roundRect(rx, ry, w, h, 999);
    ctx.fill(); ctx.stroke();
    ctx.fillStyle = active ? '#220e16' : '#fdf2f6';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(text, sx, sy + 0.5);
    ctx.restore();
  }

  function drawChibi(gx, gy, spriteSrc, name, selected, bob) {
    const p = gridToScreen(gx, gy);
    const z = rt.zoom;
    const isPlayer = (name === 'An Nhiên');
    if (window.HomeChibiRig && typeof window.HomeChibiRig.draw === 'function') {
      const moving = isPlayer && rt.player.path.length > 0;
      const npcObj = !isPlayer ? rt.npcs.find(x => x.x === gx && x.y === gy) : null;
      const aiVis = (npcObj && getNpcLife()) ? getNpcLife().getVisual(npcObj) : null;
      const poseState = isPlayer ? (moving ? (rt.player.path.length >= 4 ? 'run' : 'walk') : 'idle') : (aiVis ? aiVis.state : 'idle');
      const rec = getSprite(spriteSrc);
      const actorKey = isPlayer ? 'owner' : ('salon_npc_' + String((npcObj && npcObj.id) || name || 'npc'));
      const prop = isPlayer ? (!moving ? null : null) : (aiVis ? aiVis.prop : 'brush');
      const fLeft = isPlayer ? !!rt.player.facingLeft : (aiVis ? aiVis.facingLeft : false);
      const expr = selected ? 'happy' : (aiVis ? aiVis.expr : null);
      window.HomeChibiRig.draw(ctx, {
        actorId: actorKey,
        npcSprite: isPlayer ? null : ((npcObj && npcObj.id) || spriteSrc),
        x: p.x,
        y: p.y + (bob || 0) * z,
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
    ctx.fillStyle = 'rgba(30,14,22,.28)';
    ctx.beginPath();
    ctx.ellipse(p.x, p.y + 2 * z, 18 * z, 8 * z, 0, 0, Math.PI * 2);
    ctx.fill();
    const rec = getSprite(spriteSrc);
    if (rec.loaded) {
      const targetH = 88 * z;
      const ratio = rec.img.naturalWidth / Math.max(1, rec.img.naturalHeight);
      const targetW = targetH * ratio;
      ctx.drawImage(rec.img, p.x - targetW / 2, p.y - targetH + (8 + (bob || 0)) * z, targetW, targetH);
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

    if (rt.stylingAnim > 0) rt.stylingAnim = Math.max(0, rt.stylingAnim - dt);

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
    bg.addColorStop(0, '#3e2433');
    bg.addColorStop(1, '#190e15');
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, cw, ch);

    drawRoom();

    const drawables = [];
    for (const it of SALON_ITEMS) {
      drawables.push({ depth: it.x + it.w + it.y + it.h - 0.8, run: () => drawProp(it) });
    }
    rt.npcs.forEach((n, idx) => {
      const sp = n.portrait || 'Assets/iso/chibi_cust2.webp';
      const stylistBob = (idx === 0 && rt.stylingAnim > 0) ? Math.sin(ts * 0.018) * 4 : 0;
      drawables.push({
        depth: n.x + n.y + 0.15,
        run: () => drawChibi(n.x, n.y, sp, n.name + (idx === 0 ? ' · Tạo mẫu' : ''), rt.selectedType === 'npc' && rt.selectedId === n.id, stylistBob)
      });
    });
    drawables.push({
      depth: rt.player.x + rt.player.y + 0.2,
      run: () => drawChibi(rt.player.x, rt.player.y, 'Assets/Home/Characters/an_nhien_25d.webp' + V, 'An Nhiên', false, 0)
    });

    drawables.sort((a, b) => a.depth - b.depth);
    for (const d of drawables) d.run();
    if (getNpcLife()) getNpcLife().drawBubbles(ctx, rt.npcs, gridToScreen, rt.zoom, ts);

    // Live hair-styling sparkle animation around player when styling
    if (rt.stylingAnim > 0) {
      const p = gridToScreen(rt.player.x, rt.player.y);
      const z = rt.zoom;
      ctx.save();
      for (const s of rt.sparkles) {
        const a = s.ang + ts * 0.004;
        const sx = p.x + Math.cos(a) * s.r * z;
        const sy = p.y + (s.yOff + Math.sin(ts * 0.008 + s.phase) * 8) * z;
        const rad = (2.5 + Math.sin(ts * 0.014 + s.phase) * 1.6) * z;
        ctx.fillStyle = s.phase > 3 ? '#ffd89b' : '#ffb8d0';
        ctx.beginPath();
        ctx.arc(sx, sy, Math.max(1, rad), 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();
    }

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
    const clk = B.getClock ? B.getClock() : { label: '14:00 · Chiều' };
    const life = B.getLife ? B.getLife() : { energy: 100 };
    overlayEl.querySelector('#s25Clock').textContent = clk.label;
    overlayEl.querySelector('#s25Cash').textContent = B.fmt(B.getCash());
    overlayEl.querySelector('#s25Energy').textContent = 'Năng lượng ' + Math.round(life.energy || 0) + '%';
  }

  function renderSidePanel() {
    const B = bridge();
    if (!overlayEl || !B) return;
    const side = overlayEl.querySelector('#s25Side');
    let html = '';

    if (rt.selectedType === 'npc') {
      const npc = rt.npcs.find(n => n.id === rt.selectedId);
      if (npc) {
        const chatted = B.hasChattedAtSalonToday ? B.hasChattedAtSalonToday(npc.id) : false;
        html += '<div class="c25-card">' +
          '<div class="c25-card-title"><h3>Gặp gỡ tại Salon</h3><span>' + (npc.stageLabel || 'Quen biết') + '</span></div>' +
          '<div class="c25-npc-hero">' +
            '<img src="' + (npc.portraitReal || npc.portrait) + '" alt="' + npc.name + '">' +
            '<div><b>' + npc.name + '</b><small>' + npc.job + '</small><small>Thân thiết: ' + Math.round(npc.rel || 0) + '/100</small></div>' +
          '</div>' +
          '<p class="c25-quote">"Kiểu tóc mới hợp với gương mặt An Nhiên lắm! Ngồi trò chuyện chia sẻ bí quyết làm đẹp chút nha."</p>' +
          '<div class="c25-act-grid">' +
            '<button type="button" class="c25-act-btn primary full" id="s25ChatNpcBtn" ' + (chatted ? 'disabled' : '') + '>' +
              (chatted ? 'Đã trò chuyện tại Salon hôm nay' : 'Trò chuyện làm đẹp (+6 thân thiết, +8 TT · 20p)') +
            '</button>' +
            '<button type="button" class="c25-act-btn" id="s25GiftNpcBtn">Tặng quà</button>' +
            '<button type="button" class="c25-act-btn" id="s25ProfileNpcBtn">Xem hồ sơ</button>' +
            (npc.canDate ? '<button type="button" class="c25-act-btn full" id="s25DateNpcBtn">Mời hẹn hò</button>' : '') +
          '</div></div>';
      }
    } else if (rt.selectedType === 'shampoo') {
      const done = B.hasShampooedToday ? B.hasShampooedToday() : false;
      html += '<div class="c25-card">' +
        '<div class="c25-card-title"><h3>Bồn gội dưỡng sinh</h3><span>45.000đ</span></div>' +
        '<p class="c25-quote">Gội đầu thảo mộc kèm massage cổ vai gáy giúp hồi phục năng lượng và giảm căng thẳng tức thì.</p>' +
        '<button type="button" class="c25-act-btn primary full" id="s25ShampooBtn" style="width:100%" ' + (done ? 'disabled' : '') + '>' +
          (done ? 'Đã gội đầu dưỡng sinh hôm nay' : 'Gội đầu dưỡng sinh (+18 NL, +14 TT · 45.000đ)') +
        '</button></div>';
    } else if (rt.selectedType === 'skincare') {
      const done = B.hasSkincaredToday ? B.hasSkincaredToday() : false;
      html += '<div class="c25-card">' +
        '<div class="c25-card-title"><h3>Quầy mỹ phẩm & Skincare</h3><span>55.000đ</span></div>' +
        '<p class="c25-quote">Đắp mặt nạ tinh chất dưỡng ẩm cao cấp cho làn da rạng rỡ khi tiếp khách tại tiệm.</p>' +
        '<button type="button" class="c25-act-btn primary full" id="s25SkincareBtn" style="width:100%" ' + (done ? 'disabled' : '') + '>' +
          (done ? 'Đã chăm sóc da hôm nay' : 'Đắp mặt nạ tinh chất (+12 TT, +1 DT · 55.000đ)') +
        '</button></div>';
    } else if (rt.selectedType === 'lounge') {
      const done = B.hasReadSalonMagToday ? B.hasReadSalonMagToday() : false;
      html += '<div class="c25-card">' +
        '<div class="c25-card-title"><h3>Sofa chờ & Catalogue tóc</h3><span>Miễn phí</span></div>' +
        '<p class="c25-quote">Ngồi nghỉ nhâm nhi trà thảo mộc và tham khảo bộ sưu tập kiểu tóc mới nhất mùa này.</p>' +
        '<button type="button" class="c25-act-btn primary full" id="s25LoungeBtn" style="width:100%" ' + (done ? 'disabled' : '') + '>' +
          (done ? 'Đã xem catalogue hôm nay' : 'Đọc catalogue & nghỉ chân (+8 NL, +8 XP · 15p)') +
        '</button></div>';
    } else {
      const glow = B.hasSalonGlowToday ? B.hasSalonGlowToday() : false;
      html += '<div class="c25-card">' +
        '<div class="c25-card-title"><h3>Ghế tạo mẫu tóc & Trang điểm</h3><span>' + (glow ? 'Đã rạng rỡ' : '60.000đ') + '</span></div>' +
        '<p class="c25-quote">' + (glow
          ? 'Hiệu ứng Diện mạo rạng rỡ (+8% ngân sách khách hôm nay) đang bật. Bạn vẫn có thể đổi kiểu tóc & trang điểm miễn phí!'
          : 'Chuyên viên thực hiện tạo kiểu tóc & trang điểm ngay tại ghế (+15 TT, +2 DT & +8% ngân sách khách hôm nay).') + '</p>' +
        '<div class="c25-act-grid">' +
          '<button type="button" class="c25-act-btn primary full" id="s25QuickStyleBtn" ' + (glow ? 'disabled' : '') + '>' +
            (glow ? 'Đã kích hoạt Diện mạo rạng rỡ hôm nay' : 'Tạo kiểu nhanh tại ghế (+15 TT, +2 DT · 60k)') +
          '</button>' +
          '<button type="button" class="c25-act-btn full" id="s25OpenFullSalonBtn">Chọn 22 kiểu tóc & 15 trang điểm</button>' +
        '</div></div>';
    }

    html += '<div class="c25-card">' +
      '<div class="c25-card-title"><h3>Đang có mặt tại Salon</h3><span>' + rt.npcs.length + ' người</span></div>' +
      '<div class="c25-guest-list">' +
      rt.npcs.map((n, idx) =>
        '<button type="button" class="c25-guest-chip ' + (rt.selectedType === 'npc' && rt.selectedId === n.id ? 'active' : '') + '" data-snpc="' + n.id + '">' +
          '<img src="' + (n.portraitReal || n.portrait) + '" alt="' + n.name + '">' +
          '<div><b>' + n.name + (idx === 0 ? ' · Tạo mẫu' : '') + '</b><small>' + n.job + ' · ' + Math.round(n.rel || 0) + '/100</small></div>' +
        '</button>'
      ).join('') +
      '</div></div>';

    html += '<div class="c25-card">' +
      '<div class="c25-card-title"><h3>Di chuyển nhanh trong Salon</h3><span>Chạm để tới</span></div>' +
      '<div class="c25-act-grid">' +
        '<button type="button" class="c25-act-btn" data-sjump="styling1">Ghế tạo mẫu</button>' +
        '<button type="button" class="c25-act-btn" data-sjump="shampoo">Bồn gội đầu</button>' +
        '<button type="button" class="c25-act-btn" data-sjump="skincare">Quầy mỹ phẩm</button>' +
        '<button type="button" class="c25-act-btn" data-sjump="lounge">Sofa chờ</button>' +
      '</div></div>';

    side.innerHTML = html;

    side.querySelectorAll('[data-snpc]').forEach(btn => {
      btn.onclick = () => {
        const id = btn.getAttribute('data-snpc');
        const npc = rt.npcs.find(x => x.id === id);
        if (!npc) return;
        rt.selectedType = 'npc'; rt.selectedId = id;
        if (window.HomeChibiRig && window.HomeChibiRig.triggerBounce && npc) window.HomeChibiRig.triggerBounce('salon_npc_' + String(npc.name || 'npc'), (npc.rel || 0) >= 50 ? 'love' : 'happy', 2.0);
        if (getNpcLife() && npc) getNpcLife().pauseNpc(npc.id, 8);
        rt.player.path = findPath(rt.player.x, rt.player.y, npc.x, npc.y + 1);
        renderSidePanel();
      };
    });

    side.querySelectorAll('[data-sjump]').forEach(btn => {
      btn.onclick = () => {
        const id = btn.getAttribute('data-sjump');
        const it = SALON_ITEMS.find(x => x.id === id);
        if (!it) return;
        rt.selectedType = it.kind; rt.selectedId = it.id;
        rt.player.path = findPath(rt.player.x, rt.player.y, it.x + it.w * 0.5, it.y + it.h);
        renderSidePanel();
      };
    });

    const quickStyleBtn = side.querySelector('#s25QuickStyleBtn');
    if (quickStyleBtn) quickStyleBtn.onclick = () => {
      const r = B.doQuickStyling ? B.doQuickStyling() : { ok: false };
      if (r && r.ok) {
        startStylingAnimation(() => {
          addPop(2.2, 2.3, '+15 TT · +2 DT · +8% Khách', '#ffd5e2');
          refresh();
        });
      }
      refresh();
    };
    const fullSalonBtn = side.querySelector('#s25OpenFullSalonBtn');
    if (fullSalonBtn) fullSalonBtn.onclick = () => { if (B.openFullSalonModal) B.openFullSalonModal(); };

    const shampooBtn = side.querySelector('#s25ShampooBtn');
    if (shampooBtn) shampooBtn.onclick = () => {
      const r = B.doShampoo ? B.doShampoo() : { ok: false };
      if (r && r.ok) addPop(rt.player.x, rt.player.y, '+18 NL · +14 TT', '#b7f0cc');
      refresh();
    };
    const skinBtn = side.querySelector('#s25SkincareBtn');
    if (skinBtn) skinBtn.onclick = () => {
      const r = B.doSkincare ? B.doSkincare() : { ok: false };
      if (r && r.ok) addPop(rt.player.x, rt.player.y, '+12 TT · +1 DT', '#ffd5e2');
      refresh();
    };
    const loungeBtn = side.querySelector('#s25LoungeBtn');
    if (loungeBtn) loungeBtn.onclick = () => {
      const r = B.readSalonCatalogue ? B.readSalonCatalogue() : { ok: false };
      if (r && r.ok) addPop(rt.player.x, rt.player.y, '+8 NL · +8 XP', '#f8dfa5');
      refresh();
    };
    const chatNpcBtn = side.querySelector('#s25ChatNpcBtn');
    if (chatNpcBtn) chatNpcBtn.onclick = () => {
      const r = B.chatWithNpcInSalon ? B.chatWithNpcInSalon(rt.selectedId) : { ok: false };
      if (r && r.ok) addPop(rt.player.x, rt.player.y, '+6 Thân thiết · +8 TT', '#ffd5e2');
      refresh();
    };
    const giftBtn = side.querySelector('#s25GiftNpcBtn');
    if (giftBtn) giftBtn.onclick = () => { if (B.openGift) B.openGift(rt.selectedId); };
    const profBtn = side.querySelector('#s25ProfileNpcBtn');
    if (profBtn) profBtn.onclick = () => { if (B.openProfile) B.openProfile(rt.selectedId); };
    const dateBtn = side.querySelector('#s25DateNpcBtn');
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
    for (const it of SALON_ITEMS) {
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
    overlayEl.id = 'salon25dOverlay';
    overlayEl.className = 'cafe25d-overlay salon25d-theme';
    overlayEl.hidden = true;
    overlayEl.innerHTML =
      '<header class="c25-topbar">' +
        '<div class="c25-brand"><b>Salon Làm đẹp</b><span class="c25-badge">Không gian 2.5D</span></div>' +
        '<div class="c25-clock-pill"><span class="c25-dot" style="background:#ea9ab3"></span><span id="s25Clock">14:00 · Chiều</span></div>' +
        '<div class="c25-right">' +
          '<span class="c25-pill" id="s25Cash">0đ</span>' +
          '<span class="c25-pill" id="s25Energy">Năng lượng 100%</span>' +
          '<button type="button" class="c25-nav-btn" id="s25GoMallBtn">TTTM</button>' +
          '<button type="button" class="c25-nav-btn" id="s25GoCafeBtn">Cà phê</button>' +
          '<button type="button" class="c25-nav-btn" id="s25GoHomeBtn">Về nhà</button>' +
          '<button type="button" class="c25-nav-btn primary" id="s25CloseBtn">Về tiệm</button>' +
        '</div>' +
      '</header>' +
      '<div class="c25-body">' +
        '<div class="c25-stage-wrap">' +
          '<canvas id="salon25dCanvas" class="c25-canvas" aria-label="Không gian Salon Làm đẹp 2.5D"></canvas>' +
          '<div class="c25-hint">Chạm sàn để đi lại · Chạm ghế tạo mẫu, bồn gội đầu, quầy mỹ phẩm hoặc NPC</div>' +
          '<div class="c25-stage-tools">' +
            '<button type="button" id="s25ZoomOut">-</button>' +
            '<button type="button" id="s25ZoomIn">+</button>' +
            '<button type="button" id="s25ResetView">Vừa khung</button>' +
            '<button type="button" id="s25ToggleLabels" class="active">Nhãn đồ</button>' +
          '</div>' +
        '</div>' +
        '<aside class="c25-side" id="s25Side"></aside>' +
      '</div>';

    document.body.appendChild(overlayEl);
    canvas = overlayEl.querySelector('#salon25dCanvas');
    ctx = canvas.getContext('2d');

    overlayEl.querySelector('#s25CloseBtn').onclick = () => close(false);
    overlayEl.querySelector('#s25GoHomeBtn').onclick = () => { close(true); if (window.Home25D && window.Home25D.open) window.Home25D.open(); };
    overlayEl.querySelector('#s25GoCafeBtn').onclick = () => { close(true); if (window.Cafe25D && window.Cafe25D.open) window.Cafe25D.open(); };
    overlayEl.querySelector('#s25GoMallBtn').onclick = () => { close(true); if (window.Mall25D && window.Mall25D.open) window.Mall25D.open(); };
    overlayEl.querySelector('#s25ZoomIn').onclick = () => { rt.zoom = Math.min(1.5, rt.zoom + 0.12); };
    overlayEl.querySelector('#s25ZoomOut').onclick = () => { rt.zoom = Math.max(0.7, rt.zoom - 0.12); };
    overlayEl.querySelector('#s25ResetView').onclick = () => { rt.zoom = 0.82; rt.panX = 0; rt.panY = 0; };
    overlayEl.querySelector('#s25ToggleLabels').onclick = (e) => {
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
    if (window.Sound) { window.Sound.setScene('salon'); window.Sound.play('door'); }
    window.LocationSafety.closeOthers('Salon25D');
    if(rt.resetInput)rt.resetInput();
    rt.player.x=5.2; rt.player.y=10.6; rt.player.path=[]; rt.player.targetAction=null; rt.pops && (rt.pops.length=0);
    ['Home25D', 'Cafe25D', 'Park25D', 'Restaurant25D', 'Mall25D'].forEach(k => {
      if (window[k] && window[k].isOpen && window[k].isOpen()) window[k].close(true);
    });
    ensureOverlay();
    opened = true;
    overlayEl.hidden = false;
    rt.zoom = 0.82; rt.panX = 0; rt.panY = 0;
    rt.selectedType = 'styling'; rt.selectedId = 'styling1';
    rt.stylingAnim = 0;
    for (const it of SALON_ITEMS) getSprite(it.img);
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

  window.Salon25D = { open, close, isOpen: () => opened, refresh };
})();
