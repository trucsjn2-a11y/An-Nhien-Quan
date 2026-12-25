/* === An Nhiên Boutique v4.6.6 — Home 2.5D NPC Visits, 3D Soft Chibi Sprites & Visit Memory === */
(function () {
  'use strict';

  const V = '?v=' + (window.APP_VERSION || '6.0.3');

  const NPC_SPRITES = {
    minh_anh: 'Assets/Home/Characters/npc_minh_anh.webp' + V,
    khanh_vy: 'Assets/Home/Characters/npc_khanh_vy.webp' + V,
    bao_ngoc: 'Assets/Home/Characters/npc_bao_ngoc.webp' + V,
    thanh_phong: 'Assets/iso/chibi_male_thanh_phong.webp' + V,
    hoang_nam: 'Assets/iso/chibi_male_hoang_nam.webp' + V,
    tu_linh: 'Assets/Home/Characters/npc_tu_linh.webp' + V,
    gia_huy: 'Assets/iso/chibi_male_gia_huy.webp' + V,
    minh_khoi: 'Assets/iso/chibi_male_minh_khoi.webp' + V
  };
  const SPOUSE_ACTIVITIES = [
    { id: 'spouse_tea', label: 'Pha trà & Trò chuyện vợ chồng', meta: '+15 Tâm trạng · +15 Năng lượng · 20 phút', verb: 'Đang trò chuyện ấm áp bên bạn đời...', rel: 0, mood: 15, energy: 15, mins: 20, cost: 0 },
    { id: 'spouse_cook', label: 'Cùng nấu bữa cơm tối ấm cúng', meta: '+20 Tâm trạng · +30 No bụng · 35 phút', verb: 'Hai vợ chồng đang nấu bữa tối...', rel: 0, mood: 20, hunger: 30, mins: 35, cost: 0 },
    { id: 'spouse_movie', label: 'Nằm xem phim thư giãn trên sofa', meta: '+22 Tâm trạng · +10 Năng lượng · 40 phút', verb: 'Đang cùng xem phim trên sofa...', rel: 0, mood: 22, energy: 10, mins: 40, cost: 0 },
    { id: 'spouse_promo', label: 'Nhờ chồng hỗ trợ quảng bá tiệm', meta: '+3 Danh tiếng · +1 khách VIP ngày mai · 25 phút (1 lần/ngày)', verb: 'Đang bàn kế hoạch quảng bá tiệm...', rel: 0, mood: 10, mins: 25, cost: 0, isSpousePromo: true }
  ];
  const SPOUSE_GREETINGS = {
    thanh_phong: 'Vợ về nhà rồi à! Anh vừa chọn xong vài bức ảnh đẹp của hai đứa để treo góc phòng khách nè.',
    hoang_nam: 'Mừng em về nhà, bà xã. Hôm nay ở tiệm có mệt không? Ngồi xuống nghỉ chút để anh pha trà cho em nhé.',
    gia_huy: 'Nhà mình có em về là ấm áp hẳn lên! Em muốn cùng anh pha trà hay nấu bữa tối nào?',
    minh_khoi: 'Vợ yêu về đúng lúc ghê! Anh vừa chuẩn bị sẵn nguyên liệu tươi, mình cùng vào bếp hay thư giãn trên sofa đây?'
  };

  const GUEST_ACTIVITIES = [
    {
      id: 'tea_chat',
      label: 'Pha trà & Trò chuyện',
      meta: '+8 Thân thiết · +12 Tâm trạng · +10 Năng lượng · 25 phút',
      verb: 'Đang pha trà trò chuyện...',
      rel: 8,
      mood: 12,
      energy: 10,
      mins: 25,
      cost: 0
    },
    {
      id: 'dinner',
      label: 'Mời ăn tối tại nhà',
      meta: '+12 Thân thiết · +15 Tâm trạng · +25 No bụng · -35.000đ · 40 phút',
      verb: 'Đang dùng bữa tối ấm cúng...',
      rel: 12,
      mood: 15,
      hunger: 25,
      mins: 40,
      cost: 35
    },
    {
      id: 'movie',
      label: 'Cùng xem phim trên sofa',
      meta: '+10 Thân thiết · +18 Tâm trạng · 45 phút',
      verb: 'Đang cùng xem phim thư giãn...',
      rel: 10,
      mood: 18,
      mins: 45,
      cost: 0
    },
    {
      id: 'styling',
      label: 'Tư vấn & Thử phối đồ chung',
      meta: '+12 Thân thiết · +10 Tâm trạng · +2 Danh tiếng · 35 phút',
      verb: 'Đang thử phối đồ cùng nhau...',
      rel: 12,
      mood: 10,
      rep: 2,
      mins: 35,
      cost: 0
    },
    {
      id: 'mini_party',
      label: 'Tổ chức tiệc nhỏ tại nhà',
      meta: '+16 Thân thiết · +22 Tâm trạng · +3 Danh tiếng · -80.000đ · 60 phút',
      verb: 'Đang mở tiệc nhỏ tại nhà...',
      rel: 16,
      mood: 22,
      rep: 3,
      mins: 60,
      cost: 80
    },
    {
      id: 'gift',
      label: 'Tặng quà nhỏ từ tiệm',
      meta: '+14 Thân thiết · +10 Tâm trạng · -60.000đ · Lưu ký ức quà',
      verb: 'Đang trao quà kỷ niệm...',
      rel: 14,
      mood: 10,
      mins: 10,
      cost: 60,
      isGift: true
    }
  ];

  const PROACTIVE_LINES = {
    minh_anh: 'Hôm nay mình vừa chụp xong bộ lookbook sớm, ghé nhà bạn pha trà tám chuyện thời trang được không?',
    khanh_vy: 'Tan làm sớm quá, mình mang theo ít bánh ngọt ghé nhà An Nhiên chơi một chút nha?',
    bao_ngoc: 'Quán cà phê hôm nay có mẻ trà hoa mới thơm lắm, để mình mang sang nhà bạn pha thử nhé!',
    thanh_phong: 'Mình vừa chỉnh xong mấy tấm ảnh phố đẹp cực, ghé nhà bạn xem chung rồi bàn concept mới không?',
    hoang_nam: 'Chiều nay lịch trống sớm, nếu tiện mình ghé nhà bạn uống tách trà và trao đổi thêm chuyện kinh doanh nhé.',
    tu_linh: 'Mình vừa phác thảo xong vài mẫu đầm mới, muốn mang sang nhà An Nhiên góp ý cùng mình lắm!',
    gia_huy: 'Mình vừa vẽ xong vài ý tưởng bày trí nội thất ấm cúng, ghé nhà bạn trò chuyện chút được không?',
    minh_khoi: 'Mình mới nướng mẻ bánh bơ thơm lừng, ghé qua nhà An Nhiên mang bánh sang cùng thưởng trà nha!'
  };

  const spriteCache = new Map();

  function getNpcSprite(npcId) {
    const src = NPC_SPRITES[npcId];
    if (!src) return null;
    if (spriteCache.has(src)) return spriteCache.get(src);
    const entry = { img: typeof Image !== 'undefined' ? new Image() : null, loaded: false, failed: false, src };
    if (entry.img) {
      entry.img.onload = () => { entry.loaded = true; };
      entry.img.onerror = () => { entry.failed = true; };
      entry.img.src = src;
    }
    spriteCache.set(src, entry);
    return entry;
  }

  function preloadNpcSprites() {
    Object.keys(NPC_SPRITES).forEach(id => getNpcSprite(id));
  }

  function ensureNpcHomeState(home25d) {
    if (!home25d.npcVisits || typeof home25d.npcVisits !== 'object') {
      home25d.npcVisits = {
        activeGuestId: null,
        guestPos: null,
        history: {},
        proactiveDay: 0,
        proactiveDismissed: false,
        doneToday: {}
      };
    }
    const v = home25d.npcVisits;
    if (!v.history || typeof v.history !== 'object') v.history = {};
    if (!v.doneToday || typeof v.doneToday !== 'object') v.doneToday = {};
    if (!Number.isFinite(v.proactiveDay)) v.proactiveDay = 0;
    return v;
  }

  function getVisitSummary(home25d) {
    const v = ensureNpcHomeState(home25d);
    const total = Object.values(v.history || {}).reduce((acc, rec) => acc + (rec.count || 0), 0);
    return {
      activeGuestId: v.activeGuestId || null,
      totalVisits: total
    };
  }

  function getNpcSpriteUrl(npcId) {
    return NPC_SPRITES[npcId] || 'Assets/Home/Characters/an_nhien_25d.webp' + V;
  }

  function pickGuestTile(gridSize, layout, playerPos, tierId) {
    const blocked = window.HomeInteraction
      ? window.HomeInteraction.buildWalkGrid(gridSize, layout, tierId)
      : Array.from({ length: gridSize }, () => Array(gridSize).fill(false));

    // Prefer a walkable tile near sofa / coffee_table / dining_table
    const anchors = (layout || []).filter(it =>
      it.type === 'sofa' || it.type === 'coffee_table' || it.type === 'dining_table'
    );
    const candidates = [];
    for (const anchor of anchors) {
      const fp = window.HomeFurniture ? window.HomeFurniture.getFootprint(anchor) : { w: 1, h: 1 };
      for (let x = anchor.x - 1; x <= anchor.x + fp.w; x++) {
        for (let y = anchor.y - 1; y <= anchor.y + fp.h; y++) {
          if (x < 0 || y < 0 || x >= gridSize || y >= gridSize) continue;
          if (blocked[y][x]) continue;
          if (playerPos && Math.round(playerPos.x) === x && Math.round(playerPos.y) === y) continue;
          candidates.push({ x, y });
        }
      }
    }
    if (candidates.length > 0) return candidates[0];

    // Fallback: nearest walkable tile to center that is not playerPos
    const cx = Math.floor(gridSize * 0.5);
    const cy = Math.floor(gridSize * 0.5);
    let best = null;
    let bestDist = Infinity;
    for (let y = 0; y < gridSize; y++) {
      for (let x = 0; x < gridSize; x++) {
        if (blocked[y][x]) continue;
        if (playerPos && Math.round(playerPos.x) === x && Math.round(playerPos.y) === y) continue;
        const d = Math.abs(x - cx) + Math.abs(y - cy);
        if (d < bestDist) {
          bestDist = d;
          best = { x, y };
        }
      }
    }
    return best || { x: Math.max(0, cx - 1), y: cy };
  }

  function inviteGuest(h25, npcId, gridSize, layout, playerPos, tierId, day, bridge) {
    const _spId = bridge && bridge.getSpouseId ? bridge.getSpouseId() : null;
    if (_spId && npcId === _spId) {
      if (bridge && bridge.toast) bridge.toast('Bạn đời của bạn đang sống chung trong nhà rồi!');
      return false;
    }
    const v = ensureNpcHomeState(h25);
    const npcs = bridge && bridge.getCityNpcs ? bridge.getCityNpcs() : [];
    const npc = npcs.find(n => n.id === npcId);
    if (!npc) return { ok: false, msg: 'Không tìm thấy nhân vật.' };

    const pos = pickGuestTile(gridSize, layout, playerPos, tierId);
    v.activeGuestId = npc.id;
    v.guestPos = pos;
    v.guestActCount = 0;
    v.guestInviteDay = day || 1;
    v.proactiveDismissed = true;
    v.proactiveDay = day || v.proactiveDay;

    if (!v.history[npc.id]) {
      v.history[npc.id] = { count: 0, lastActivity: null, lastActivityLabel: '', lastDay: 0, giftsReceived: 0 };
    }
    const rec = v.history[npc.id];
    if (rec.lastVisitDay !== day) {
      rec.count = (rec.count || 0) + 1;
      rec.lastVisitDay = day || 1;
    }
    getNpcSprite(npc.id);

    if (bridge) {
      bridge.sfx('tap');
      bridge.save();
      bridge.toast(npc.name + ' đã sang nhà bạn chơi! Chạm vào ' + npc.name + ' để tiếp đón.');
    }
    return { ok: true, npc, pos };
  }

  function dismissGuest(h25, bridge) {
    const v = ensureNpcHomeState(h25);
    const prevId = v.activeGuestId;
    if (!prevId) return { ok: false };
    const npcs = bridge && bridge.getCityNpcs ? bridge.getCityNpcs() : [];
    const npc = npcs.find(n => n.id === prevId);
    v.activeGuestId = null;
    v.guestPos = null;
    if (bridge) {
      bridge.sfx('tap');
      bridge.save();
      bridge.toast('Đã tiễn ' + (npc ? npc.name : 'khách') + ' ra về. Hẹn gặp lại lần sau nhé!');
    }
    return { ok: true };
  }

  const GUEST_MAX_ACTIVITIES = 2;

  function checkAutoLeave(h25, bridge, reason) {
    const v = ensureNpcHomeState(h25);
    if (!v.activeGuestId) return false;
    const spouseId = (bridge && typeof bridge.getSpouseId === 'function') ? bridge.getSpouseId() : null;
    if (spouseId && v.activeGuestId === spouseId) return false;
    const clk = bridge && bridge.getClock ? bridge.getClock() : { day: 1, hour: 9 };
    const npcs = bridge && bridge.getCityNpcs ? bridge.getCityNpcs() : [];
    const npc = npcs.find(n => n.id === v.activeGuestId);
    const name = npc ? npc.name : 'Khách';

    let leaveMsg = null;
    if (reason === 'leave_home') {
      leaveMsg = name + ' chào tạm biệt và ra về khi bạn rời nhà.';
    } else if (v.guestInviteDay && clk.day !== v.guestInviteDay) {
      leaveMsg = '';
    } else if ((clk.hour || 0) >= 22) {
      leaveMsg = 'Đã khuya rồi, ' + name + ' xin phép chào tạm biệt về nghỉ ngơi nhé!';
    } else if ((v.guestActCount || 0) >= GUEST_MAX_ACTIVITIES) {
      leaveMsg = 'Hôm nay ghé chơi vui quá! ' + name + ' xin phép về trước, hẹn gặp lại An Nhiên nhé!';
    }
    if (leaveMsg === null) return false;

    v.activeGuestId = null;
    v.guestPos = null;
    v.guestActCount = 0;
    if (bridge) {
      bridge.save();
      if (leaveMsg) bridge.toast(leaveMsg);
    }
    return true;
  }

  function getActiveGuest(h25, bridge) {
    const v = ensureNpcHomeState(h25);
    if (v.activeGuestId) {
      checkAutoLeave(h25, bridge, 'tick');
    }
    const npcs = bridge && bridge.getCityNpcs ? bridge.getCityNpcs() : [];
    const spouseId = (bridge && typeof bridge.getSpouseId === 'function') ? bridge.getSpouseId() : null;
    const targetId = v.activeGuestId || spouseId;
    if (!targetId) return null;
    const npc = npcs.find(n => n.id === targetId);
    if (!npc) return null;
    const isSpouse = Boolean(spouseId && npc.id === spouseId);
    if (isSpouse && !v.guestPos) {
      v.guestPos = { x: 3, y: 4 };
    }
    getNpcSprite(npc.id);
    return {
      npc,
      isSpouse,
      pos: v.guestPos || { x: 3, y: 4 },
      history: v.history[npc.id] || { count: 1, lastActivity: null, lastActivityLabel: '', lastDay: 0, giftsReceived: 0 }
    };
  }

  function getGreetingLine(npc, h25, isSpouse) {
    if (isSpouse) {
      return SPOUSE_GREETINGS[npc.id] || ('Mừng em về nhà! Hôm nay mình cùng thư giãn thật vui nhé.');
    }
    const v = ensureNpcHomeState(h25);
    const rec = v.history[npc.id];
    if (rec && rec.giftsReceived > 0 && rec.count > 1) {
      return 'Món quà lần trước bạn tặng mình vẫn giữ rất kỹ đó! Hôm nay sang nhà An Nhiên lại thấy ấm cúng quá.';
    }
    if (rec && rec.count > 1 && rec.lastActivityLabel) {
      return 'Lần thứ ' + rec.count + ' ghé nhà bạn rồi nè! Nhớ lần trước "' + rec.lastActivityLabel + '" vui ghê, hôm nay mình làm gì tiếp đây?';
    }
    return 'Nhà của An Nhiên trang trí có gu quá trời! Cảm ơn bạn đã mời mình sang chơi hôm nay nha.';
  }

  function checkProactiveInvite(h25, day, bridge) {
    const v = ensureNpcHomeState(h25);
    if (v.activeGuestId) return null;
    if (v.proactiveDay === day && v.proactiveDismissed) return null;
    const npcs = bridge && bridge.getCityNpcs ? bridge.getCityNpcs() : [];
    const spouseId = bridge && bridge.getSpouseId ? bridge.getSpouseId() : null;
    const eligible = npcs.filter(n => (n.rel || 0) >= 45 && n.id !== spouseId);
    if (eligible.length === 0) return null;

    // Pick least-recently-visited eligible NPC (tie-break by highest rel)
    eligible.sort((a, b) => {
      const da = (v.history[a.id] && v.history[a.id].lastVisitDay) || 0;
      const db = (v.history[b.id] && v.history[b.id].lastVisitDay) || 0;
      if (da !== db) return da - db;
      return (b.rel || 0) - (a.rel || 0);
    });
    const pick = eligible[0];
    v.proactiveDay = day;
    v.proactiveDismissed = false;
    return {
      npc: pick,
      line: PROACTIVE_LINES[pick.id] || (pick.name + ' nhắn tin hỏi hôm nay có tiện ghé nhà An Nhiên chơi không.')
    };
  }

  function dismissProactiveInvite(h25, day) {
    const v = ensureNpcHomeState(h25);
    v.proactiveDay = day || v.proactiveDay;
    v.proactiveDismissed = true;
  }

  function executeGuestActivity(npc, act, h25, bridge) {
    if (!npc || !act || !h25 || !bridge) return { ok: false };
    const life = bridge.getLife();
    const clk = bridge.getShopClock();
    const v = ensureNpcHomeState(h25);

    if (act.cost > 0) {
      if (!bridge.spendCash(act.cost)) {
        bridge.toast('Không đủ tiền mặt (' + bridge.fmt(act.cost) + ') cho hoạt động này.');
        return { ok: false };
      }
    }

    const statPops = [];
    if (act.rel) {
      bridge.addCityNpcRel(npc.id, act.rel);
      statPops.push({ text: '+' + act.rel + ' Thân thiết', color: '#f4a4c0' });
    }
    if (act.mood) {
      life.mood = Math.min(100, Math.round((life.mood ?? 75) + act.mood));
      statPops.push({ text: '+' + act.mood + ' Tâm trạng', color: '#c49cf2' });
    }
    if (act.energy) {
      life.energy = Math.min(100, Math.round((life.energy ?? 85) + act.energy));
      statPops.push({ text: '+' + act.energy + ' Năng lượng', color: '#7ee0a8' });
    }
    if (act.hunger) {
      h25.hunger = Math.min(100, Math.round((h25.hunger ?? 75) + act.hunger));
      statPops.push({ text: '+' + act.hunger + ' No bụng', color: '#f3b96f' });
    }
    if (act.rep && bridge.addRep) {
      bridge.addRep(act.rep);
      statPops.push({ text: '+' + act.rep + ' Danh tiếng', color: '#f5d27a' });
    }
    if (act.isSpousePromo && bridge.grantSpouseShopBonus) {
      if (bridge.grantSpouseShopBonus()) {
        statPops.push({ text: '+3 Danh tiếng · +1 khách VIP', color: '#f5d27a' });
      } else {
        bridge.toast('Hôm nay bạn đời đã hỗ trợ quảng bá tiệm rồi!');
      }
    }
    if (act.mins > 0) {
      bridge.advanceClock(act.mins);
    }

    if (!v.history[npc.id]) {
      v.history[npc.id] = { count: 1, lastActivity: null, lastActivityLabel: '', lastDay: clk.day, giftsReceived: 0 };
    }
    const rec = v.history[npc.id];
    rec.lastActivity = act.id;
    rec.lastActivityLabel = act.label;
    rec.lastDay = clk.day;
    if (act.isGift) {
      rec.giftsReceived = (rec.giftsReceived || 0) + 1;
    }

    const dayKey = String(clk.day) + '_' + npc.id;
    v.doneToday[dayKey] = (v.doneToday[dayKey] || 0) + 1;

    bridge.sfx(act.isGift || act.id === 'mini_party' ? 'levelUp' : 'coin');
    bridge.save();
    bridge.renderTop();
    const _spId2 = (bridge && typeof bridge.getSpouseId === 'function') ? bridge.getSpouseId() : null;
    const _isSp2 = Boolean(_spId2 && npc.id === _spId2);
    let autoLeft = false;
    if (!_isSp2 && v.activeGuestId === npc.id) {
      v.guestActCount = (v.guestActCount || 0) + 1;
      autoLeft = checkAutoLeave(h25, bridge, 'activity');
    }
    if (!autoLeft) {
      bridge.toast(act.label + ' cùng ' + npc.name + ' hoàn tất!');
    }
    return { ok: true, statPops, autoLeft };
  }

  function drawVisitor(ctx, gridToScreen, zoom, guest, nowMs, isHovered) {
    if (!guest || !guest.npc || !guest.pos) return;
    const pos = guest.pos;
    const npc = guest.npc;
    const c = gridToScreen(pos.x + 0.5, pos.y + 0.5);
    const bob = Math.sin((nowMs || 0) * 0.003 + 1.2) * 1.4 * zoom;
    const z = zoom;

    ctx.save();
    // Subtle accent floor ring when hovered
    if (isHovered) {
      ctx.strokeStyle = npc.accent || '#f4cd82';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.ellipse(c.x, c.y + 2 * z, 20 * z, 10 * z, 0, 0, Math.PI * 2);
      ctx.stroke();
    }

    const sp = getNpcSprite(npc.id);
    const baseY = c.y - bob;
    if (window.HomeChibiRig && typeof window.HomeChibiRig.draw === 'function' && sp && sp.loaded && sp.img && sp.img.naturalWidth > 0) {
      window.HomeChibiRig.draw(ctx, {
        actorId: 'home_guest_' + npc.id,
        npcSprite: 'npc_' + npc.id,
        x: c.x,
        y: c.y,
        zoom: z,
        facingLeft: Boolean(guest.facingLeft),
        state: guest.pose || 'idle',
        nowMs: nowMs || performance.now(),
        headImg: sp.img
      });
    } else {
      // Soft ground contact shadow
      ctx.fillStyle = 'rgba(20, 12, 8, 0.34)';
      ctx.beginPath();
      ctx.ellipse(c.x, c.y + 2 * z, 15 * z, 7.5 * z, 0, 0, Math.PI * 2);
      ctx.fill();

      if (sp && sp.loaded && sp.img && sp.img.naturalWidth > 0) {
        const targetH = 86 * z;
        const targetW = targetH * (sp.img.naturalWidth / sp.img.naturalHeight);
        ctx.drawImage(sp.img, c.x - targetW * 0.5, baseY - targetH + 6 * z, targetW, targetH);
      } else {
        ctx.beginPath();
        ctx.arc(c.x, baseY - 36 * z, 12 * z, 0, Math.PI * 2);
        ctx.fillStyle = npc.accent || '#d8a878';
        ctx.fill();
      }
    }

    // Guest name pill
    ctx.font = '600 ' + Math.max(10, Math.round(11 * z)) + 'px "Be Vietnam Pro", sans-serif';
    const label = npc.name + (guest.isSpouse ? ' · Bạn đời' : ' · Khách');
    const tw = ctx.measureText(label).width;
    const px = c.x - tw * 0.5 - 8;
    const py = baseY - 96 * z;
    ctx.fillStyle = 'rgba(30, 21, 16, 0.90)';
    ctx.beginPath();
    ctx.roundRect(px, py, tw + 16, 19, 9.5);
    ctx.fill();
    ctx.strokeStyle = guest.isSpouse ? '#e6b44c' : (npc.accent || 'rgba(232, 192, 120, 0.78)');
    ctx.lineWidth = 1.2;
    ctx.stroke();
    ctx.fillStyle = '#fae8c8';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(label, c.x, py + 9.5);
    ctx.restore();
  }

  function renderVisitors(ctx, gridToScreen, zoom, scene, nowMs) {
    if (!scene || !scene.guest) return;
    drawVisitor(ctx, gridToScreen, zoom, scene.guest, nowMs, Boolean(scene.hoverGuest));
  }

  function hitTestVisitor(renderer, guest, sx, sy) {
    if (!renderer || !guest || !guest.pos) return false;
    const z = renderer.getCamera ? renderer.getCamera().zoom : 1;
    const c = renderer.gridToScreen(guest.pos.x + 0.5, guest.pos.y + 0.5);
    const halfW = 28 * z;
    const topY = c.y - 96 * z;
    const botY = c.y + 12 * z;
    return sx >= c.x - halfW && sx <= c.x + halfW && sy >= topY && sy <= botY;
  }

  window.HomeNpc = {
    NPC_SPRITES,
    GUEST_ACTIVITIES,
    SPOUSE_ACTIVITIES,
    ensureNpcHomeState,
    getVisitSummary,
    getNpcSpriteUrl,
    preloadNpcSprites,
    pickGuestTile,
    inviteGuest,
    dismissGuest,
    checkAutoLeave,
    getActiveGuest,
    getGreetingLine,
    checkProactiveInvite,
    dismissProactiveInvite,
    executeGuestActivity,
    drawVisitor,
    renderVisitors,
    hitTestVisitor
  };
})();
