/* === An Nhiên Boutique v4.6.6 — Interactive 2.5D Home Orchestrator + Full Build Mode === */
(function () {
  'use strict';

  let overlayEl = null;
  let canvasEl = null;
  let renderer = null;
  let rafId = 0;
  let opened = false;
  let lastFrameMs = 0;

  const runtime = {
    tierId: 'home_room',
    gridSize: 8,
    player: { x: 3, y: 2, moving: false, running: false, facingLeft: false, pose: 'idle', prop: null, poseHoldSec: 0 },
    path: [],
    pathIdx: 0,
    pendingItem: null,
    pendingGuest: false,
    hoverTile: null,
    hoverUid: null,
    hoverGuest: false,
    selectedUid: null,
    showLabels: true,
    // v4.6.6 Build Mode state
    buildMode: false,
    buildTab: 'shop', // 'shop' | 'storage'
    buildCat: 'all',
    ghost: null, // { mode: 'buy'|'storage'|'move', type, x, y, rot, tone, valid, reason, origItem }
    activity: null, // { item, action, verb, elapsed, duration }
    floaters: [] // [{ gx, gy, text, color, age, ttl, idx }]
  };

  function getBridge() {
    return window.HomeBridge || null;
  }

  /* Backward-compatible state migration + per-home layouts (v4.6.6) */
  function ensureHome25dState() {
    const B = getBridge();
    if (!B) return null;
    const life = B.getLife();
    const curId = life.homeId || 'home_room';
    if (!life.home25d || typeof life.home25d !== 'object') {
      life.home25d = {
        version: 3,
        hunger: 75,
        hygiene: 80,
        showLabels: true,
        playerPos: { x: 3, y: 2 },
        layout: window.HomeFurniture.getStarterLayoutForTier(curId),
        layoutsByHome: {},
        inventory: {},
        activeBuffs: {},
        npcVisits: { activeGuestId: null, history: {} }
      };
    }
    const h = life.home25d;
    if (!Number.isFinite(h.hunger)) h.hunger = 75;
    if (!Number.isFinite(h.hygiene)) h.hygiene = 80;
    if (!h.inventory || typeof h.inventory !== 'object') h.inventory = {};
    if (!h.activeBuffs || typeof h.activeBuffs !== 'object') h.activeBuffs = {};
    if (!h.layoutsByHome || typeof h.layoutsByHome !== 'object') {
      h.layoutsByHome = {};
      if (Array.isArray(h.layout) && h.layout.length > 0) {
        h.layoutsByHome[curId] = h.layout;
      }
    }
    if (!Array.isArray(h.layoutsByHome[curId]) || h.layoutsByHome[curId].length === 0) {
      h.layoutsByHome[curId] = window.HomeFurniture.getStarterLayoutForTier(curId);
    }
    h.layout = h.layoutsByHome[curId];

    if (!h.playerPos || !Number.isFinite(h.playerPos.x) || !Number.isFinite(h.playerPos.y)) {
      const t = window.HomeFurniture.getTier(curId);
      h.playerPos = { x: t.spawn ? t.spawn.x : 3, y: t.spawn ? t.spawn.y : 2 };
    }
    const clk = B.getShopClock();
    if (window.HomeInteraction && window.HomeInteraction.syncDailyNeeds) {
      window.HomeInteraction.syncDailyNeeds(h, clk.day);
    }
    if (window.HomeNpc) window.HomeNpc.ensureNpcHomeState(h);
    return h;
  }

  function nextUid(type) {
    return 'f_' + type + '_' + Date.now().toString(36) + '_' + Math.random().toString(36).slice(2, 6);
  }

  function renderNeedsHtml(life, h25) {
    const energy = Math.max(0, Math.min(100, Math.round(life.energy ?? 85)));
    const hunger = Math.max(0, Math.min(100, Math.round(h25.hunger ?? 75)));
    const hygiene = Math.max(0, Math.min(100, Math.round(h25.hygiene ?? 80)));
    const mood = Math.max(0, Math.min(100, Math.round(life.mood ?? 75)));

    const rows = [
      { cls: 'energy', label: 'Năng lượng', val: energy },
      { cls: 'hunger', label: 'No bụng', val: hunger },
      { cls: 'hygiene', label: 'Vệ sinh', val: hygiene },
      { cls: 'mood', label: 'Tâm trạng', val: mood }
    ];
    const B = getBridge();
    const day = B ? B.getShopClock().day : 1;
    const comfort = window.HomeInteraction.computeComfortScore(h25.layout);
    const buffs = window.HomeInteraction.getActiveBuffList(h25, day);
    const buffHtml = buffs.length
      ? buffs.map(b => '<span class="h25-buff-chip" title="' + b.desc + '">' + b.name + '</span>').join('')
      : '<span class="h25-buff-chip is-empty">Chưa kích hoạt buff hôm nay</span>';

    return '<div class="h25-comfort-row"><span>Tiện nghi: ' + comfort.rank + '</span><b>' + comfort.score + '/100</b></div>' +
      rows.map(r =>
        '<div class="h25-need-row">' +
          '<div class="h25-need-meta"><span>' + r.label + '</span><b>' + r.val + '/100</b></div>' +
          '<div class="h25-bar"><div class="h25-bar-fill ' + r.cls + '" style="width:' + r.val + '%"></div></div>' +
        '</div>'
      ).join('') +
      '<div class="h25-buff-chips">' + buffHtml + '</div>';
  }

  function refreshGhostValidity() {
    if (!runtime.ghost) return;
    const h25 = ensureHome25dState();
    if (!h25) return;
    const ignoreUid = runtime.ghost.origItem ? runtime.ghost.origItem.uid : null;
    const res = window.HomeFurniture.canPlace(
      runtime.gridSize,
      h25.layout,
      runtime.ghost.type,
      runtime.ghost.x,
      runtime.ghost.y,
      runtime.ghost.rot,
      ignoreUid,
      runtime.tierId
    );
    runtime.ghost.valid = res.ok;
    runtime.ghost.reason = res.reason || '';
  }

  function cancelGhost() {
    if (!runtime.ghost) return;
    const g = runtime.ghost;
    const h25 = ensureHome25dState();
    if (g.mode === 'move' && g.origItem && h25) {
      // Restore item back to its original coordinates
      if (!h25.layout.some(it => it.uid === g.origItem.uid)) {
        h25.layout.push(g.origItem);
      }
    }
    runtime.ghost = null;
    if (canvasEl) canvasEl.classList.remove('is-placing');
    renderBuildFloat();
  }

  function startGhost(mode, type, opts) {
    cancelGhost();
    hidePopover();
    runtime.selectedUid = null;
    const h25 = ensureHome25dState();
    const def = window.HomeFurniture.getDef(type);
    if (!h25 || !def) return;

    const rot = (opts && opts.rot) || 0;
    const tone = (opts && opts.tone) || 0;
    const spot = (opts && Number.isFinite(opts.x) && Number.isFinite(opts.y))
      ? { x: opts.x, y: opts.y }
      : window.HomeFurniture.findFirstFreeSpot(runtime.gridSize, h25.layout, type, rot, runtime.tierId);

    runtime.ghost = {
      mode,
      type,
      x: spot.x,
      y: spot.y,
      rot,
      tone,
      valid: false,
      reason: '',
      origItem: (opts && opts.origItem) || null
    };
    refreshGhostValidity();
    if (canvasEl) canvasEl.classList.add('is-placing');
    renderBuildFloat();
  }

  function confirmGhostPlacement() {
    const g = runtime.ghost;
    const B = getBridge();
    const h25 = ensureHome25dState();
    if (!g || !B || !h25) return;

    refreshGhostValidity();
    if (!g.valid) {
      B.toast(g.reason || 'Không thể đặt ở vị trí này.');
      return;
    }

    const def = window.HomeFurniture.getDef(g.type);
    if (g.mode === 'buy') {
      const price = def.price || 300;
      if (!B.spendCash(price)) {
        B.toast('Không đủ tiền mặt để mua ' + def.name + ' (' + B.fmt(price) + ').');
        return;
      }
      const placed = { uid: nextUid(g.type), type: g.type, x: g.x, y: g.y, rot: g.rot, tone: g.tone };
      h25.layout.push(placed);
      B.sfx('coin');
      B.toast('Đã mua và đặt ' + def.name + ' (-' + B.fmt(price) + ').');
      runtime.ghost = null;
      runtime.selectedUid = placed.uid;
    } else if (g.mode === 'storage') {
      const curStock = h25.inventory[g.type] || 0;
      if (curStock <= 0) {
        B.toast('Trong kho không còn ' + def.name + '.');
        cancelGhost();
        return;
      }
      h25.inventory[g.type] = curStock - 1;
      if (h25.inventory[g.type] <= 0) delete h25.inventory[g.type];
      const placed = { uid: nextUid(g.type), type: g.type, x: g.x, y: g.y, rot: g.rot, tone: g.tone };
      h25.layout.push(placed);
      B.sfx('tap');
      B.toast('Đã lấy ' + def.name + ' từ kho ra phòng.');
      runtime.ghost = null;
      runtime.selectedUid = placed.uid;
    } else if (g.mode === 'move' && g.origItem) {
      const placed = {
        uid: g.origItem.uid,
        type: g.type,
        x: g.x,
        y: g.y,
        rot: g.rot,
        tone: g.tone
      };
      h25.layout.push(placed);
      B.sfx('tap');
      B.toast('Đã chuyển vị trí ' + def.name + '.');
      runtime.ghost = null;
      runtime.selectedUid = placed.uid;
    }

    if (canvasEl) canvasEl.classList.remove('is-placing');
    B.save();
    B.renderTop();
    updateHud();
    renderBuildCatalog();
    renderBuildFloat();
  }

  function renderBuildFloat() {
    if (!overlayEl) return;
    const bar = overlayEl.querySelector('#h25BuildFloat');
    if (!bar) return;

    if (!runtime.buildMode) {
      bar.hidden = true;
      return;
    }

    const B = getBridge();
    const h25 = ensureHome25dState();

    // Case 1: Active placement ghost (buy / storage / move)
    if (runtime.ghost) {
      const g = runtime.ghost;
      const def = window.HomeFurniture.getDef(g.type);
      const toneLabel = (window.HomeFurniture.TONES[g.tone || 0] || window.HomeFurniture.TONES[0]).label;
      const actionLabel = g.mode === 'buy'
        ? ('Mua & Đặt (' + (B ? B.fmt(def.price || 300) : '') + ')')
        : 'Đặt tại đây';

      bar.innerHTML =
        '<span class="h25-bf-name">' + def.name + ' · ' + toneLabel + '</span>' +
        '<button type="button" class="h25-bf-btn primary" id="bfConfirm" ' + (g.valid ? '' : 'disabled') + '>' + actionLabel + '</button>' +
        '<button type="button" class="h25-bf-btn" id="bfRotate">Xoay</button>' +
        '<button type="button" class="h25-bf-btn" id="bfTone">Đổi tông</button>' +
        '<button type="button" class="h25-bf-btn danger" id="bfCancel">Hủy</button>';
      bar.hidden = false;

      bar.querySelector('#bfConfirm').onclick = confirmGhostPlacement;
      bar.querySelector('#bfRotate').onclick = () => {
        g.rot = (g.rot + 1) % 2;
        refreshGhostValidity();
        if (B) B.sfx('tap');
        renderBuildFloat();
      };
      bar.querySelector('#bfTone').onclick = () => {
        g.tone = (g.tone + 1) % 2;
        if (B) B.sfx('tap');
        renderBuildFloat();
      };
      bar.querySelector('#bfCancel').onclick = () => {
        cancelGhost();
        if (B) B.sfx('tap');
      };
      return;
    }

    // Case 2: Existing placed furniture selected in Build Mode
    if (runtime.selectedUid && h25) {
      const item = h25.layout.find(it => it.uid === runtime.selectedUid);
      if (item) {
        const def = window.HomeFurniture.getDef(item.type);
        const sellVal = window.HomeFurniture.getSellPrice(item.type);
        const toneLabel = (window.HomeFurniture.TONES[item.tone || 0] || window.HomeFurniture.TONES[0]).label;

        bar.innerHTML =
          '<span class="h25-bf-name">' + def.name + ' (' + toneLabel + ')</span>' +
          '<button type="button" class="h25-bf-btn primary" id="bfMove">Di chuyển</button>' +
          '<button type="button" class="h25-bf-btn" id="bfRotSel">Xoay</button>' +
          '<button type="button" class="h25-bf-btn" id="bfToneSel">Đổi tông</button>' +
          '<button type="button" class="h25-bf-btn" id="bfStore">Cất kho</button>' +
          '<button type="button" class="h25-bf-btn danger" id="bfSell">Bán +' + (B ? B.fmt(sellVal) : sellVal) + '</button>';
        bar.hidden = false;

        bar.querySelector('#bfMove').onclick = () => {
          const idx = h25.layout.findIndex(it => it.uid === item.uid);
          if (idx === -1) return;
          const removed = h25.layout.splice(idx, 1)[0];
          startGhost('move', removed.type, {
            x: removed.x,
            y: removed.y,
            rot: removed.rot || 0,
            tone: removed.tone || 0,
            origItem: removed
          });
          if (B) B.sfx('tap');
        };
        bar.querySelector('#bfRotSel').onclick = () => {
          const nextRot = ((item.rot || 0) + 1) % 2;
          const chk = window.HomeFurniture.canPlace(runtime.gridSize, h25.layout, item.type, item.x, item.y, nextRot, item.uid, runtime.tierId);
          if (!chk.ok) {
            if (B) B.toast('Không đủ chỗ xoay ở vị trí này, hãy chọn Di chuyển ra chỗ thoáng hơn.');
            return;
          }
          item.rot = nextRot;
          if (B) { B.sfx('tap'); B.save(); }
          renderBuildFloat();
        };
        bar.querySelector('#bfToneSel').onclick = () => {
          item.tone = ((item.tone || 0) + 1) % 2;
          if (B) { B.sfx('tap'); B.save(); }
          renderBuildFloat();
        };
        bar.querySelector('#bfStore').onclick = () => {
          const idx = h25.layout.findIndex(it => it.uid === item.uid);
          if (idx === -1) return;
          h25.layout.splice(idx, 1);
          h25.inventory[item.type] = (h25.inventory[item.type] || 0) + 1;
          runtime.selectedUid = null;
          if (B) {
            B.sfx('tap');
            B.save();
            B.toast('Đã cất ' + def.name + ' vào kho nội thất.');
          }
          renderBuildCatalog();
          renderBuildFloat();
        };
        bar.querySelector('#bfSell').onclick = () => {
          const idx = h25.layout.findIndex(it => it.uid === item.uid);
          if (idx === -1) return;
          h25.layout.splice(idx, 1);
          runtime.selectedUid = null;
          if (B) {
            if (typeof B.addCash === 'function') B.addCash(sellVal);
            B.sfx('coin');
            B.save();
            B.toast('Đã bán ' + def.name + ' (+' + B.fmt(sellVal) + ').');
          }
          updateHud();
          renderBuildCatalog();
          renderBuildFloat();
        };
        return;
      }
    }

    bar.hidden = true;
  }

  function renderBuildCatalog() {
    if (!overlayEl || !runtime.buildMode) return;
    const B = getBridge();
    const h25 = ensureHome25dState();
    const catsEl = overlayEl.querySelector('#h25BuildCats');
    const gridEl = overlayEl.querySelector('#h25BuildGrid');
    const tabShop = overlayEl.querySelector('#h25TabShop');
    const tabStor = overlayEl.querySelector('#h25TabStorage');
    if (!catsEl || !gridEl || !h25) return;

    const totalStored = Object.values(h25.inventory || {}).reduce((a, b) => a + (b || 0), 0);
    if (tabShop) tabShop.classList.toggle('is-active', runtime.buildTab === 'shop');
    if (tabStor) {
      tabStor.classList.toggle('is-active', runtime.buildTab === 'storage');
      tabStor.textContent = 'Kho đồ (' + totalStored + ')';
    }

    // Category pills
    catsEl.innerHTML = window.HomeFurniture.CATEGORIES.map(c =>
      '<button type="button" class="h25-cat-chip ' + (runtime.buildCat === c.id ? 'is-active' : '') + '" data-bcat="' + c.id + '">' + c.label + '</button>'
    ).join('');
    catsEl.querySelectorAll('[data-bcat]').forEach(btn => {
      btn.onclick = () => {
        runtime.buildCat = btn.getAttribute('data-bcat');
        renderBuildCatalog();
      };
    });

    const allDefs = Object.values(window.HomeFurniture.CATALOG);
    let list = allDefs.filter(d => runtime.buildCat === 'all' || d.category === runtime.buildCat);

    if (runtime.buildTab === 'storage') {
      list = list.filter(d => (h25.inventory[d.id] || 0) > 0);
      if (list.length === 0) {
        gridEl.innerHTML = '<div class="h25-empty-note">Kho đồ đang trống. Chạm vào món đồ trong phòng rồi chọn Cất kho để lưu tại đây.</div>';
        return;
      }
      gridEl.innerHTML = list.map(d =>
        '<button type="button" class="h25-item-card" data-place-storage="' + d.id + '">' +
          '<div class="h25-item-thumb"><img src="' + d.sprite + '" alt="' + d.name + '" loading="lazy"></div>' +
          '<div class="h25-item-name">' + d.name + '</div>' +
          '<div class="h25-item-meta"><span>' + d.w + '×' + d.h + ' ô</span><span class="h25-item-price">Còn ' + h25.inventory[d.id] + '</span></div>' +
        '</button>'
      ).join('');
      gridEl.querySelectorAll('[data-place-storage]').forEach(btn => {
        btn.onclick = () => {
          const type = btn.getAttribute('data-place-storage');
          if (B) B.sfx('tap');
          startGhost('storage', type, { rot: 0, tone: 0 });
        };
      });
      return;
    }

    // Shop tab
    gridEl.innerHTML = list.map(d =>
      '<button type="button" class="h25-item-card" data-buy-type="' + d.id + '">' +
        '<div class="h25-item-thumb"><img src="' + d.sprite + '" alt="' + d.name + '" loading="lazy"></div>' +
        '<div class="h25-item-name">' + d.name + '</div>' +
        '<div class="h25-item-meta"><span>' + d.w + '×' + d.h + ' ô</span><span class="h25-item-price">' + (B ? B.fmt(d.price || 300) : d.price) + '</span></div>' +
      '</button>'
    ).join('');

    gridEl.querySelectorAll('[data-buy-type]').forEach(btn => {
      btn.onclick = () => {
        const type = btn.getAttribute('data-buy-type');
        if (B) B.sfx('tap');
        startGhost('buy', type, { rot: 0, tone: 0 });
      };
    });
  }

  function setBuildMode(enabled) {
    const next = Boolean(enabled);
    if (runtime.buildMode === next) return;

    const B = getBridge();
    const h25 = ensureHome25dState();

    if (!next) {
      cancelGhost();
      runtime.selectedUid = null;
      // Nudge player out of any newly placed furniture
      if (h25) {
        const safe = window.HomeFurniture.findNearestWalkable(runtime.gridSize, h25.layout, runtime.player, runtime.tierId);
        runtime.player.x = safe.x;
        runtime.player.y = safe.y;
        runtime.player.moving = false;
        runtime.path = [];
        h25.playerPos = { x: safe.x, y: safe.y };
        if (B) B.save();
      }
    } else {
      hidePopover();
      runtime.player.moving = false;
      runtime.path = [];
      runtime.pendingItem = null;
      runtime.selectedUid = null;
    }

    runtime.buildMode = next;
    if (overlayEl) {
      overlayEl.classList.toggle('is-build-mode', next);
      const needsWrap = overlayEl.querySelector('#h25NeedsSidebarWrap');
      const buildPanel = overlayEl.querySelector('#h25BuildPanel');
      const hintEl = overlayEl.querySelector('#h25StageHint');
      const dockDecor = overlayEl.querySelector('[data-dock="decor"]');
      if (needsWrap) needsWrap.hidden = next;
      if (buildPanel) buildPanel.hidden = !next;
      if (dockDecor) {
        dockDecor.classList.toggle('is-active', next);
        dockDecor.textContent = next ? 'Xong' : 'Nội thất';
      }
      if (hintEl) {
        hintEl.textContent = next
          ? 'Chế độ Trang trí: Chạm đồ để Di chuyển/Xoay/Đổi tông/Cất kho · Chọn mẫu mới bên cạnh để đặt'
          : 'Chạm sàn để di chuyển · Chạm nội thất để tương tác · Kéo để xoay góc nhìn';
      }
    }

    updateHud();
    if (next) renderBuildCatalog();
    renderBuildFloat();
    if (renderer) {
      setTimeout(() => { if (opened && renderer) renderer.resize(); }, 40);
    }
  }

  function updateHud() {
    if (!overlayEl || !opened) return;
    const B = getBridge();
    if (!B) return;
    const state = B.getState();
    const life = B.getLife();
    const h25 = ensureHome25dState();
    const homeInfo = B.getHome();
    const tier = window.HomeFurniture.getTier(homeInfo && homeInfo.id);
    const clk = B.getShopClock();
    const light = window.HomeRenderer.getLightingProfile(clk.minutes);

    const titleEl = overlayEl.querySelector('#h25Title');
    const tierEl = overlayEl.querySelector('#h25TierBadge');
    const clockEl = overlayEl.querySelector('#h25ClockText');
    const dotEl = overlayEl.querySelector('#h25LightDot');
    const cashEl = overlayEl.querySelector('#h25CashVal');
    const energyEl = overlayEl.querySelector('#h25EnergyVal');
    const needsPC = overlayEl.querySelector('#h25NeedsPC');
    const needsMob = overlayEl.querySelector('#h25NeedsMobile');
    const labelBtn = overlayEl.querySelector('#h25ToggleLabels');

    if (titleEl) titleEl.textContent = homeInfo ? homeInfo.name : 'Nhà của An Nhiên';
    if (tierEl) {
      tierEl.textContent = runtime.buildMode ? 'Đang trang trí' : tier.tierLabel;
      tierEl.classList.toggle('is-build', runtime.buildMode);
    }
    if (clockEl) clockEl.textContent = clk.text + ' · ' + light.period;
    if (dotEl) dotEl.style.background = light.dotColor;
    if (cashEl) cashEl.textContent = B.fmt(state.cash || 0);
    if (energyEl) energyEl.textContent = Math.round(life.energy ?? 85) + '%';

    const needsMarkup = renderNeedsHtml(life, h25);
    if (needsPC) needsPC.innerHTML = needsMarkup;
    if (needsMob) needsMob.innerHTML = needsMarkup;
    if (labelBtn) labelBtn.classList.toggle('is-active', !!runtime.showLabels);
  }

  function hidePopover() {
    if (!overlayEl) return;
    const pop = overlayEl.querySelector('#home25dPopover');
    if (pop) pop.hidden = true;
    if (!runtime.buildMode) runtime.selectedUid = null;
  }

  function openPopoverForItem(item) {
    if (!overlayEl || !item || runtime.buildMode) return;
    const def = window.HomeFurniture.getDef(item.type);
    if (!def || !def.actions || def.actions.length === 0) return;

    runtime.selectedUid = item.uid;
    const pop = overlayEl.querySelector('#home25dPopover');
    const stage = overlayEl.querySelector('#h25Stage');
    if (!pop || !stage) return;

    pop.innerHTML =
      '<div class="h25-pop-head">' +
        '<div><h4>' + def.name + '</h4><p>' + def.desc + '</p></div>' +
        '<button type="button" class="h25-pop-close" id="h25PopClose" aria-label="Đóng">×</button>' +
      '</div>' +
      '<div class="h25-pop-actions">' +
        def.actions.map((a, idx) =>
          '<button type="button" class="h25-act-btn" data-h25-act="' + idx + '">' +
            '<strong>' + a.label + '</strong>' +
            '<span>' + a.meta + '</span>' +
          '</button>'
        ).join('') +
      '</div>';

    pop.hidden = false;

    if (window.innerWidth > 860 && renderer) {
      const fp = window.HomeFurniture.getFootprint(item);
      const pt = renderer.gridToScreen(item.x + fp.w * 0.5, item.y + fp.h * 0.5);
      const sw = stage.clientWidth;
      const sh = stage.clientHeight;
      const pw = Math.min(296, sw - 24);
      const ph = pop.offsetHeight || 180;
      const left = Math.max(12, Math.min(sw - pw - 12, pt.x + 24));
      const top = Math.max(12, Math.min(sh - ph - 12, pt.y - ph * 0.55));
      pop.style.left = Math.round(left) + 'px';
      pop.style.top = Math.round(top) + 'px';
      pop.style.bottom = 'auto';
    }

    const closeBtn = pop.querySelector('#h25PopClose');
    if (closeBtn) closeBtn.onclick = hidePopover;

    pop.querySelectorAll('[data-h25-act]').forEach(btn => {
      btn.onclick = () => {
        const idx = Number(btn.getAttribute('data-h25-act'));
        const action = def.actions[idx];
        const h25 = ensureHome25dState();
        if (!action) return;
        // Bridge actions (Wardrobe, Beauty, Livestream, Import, Ledger) execute immediately
        if (action.bridge) {
          window.HomeInteraction.executeAction(item, action, h25, getBridge());
          return;
        }
        // In-room activity: play crisp 1.3s animated progress bubble above An Nhiên
        hidePopover();
        const B = getBridge();
        if (B) B.sfx('tap');
        const resolvedPose = (window.HomeChibiRig && window.HomeChibiRig.resolveActivityPose)
          ? window.HomeChibiRig.resolveActivityPose(item, action, false)
          : { state: 'interact', prop: null };
        runtime.player.pose = resolvedPose.state;
        runtime.player.prop = resolvedPose.prop;
        runtime.player.poseHoldSec = 0;
        runtime.activity = {
          item,
          action,
          pose: resolvedPose.state,
          prop: resolvedPose.prop,
          verb: window.HomeInteraction.getActivityVerb(action),
          elapsed: 0,
          duration: 1.55
        };
      };
    });
  }

  function openPopoverForGuest() {
    if (!overlayEl || runtime.buildMode || !window.HomeNpc) return;
    const B = getBridge();
    const h25 = ensureHome25dState();
    const guest = window.HomeNpc.getActiveGuest(h25, B);
    if (!guest) return;

    const pop = overlayEl.querySelector('#home25dPopover');
    const stage = overlayEl.querySelector('#h25Stage');
    if (!pop || !stage) return;

    const npc = guest.npc;
    const rec = guest.history || { count: 1, lastActivityLabel: '', giftsReceived: 0 };
    const hearts = Math.min(5, Math.floor((npc.rel || 0) / 20));
    const hStr = '♥'.repeat(hearts) + '♡'.repeat(5 - hearts);
    const isSpouse = Boolean(guest.isSpouse);
    const greet = window.HomeNpc.getGreetingLine(npc, h25, isSpouse);
    const spUrl = (npc.portraitReal ? (npc.portraitReal + '?v=' + (window.APP_VERSION || '6.7.0')) : window.HomeNpc.getNpcSpriteUrl(npc.id));
    const actList = (isSpouse && window.HomeNpc.SPOUSE_ACTIVITIES) ? window.HomeNpc.SPOUSE_ACTIVITIES : window.HomeNpc.GUEST_ACTIVITIES;

    pop.innerHTML =
      '<div class="h25-pop-head">' +
        '<div class="h25-guest-pop-hero">' +
          '<img class="h25-guest-pop-thumb" src="' + spUrl + '" alt="' + npc.name + '">' +
          '<div>' +
            '<h4>' + npc.name + ' <small style="font-weight:500;color:#d8be98">· ' + npc.job + '</small></h4>' +
            '<p>' + hStr + ' (' + (npc.rel || 0) + '/100) · Ghé thăm ' + (rec.count || 1) + ' lần</p>' +
          '</div>' +
        '</div>' +
        '<button type="button" class="h25-pop-close" id="h25PopClose" aria-label="Đóng">×</button>' +
      '</div>' +
      '<div class="h25-guest-quote">"' + greet + '"</div>' +
      '<div class="h25-pop-actions h25-guest-acts">' +
        actList.map((a, idx) =>
          '<button type="button" class="h25-act-btn" data-h25-gact="' + idx + '">' +
            '<strong>' + a.label + '</strong>' +
            '<span>' + a.meta + '</span>' +
          '</button>'
        ).join('') +
        '<button type="button" class="h25-act-btn is-dismiss" id="h25DismissGuestBtn">' +
          '<strong>Tiễn ' + npc.name + ' ra về</strong>' +
          '<span>Kết thúc buổi ghé thăm hôm nay</span>' +
        '</button>' +
      '</div>';

    pop.hidden = false;

    if (window.innerWidth > 860 && renderer) {
      const pt = renderer.gridToScreen(guest.pos.x + 0.5, guest.pos.y + 0.5);
      const sw = stage.clientWidth;
      const sh = stage.clientHeight;
      const pw = Math.min(316, sw - 24);
      const ph = Math.min(440, sh - 24);
      const left = Math.max(12, Math.min(sw - pw - 12, pt.x + 28));
      const top = Math.max(12, Math.min(sh - ph - 12, pt.y - ph * 0.55));
      pop.style.left = Math.round(left) + 'px';
      pop.style.top = Math.round(top) + 'px';
      pop.style.bottom = 'auto';
    }

    const closeBtn = pop.querySelector('#h25PopClose');
    if (closeBtn) closeBtn.onclick = hidePopover;

    const dismissBtn = pop.querySelector('#h25DismissGuestBtn');
    if (dismissBtn) {
      dismissBtn.onclick = () => {
        hidePopover();
        if (isSpouse) { B.toast(npc.name + ' là bạn đời sống chung nhà với bạn đó!'); } else { window.HomeNpc.dismissGuest(ensureHome25dState(), getBridge()); }
        updateHud();
      };
    }

    pop.querySelectorAll('[data-h25-gact]').forEach(btn => {
      btn.onclick = () => {
        const idx = Number(btn.getAttribute('data-h25-gact'));
        const act = actList[idx];
        if (!act) return;
        hidePopover();
        if (B) B.sfx('tap');
        runtime.player.pose = 'talk';
        runtime.player.prop = null;
        runtime.player.poseHoldSec = 0;
        runtime.activity = {
          kind: 'guest',
          npc,
          action: act,
          pose: 'talk',
          prop: null,
          verb: act.verb || (act.label + '...'),
          elapsed: 0,
          duration: 1.55
        };
      };
    });
  }

  function renderProactiveBanner() {
    if (!overlayEl || !window.HomeNpc) return;
    const banner = overlayEl.querySelector('#h25ProactiveBanner');
    if (!banner) return;
    const B = getBridge();
    const h25 = ensureHome25dState();
    if (!B || !h25) { banner.hidden = true; return; }
    const clk = B.getShopClock();
    const offer = window.HomeNpc.checkProactiveInvite(h25, clk.day, B);
    if (!offer || !offer.npc) {
      banner.hidden = true;
      return;
    }
    const npc = offer.npc;
    const spUrl = window.HomeNpc.getNpcSpriteUrl(npc.id);
    banner.innerHTML =
      '<img class="h25-pro-thumb" src="' + spUrl + '" alt="' + npc.name + '">' +
      '<div class="h25-pro-copy">' +
        '<strong>Tin nhắn từ ' + npc.name + ' (' + npc.job + ')</strong>' +
        '<p>"' + offer.line + '"</p>' +
        '<div class="h25-pro-btns">' +
          '<button type="button" class="h25-bf-btn primary" id="h25ProAccept">Mời vào ngay</button>' +
          '<button type="button" class="h25-bf-btn" id="h25ProDecline">Hẹn dịp khác</button>' +
        '</div>' +
      '</div>';
    banner.hidden = false;

    banner.querySelector('#h25ProAccept').onclick = () => {
      banner.hidden = true;
      window.HomeNpc.inviteGuest(h25, npc.id, runtime.gridSize, h25.layout, runtime.player, runtime.tierId, clk.day, B);
      updateHud();
    };
    banner.querySelector('#h25ProDecline').onclick = () => {
      banner.hidden = true;
      window.HomeNpc.dismissProactiveInvite(h25, clk.day);
      B.sfx('tap');
      B.save();
    };
  }

  function openGuestModal() {
    if (!overlayEl || !window.HomeNpc) return;
    const B = getBridge();
    const h25 = ensureHome25dState();
    if (!B || !h25) return;
    const modal = overlayEl.querySelector('#h25GuestModal');
    const listEl = overlayEl.querySelector('#h25GuestList');
    if (!modal || !listEl) return;

    const npcs = B.getCityNpcs ? B.getCityNpcs() : [];
    const v = window.HomeNpc.ensureNpcHomeState(h25);
    const clk = B.getShopClock();

    listEl.innerHTML = npcs.map(npc => {
      const rec = (v.history && v.history[npc.id]) || { count: 0, lastActivityLabel: '', giftsReceived: 0 };
      const isHere = v.activeGuestId === npc.id;
      const hearts = Math.min(5, Math.floor((npc.rel || 0) / 20));
      const hStr = '♥'.repeat(hearts) + '♡'.repeat(5 - hearts);
      const spUrl = window.HomeNpc.getNpcSpriteUrl(npc.id);
      const memText = rec.count > 0
        ? ('Đã ghé ' + rec.count + ' lần' + (rec.lastActivityLabel ? ' · Lần cuối: ' + rec.lastActivityLabel : ''))
        : 'Chưa từng ghé thăm nhà bạn';

      const spouseId = B.getSpouseId ? B.getSpouseId() : null;
      const isSpouseRow = Boolean(spouseId && npc.id === spouseId);
      const actHtml = isSpouseRow
        ? (isHere
            ? '<button type="button" class="h25-btn h25-btn-primary" data-guest-talk="' + npc.id + '">Trò chuyện</button>'
            : '<span class="h25-btn h25-btn-soft" style="opacity:.75;cursor:default">Đang ở nhà</span>')
        : (isHere
            ? '<button type="button" class="h25-btn h25-btn-primary" data-guest-talk="' + npc.id + '">Tiếp đón</button>' +
              '<button type="button" class="h25-btn h25-btn-soft" data-guest-leave="' + npc.id + '">Tiễn về</button>'
            : '<button type="button" class="h25-btn h25-btn-primary" data-guest-invite="' + npc.id + '">Mời về nhà</button>');
      return '<div class="h25-guest-row ' + (isHere ? 'is-here' : '') + (isSpouseRow ? ' is-spouse' : '') + '">' +
        '<img class="h25-guest-row-thumb" src="' + spUrl + '" alt="' + npc.name + '">' +
        '<div class="h25-guest-row-meta">' +
          '<div class="h25-guest-row-head"><strong>' + npc.name + (isSpouseRow ? ' · Bạn đời' : '') + '</strong><span>' + npc.job + '</span></div>' +
          '<div class="h25-guest-hearts">' + hStr + ' <small>(' + (npc.rel || 0) + '/100)</small></div>' +
          '<p>' + (isSpouseRow ? 'Đang sống chung nhà cùng bạn.' : memText) + '</p>' +
        '</div>' +
        '<div class="h25-guest-row-act">' + actHtml + '</div>' +
      '</div>';
    }).join('');

    listEl.querySelectorAll('[data-guest-invite]').forEach(btn => {
      btn.onclick = () => {
        const id = btn.getAttribute('data-guest-invite');
        modal.hidden = true;
        const banner = overlayEl.querySelector('#h25ProactiveBanner');
        if (banner) banner.hidden = true;
        window.HomeNpc.inviteGuest(h25, id, runtime.gridSize, h25.layout, runtime.player, runtime.tierId, clk.day, B);
        updateHud();
      };
    });
    listEl.querySelectorAll('[data-guest-talk]').forEach(btn => {
      btn.onclick = () => {
        modal.hidden = true;
        openPopoverForGuest();
      };
    });
    listEl.querySelectorAll('[data-guest-leave]').forEach(btn => {
      btn.onclick = () => {
        window.HomeNpc.dismissGuest(h25, B);
        openGuestModal();
        updateHud();
      };
    });

    modal.hidden = false;
  }

  function handleBuildTap(sx, sy) {
    const h25 = ensureHome25dState();
    const B = getBridge();
    if (!h25 || !renderer) return;

    const g = renderer.screenToGrid(sx, sy);
    const tx = Math.floor(g.gx);
    const ty = Math.floor(g.gy);

    // If placing a ghost, move ghost to tapped tile (on PC clicking same valid tile confirms immediately!)
    if (runtime.ghost) {
      if (tx >= 0 && tx < runtime.gridSize && ty >= 0 && ty < runtime.gridSize) {
        const sameTile = runtime.ghost.x === tx && runtime.ghost.y === ty;
        runtime.ghost.x = tx;
        runtime.ghost.y = ty;
        refreshGhostValidity();
        renderBuildFloat();
        if (sameTile && runtime.ghost.valid) {
          confirmGhostPlacement();
        } else if (B) {
          B.sfx('tap');
        }
      }
      return;
    }

    // Otherwise select an existing furniture piece (solid first, then rug)
    let hit = window.HomeInteraction.hitTestFurniture(renderer, h25.layout, sx, sy);
    if (!hit && tx >= 0 && tx < runtime.gridSize && ty >= 0 && ty < runtime.gridSize) {
      // Allow selecting walkable rugs in Build Mode
      hit = h25.layout.find(it => {
        const d = window.HomeFurniture.getDef(it.type);
        if (!d || !d.walkable) return false;
        const fp = window.HomeFurniture.getFootprint(it);
        return tx >= it.x && tx < it.x + fp.w && ty >= it.y && ty < it.y + fp.h;
      }) || null;
    }

    runtime.selectedUid = hit ? hit.uid : null;
    if (hit && B) B.sfx('tap');
    renderBuildFloat();
  }

  function handleCanvasTap(sx, sy) {
    if (runtime.buildMode) {
      handleBuildTap(sx, sy);
      return;
    }
    if (runtime.activity) {
      runtime.activity.elapsed = runtime.activity.duration;
      return;
    }

    const h25 = ensureHome25dState();
    const B = getBridge();
    if (!h25 || !renderer) return;

    // Check visiting NPC tap first
    if (window.HomeNpc) {
      const guest = window.HomeNpc.getActiveGuest(h25, B);
      if (guest && window.HomeNpc.hitTestVisitor(renderer, guest, sx, sy)) {
        const blocked = window.HomeInteraction.buildWalkGrid(runtime.gridSize, h25.layout, runtime.tierId);
        const dirs = [[0, 1], [1, 0], [-1, 0], [0, -1]];
        let bestPath = null;
        for (const [dx, dy] of dirs) {
          const ax = guest.pos.x + dx;
          const ay = guest.pos.y + dy;
          if (ax < 0 || ay < 0 || ax >= runtime.gridSize || ay >= runtime.gridSize) continue;
          if (blocked[ay][ax]) continue;
          const cand = window.HomeInteraction.findPathAStar(runtime.gridSize, blocked, runtime.player, { x: ax, y: ay });
          if (cand && (!bestPath || cand.length < bestPath.length)) bestPath = cand;
        }
        hidePopover();
        if (!bestPath || bestPath.length <= 1) {
          openPopoverForGuest();
        } else {
          runtime.path = bestPath;
          runtime.pathIdx = 1;
          runtime.player.moving = true;
          runtime.pendingItem = null;
          runtime.pendingGuest = true;
        }
        return;
      }
    }

    const hitItem = window.HomeInteraction.hitTestFurniture(renderer, h25.layout, sx, sy);
    if (hitItem) {
      const def = window.HomeFurniture.getDef(hitItem.type);
      if (def && def.actions && def.actions.length > 0) {
        const path = window.HomeInteraction.findBestInteractionPath(
          runtime.gridSize,
          h25.layout,
          runtime.player,
          hitItem,
          runtime.tierId
        );
        if (!path) {
          if (B) B.toast('Đường đi tới ' + def.name + ' đang bị chắn, không thể tiếp cận.');
          return;
        }
        hidePopover();
        if (path.length <= 1) {
          openPopoverForItem(hitItem);
        } else {
          runtime.path = path;
          runtime.pathIdx = 1;
          runtime.player.moving = true;
          runtime.pendingItem = hitItem;
          runtime.pendingGuest = false;
          runtime.selectedUid = hitItem.uid;
        }
        return;
      }
    }

    // Walk to tapped floor tile
    const g = renderer.screenToGrid(sx, sy);
    const tx = Math.floor(g.gx);
    const ty = Math.floor(g.gy);
    if (tx < 0 || tx >= runtime.gridSize || ty < 0 || ty >= runtime.gridSize) {
      hidePopover();
      return;
    }

    const blocked = window.HomeInteraction.buildWalkGrid(runtime.gridSize, h25.layout, runtime.tierId);
    const path = window.HomeInteraction.findPathAStar(runtime.gridSize, blocked, runtime.player, { x: tx, y: ty });
    hidePopover();
    if (!path) {
      if (B) B.toast('Vị trí này có đồ nội thất, không thể đi tới.');
      return;
    }
    if (path.length > 1) {
      runtime.path = path;
      runtime.pathIdx = 1;
      runtime.player.moving = true;
      runtime.pendingItem = null;
      runtime.pendingGuest = false;
    }
  }

  function bindCanvasGestures() {
    let dragging = false;
    let movedDist = 0;
    let lastX = 0;
    let lastY = 0;
    let pinchDist = 0;
    const pointers = new Map();

    function getLocalXY(clientX, clientY) {
      const rect = canvasEl.getBoundingClientRect();
      return { x: clientX - rect.left, y: clientY - rect.top };
    }

    canvasEl.addEventListener('pointerdown', e => {
      canvasEl.setPointerCapture(e.pointerId);
      pointers.set(e.pointerId, { x: e.clientX, y: e.clientY });
      if (pointers.size === 1) {
        dragging = true;
        movedDist = 0;
        lastX = e.clientX;
        lastY = e.clientY;
        canvasEl.classList.add('is-dragging');
      } else if (pointers.size === 2) {
        const pts = Array.from(pointers.values());
        pinchDist = Math.hypot(pts[0].x - pts[1].x, pts[0].y - pts[1].y);
      }
    });

    canvasEl.addEventListener('pointermove', e => {
      const loc = getLocalXY(e.clientX, e.clientY);
      if (pointers.has(e.pointerId)) {
        pointers.set(e.pointerId, { x: e.clientX, y: e.clientY });
      }

      if (pointers.size === 2) {
        const pts = Array.from(pointers.values());
        const d = Math.hypot(pts[0].x - pts[1].x, pts[0].y - pts[1].y);
        if (pinchDist > 0 && renderer) {
          renderer.setZoom((d - pinchDist) * 0.004);
        }
        pinchDist = d;
        movedDist = 99;
        return;
      }

      if (dragging && pointers.size === 1) {
        const dx = e.clientX - lastX;
        const dy = e.clientY - lastY;
        movedDist += Math.hypot(dx, dy);
        if (movedDist > 7 && renderer) {
          renderer.panBy(dx, dy);
        }
        lastX = e.clientX;
        lastY = e.clientY;
        return;
      }

      // Desktop hover highlight & ghost tracking
      if (e.pointerType === 'mouse' && renderer && opened) {
        const g = renderer.screenToGrid(loc.x, loc.y);
        const tx = Math.floor(g.gx);
        const ty = Math.floor(g.gy);
        const inBounds = tx >= 0 && tx < runtime.gridSize && ty >= 0 && ty < runtime.gridSize;
        runtime.hoverTile = inBounds ? { x: tx, y: ty } : null;

        if (runtime.buildMode && runtime.ghost && inBounds) {
          if (runtime.ghost.x !== tx || runtime.ghost.y !== ty) {
            runtime.ghost.x = tx;
            runtime.ghost.y = ty;
            refreshGhostValidity();
            renderBuildFloat();
          }
          runtime.hoverUid = null;
        } else {
          const h25 = ensureHome25dState();
          const guest = (h25 && window.HomeNpc) ? window.HomeNpc.getActiveGuest(h25, getBridge()) : null;
          runtime.hoverGuest = Boolean(guest && window.HomeNpc.hitTestVisitor(renderer, guest, loc.x, loc.y));
          const hit = (!runtime.hoverGuest && h25) ? window.HomeInteraction.hitTestFurniture(renderer, h25.layout, loc.x, loc.y) : null;
          runtime.hoverUid = hit ? hit.uid : null;
        }
      }
    });

    function endPointer(e) {
      const wasSingle = pointers.size === 1;
      pointers.delete(e.pointerId);
      if (pointers.size < 2) pinchDist = 0;
      if (pointers.size === 0) {
        dragging = false;
        canvasEl.classList.remove('is-dragging');
        if (e.type === 'pointerup' && wasSingle && movedDist <= 8) {
          const loc = getLocalXY(e.clientX, e.clientY);
          handleCanvasTap(loc.x, loc.y);
        }
      }
    }

    canvasEl.addEventListener('pointerup', endPointer);
    canvasEl.addEventListener('pointercancel', endPointer);

    canvasEl.addEventListener('wheel', e => {
      e.preventDefault();
      if (!renderer) return;
      renderer.setZoom(e.deltaY < 0 ? 0.12 : -0.12);
    }, { passive: false });
  }

  function stepPlayer(dtSec) {
    if (!runtime.player.moving || runtime.pathIdx >= runtime.path.length) {
      runtime.player.running = false;
      if (!runtime.activity && runtime.player.poseHoldSec > 0) {
        runtime.player.poseHoldSec -= dtSec;
        if (runtime.player.poseHoldSec <= 0) {
          runtime.player.poseHoldSec = 0;
          runtime.player.pose = 'idle';
          runtime.player.prop = null;
        }
      }
      return;
    }
    if (runtime.player.pose !== 'idle') {
      runtime.player.pose = 'idle';
      runtime.player.prop = null;
      runtime.player.poseHoldSec = 0;
    }
    const remSteps = runtime.path.length - runtime.pathIdx;
    runtime.player.running = remSteps >= 4 || (runtime.player.running && remSteps >= 2);
    const target = runtime.path[runtime.pathIdx];
    const dx = target.x - runtime.player.x;
    const dy = target.y - runtime.player.y;
    if (Math.abs(dx - dy) > 0.01) runtime.player.facingLeft = (dx - dy) < 0;
    const dist = Math.hypot(dx, dy);
    const speed = runtime.player.running ? 4.85 : 3.4;
    const step = speed * dtSec;

    if (dist <= step) {
      runtime.player.x = target.x;
      runtime.player.y = target.y;
      runtime.pathIdx++;
      if (runtime.pathIdx >= runtime.path.length) {
        runtime.player.moving = false;
        runtime.player.running = false;
        runtime.path = [];
        const h25 = ensureHome25dState();
        if (h25) {
          h25.playerPos = { x: Math.round(runtime.player.x), y: Math.round(runtime.player.y) };
        }
        if (runtime.pendingGuest) {
          runtime.pendingGuest = false;
          openPopoverForGuest();
        } else if (runtime.pendingItem) {
          const item = runtime.pendingItem;
          runtime.pendingItem = null;
          openPopoverForItem(item);
        }
      }
    } else {
      runtime.player.x += (dx / dist) * step;
      runtime.player.y += (dy / dist) * step;
    }
  }

  function loop(nowMs) {
    if (!opened) return;
    const dtSec = lastFrameMs ? Math.min(0.05, (nowMs - lastFrameMs) / 1000) : 0.016;
    lastFrameMs = nowMs;

    stepPlayer(dtSec);
    if (runtime.activity) {
      runtime.activity.elapsed += dtSec;
      if (runtime.activity.elapsed >= runtime.activity.duration) {
        const done = runtime.activity;
        runtime.activity = null;
        if (done.pose && (done.pose === 'sit' || done.pose === 'lie' || done.pose === 'mirror' || done.pose === 'talk')) {
          runtime.player.pose = done.pose;
          runtime.player.prop = done.prop || null;
          runtime.player.poseHoldSec = 5.5;
        } else {
          runtime.player.pose = 'idle';
          runtime.player.prop = null;
          runtime.player.poseHoldSec = 0;
        }
        const res = (done.kind === 'guest' && window.HomeNpc)
          ? window.HomeNpc.executeGuestActivity(done.npc, done.action, ensureHome25dState(), getBridge())
          : window.HomeInteraction.executeAction(done.item, done.action, ensureHome25dState(), getBridge());
        if (res && res.ok && !res.closedHome) {
          (res.statPops || []).forEach((sp, i) => {
            runtime.floaters.push({
              gx: runtime.player.x,
              gy: runtime.player.y,
              text: sp.text,
              color: sp.color,
              age: 0,
              ttl: 1.9,
              idx: i
            });
          });
          updateHud();
        }
      }
    }
    if (runtime.floaters.length > 0) {
      for (const fl of runtime.floaters) fl.age += dtSec;
      runtime.floaters = runtime.floaters.filter(fl => fl.age < fl.ttl);
    }

    const B = getBridge();
    const h25 = ensureHome25dState();
    const clk = B ? B.getShopClock() : { minutes: 540 };

    if (renderer && h25) {
      renderer.render({
        gridSize: runtime.gridSize,
        tier: window.HomeFurniture.getTier(runtime.tierId),
        items: h25.layout,
        player: runtime.player,
        outfit: (B && typeof B.getState === 'function' && B.getState()) ? B.getState().outfit : null,
        path: runtime.player.moving ? runtime.path.slice(Math.max(0, runtime.pathIdx - 1)) : [],
        hoverTile: runtime.hoverTile,
        hoverUid: runtime.hoverUid,
        hoverGuest: runtime.hoverGuest,
        guest: window.HomeNpc ? window.HomeNpc.getActiveGuest(h25, B) : null,
        selectedUid: runtime.selectedUid,
        showLabels: runtime.showLabels && !runtime.buildMode,
        buildMode: runtime.buildMode,
        ghost: runtime.ghost,
        activity: runtime.activity ? { verb: runtime.activity.verb, progress: runtime.activity.elapsed / runtime.activity.duration } : null,
        floaters: runtime.floaters,
        minutes: clk.minutes
      }, nowMs);
    }

    rafId = requestAnimationFrame(loop);
  }

  function buildDom() {
    if (overlayEl) return;
    overlayEl = document.createElement('div');
    overlayEl.id = 'home25dOverlay';
    overlayEl.className = 'home25d-overlay';
    overlayEl.hidden = true;
    overlayEl.innerHTML =
      '<header class="h25-top">' +
        '<div class="h25-title-group">' +
          '<h2 class="h25-title" id="h25Title">Nhà của An Nhiên</h2>' +
          '<button type="button" class="h25-tier-badge is-clickable" id="h25TierBadge" title="Xem và nâng cấp 5 cấp nhà ở">Cấp 1 · 8×8</button>' +
        '</div>' +
        '<div class="h25-top-center"><span class="h25-light-dot" id="h25LightDot"></span><span id="h25ClockText">09:00 · Sáng</span></div>' +
        '<div class="h25-top-right">' +
          '<span class="h25-pill"><b id="h25CashVal">0đ</b></span>' +
          '<span class="h25-pill is-energy-pill">Năng lượng <b id="h25EnergyVal">85%</b></span>' +
          '<button type="button" class="h25-icon-btn h25-mobile-needs-btn" id="h25MobileNeedsBtn">Sinh hoạt</button>' +
          '<button type="button" class="h25-icon-btn" id="h25GoParkBtn">Công viên</button><button type="button" class="h25-icon-btn" id="h25GoCafeBtn">Cà phê</button><button type="button" class="h25-icon-btn" id="h25GoRestBtn">Nhà hàng</button><button type="button" class="h25-icon-btn" id="h25GoMallBtn">TTTM</button><button type="button" class="h25-icon-btn" id="h25GoSalonBtn">Salon</button><button type="button" class="h25-icon-btn" id="h25GoResortBtn">Nghỉ dưỡng</button><button type="button" class="h25-icon-btn" id="h25GoMarketBtn">Chợ đêm</button><button type="button" class="h25-icon-btn" id="h25CloseTopBtn">Về tiệm</button>' +
        '</div>' +
      '</header>' +
      '<div class="h25-body">' +
        '<div class="h25-stage" id="h25Stage">' +
          '<canvas id="home25dCanvas" aria-label="Không gian nhà riêng 2.5D của An Nhiên"></canvas>' +
          '<div class="h25-stage-hint" id="h25StageHint">Chạm sàn để di chuyển · Chạm nội thất hoặc khách để tương tác · Kéo để xoay góc nhìn</div>' +
          '<div id="h25ProactiveBanner" class="h25-proactive-banner" hidden></div>' +
          '<div class="h25-stage-tools">' +
            '<button type="button" class="h25-icon-btn" id="h25ZoomOut" aria-label="Thu nhỏ">-</button>' +
            '<button type="button" class="h25-icon-btn" id="h25ZoomIn" aria-label="Phóng to">+</button>' +
            '<button type="button" class="h25-icon-btn" id="h25ZoomReset">Vừa khung</button>' +
            '<button type="button" class="h25-icon-btn is-active" id="h25ToggleLabels">Nhãn đồ</button>' +
          '</div>' +
          '<div id="h25BuildFloat" class="h25-build-float" hidden></div>' +
          '<div id="home25dPopover" class="h25-popover" hidden></div>' +
        '</div>' +
        '<aside class="h25-sidebar">' +
          '<div id="h25NeedsSidebarWrap" style="display:flex;flex-direction:column;gap:12px;flex:1 1 auto">' +
            '<div class="h25-card">' +
              '<div class="h25-card-head"><h3>Sinh hoạt</h3><small>Hỗ trợ nhẹ nhàng</small></div>' +
              '<div id="h25NeedsPC"></div>' +
            '</div>' +
            '<div class="h25-card">' +
              '<p class="h25-buff-note">Các hoạt động tại nhà giúp hồi phục năng lượng và giữ tâm trạng tốt mà không ép buộc. Chạm vào từng món nội thất để sử dụng ngay.</p>' +
            '</div>' +
            '<div class="h25-sidebar-actions">' +
              '<button type="button" class="h25-btn h25-btn-primary" id="h25DecorBtn">Trang trí nhà</button>' +
              '<button type="button" class="h25-btn h25-btn-soft" id="h25BackShopBtn">Về cửa hàng</button>' +
            '</div>' +
          '</div>' +
          '<div id="h25BuildPanel" class="h25-build-panel" hidden>' +
            '<div class="h25-build-tabs">' +
              '<button type="button" class="h25-build-tab is-active" id="h25TabShop">Cửa hàng (20)</button>' +
              '<button type="button" class="h25-build-tab" id="h25TabStorage">Kho đồ (0)</button>' +
            '</div>' +
            '<div id="h25BuildCats" class="h25-build-cats"></div>' +
            '<div id="h25BuildGrid" class="h25-build-grid"></div>' +
            '<button type="button" class="h25-btn h25-btn-primary" id="h25ExitBuildBtn">Xong trang trí</button>' +
          '</div>' +
        '</aside>' +
        '<div id="h25NeedsModal" class="h25-sheet-backdrop" hidden>' +
          '<div class="h25-sheet-card">' +
            '<div class="h25-pop-head"><div><h4>Chỉ số sinh hoạt</h4><p>Nghỉ ngơi, nấu ăn hoặc tắm để nhận buff nhẹ</p></div><button type="button" class="h25-pop-close" id="h25CloseNeedsModal">×</button></div>' +
            '<div id="h25NeedsMobile"></div>' +
            '<div style="display:flex;gap:8px;margin-top:12px">' +
              '<button type="button" class="h25-btn h25-btn-primary" id="h25MobDecorBtn">Trang trí nhà</button>' +
              '<button type="button" class="h25-btn h25-btn-soft" id="h25MobShopBtn">Về cửa hàng</button>' +
            '</div>' +
          '</div>' +
        '</div>' +
        '<div id="h25TierModal" class="h25-sheet-backdrop" hidden>' +
          '<div class="h25-sheet-card">' +
            '<div class="h25-pop-head"><div><h4>Nâng cấp & Đổi nhà (5 cấp)</h4><p>Nội thất từng nhà được lưu riêng không mất đồ</p></div><button type="button" class="h25-pop-close" id="h25CloseTierModal">×</button></div>' +
            '<div id="h25TierList" class="h25-tier-list"></div>' +
          '</div>' +
        '</div>' +
        '<div id="h25GuestModal" class="h25-sheet-backdrop" hidden>' +
          '<div class="h25-sheet-card h25-guest-sheet">' +
            '<div class="h25-pop-head"><div><h4>Mời bạn về nhà chơi</h4><p>6 người bạn quen tại thành phố · Ghi nhớ lịch sử ghé thăm</p></div><button type="button" class="h25-pop-close" id="h25CloseGuestModal">×</button></div>' +
            '<div id="h25GuestList" class="h25-guest-list"></div>' +
            '<div style="margin-top:10px;display:flex;justify-content:flex-end">' +
              '<button type="button" class="h25-btn h25-btn-soft" id="h25OpenCityRelBtn">Xem bảng Quan hệ thành phố</button>' +
            '</div>' +
          '</div>' +
        '</div>' +
      '</div>' +
      '<nav class="h25-dock" aria-label="Điều hướng nhà riêng">' +
        '<button type="button" class="h25-dock-btn" data-dock="map">Bản đồ</button>' +
        '<button type="button" class="h25-dock-btn" data-dock="wardrobe">Tủ đồ</button>' +
        '<button type="button" class="h25-dock-btn is-accent" data-dock="decor">Nội thất</button>' +
        '<button type="button" class="h25-dock-btn" data-dock="relations">Quan hệ</button>' +
      '</nav>';

    document.body.appendChild(overlayEl);
    canvasEl = overlayEl.querySelector('#home25dCanvas');
    renderer = window.HomeRenderer.createRenderer(canvasEl);
    bindCanvasGestures();

    overlayEl.querySelector('#h25CloseTopBtn').onclick = () => close(false);
    const parkBtn = overlayEl.querySelector('#h25GoParkBtn');
    if (parkBtn) parkBtn.addEventListener('click', () => { close(true); if (window.Park25D && window.Park25D.open) window.Park25D.open(); });
    const mallBtn = overlayEl.querySelector('#h25GoMallBtn');
    if (mallBtn) mallBtn.addEventListener('click', () => { close(true); if (window.Mall25D && window.Mall25D.open) window.Mall25D.open(); });
    const salonBtn = overlayEl.querySelector('#h25GoSalonBtn');
    if (salonBtn) salonBtn.addEventListener('click', () => { close(true); if (window.Salon25D && window.Salon25D.open) window.Salon25D.open(); });
    const resortBtn = overlayEl.querySelector('#h25GoResortBtn');
    if (resortBtn) resortBtn.addEventListener('click', () => { close(true); if (window.Resort25D && window.Resort25D.open) window.Resort25D.open(); });
    const marketBtn = overlayEl.querySelector('#h25GoMarketBtn');
    if (marketBtn) marketBtn.addEventListener('click', () => { close(true); if (window.NightMarket25D && window.NightMarket25D.open) window.NightMarket25D.open(); });
    const restBtn = overlayEl.querySelector('#h25GoRestBtn');
    if (restBtn) restBtn.addEventListener('click', () => { close(true); if (window.Restaurant25D && window.Restaurant25D.open) window.Restaurant25D.open(); });
    const cafeBtn = overlayEl.querySelector('#h25GoCafeBtn');
    if (cafeBtn) cafeBtn.onclick = () => { close(true); if (window.Cafe25D && window.Cafe25D.open) window.Cafe25D.open(); };
    overlayEl.querySelector('#h25BackShopBtn').onclick = () => {
      const B = getBridge();
      if (B) B.openShop();
      else close(false);
    };
    overlayEl.querySelector('#h25DecorBtn').onclick = () => {
      const B = getBridge();
      if (B) B.sfx('tap');
      setBuildMode(true);
    };
    overlayEl.querySelector('#h25ExitBuildBtn').onclick = () => {
      const B = getBridge();
      if (B) B.sfx('tap');
      setBuildMode(false);
    };
    overlayEl.querySelector('#h25TabShop').onclick = () => {
      runtime.buildTab = 'shop';
      renderBuildCatalog();
    };
    overlayEl.querySelector('#h25TabStorage').onclick = () => {
      runtime.buildTab = 'storage';
      renderBuildCatalog();
    };
    overlayEl.querySelector('#h25MobDecorBtn').onclick = () => {
      overlayEl.querySelector('#h25NeedsModal').hidden = true;
      const B = getBridge();
      if (B) B.sfx('tap');
      setBuildMode(true);
    };
    overlayEl.querySelector('#h25MobShopBtn').onclick = () => {
      overlayEl.querySelector('#h25NeedsModal').hidden = true;
      const B = getBridge();
      if (B) B.openShop();
      else close(false);
    };

    overlayEl.querySelector('#h25ZoomIn').onclick = () => renderer && renderer.setZoom(0.16);
    overlayEl.querySelector('#h25ZoomOut').onclick = () => renderer && renderer.setZoom(-0.16);
    overlayEl.querySelector('#h25ZoomReset').onclick = () => renderer && renderer.autoFit(runtime.gridSize);
    overlayEl.querySelector('#h25ToggleLabels').onclick = () => {
      runtime.showLabels = !runtime.showLabels;
      const h25 = ensureHome25dState();
      if (h25) h25.showLabels = runtime.showLabels;
      updateHud();
    };

    const needsModal = overlayEl.querySelector('#h25NeedsModal');
    overlayEl.querySelector('#h25MobileNeedsBtn').onclick = () => {
      updateHud();
      needsModal.hidden = false;
    };
    overlayEl.querySelector('#h25CloseNeedsModal').onclick = () => { needsModal.hidden = true; };
    needsModal.onclick = e => { if (e.target === needsModal) needsModal.hidden = true; };

    const tierModal = overlayEl.querySelector('#h25TierModal');
    overlayEl.querySelector('#h25TierBadge').onclick = () => {
      const B = getBridge();
      if (B) B.sfx('tap');
      openTierModal();
    };
    overlayEl.querySelector('#h25CloseTierModal').onclick = () => { tierModal.hidden = true; };
    tierModal.onclick = e => { if (e.target === tierModal) tierModal.hidden = true; };
    const guestModal = overlayEl.querySelector('#h25GuestModal');
    overlayEl.querySelector('#h25CloseGuestModal').onclick = () => { guestModal.hidden = true; };
    guestModal.onclick = e => { if (e.target === guestModal) guestModal.hidden = true; };
    overlayEl.querySelector('#h25OpenCityRelBtn').onclick = () => {
      guestModal.hidden = true;
      const B = getBridge();
      if (B) { B.sfx('tap'); B.openRelations(); }
    };

    overlayEl.querySelectorAll('[data-dock]').forEach(btn => {
      btn.onclick = () => {
        const B = getBridge();
        const act = btn.getAttribute('data-dock');
        if (B) B.sfx('tap');
        if (act === 'map' && B) B.openWorldMap();
        else if (act === 'wardrobe' && B) B.openWardrobe('clothes');
        else if (act === 'decor') setBuildMode(!runtime.buildMode);
        else if (act === 'relations') openGuestModal();
      };
    });

    window.addEventListener('resize', () => {
      if (opened && renderer) {
        renderer.resize();
      }
    });

    window.addEventListener('keydown', e => {
      if (!opened) return;
      if ((e.key === 'r' || e.key === 'R') && runtime.buildMode && runtime.ghost) {
        runtime.ghost.rot = (runtime.ghost.rot + 1) % 2;
        refreshGhostValidity();
        renderBuildFloat();
        return;
      }
      if (e.key === 'Escape') {
        if (!guestModal.hidden) guestModal.hidden = true;
        else if (!tierModal.hidden) tierModal.hidden = true;
        else if (!needsModal.hidden) needsModal.hidden = true;
        else if (runtime.ghost) cancelGhost();
        else if (runtime.buildMode) setBuildMode(false);
        else if (runtime.selectedUid) hidePopover();
        else close(false);
      }
    });
  }


  function applyCurrentHomeTier() {
    const B = getBridge();
    const h25 = ensureHome25dState();
    const homeInfo = B ? B.getHome() : null;
    const tier = window.HomeFurniture.getTier(homeInfo && homeInfo.id);
    runtime.tierId = tier.id;
    runtime.gridSize = tier.gridSize || 8;
    const safe = window.HomeFurniture.findNearestWalkable(
      runtime.gridSize,
      h25 ? h25.layout : [],
      tier.spawn || { x: 3, y: 2 },
      runtime.tierId
    );
    runtime.player.x = safe.x;
    runtime.player.y = safe.y;
    runtime.player.moving = false;
    runtime.path = [];
    runtime.pendingItem = null;
    runtime.activity = null;
    if (h25) {
      h25.playerPos = { x: safe.x, y: safe.y };
      if (window.HomeNpc && h25.npcVisits && h25.npcVisits.activeGuestId) {
        h25.npcVisits.guestPos = window.HomeNpc.pickGuestTile(runtime.gridSize, h25.layout, safe, runtime.tierId);
      }
      if (window.HomeRenderer && window.HomeRenderer.preloadAssets) {
        window.HomeRenderer.preloadAssets(h25.layout);
      }
    }
    if (renderer) {
      renderer.resize();
      renderer.autoFit(runtime.gridSize);
    }
    updateHud();
    if (runtime.buildMode) {
      cancelGhost();
      renderBuildCatalog();
      renderBuildFloat();
    }
  }

  function openTierModal() {
    if (!overlayEl) return;
    const B = getBridge();
    if (!B) return;
    const modal = overlayEl.querySelector('#h25TierModal');
    const listEl = overlayEl.querySelector('#h25TierList');
    if (!modal || !listEl) return;

    const life = B.getLife();
    const allHomes = B.getHomes() || [];
    const owned = life.homesOwned || ['home_room'];
    listEl.innerHTML = allHomes.map(hm => {
      const t = window.HomeFurniture.getTier(hm.id);
      const isCur = life.homeId === hm.id;
      const isOwned = owned.includes(hm.id);
      const btnText = isCur ? 'Đang sinh sống' : isOwned ? 'Chuyển sang nhà này' : ('Nâng cấp · Cọc ' + B.fmt(hm.deposit));
      return '<div class="h25-tier-row ' + (isCur ? 'is-current' : '') + '">' +
        '<div class="h25-tier-row-head"><strong>' + hm.name + '</strong><span>' + t.tierLabel + '</span></div>' +
        '<p>' + hm.desc + ' · Thuê ' + B.fmt(hm.rent) + '/ngày</p>' +
        '<button type="button" class="h25-btn ' + (isCur ? 'h25-btn-soft' : 'h25-btn-primary') + '" data-switch-home="' + hm.id + '" ' + (isCur ? 'disabled' : '') + '>' + btnText + '</button>' +
      '</div>';
    }).join('');

    listEl.querySelectorAll('[data-switch-home]').forEach(btn => {
      btn.onclick = () => {
        const targetId = btn.getAttribute('data-switch-home');
        if (!B.switchOrUpgradeHome) return;
        const res = B.switchOrUpgradeHome(targetId);
        if (res && res.ok) {
          modal.hidden = true;
          applyCurrentHomeTier();
        }
      };
    });
    modal.hidden = false;
  }

  function open(opts) {
    if (window.Sound) { window.Sound.setScene('home'); window.Sound.play('door'); }
    window.LocationSafety.closeOthers("Home25D");
    buildDom();
    const B = getBridge();
    const h25 = ensureHome25dState();
    const homeInfo = B ? B.getHome() : null;
    const tier = window.HomeFurniture.getTier(homeInfo && homeInfo.id);

    runtime.tierId = tier.id;
    runtime.gridSize = tier.gridSize || 8;
    runtime.showLabels = h25 ? (h25.showLabels !== false) : true;
    const safeStart = window.HomeFurniture.findNearestWalkable(runtime.gridSize, h25 ? h25.layout : [], h25 ? h25.playerPos : (tier.spawn || { x: 3, y: 2 }), runtime.tierId);
    runtime.player.x = safeStart.x;
    runtime.player.y = safeStart.y;
    runtime.player.moving = false;
    runtime.path = [];
    runtime.pendingItem = null;
    hidePopover();

    opened = true;
    overlayEl.hidden = false;
    document.body.style.overflow = 'hidden';

    if (h25 && window.HomeRenderer && window.HomeRenderer.preloadAssets) {
      window.HomeRenderer.preloadAssets(h25.layout);
    }
    if (window.HomeNpc && window.HomeNpc.preloadNpcSprites) {
      window.HomeNpc.preloadNpcSprites();
    }
    renderer.resize();
    renderer.autoFit(runtime.gridSize);
    setBuildMode(Boolean(opts && opts.decorate));
    updateHud();
    renderProactiveBanner();

    lastFrameMs = 0;
    cancelAnimationFrame(rafId);
    rafId = requestAnimationFrame(loop);
  }

  function close(silent) {
    if (window.Sound) { window.Sound.setScene('shop'); window.Sound.play('close'); }
    if (!opened) return;
    if (window.HomeNpc && window.HomeNpc.checkAutoLeave) {
      window.HomeNpc.checkAutoLeave(ensureHome25dState(), getBridge(), 'leave_home');
    }
    if (runtime.buildMode) setBuildMode(false);
    opened = false;
    cancelAnimationFrame(rafId);
    rafId = 0;
    hidePopover();
    if (overlayEl) {
      overlayEl.hidden = true;
      const nm = overlayEl.querySelector('#h25NeedsModal');
      const gm = overlayEl.querySelector('#h25GuestModal');
      const tm = overlayEl.querySelector('#h25TierModal');
      if (nm) nm.hidden = true;
      if (gm) gm.hidden = true;
      if (tm) tm.hidden = true;
    }
    document.body.style.overflow = '';
    const B = getBridge();
    if (B) {
      B.save();
      if (!silent) B.render();
    }
    if (typeof window.IsoShopWake === 'function') {
      window.IsoShopWake();
    }
  }

  function getBonus() {
    const B = getBridge();
    if (!B || !window.HomeInteraction) return { budget: 0, rep: 0, patience: 0, closeRate: 0 };
    const life = B.getLife();
    if (!life || !life.home25d) return { budget: 0, rep: 0, patience: 0, closeRate: 0 };
    return window.HomeInteraction.getBoutiqueBonus(life.home25d, B.getShopClock().day);
  }

  window.Home25D = {
    open,
    close,
    isOpen: () => opened,
    isBuildMode: () => runtime.buildMode,
    setBuildMode,
    getBonus,
    refresh: updateHud
  };
})();
