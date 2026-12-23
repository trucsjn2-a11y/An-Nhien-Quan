/* === An Nhiên Boutique v4.6.2 — Home 2.5D Pathfinding (A*), Activities & Gentle Daily Buffs === */
(function () {
  'use strict';

  const HOME_BUFFS = {
    well_rested: {
      id: 'well_rested',
      name: 'Tỉnh táo',
      desc: '+8% kiên nhẫn khách hàng · +5% tỷ lệ chốt đơn',
      bonus: { patience: 0.08, closeRate: 0.05 }
    },
    fresh_style: {
      id: 'fresh_style',
      name: 'Chỉnh chu',
      desc: '+1 Danh tiếng thưởng thêm mỗi lượt bán',
      bonus: { rep: 1 }
    },
    inspired: {
      id: 'inspired',
      name: 'Tràn cảm hứng',
      desc: '+6% ngân sách chi tiêu khách hàng hôm nay',
      bonus: { budget: 0.06 }
    },
    energetic: {
      id: 'energetic',
      name: 'Sung sức',
      desc: '+5% kiên nhẫn khách · +4% tỷ lệ chốt đơn',
      bonus: { patience: 0.05, closeRate: 0.04 }
    }
  };

  const ACTION_BUFF_MAP = {
    nap: 'well_rested',
    sleep_2h: 'well_rested',
    nap_lux: 'well_rested',
    sleep_lux: 'well_rested',
    brew_coffee: 'well_rested',
    warm_shower: 'fresh_style',
    wash_face: 'fresh_style',
    skincare: 'fresh_style',
    freshen_outfit: 'fresh_style',
    curate_closet: 'fresh_style',
    watch_fashion: 'inspired',
    watch_documentary: 'inspired',
    relax_sofa: 'inspired',
    relax_velvet: 'inspired',
    read_book: 'inspired',
    study_trend: 'inspired',
    browse_lookbooks: 'inspired',
    water_plant: 'inspired',
    drink_tea: 'inspired',
    enjoy_ambient: 'inspired',
    play_pet_corner: 'inspired',
    prep_lighting: 'inspired',
    cook_meal: 'energetic',
    enjoy_brunch: 'energetic',
    light_walk: 'energetic'
  };

  const ACTION_VERB_MAP = {
    nap: 'Đang nghỉ ngơi...',
    sleep_2h: 'Đang ngủ sâu...',
    nap_lux: 'Đang nghỉ trưa...',
    sleep_lux: 'Đang ngủ sâu...',
    read_book: 'Đang đọc tạp chí...',
    freshen_outfit: 'Đang chỉnh trang...',
    curate_closet: 'Đang xếp tủ đồ...',
    skincare: 'Đang dưỡng da...',
    cook_meal: 'Đang nấu bữa ăn...',
    brew_coffee: 'Đang pha cà phê...',
    warm_shower: 'Đang tắm nước ấm...',
    wash_face: 'Đang rửa mặt...',
    watch_fashion: 'Đang xem show...',
    watch_documentary: 'Đang xem phim...',
    relax_sofa: 'Đang thư giãn...',
    relax_velvet: 'Đang đọc sách...',
    study_trend: 'Đang xem xu hướng...',
    prep_lighting: 'Đang chỉnh ánh sáng...',
    light_walk: 'Đang đi bộ tập luyện...',
    drink_tea: 'Đang thưởng trà...',
    water_plant: 'Đang tưới cây...',
    enjoy_ambient: 'Đang thư giãn...',
    browse_lookbooks: 'Đang xem lookbook...',
    enjoy_brunch: 'Đang dùng bữa nhẹ...',
    play_pet_corner: 'Đang chơi cùng thú cưng...'
  };

  function syncDailyNeeds(homeState, currentDay) {
    if (!homeState) return;
    const day = Math.max(1, Number(currentDay) || 1);
    if (!homeState.activeBuffs || typeof homeState.activeBuffs !== 'object') {
      homeState.activeBuffs = {};
    }
    if (!Number.isFinite(homeState.lastDay)) {
      homeState.lastDay = day;
      return;
    }
    if (homeState.lastDay !== day) {
      const diff = Math.max(1, Math.min(3, day - homeState.lastDay));
      // Gentle non-punishing daily drift (floor at 35, never forces chores)
      homeState.hunger = Math.max(35, Math.round((homeState.hunger ?? 75) - 12 * diff));
      homeState.hygiene = Math.max(35, Math.round((homeState.hygiene ?? 80) - 10 * diff));
      homeState.activeBuffs = {};
      homeState.lastDay = day;
    }
  }

  function computeComfortScore(layout) {
    const cats = new Set();
    let count = 0;
    for (const item of layout || []) {
      const def = window.HomeFurniture && window.HomeFurniture.getDef(item.type);
      if (!def) continue;
      count++;
      cats.add(def.category || 'decor');
    }
    // 10 categories * 8 pts + item density up to 20 pts = max 100
    const score = Math.min(100, cats.size * 8 + Math.min(20, count * 2));
    const rank = score >= 85 ? 'Rất tiện nghi'
      : score >= 65 ? 'Ấm cúng'
      : score >= 40 ? 'Gọn gàng'
      : 'Đơn giản';
    const moodBonus = score >= 85 ? 5 : score >= 65 ? 3 : score >= 40 ? 1 : 0;
    return { score, rank, moodBonus };
  }

  function getActiveBuffList(homeState, currentDay) {
    syncDailyNeeds(homeState, currentDay);
    const active = (homeState && homeState.activeBuffs) || {};
    return Object.keys(active)
      .filter(id => active[id] && HOME_BUFFS[id])
      .map(id => HOME_BUFFS[id]);
  }

  function getBoutiqueBonus(homeState, currentDay) {
    const out = { budget: 0, rep: 0, patience: 0, closeRate: 0 };
    if (!homeState) return out;
    const list = getActiveBuffList(homeState, currentDay);
    for (const buff of list) {
      const b = buff.bonus || {};
      out.budget += b.budget || 0;
      out.rep += b.rep || 0;
      out.patience += b.patience || 0;
      out.closeRate += b.closeRate || 0;
    }
    return out;
  }

  function buildWalkGrid(gridSize, items, tierId) {
    const blocked = Array.from({ length: gridSize }, () => Array(gridSize).fill(false));
    if (tierId && window.HomeFurniture && window.HomeFurniture.isPoolTile) {
      for (let ty = 0; ty < gridSize; ty++) {
        for (let tx = 0; tx < gridSize; tx++) {
          if (window.HomeFurniture.isPoolTile(tierId, tx, ty)) blocked[ty][tx] = true;
        }
      }
    }
    for (const item of items || []) {
      const def = window.HomeFurniture.getDef(item.type);
      if (!def || def.walkable) continue;
      const fp = window.HomeFurniture.getFootprint(item);
      for (let dx = 0; dx < fp.w; dx++) {
        for (let dy = 0; dy < fp.h; dy++) {
          const tx = item.x + dx;
          const ty = item.y + dy;
          if (tx >= 0 && tx < gridSize && ty >= 0 && ty < gridSize) {
            blocked[ty][tx] = true;
          }
        }
      }
    }
    return blocked;
  }

  function findPathAStar(gridSize, blocked, start, goal) {
    const sx = Math.round(start.x);
    const sy = Math.round(start.y);
    const gx = Math.round(goal.x);
    const gy = Math.round(goal.y);

    if (gx < 0 || gx >= gridSize || gy < 0 || gy >= gridSize) return null;
    if (blocked[gy][gx]) return null;
    if (sx === gx && sy === gy) return [{ x: sx, y: sy }];

    const key = (x, y) => x + ',' + y;
    const open = [{ x: sx, y: sy, g: 0, f: Math.abs(gx - sx) + Math.abs(gy - sy) }];
    const cameFrom = new Map();
    const gScore = new Map([[key(sx, sy), 0]]);
    const closed = new Set();
    const dirs = [
      [1, 0],
      [-1, 0],
      [0, 1],
      [0, -1]
    ];

    while (open.length > 0) {
      let bestIdx = 0;
      for (let i = 1; i < open.length; i++) {
        if (open[i].f < open[bestIdx].f) bestIdx = i;
      }
      const cur = open.splice(bestIdx, 1)[0];
      const ck = key(cur.x, cur.y);
      if (cur.x === gx && cur.y === gy) {
        const path = [];
        let k = ck;
        let node = { x: cur.x, y: cur.y };
        while (node) {
          path.unshift(node);
          node = cameFrom.get(k);
          k = node ? key(node.x, node.y) : null;
        }
        return path;
      }
      closed.add(ck);

      for (const [dx, dy] of dirs) {
        const nx = cur.x + dx;
        const ny = cur.y + dy;
        if (nx < 0 || nx >= gridSize || ny < 0 || ny >= gridSize) continue;
        if (blocked[ny][nx]) continue;
        const nk = key(nx, ny);
        if (closed.has(nk)) continue;
        const tentativeG = cur.g + 1;
        if (tentativeG < (gScore.get(nk) ?? Infinity)) {
          cameFrom.set(nk, { x: cur.x, y: cur.y });
          gScore.set(nk, tentativeG);
          const h = Math.abs(gx - nx) + Math.abs(gy - ny);
          const existing = open.find(n => n.x === nx && n.y === ny);
          if (existing) {
            existing.g = tentativeG;
            existing.f = tentativeG + h;
          } else {
            open.push({ x: nx, y: ny, g: tentativeG, f: tentativeG + h });
          }
        }
      }
    }
    return null;
  }

  function findBestInteractionPath(gridSize, items, playerPos, item, tierId) {
    const blocked = buildWalkGrid(gridSize, items, tierId);
    const fp = window.HomeFurniture.getFootprint(item);
    const candidates = [];
    const seen = new Set();

    for (let dx = -1; dx <= fp.w; dx++) {
      for (let dy = -1; dy <= fp.h; dy++) {
        const inside = dx >= 0 && dx < fp.w && dy >= 0 && dy < fp.h;
        const diagonal = (dx < 0 || dx >= fp.w) && (dy < 0 || dy >= fp.h);
        if (inside || diagonal) continue;
        const tx = item.x + dx;
        const ty = item.y + dy;
        if (tx < 0 || tx >= gridSize || ty < 0 || ty >= gridSize) continue;
        if (blocked[ty][tx]) continue;
        const k = tx + ',' + ty;
        if (seen.has(k)) continue;
        seen.add(k);
        candidates.push({ x: tx, y: ty });
      }
    }

    let bestPath = null;
    for (const c of candidates) {
      const p = findPathAStar(gridSize, blocked, playerPos, c);
      if (p && (!bestPath || p.length < bestPath.length)) {
        bestPath = p;
      }
    }
    return bestPath;
  }

  function hitTestFurniture(renderer, items, sx, sy) {
    const g = renderer.screenToGrid(sx, sy);
    const tx = Math.floor(g.gx);
    const ty = Math.floor(g.gy);

    for (const item of items || []) {
      const def = window.HomeFurniture.getDef(item.type);
      if (!def || def.walkable) continue;
      const fp = window.HomeFurniture.getFootprint(item);
      if (tx >= item.x && tx < item.x + fp.w && ty >= item.y && ty < item.y + fp.h) {
        return item;
      }
    }

    const cam = renderer.getCamera();
    const sorted = (items || [])
      .filter(it => {
        const d = window.HomeFurniture.getDef(it.type);
        return d && !d.walkable;
      })
      .slice()
      .sort((a, b) => {
        const fa = window.HomeFurniture.getFootprint(a);
        const fb = window.HomeFurniture.getFootprint(b);
        return (b.x + fb.w + b.y + fb.h) - (a.x + fa.w + a.y + fa.h);
      });

    for (const item of sorted) {
      const def = window.HomeFurniture.getDef(item.type);
      const fp = window.HomeFurniture.getFootprint(item);
      const center = renderer.gridToScreen(item.x + fp.w * 0.5, item.y + fp.h * 0.5);
      const halfW = (fp.w + fp.h) * 24 * cam.zoom;
      const topY = center.y - (def.heightPx || 32) * cam.zoom - 10;
      const botY = center.y + 18 * cam.zoom;
      if (sx >= center.x - halfW && sx <= center.x + halfW && sy >= topY && sy <= botY) {
        return item;
      }
    }
    return null;
  }

  function getActivityVerb(action) {
    if (!action) return 'Đang thực hiện...';
    return ACTION_VERB_MAP[action.id] || ('Đang ' + String(action.label || '').toLowerCase() + '...');
  }

  function executeAction(item, action, homeState, bridge) {
    if (!action || !bridge) return { ok: false };

    if (action.bridge === 'openWardrobe') {
      bridge.sfx('tap');
      bridge.openWardrobe('clothes');
      return { ok: true, closedHome: true };
    }
    if (action.bridge === 'openBeauty') {
      bridge.sfx('tap');
      bridge.openWardrobe('beauty');
      return { ok: true, closedHome: true };
    }
    if (action.bridge === 'openLivestream') {
      bridge.sfx('tap');
      bridge.openLivestream();
      return { ok: true, closedHome: true };
    }
    if (action.bridge === 'openImport') {
      bridge.sfx('tap');
      bridge.openImport();
      return { ok: true, closedHome: true };
    }
    if (action.bridge === 'openLedger') {
      bridge.sfx('tap');
      bridge.openLedger();
      return { ok: true, closedHome: true };
    }

    if (action.cost && action.cost > 0) {
      if (!bridge.spendCash(action.cost)) {
        bridge.toast('Không đủ tiền mặt (' + bridge.fmt(action.cost) + ').');
        return { ok: false };
      }
    }

    const clk = bridge.getShopClock();
    syncDailyNeeds(homeState, clk.day);

    const life = bridge.getLife();
    const eff = action.effects || {};
    const comfort = computeComfortScore(homeState.layout);
    const clamp = v => Math.max(0, Math.min(100, Math.round(v)));

    const statPops = [];
    if (eff.energy) {
      life.energy = clamp((life.energy ?? 85) + eff.energy);
      statPops.push({ text: (eff.energy > 0 ? '+' : '') + eff.energy + ' Năng lượng', color: '#94cf9f' });
    }
    const totalMood = (eff.mood || 0) + (eff.mood > 0 ? comfort.moodBonus : 0);
    if (totalMood) {
      life.mood = clamp((life.mood ?? 75) + totalMood);
      statPops.push({ text: (totalMood > 0 ? '+' : '') + totalMood + ' Tâm trạng', color: '#f0b1ba' });
    }
    if (eff.hunger) {
      homeState.hunger = clamp((homeState.hunger ?? 75) + eff.hunger);
      statPops.push({ text: (eff.hunger > 0 ? '+' : '') + eff.hunger + ' No bụng', color: '#edc07e' });
    }
    if (eff.hygiene) {
      homeState.hygiene = clamp((homeState.hygiene ?? 80) + eff.hygiene);
      statPops.push({ text: (eff.hygiene > 0 ? '+' : '') + eff.hygiene + ' Vệ sinh', color: '#96d0e3' });
    }

    // Grant gentle optional daily buff for boutique gameplay
    let grantedBuff = null;
    const buffId = ACTION_BUFF_MAP[action.id];
    if (buffId && HOME_BUFFS[buffId]) {
      if (!homeState.activeBuffs) homeState.activeBuffs = {};
      if (!homeState.activeBuffs[buffId]) {
        homeState.activeBuffs[buffId] = true;
        grantedBuff = HOME_BUFFS[buffId];
        statPops.push({ text: 'Buff: ' + grantedBuff.name, color: '#f7d586' });
      }
    }

    if (action.minutes && action.minutes > 0 && clk.phase !== 'open') {
      bridge.advanceClock(action.minutes);
    }

    bridge.sfx('heart');
    bridge.save();
    bridge.renderTop();

    const summary = statPops.map(p => p.text).join(' · ');
    bridge.toast(action.label + (summary ? ' (' + summary + ')' : ''));
    return { ok: true, closedHome: false, statPops, grantedBuff };
  }

  window.HomeInteraction = {
    HOME_BUFFS,
    syncDailyNeeds,
    computeComfortScore,
    getActiveBuffList,
    getBoutiqueBonus,
    getActivityVerb,
    buildWalkGrid,
    findPathAStar,
    findBestInteractionPath,
    hitTestFurniture,
    executeAction
  };
})();
