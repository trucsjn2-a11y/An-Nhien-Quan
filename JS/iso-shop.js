/* ==========================================================================
   JS/iso-shop.js — An Nhiên Boutique v3.1.8
   2.5D Isometric Custom Boutique Engine (Canvas 2D + A* Pathfinding + Builder)
   - 5 Rent-Tier Room Sizes: 6x6 (36) -> 8x8 (64) -> 10x8 (80) -> 12x10 (120) -> 14x12 (168)
   - 8 Hand-Painted Isometric Furniture Sprites with 2-way flipX rotation
   - Drag/Tap Placement, Green/Red Collision Grid, Floating Check/Rotate/Delete
   - Save/Load 3 Layout Presets in localStorage
   - Live Walking Mini-Characters (Owner, Staff, Customers) with A* Pathfinding
   ========================================================================== */
(() => {
  'use strict';

  const V = '?v=' + (window.APP_VERSION || '6.0.3');
  const STORAGE_KEY = 'an-nhien-iso-layout-v1';
  const PRESET_KEY = 'an-nhien-iso-presets-v1';

  // 5 Progressive Apartment/Boutique Tiers tied to Rent / Shop Level
  const ROOM_TIERS = [
    { level: 0, name: 'Tiệm nhỏ trong hẻm', cols: 6, rows: 6, floorA: '#d9c2a3', floorB: '#cfB491', wallL: '#4e3528', wallR: '#3d281e', trim: '#c99b56', glow: 'rgba(255,204,120,0.16)' },
    { level: 1, name: 'Tiệm góc phố', cols: 8, rows: 8, floorA: '#e4d4be', floorB: '#d8c5ab', wallL: '#473026', wallR: '#38241d', trim: '#d4a65e', glow: 'rgba(255,214,142,0.18)' },
    { level: 2, name: 'Boutique mặt phố', cols: 10, rows: 8, floorA: '#ebe0d2', floorB: '#dfd1bf', wallL: '#3d2922', wallR: '#2e1e19', trim: '#e0b46a', glow: 'rgba(255,222,158,0.22)' },
    { level: 3, name: 'Showroom 2 khu', cols: 12, rows: 10, floorA: '#f0e6da', floorB: '#e4d7c7', wallL: '#352420', wallR: '#271a17', trim: '#e8be74', glow: 'rgba(255,228,172,0.24)' },
    { level: 4, name: 'Flagship Penthouse', cols: 14, rows: 12, floorA: '#f4ece2', floorB: '#e8ddd0', wallL: '#2e201e', wallR: '#221716', trim: '#f2ca7e', glow: 'rgba(255,236,188,0.26)' }
  ];

  // 30 Cohesive Isometric Boutique Furniture Items
  const FURNITURE = [
    { id: 'counter', name: 'Quầy thu ngân', cat: 'interior', w: 2, h: 3, layer: 'main', cost: 280, img: 'Assets/iso/furn_counter.webp', scale: 0.96, yOff: 0.05, effect: '+12% ngân sách · Điểm thu ngân', bonus: { budget: 0.12 } },
    { id: 'rack', name: 'Giá treo đồ', cat: 'display', w: 1, h: 2, layer: 'main', cost: 160, img: 'Assets/iso/furn_rack.webp', scale: 0.94, yOff: 0.04, effect: '+2 vị trí trưng bày · Hút khách', rackCap: 4, bonus: { slots: 2, visitors: 0.5 } },
    { id: 'shelf', name: 'Kệ túi & giày', cat: 'display', w: 2, h: 2, layer: 'main', cost: 220, img: 'Assets/iso/furn_shelf.webp', scale: 0.78, yOff: 0.05, effect: '+6% ngân sách phụ kiện', bonus: { budget: 0.06 } },
    { id: 'mirror', name: 'Gương lớn', cat: 'display', w: 1, h: 1, layer: 'main', cost: 150, img: 'Assets/iso/furn_mirror.webp', scale: 0.95, yOff: 0.03, effect: '+8% tỷ lệ chốt đơn', bonus: { closeRate: 0.08 } },
    { id: 'sofa', name: 'Sofa đôi', cat: 'interior', w: 2, h: 1, layer: 'main', cost: 260, img: 'Assets/iso/furn_sofa.webp', scale: 0.96, yOff: 0.05, effect: '+15% kiên nhẫn · +3% phối đồ', bonus: { styleMod: 0.03, patience: 0.15 } },
    { id: 'table', name: 'Bàn trà', cat: 'interior', w: 2, h: 1, layer: 'main', cost: 140, img: 'Assets/iso/furn_table.webp', scale: 0.74, yOff: 0.04, effect: '+5% điểm gu khách VIP', bonus: { budget: 0.05 } },
    { id: 'rug', name: 'Thảm trải', cat: 'decor', w: 3, h: 2, layer: 'floor', cost: 120, img: 'Assets/iso/furn_rug.webp', scale: 1.02, yOff: 0.01, effect: 'Lớp sàn (đặt đồ lên được) · +4% gu', bonus: { budget: 0.04 } },
    { id: 'plant', name: 'Cây cảnh', cat: 'decor', w: 1, h: 1, layer: 'main', cost: 90, img: 'Assets/iso/furn_plant.webp', scale: 0.95, yOff: 0.04, effect: '+3% hài lòng không gian', bonus: { budget: 0.03 } },
    { id: 'vitrine', name: 'Tủ kính trang sức', cat: 'display', w: 2, h: 1, layer: 'main', cost: 240, img: 'Assets/iso/furn_vitrine.webp', scale: 0.82, yOff: 0.04, effect: '+8% ngân sách phụ kiện · −4% trả giá', bonus: { haggleMod: -0.04, budget: 0.08 } },
    { id: 'arch_rack', name: 'Giá treo vòm đồng', cat: 'display', w: 1, h: 2, layer: 'main', cost: 210, img: 'Assets/iso/furn_arch_rack.webp', scale: 0.78, yOff: 0.04, effect: '+2 vị trí trưng bày · +4% chốt đơn', rackCap: 8, bonus: { slots: 2, closeRate: 0.04 } },
    { id: 'ottoman', name: 'Đôn nhung thử đồ', cat: 'interior', w: 1, h: 1, layer: 'main', cost: 190, img: 'Assets/iso/furn_ottoman.webp', scale: 0.94, yOff: 0.04, effect: '+10% tỷ lệ chốt đơn', bonus: { closeRate: 0.10 } },
    { id: 'tea_cart', name: 'Quầy trà chào khách', cat: 'interior', w: 1, h: 2, layer: 'main', cost: 230, img: 'Assets/iso/furn_tea_cart.webp', scale: 0.76, yOff: 0.04, effect: '+12% kiên nhẫn · +4% ngân sách · +3% phối đồ', bonus: { styleMod: 0.03, patience: 0.12, budget: 0.04 } },
    { id: 'lamp', name: 'Đèn cây ánh vàng', cat: 'decor', w: 1, h: 1, layer: 'main', cost: 130, img: 'Assets/iso/furn_lamp.webp', scale: 0.62, yOff: 0.03, effect: '+5% chốt đơn · +3% ngân sách · −2% trả giá', bonus: { haggleMod: -0.02, closeRate: 0.05, budget: 0.03 } },
    { id: 'vase', name: 'Bình hoa gốm lớn', cat: 'decor', w: 1, h: 1, layer: 'main', cost: 110, img: 'Assets/iso/furn_vase.webp', scale: 0.72, yOff: 0.04, effect: 'Hút thêm khách · +4% ngân sách', bonus: { visitors: 0.4, budget: 0.04 } },
    { id: 'fold_table', name: 'Kệ gấp áo gỗ sồi', cat: 'display', w: 2, h: 1, layer: 'main', cost: 180, img: 'Assets/iso/furn_fold_table.webp', scale: 0.96, yOff: 0.04, effect: '+1 vị trí trưng bày · +5% ngân sách', rackCap: 6, bonus: { slots: 1, budget: 0.05 } },
    { id: 'perfume_shelf', name: 'Kệ nước hoa & nến thơm', cat: 'display', w: 2, h: 1, layer: 'main', cost: 200, img: 'Assets/iso/furn_perfume_shelf.webp', scale: 0.68, yOff: 0.04, effect: '+7% ngân sách · +6% kiên nhẫn · −3% trả giá', bonus: { haggleMod: -0.03, budget: 0.07, patience: 0.06 } },
    { id: 'vanity', name: 'Bàn gương trang điểm', cat: 'interior', w: 2, h: 1, layer: 'main', cost: 250, img: 'Assets/iso/furn_vanity.webp', scale: 0.80, yOff: 0.04, effect: '+12% chốt đơn · +4% phối đồ', bonus: { styleMod: 0.04, closeRate: 0.12 } },
    { id: 'vinyl', name: 'Máy đĩa than cổ điển', cat: 'interior', w: 1, h: 1, layer: 'main', cost: 170, img: 'Assets/iso/furn_vinyl.webp', scale: 0.84, yOff: 0.04, effect: '+10% kiên nhẫn · +3% ngân sách', bonus: { patience: 0.10, budget: 0.03 } },
    { id: 'round_rug', name: 'Thảm tròn hoa văn', cat: 'decor', w: 2, h: 2, layer: 'floor', cost: 140, img: 'Assets/iso/furn_round_rug.webp', scale: 1.04, yOff: 0.01, effect: 'Lớp sàn (đặt đồ lên được) · +5% gu', bonus: { budget: 0.05 } },
    { id: 'screen', name: 'Bình phong mây viền đồng', cat: 'decor', w: 2, h: 1, layer: 'main', cost: 150, img: 'Assets/iso/furn_screen.webp', scale: 0.96, yOff: 0.04, effect: '+6% chốt đơn · +3% ngân sách · +3% phối đồ', bonus: { styleMod: 0.03, closeRate: 0.06, budget: 0.03 } },
    { id: 'welcome_sign', name: 'Biển chào khách gỗ đồng', cat: 'decor', w: 1, h: 1, layer: 'main', cost: 130, img: 'Assets/iso/furn_welcome_sign.webp', scale: 0.78, yOff: 0.04, effect: 'Hút thêm khách · +3% ngân sách · −2% trả giá', bonus: { haggleMod: -0.02, visitors: 0.8, budget: 0.03 } },
    { id: 'runner_rug', name: 'Thảm lối đi hoa văn', cat: 'decor', w: 1, h: 3, layer: 'floor', cost: 135, img: 'Assets/iso/furn_runner_rug.webp', scale: 1.04, yOff: 0.01, effect: 'Lớp sàn (đặt đồ lên được) · Hút khách · +4% gu', bonus: { visitors: 0.4, budget: 0.04 } },
    { id: 'olive_tree', name: 'Cây ô-liu chậu gốm', cat: 'decor', w: 1, h: 1, layer: 'main', cost: 125, img: 'Assets/iso/furn_olive_tree.webp', scale: 0.96, yOff: 0.04, effect: 'Hút thêm khách · +5% kiên nhẫn', bonus: { visitors: 0.5, patience: 0.05 } },
    { id: 'island_display', name: 'Đảo trưng bày bậc thang', cat: 'display', w: 2, h: 2, layer: 'main', cost: 240, img: 'Assets/iso/furn_island_display.webp', scale: 0.98, yOff: 0.04, effect: '+2 vị trí trưng bày · Hút thêm khách', rackCap: 10, bonus: { slots: 2, visitors: 0.5 } },
    { id: 'bench', name: 'Ghế băng chờ thử đồ', cat: 'interior', w: 1, h: 2, layer: 'main', cost: 210, img: 'Assets/iso/furn_bench.webp', scale: 0.94, yOff: 0.04, effect: '+14% kiên nhẫn · +5% chốt đơn', bonus: { patience: 0.14, closeRate: 0.05 } },
    { id: 'bag_tree', name: 'Cây treo túi & khăn lụa', cat: 'display', w: 1, h: 1, layer: 'main', cost: 195, img: 'Assets/iso/furn_bag_tree.webp', scale: 0.74, yOff: 0.04, effect: '+1 vị trí trưng bày · +6% ngân sách', rackCap: 6, bonus: { slots: 1, budget: 0.06 } },
    { id: 'gown_wardrobe', name: 'Tủ trưng váy dạ hội đèn ấm', cat: 'display', w: 2, h: 1, layer: 'main', cost: 270, img: 'Assets/iso/furn_gown_wardrobe.webp', scale: 0.80, yOff: 0.04, effect: '+2 vị trí trưng bày · +8% chốt đơn · +5% phối đồ', rackCap: 12, bonus: { styleMod: 0.05, slots: 2, closeRate: 0.08 } },
    { id: 'gift_table', name: 'Bàn gói quà & ruy-băng', cat: 'interior', w: 2, h: 1, layer: 'main', cost: 220, img: 'Assets/iso/furn_gift_table.webp', scale: 0.84, yOff: 0.04, effect: '+9% ngân sách · +8% kiên nhẫn · −3% trả giá', bonus: { haggleMod: -0.03, budget: 0.09, patience: 0.08 } },
    { id: 'armchair', name: 'Ghế bành vải kem', cat: 'interior', w: 1, h: 1, layer: 'main', cost: 200, img: 'Assets/iso/furn_armchair.webp', scale: 1.04, yOff: 0.04, effect: '+12% kiên nhẫn · +5% ngân sách · +3% phối đồ', bonus: { styleMod: 0.03, patience: 0.12, budget: 0.05 } },
    { id: 'orchid_pot', name: 'Chậu lan hồ điệp trắng', cat: 'decor', w: 1, h: 1, layer: 'main', cost: 145, img: 'Assets/iso/furn_orchid_pot.webp', scale: 0.80, yOff: 0.04, effect: 'Hút thêm khách · +5% chốt đơn', bonus: { visitors: 0.6, closeRate: 0.05 } }
  ];

  const byFurnId = id => FURNITURE.find(f => f.id === id);

  // Default starter layout (fits inside 6x6 = 36 tiles with parallel wall alignment & wide aisle!)
  function defaultLayout() {
    return [
      { uid: 'f1', type: 'counter', gx: 0, gy: 1, flip: false },
      { uid: 'f2', type: 'rack', gx: 2, gy: 0, flip: true },
      { uid: 'f3', type: 'mirror', gx: 5, gy: 1, flip: true },
      { uid: 'f4', type: 'rack', gx: 5, gy: 3, flip: false },
      { uid: 'f5', type: 'plant', gx: 0, gy: 5, flip: false }
    ];
  }

  function isLegacyDefault(items) {
    return items.length === 5 &&
      items[0].uid === 'f1' && items[0].gx === 0 && items[0].gy === 0 &&
      items[1].uid === 'f2' && items[1].gx === 3 && items[1].gy === 0;
  }

  function loadIsoData() {
    try {
      const raw = JSON.parse(localStorage.getItem(STORAGE_KEY));
      if (raw && Array.isArray(raw.items)) {
        const clean = raw.items.filter(x => byFurnId(x.type));
        return {
          items: isLegacyDefault(clean) ? defaultLayout() : clean,
          inventory: raw.inventory && typeof raw.inventory === 'object' ? raw.inventory : { counter: 1, rack: 2, mirror: 1, plant: 1, rug: 1, sofa: 0, table: 0, shelf: 0 },
          racks: raw.racks && typeof raw.racks === 'object' ? raw.racks : {},
          autoRestock: typeof raw.autoRestock === 'boolean' ? raw.autoRestock : true,
          seasonPresets: raw.seasonPresets && typeof raw.seasonPresets === 'object' ? raw.seasonPresets : {}
        };
      }
    } catch {}
    return {
      items: defaultLayout(),
      inventory: { counter: 1, rack: 2, mirror: 1, plant: 1, rug: 1, sofa: 0, table: 0, shelf: 0 },
      racks: {},
      autoRestock: true,
      seasonPresets: {}
    };
  }

  let isoData = loadIsoData();
  function saveIsoData() {
    try { localStorage.setItem(STORAGE_KEY, JSON.stringify(isoData)); } catch {}
  }

  function loadPresets() {
    try {
      const p = JSON.parse(localStorage.getItem(PRESET_KEY));
      if (Array.isArray(p)) return p;
    } catch {}
    return [null, null, null];
  }
  function savePresets(p) {
    try { localStorage.setItem(PRESET_KEY, JSON.stringify(p)); } catch {}
  }

  // Image cache
  const imgCache = {};
  function loadImg(src) {
    if (imgCache[src]) return imgCache[src];
    const im = new Image();
    im.src = src + V;
    imgCache[src] = im;
    return im;
  }
  FURNITURE.forEach(f => loadImg(f.img));
  const CUSTOMER_SPRITES = [
    'cust1', 'cust2', 'cust3', 'cust4', 'cust5',
    'cust6', 'cust7', 'cust8', 'cust9', 'cust10'
  ];
  const CHIBI_SRCS = {
    owner: 'Assets/iso/chibi_owner.webp',
    staff: 'Assets/iso/chibi_staff.webp',
    cust1: 'Assets/iso/chibi_cust1.webp',
    cust2: 'Assets/iso/chibi_cust2.webp',
    cust3: 'Assets/iso/chibi_cust3.webp',
    cust4: 'Assets/iso/chibi_cust4.webp',
    cust5: 'Assets/iso/chibi_cust5.webp',
    cust6: 'Assets/iso/chibi_cust6.webp',
    cust7: 'Assets/iso/chibi_cust7.webp',
    cust8: 'Assets/iso/chibi_cust8.webp',
    cust9: 'Assets/iso/chibi_cust9.webp',
    cust10: 'Assets/iso/chibi_cust10.webp'
  };
  let customerSpriteBag = [];
  let customerUidSeq = 1;
  function isCustomerActor(a) {
    return !!(a && (a.role === 'customer' || (a.kind && a.kind.startsWith('cust'))));
  }
  function pickNextCustomerSprite() {
    const activeSprites = new Set(actors.filter(isCustomerActor).map(a => a.sprite || a.kind));
    if (!customerSpriteBag.length) {
      customerSpriteBag = [...CUSTOMER_SPRITES];
      for (let i = customerSpriteBag.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [customerSpriteBag[i], customerSpriteBag[j]] = [customerSpriteBag[j], customerSpriteBag[i]];
      }
    }
    let idx = customerSpriteBag.findIndex(sp => !activeSprites.has(sp));
    if (idx === -1) idx = 0;
    return customerSpriteBag.splice(idx, 1)[0];
  }
  function hasCounterCustomer() {
    return actors.some(a => isCustomerActor(a) && a.waitingAtCounter);
  }
  function hasCounterOrHeadingCustomer(exceptActor) {
    return actors.some(a => isCustomerActor(a) && a !== exceptActor && (a.waitingAtCounter || a.headingToCounter));
  }
  function notifyCounterQueue() {
    if (window.GameEconomy && typeof window.GameEconomy.onCounterQueueChanged === 'function') {
      window.GameEconomy.onCounterQueueChanged();
    }
  }
  function releaseCounterCustomer() {
    const waiting = actors.find(a => isCustomerActor(a) && a.waitingAtCounter);
    if (!waiting) { notifyCounterQueue(); return; }
    waiting.waitingAtCounter = false;
    waiting.headingToCounter = false;
    waiting.stage = 'leaving';
    waiting.bubble = '';
    waiting.wait = 0;
    const tier = getRoomTier();
    const grid = buildWalkGrid(tier);
    const doorX = Math.floor(tier.cols / 2), doorY = tier.rows - 1;
    const start = { x: Math.max(0, Math.min(tier.cols - 1, Math.floor(waiting.x))), y: Math.max(0, Math.min(tier.rows - 1, Math.floor(waiting.y))) };
    const goal = (grid[doorY] && grid[doorY][doorX]) ? { x: doorX, y: doorY } : pickSmartWalkableCell(grid, waiting);
    const p = findPath(grid, start, goal);
    waiting.path = (p && p.length > 1) ? p.slice(1) : [];
    notifyCounterQueue();
  }
  Object.values(CHIBI_SRCS).forEach(loadImg);

  // Helpers to read current game state safely
  function getShopLevel() {
    const el = document.getElementById('shopLevel');
    const txt = el ? el.textContent.trim() : '';
    const lvls = (window.FASHION && window.FASHION.levels) || [];
    const idx = lvls.findIndex(l => l.name === txt);
    return Math.max(0, Math.min(ROOM_TIERS.length - 1, idx >= 0 ? idx : 0));
  }
  function getRoomTier() {
    return ROOM_TIERS[getShopLevel()] || ROOM_TIERS[0];
  }
  function getShopName() {
    const el = document.getElementById('brandPlayerName');
    return (el && el.textContent.trim()) ? el.textContent.trim() : 'An Nhiên';
  }

  // Effective footprint (w, h) accounting for 2-way flipX rotation
  function itemDims(item) {
    const def = byFurnId(item.type);
    if (!def) return { w: 1, h: 1 };
    return item.flip ? { w: def.h, h: def.w } : { w: def.w, h: def.h };
  }

  function usedTiles(list = isoData.items) {
    let sum = 0;
    for (const it of list) {
      const def = byFurnId(it.type);
      if (!def || def.layer === 'floor') continue;
      sum += def.w * def.h;
    }
    return sum;
  }

  function canPlace(item, ignoreUid = null, tier = getRoomTier()) {
    const def = byFurnId(item.type);
    if (!def) return false;
    const { w, h } = itemDims(item);
    if (item.gx < 0 || item.gy < 0 || item.gx + w > tier.cols || item.gy + h > tier.rows) return false;
    for (const other of isoData.items) {
      if (other.uid === ignoreUid) continue;
      const oDef = byFurnId(other.type);
      if (!oDef) continue;
      // Floor rugs only collide with other floor rugs; main items only collide with main items
      if (def.layer !== oDef.layer) continue;
      const od = itemDims(other);
      const overlap = !(item.gx + w <= other.gx || other.gx + od.w <= item.gx || item.gy + h <= other.gy || other.gy + od.h <= item.gy);
      if (overlap) return false;
    }
    return true;
  }

  // Build walkability grid for A* Pathfinding (cached per layout signature for smooth 60fps movement)
  let _walkGridSig = '', _walkGridCache = null;
  function buildWalkGrid(tier) {
    let sig = tier.rows + 'x' + tier.cols + '|';
    for (let i = 0; i < isoData.items.length; i++) {
      const it = isoData.items[i];
      sig += it.type + ',' + it.gx + ',' + it.gy + ',' + (it.flip ? 1 : 0) + ';';
    }
    if (_walkGridCache && _walkGridSig === sig) return _walkGridCache;
    const grid = Array.from({ length: tier.rows }, () => Array(tier.cols).fill(true));
    for (const it of isoData.items) {
      const def = byFurnId(it.type);
      if (!def || def.layer === 'floor') continue;
      const { w, h } = itemDims(it);
      for (let y = it.gy; y < it.gy + h; y++) {
        for (let x = it.gx; x < it.gx + w; x++) {
          if (y >= 0 && y < tier.rows && x >= 0 && x < tier.cols) grid[y][x] = false;
        }
      }
    }
    _walkGridSig = sig;
    _walkGridCache = grid;
    return grid;
  }

  // A* Pathfinding on 4-neighbor isometric grid
  function findPath(grid, start, goal) {
    const rows = grid.length, cols = grid[0].length;
    if (start.x === goal.x && start.y === goal.y) return [goal];
    if (goal.y < 0 || goal.y >= rows || goal.x < 0 || goal.x >= cols || !grid[goal.y][goal.x]) return null;
    const key = (x, y) => x + ',' + y;
    const open = [{ x: start.x, y: start.y, g: 0, f: Math.abs(goal.x - start.x) + Math.abs(goal.y - start.y) }];
    const came = new Map();
    const gScore = new Map([[key(start.x, start.y), 0]]);
    const closed = new Set();

    while (open.length) {
      open.sort((a, b) => a.f - b.f);
      const cur = open.shift();
      const ck = key(cur.x, cur.y);
      if (cur.x === goal.x && cur.y === goal.y) {
        const path = [{ x: cur.x, y: cur.y }];
        let k = ck;
        while (came.has(k)) {
          const p = came.get(k);
          path.unshift(p);
          k = key(p.x, p.y);
        }
        return path;
      }
      closed.add(ck);
      for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
        const nx = cur.x + dx, ny = cur.y + dy;
        if (nx < 0 || nx >= cols || ny < 0 || ny >= rows || !grid[ny][nx]) continue;
        const nk = key(nx, ny);
        if (closed.has(nk)) continue;
        const ng = cur.g + 1;
        if (!gScore.has(nk) || ng < gScore.get(nk)) {
          came.set(nk, { x: cur.x, y: cur.y });
          gScore.set(nk, ng);
          open.push({ x: nx, y: ny, g: ng, f: ng + Math.abs(goal.x - nx) + Math.abs(goal.y - ny) });
        }
      }
    }
    return null;
  }

  function randomWalkableCell(grid) {
    const cells = [];
    for (let y = 0; y < grid.length; y++) {
      for (let x = 0; x < grid[0].length; x++) {
        if (grid[y][x]) cells.push({ x, y });
      }
    }
    return cells.length ? cells[Math.floor(Math.random() * cells.length)] : { x: 0, y: 0 };
  }

  function isShopOpen() {
    try { return !!(window.GameEconomy && window.GameEconomy.isShopOpen && window.GameEconomy.isShopOpen()); }
    catch { return false; }
  }

  // ===== v3.4.0 PER-RACK DISPLAY INVENTORY & ZONE ADVANTAGE ENGINE =====
  function isDisplayFixture(item) {
    const d = item && byFurnId(item.type);
    return !!(d && d.rackCap > 0);
  }
  function getRackCap(item) {
    const d = item && byFurnId(item.type);
    return (d && d.rackCap) ? d.rackCap : 0;
  }
  function getRackZone(item, tier = getRoomTier()) {
    const { w, h } = itemDims(item);
    const cx = item.gx + w * 0.5;
    const cy = item.gy + h * 0.5;
    const doorX = Math.floor(tier.cols / 2) + 0.5;
    const doorY = tier.rows - 0.5;
    const midX = tier.cols * 0.5;
    const midY = tier.rows * 0.5;

    const dDoor = Math.hypot(cx - doorX, cy - doorY);
    if (dDoor <= 2.35) {
      return { id: 'door', badge: 'Gần cửa ra vào', effect: 'Nhiều khách nhìn thấy (+4% chốt đơn)', closeRate: 0.04, budget: 0, attract: 2.2, warn: false };
    }
    // Check near mirror or dressing screen
    for (const o of isoData.items) {
      if (o.uid === item.uid) continue;
      if (o.type === 'mirror' || o.type === 'screen') {
        const od = itemDims(o);
        const d = Math.hypot(cx - (o.gx + od.w * 0.5), cy - (o.gy + od.h * 0.5));
        if (d <= 2.25) {
          return { id: 'mirror', badge: 'Gần khu thử đồ', effect: 'Thuận tiện thử trang phục (+5% chốt đơn)', closeRate: 0.05, budget: 0, attract: 1.8, warn: false };
        }
      }
    }
    // Check near checkout counter
    for (const o of isoData.items) {
      if (o.uid === item.uid) continue;
      if (o.type === 'counter') {
        const od = itemDims(o);
        const d = Math.hypot(cx - (o.gx + od.w * 0.5), cy - (o.gy + od.h * 0.5));
        if (d <= 2.45) {
          return { id: 'counter', badge: 'Gần thu ngân', effect: 'Hợp món giá mềm & mua thêm (+6% ngân sách)', closeRate: 0, budget: 0.06, attract: 1.4, warn: false };
        }
      }
    }
    // Center of boutique
    const dMid = Math.hypot(cx - midX, cy - midY);
    if (dMid <= Math.max(1.8, Math.min(tier.cols, tier.rows) * 0.3)) {
      return { id: 'center', badge: 'Giữa cửa hàng', effect: 'Nổi bật mẫu Hot Trend (+5% ngân sách)', closeRate: 0, budget: 0.05, attract: 1.9, warn: false };
    }
    // Back corner
    const inBackCorner = (item.gx <= 0 && item.gy <= 0) || (item.gx + w >= tier.cols && item.gy <= 0);
    if (inBackCorner) {
      return { id: 'corner', badge: 'Góc khuất', effect: 'Ít khách chú ý — nên dời ra gần lối đi', closeRate: -0.02, budget: 0, attract: 0.5, warn: true };
    }
    return { id: 'aisle', badge: 'Lối đi thoáng', effect: 'Dễ tiếp cận (+2% chốt đơn)', closeRate: 0.02, budget: 0, attract: 1.2, warn: false };
  }

  function ensureRackStorage(syncToGame = false) {
    if (!isoData.racks || typeof isoData.racks !== 'object') isoData.racks = {};
    if (typeof isoData.autoRestock !== 'boolean') isoData.autoRestock = true;
    if (!isoData.seasonPresets || typeof isoData.seasonPresets !== 'object') isoData.seasonPresets = {};

    const placed = isoData.items.filter(isDisplayFixture);
    const validUids = new Set(placed.map(x => x.uid));
    for (const uid of Object.keys(isoData.racks)) {
      if (!validUids.has(uid)) delete isoData.racks[uid];
    }
    for (const r of placed) {
      if (!isoData.racks[r.uid] || typeof isoData.racks[r.uid] !== 'object') isoData.racks[r.uid] = {};
    }

    const eco = window.GameEconomy;
    const stockMap = (eco && eco.getStockMap) ? eco.getStockMap() : null;

    // Auto-seed starter racks if all racks are currently empty and game has display items
    const totalAssigned = placed.reduce((sum, r) => sum + Object.values(isoData.racks[r.uid]).reduce((a, b) => a + (b || 0), 0), 0);
    if (totalAssigned === 0 && placed.length > 0 && eco && eco.getDisplayList && stockMap) {
      const disp = eco.getDisplayList() || [];
      let rIdx = 0;
      for (const id of disp) {
        const st = stockMap[id] || 0;
        if (st <= 0) continue;
        // Find next rack with space
        let placedDone = false;
        for (let tries = 0; tries < placed.length; tries++) {
          const r = placed[(rIdx + tries) % placed.length];
          const cap = getRackCap(r);
          const curUsed = Object.values(isoData.racks[r.uid]).reduce((a, b) => a + (b || 0), 0);
          if (curUsed < cap) {
            const put = Math.min(st, Math.min(2, cap - curUsed));
            isoData.racks[r.uid][id] = (isoData.racks[r.uid][id] || 0) + put;
            rIdx = (rIdx + tries + 1) % placed.length;
            placedDone = true;
            break;
          }
        }
        if (!placedDone) break;
      }
      saveIsoData();
    }

    // Clamp assigned counts so total assigned of any itemId never exceeds warehouse stockMap[id]
    if (stockMap) {
      const usedPerItem = {};
      let mutated = false;
      for (const r of placed) {
        const cap = getRackCap(r);
        let rTotal = 0;
        const map = isoData.racks[r.uid];
        for (const id of Object.keys(map)) {
          let q = Math.max(0, Math.floor(Number(map[id]) || 0));
          const maxAvail = Math.max(0, (stockMap[id] || 0) - (usedPerItem[id] || 0));
          const allowed = Math.min(q, maxAvail, Math.max(0, cap - rTotal));
          if (allowed !== map[id]) {
            mutated = true;
            if (allowed <= 0) delete map[id];
            else map[id] = allowed;
          }
          if (allowed > 0) {
            usedPerItem[id] = (usedPerItem[id] || 0) + allowed;
            rTotal += allowed;
          }
        }
      }
      if (mutated) saveIsoData();
    }
    if (syncToGame) syncDisplayFromRacks();
  }

  function getTotalAssignedForItem(itemId) {
    let sum = 0;
    for (const r of isoData.items) {
      if (!isDisplayFixture(r)) continue;
      sum += (isoData.racks?.[r.uid]?.[itemId] || 0);
    }
    return sum;
  }

  function getPlacedRacks() {
    ensureRackStorage(false);
    const tier = getRoomTier();
    const typeCounts = {};
    return isoData.items.filter(isDisplayFixture).map(r => {
      const def = byFurnId(r.type);
      typeCounts[r.type] = (typeCounts[r.type] || 0) + 1;
      const map = isoData.racks[r.uid] || {};
      const used = Object.values(map).reduce((a, b) => a + (b || 0), 0);
      const cap = getRackCap(r);
      const hasTrend = Object.keys(map).some(id => map[id] > 0 && window.GameEconomy && window.GameEconomy.isTrendId && window.GameEconomy.isTrendId(id));
      return {
        uid: r.uid,
        type: r.type,
        name: def.name,
        label: def.name + ' #' + typeCounts[r.type],
        cap,
        used,
        items: { ...map },
        hasTrend,
        zone: getRackZone(r, tier),
        gx: r.gx,
        gy: r.gy
      };
    });
  }

  function getTotalRackCap() {
    return isoData.items.filter(isDisplayFixture).reduce((s, r) => s + getRackCap(r), 0);
  }

  function syncDisplayFromRacks(silent = false) {
    const eco = window.GameEconomy;
    if (!eco || !eco.setDisplayList) return;
    const ids = [];
    const seen = new Set();
    for (const r of isoData.items) {
      if (!isDisplayFixture(r)) continue;
      const map = isoData.racks?.[r.uid] || {};
      for (const [id, qty] of Object.entries(map)) {
        if (qty > 0 && !seen.has(id)) {
          seen.add(id);
          ids.push(id);
        }
      }
    }
    eco.setDisplayList(ids, silent);
  }

  function setRackItemQty(uid, itemId, delta) {
    ensureRackStorage(false);
    const r = isoData.items.find(x => x.uid === uid && isDisplayFixture(x));
    if (!r) return false;
    const map = isoData.racks[uid] || (isoData.racks[uid] = {});
    const cur = map[itemId] || 0;
    const next = cur + delta;
    if (next < 0) return false;
    if (delta > 0) {
      const cap = getRackCap(r);
      const used = Object.values(map).reduce((a, b) => a + (b || 0), 0);
      if (used + delta > cap) return false;
      const stockMap = window.GameEconomy?.getStockMap?.() || {};
      const freeInWarehouse = (stockMap[itemId] || 0) - getTotalAssignedForItem(itemId);
      if (freeInWarehouse < delta) return false;
    }
    if (next === 0) delete map[itemId];
    else map[itemId] = next;
    saveIsoData();
    syncDisplayFromRacks();
    return true;
  }

  function autoFillRack(uid, mode = 'season') {
    ensureRackStorage(false);
    const r = isoData.items.find(x => x.uid === uid && isDisplayFixture(x));
    if (!r) return 0;
    if (mode === 'clear') {
      isoData.racks[uid] = {};
      saveIsoData();
      syncDisplayFromRacks();
      return 0;
    }
    const cap = getRackCap(r);
    isoData.racks[uid] = {};
    const stockMap = window.GameEconomy?.getStockMap?.() || {};
    const allItems = (window.FASHION && window.FASHION.items) || [];
    const curSeason = window.GameEconomy?.getSeason?.() || '';
    const isTrend = id => !!(window.GameEconomy?.isTrendId?.(id));

    const candidates = allItems
      .filter(p => p.layer !== 'hair' && p.layer !== 'face')
      .map(p => ({ p, avail: Math.max(0, (stockMap[p.id] || 0) - getTotalAssignedForItem(p.id)) }))
      .filter(x => x.avail > 0);

    candidates.sort((a, b) => {
      const score = x => {
        let s = 0;
        if (mode === 'trend' && isTrend(x.p.id)) s += 100;
        if (mode === 'season' && x.p.season === curSeason) s += 100;
        if (isTrend(x.p.id)) s += 30;
        if (x.p.season === curSeason) s += 20;
        if (r.type === 'gown_wardrobe' && (x.p.layer === 'dress' || x.p.festival)) s += 40;
        if (r.type === 'bag_tree' && (x.p.layer === 'bag' || x.p.layer === 'accessory' || x.p.layer === 'earring' || x.p.layer === 'headwear' || x.p.layer === 'shoes')) s += 40;
        if (r.type === 'fold_table' && (x.p.layer === 'top' || x.p.layer === 'bottom')) s += 30;
        return s + (x.p.price || 0) * 0.01;
      };
      return score(b) - score(a);
    });

    let filled = 0;
    // First pass: 1 of each top candidate for variety
    for (const c of candidates) {
      if (filled >= cap) break;
      isoData.racks[uid][c.p.id] = 1;
      c.avail -= 1;
      filled += 1;
    }
    // Second pass: add 2nd unit if room left
    for (const c of candidates) {
      if (filled >= cap) break;
      if (c.avail > 0) {
        isoData.racks[uid][c.p.id] = (isoData.racks[uid][c.p.id] || 0) + 1;
        c.avail -= 1;
        filled += 1;
      }
    }
    saveIsoData();
    syncDisplayFromRacks();
    return filled;
  }

  function setAutoRestock(on) {
    isoData.autoRestock = !!on;
    saveIsoData();
  }

  function saveSeasonPreset(seasonName) {
    ensureRackStorage(false);
    isoData.seasonPresets[seasonName] = JSON.parse(JSON.stringify(isoData.racks));
    saveIsoData();
    return true;
  }

  function loadSeasonPreset(seasonName) {
    ensureRackStorage(false);
    const snap = isoData.seasonPresets && isoData.seasonPresets[seasonName];
    if (!snap) return false;
    const placed = isoData.items.filter(isDisplayFixture);
    for (const r of placed) {
      isoData.racks[r.uid] = snap[r.uid] ? JSON.parse(JSON.stringify(snap[r.uid])) : {};
    }
    ensureRackStorage(true);
    saveIsoData();
    return true;
  }

  function addItemToAnyRack(itemId) {
    ensureRackStorage(false);
    const stockMap = window.GameEconomy?.getStockMap?.() || {};
    if ((stockMap[itemId] || 0) - getTotalAssignedForItem(itemId) <= 0) return false;
    for (const r of isoData.items) {
      if (!isDisplayFixture(r)) continue;
      const cap = getRackCap(r);
      const map = isoData.racks[r.uid] || (isoData.racks[r.uid] = {});
      const used = Object.values(map).reduce((a, b) => a + (b || 0), 0);
      if (used < cap) {
        map[itemId] = (map[itemId] || 0) + 1;
        saveIsoData();
        syncDisplayFromRacks(true);
        return true;
      }
    }
    return false;
  }
  function removeItemFromAllRacks(itemId) {
    ensureRackStorage(false);
    let removed = false;
    for (const r of isoData.items) {
      if (!isDisplayFixture(r)) continue;
      const map = isoData.racks[r.uid];
      if (map && map[itemId]) { delete map[itemId]; removed = true; }
    }
    if (removed) { saveIsoData(); syncDisplayFromRacks(true); }
    return removed;
  }

  function onItemSold(itemId, qty = 1) {
    ensureRackStorage(false);
    const stockMap = window.GameEconomy?.getStockMap?.() || {};
    const autoOn = isoData.autoRestock || !!(window.GameEconomy?.hasStockStaff?.());
    let rem = qty;
    for (const r of isoData.items) {
      if (!isDisplayFixture(r) || rem <= 0) continue;
      const map = isoData.racks[r.uid];
      if (!map || !map[itemId]) continue;
      const take = Math.min(map[itemId], rem);
      map[itemId] -= take;
      rem -= take;
      if (autoOn) {
        // Check if warehouse still has spare stock not assigned to racks
        const spare = Math.max(0, (stockMap[itemId] || 0) - getTotalAssignedForItem(itemId));
        if (spare > 0) {
          const add = Math.min(take, spare);
          map[itemId] += add;
        }
      }
      if (map[itemId] <= 0) delete map[itemId];
    }
    ensureRackStorage(false);
    syncDisplayFromRacks(true);
    saveIsoData();
  }

  function onNewDay() {
    ensureRackStorage(true);
  }

  // Pick a walkable cell adjacent to a given furniture item (for customer interaction)
  function adjacentWalkableCell(grid, item, selfActor) {
    const { w, h } = itemDims(item);
    const rows = grid.length, cols = grid[0].length;
    const cands = [];
    for (let x = item.gx - 1; x <= item.gx + w; x++) {
      for (let y = item.gy - 1; y <= item.gy + h; y++) {
        if (x < 0 || y < 0 || x >= cols || y >= rows) continue;
        if (x >= item.gx && x < item.gx + w && y >= item.gy && y < item.gy + h) continue;
        // Prefer front/side tiles (in front of furniture in isometric view)
        const isFront = (x >= item.gx + w) || (y >= item.gy + h);
        if (grid[y][x] && !isCellTakenByOther(x, y, selfActor, 0.9)) {
          cands.push({ x, y, prio: isFront ? 2 : 1 });
        }
      }
    }
    if (!cands.length) return null;
    cands.sort((a, b) => b.prio - a.prio);
    const topPrio = cands[0].prio;
    const best = cands.filter(c => c.prio === topPrio);
    return best[Math.floor(Math.random() * best.length)];
  }

  // Check if a walkable cell is occluded from camera view by tall furniture right in front of it
  function isOccludedCell(gx, gy) {
    for (const it of isoData.items) {
      if (selectedItem && selectedItem.uid === it.uid) continue;
      const def = byFurnId(it.type);
      if (!def || def.layer === 'floor') continue;
      const { w, h } = itemDims(it);
      // In isometric projection, furniture occupying (gx+1, gy), (gx, gy+1), or (gx+1, gy+1) draws in front of (gx, gy)
      const inFrontRight = gx + 1 >= it.gx && gx + 1 < it.gx + w && gy >= it.gy && gy < it.gy + h;
      const inFrontLeft  = gx >= it.gx && gx < it.gx + w && gy + 1 >= it.gy && gy + 1 < it.gy + h;
      const inFrontDiag  = gx + 1 >= it.gx && gx + 1 < it.gx + w && gy + 1 >= it.gy && gy + 1 < it.gy + h;
      if (inFrontRight || inFrontLeft || inFrontDiag) return true;
    }
    return false;
  }

  function isCellTakenByOther(cx, cy, selfActor, minDist = 1.15) {
    for (const o of actors) {
      if (o === selfActor) continue;
      if (Math.hypot(o.x - (cx + 0.5), o.y - (cy + 0.5)) < minDist) return true;
      if (o.path && o.path.length) {
        const last = o.path[o.path.length - 1];
        if (Math.hypot((last.x + 0.5) - (cx + 0.5), (last.y + 0.5) - (cy + 0.5)) < minDist) return true;
      }
    }
    return false;
  }

  function pickSmartWalkableCell(grid, selfActor) {
    const openClean = [];
    const freeAny = [];
    const allWalk = [];
    for (let y = 0; y < grid.length; y++) {
      for (let x = 0; x < grid[0].length; x++) {
        if (!grid[y][x]) continue;
        allWalk.push({ x, y });
        if (!isCellTakenByOther(x, y, selfActor, 1.15)) {
          freeAny.push({ x, y });
          if (!isOccludedCell(x, y)) openClean.push({ x, y });
        }
      }
    }
    const pool = openClean.length ? openClean : (freeAny.length ? freeAny : allWalk);
    return pool.length ? pool[Math.floor(Math.random() * pool.length)] : { x: 0, y: 0 };
  }

  // Walking mini-characters state (customers only spawn when shop is actually OPEN)
  const actors = [
    { id: 'owner', kind: 'owner', x: 2.5, y: 2.5, path: [], wait: 1.2, flip: false, bob: 0, speed: 1.05 }
  ];

  // Engine state
  let canvas, ctx;
  let buildMode = false;
  let previewClean = false;
  let activeCat = 'all';
  let activePresetSlot = 0;
  let selectedItem = null; // { uid, type, gx, gy, flip, isNew, origGx, origGy, origFlip }
  let pathBlocked = false;

  function showIsoToast(msg) {
    const t = document.getElementById('toast');
    if (t) {
      t.textContent = msg;
      t.hidden = false;
      clearTimeout(t._isoTimer);
      t._isoTimer = setTimeout(() => { t.hidden = true; }, 2400);
    }
  }

  // Camera state
  const cam = { x: 0, y: 0, zoom: 1, baseTileW: 106, baseTileH: 53 };
  let draggingCam = false;
  let draggingItem = false;
  let dragStart = { x: 0, y: 0, camX: 0, camY: 0 };
  let grabOff = { x: 0, y: 0 };
  let pinchDist = 0, pinchZoom = 1;

  // Isometric Projection helpers
  function tileW() { return cam.baseTileW * cam.zoom; }
  function tileH() { return cam.baseTileH * cam.zoom; }

  function gridToScreen(gx, gy) {
    const tw = tileW(), th = tileH();
    const ox = canvas.clientWidth * 0.5 + cam.x;
    const oy = canvas.clientHeight * 0.25 + cam.y;
    return {
      x: ox + (gx - gy) * (tw * 0.5),
      y: oy + (gx + gy) * (th * 0.5)
    };
  }

  function screenToGrid(sx, sy) {
    const tw = tileW(), th = tileH();
    const ox = canvas.clientWidth * 0.5 + cam.x;
    const oy = canvas.clientHeight * 0.25 + cam.y;
    const dx = sx - ox;
    const dy = sy - oy;
    const gx = Math.floor((dx / (tw * 0.5) + dy / (th * 0.5)) * 0.5);
    const gy = Math.floor((dy / (th * 0.5) - dx / (tw * 0.5)) * 0.5);
    return { gx, gy };
  }

  function fitCameraToRoom() {
    if (!canvas) return;
    const tier = getRoomTier();
    const cw = canvas.clientWidth || window.innerWidth;
    const ch = canvas.clientHeight || window.innerHeight;
    const spanX = (tier.cols + tier.rows) * (cam.baseTileW * 0.5) + 84;
    const spanY = (tier.cols + tier.rows) * (cam.baseTileH * 0.5) + 228;
    const isMobLandscape = window.innerHeight <= 520 && window.innerWidth > window.innerHeight;
    const isPC = cw >= 860 && !isMobLandscape;
    const centerIsoFactor = (tier.cols - tier.rows) * 0.25;
    if (isMobLandscape) {
      // Mobile Landscape: right panel is 248px wide, full left height is free
      const availW = Math.max(240, cw - 270);
      const availH = Math.max(180, ch - 58);
      cam.zoom = Math.max(0.38, Math.min(1.1, Math.min(availW / spanX, availH / spanY)));
      const centerIso = centerIsoFactor * tileW();
      cam.x = -124 - centerIso * 0.45;
      const wallPx = 178 * cam.zoom;
      const totalRoomH = (tier.cols + tier.rows) * (tileH() * 0.5);
      const targetOy = Math.max(wallPx + 14, (10 + availH + wallPx - totalRoomH) * 0.5);
      cam.y = targetOy - ch * 0.25;
    } else if (isPC) {
      const availW = cw - (buildMode ? 460 : 450);
      const availH = ch - 82;
      cam.zoom = Math.max(0.55, Math.min(1.52, Math.min(availW / spanX, availH / spanY)));
      const centerIso = centerIsoFactor * tileW();
      cam.x = (buildMode ? -88 : -86) - centerIso * 0.45;
      const totalRoomH = (tier.cols + tier.rows) * (tileH() * 0.5);
      cam.y = Math.max(54 * cam.zoom, (ch - totalRoomH) * 0.26);
    } else {
      // Mobile Portrait: keep 100% of the Isometric room framed in the open upper half above #salesPanel / Build Drawer
      const availW = Math.max(240, cw - 18);
      const availH = Math.max(210, ch * (buildMode ? 0.50 : 0.48));
      cam.zoom = Math.max(0.42, Math.min(1.16, Math.min(availW / spanX, availH / spanY)));
      const centerIso = centerIsoFactor * tileW();
      cam.x = -centerIso * 0.45;
      const wallPx = 178 * cam.zoom;
      const totalRoomH = (tier.cols + tier.rows) * (tileH() * 0.5);
      const targetOy = Math.max(wallPx + 24, (14 + availH + wallPx - totalRoomH) * 0.5);
      cam.y = targetOy - ch * 0.25;
    }
  }

  function unstuckActors() {
    const tier = getRoomTier();
    const grid = buildWalkGrid(tier);
    for (const a of actors) {
      const cx = Math.floor(a.x), cy = Math.floor(a.y);
      if (cx < 0 || cy < 0 || cx >= tier.cols || cy >= tier.rows || !grid[cy][cx]) {
        const c = randomWalkableCell(grid);
        a.x = c.x + 0.5;
        a.y = c.y + 0.5;
        a.path = [];
      }
    }
  }

  function checkPathHealth() {
    const tier = getRoomTier();
    const grid = buildWalkGrid(tier);
    const door = { x: Math.floor(tier.cols / 2), y: tier.rows - 1 };
    if (!grid[door.y] || !grid[door.y][door.x]) {
      pathBlocked = true;
      return;
    }
    // Check if at least 25% of empty cells are reachable from door
    let totalFree = 0;
    for (let y = 0; y < tier.rows; y++)
      for (let x = 0; x < tier.cols; x++)
        if (grid[y][x]) totalFree++;
    const seen = new Set([door.x + ',' + door.y]);
    const q = [door];
    while (q.length) {
      const c = q.shift();
      for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
        const nx = c.x + dx, ny = c.y + dy, k = nx + ',' + ny;
        if (nx >= 0 && nx < tier.cols && ny >= 0 && ny < tier.rows && grid[ny][nx] && !seen.has(k)) {
          seen.add(k); q.push({ x: nx, y: ny });
        }
      }
    }
    pathBlocked = totalFree > 4 && seen.size < Math.max(3, totalFree * 0.45);
  }

  function syncStaffActors(grid) {
    const want = (window.GameEconomy && typeof window.GameEconomy.getStaffCount === 'function') ? Math.min(3, Math.max(0, window.GameEconomy.getStaffCount())) : 0;
    const curStaff = actors.filter(a => a.kind === 'staff');
    if (curStaff.length < want) {
      for (let i = curStaff.length; i < want; i++) {
        const c = randomWalkableCell(grid);
        actors.push({ id: 'staff_' + Date.now() + '_' + i, kind: 'staff', x: c.x + 0.5, y: c.y + 0.5, path: [], wait: 0.6 + i * 0.5, flip: false, bob: 0, speed: 1.25 });
      }
    } else if (curStaff.length > want) {
      let rem = curStaff.length - want;
      for (let i = actors.length - 1; i >= 0 && rem > 0; i--) {
        if (actors[i].kind === 'staff') { actors.splice(i, 1); rem--; }
      }
    }
  }

  function syncCustomerActors(grid, tier) {
    const open = isShopOpen();
    if (!open) {
      let hadWaiting = false;
      for (let i = actors.length - 1; i >= 0; i--) {
        if (isCustomerActor(actors[i])) {
          if (actors[i].waitingAtCounter) hadWaiting = true;
          actors.splice(i, 1);
        }
      }
      if (hadWaiting) notifyCounterQueue();
      return;
    }
    const rem = (window.GameEconomy && typeof window.GameEconomy.getRemainingVisitors === 'function')
      ? window.GameEconomy.getRemainingVisitors()
      : 2;
    const clk = (window.GameEconomy && typeof window.GameEconomy.getShopClock === 'function')
      ? window.GameEconomy.getShopClock()
      : { minutes: 540, speed: 1, period: { id: 'morning', peak: false, lastCall: false } };
    const activeShoppers = actors.filter(a => isCustomerActor(a) && a.stage !== 'leaving');
    const maxCap = clk.period && clk.period.lastCall ? 0 : (clk.period && clk.period.peak ? 3 : 2);
    const desired = Math.min(maxCap, Math.max(0, rem));
    const doorX = Math.floor(tier.cols / 2);
    const doorY = tier.rows - 1;
    for (let k = activeShoppers.length; k < desired; k++) {
      const sprite = pickNextCustomerSprite();
      const spawn = (grid[doorY] && grid[doorY][doorX] && !isCellTakenByOther(doorX, doorY, null, 0.9))
        ? { x: doorX, y: doorY }
        : pickSmartWalkableCell(grid, null);
      actors.push({
        id: 'cust_' + (customerUidSeq++),
        role: 'customer',
        kind: sprite,
        sprite,
        x: spawn.x + 0.5,
        y: spawn.y + 0.5,
        path: [],
        wait: 0.35 + k * 0.85,
        flip: k % 2 === 1,
        bob: 0,
        speed: 1.32 + Math.random() * 0.16,
        bubble: '',
        stage: 'browse_rack',
        waitingAtCounter: false,
        headingToCounter: false
      });
    }
  }

  // Update walking actors
  function updateActors(dt) {
    const tier = getRoomTier();
    const grid = buildWalkGrid(tier);
    syncStaffActors(grid);
    syncCustomerActors(grid, tier);
    const shopNowOpen = isShopOpen();
    for (const a of actors) {
      if (a.kind === 'owner') {
        if (shopNowOpen && !a.wasShopOpen) {
          a.path = [];
          a.wait = 0;
          a.counterTile = null;
        }
        a.wasShopOpen = shopNowOpen;
      }
      // Keep inside room if room changed
      if (a.x >= tier.cols || a.y >= tier.rows || a.x < 0 || a.y < 0) {
        const cell = pickSmartWalkableCell(grid, a);
        a.x = cell.x + 0.5; a.y = cell.y + 0.5; a.path = [];
      }
      if (a.path && a.path.length > 0) {
        const tgt = a.path[0];
        const tx = tgt.x + 0.5, ty = tgt.y + 0.5;
        const dx = tx - a.x, dy = ty - a.y;
        const dist = Math.hypot(dx, dy);
        const clk = (window.GameEconomy && typeof window.GameEconomy.getShopClock === 'function') ? window.GameEconomy.getShopClock() : null;
        const spdMult = (clk && isShopOpen() ? (clk.speed === 2 ? 1.75 : 1) : 1) * (clk && clk.period && clk.period.peak && isCustomerActor(a) ? 1.15 : 1);
        const step = a.speed * spdMult * dt;
        if (dist <= step) {
          a.x = tx; a.y = ty; a.path.shift();
          // Customer finishes walking to counter -> stop & wait for player to click Thanh toán
          if (a.path.length === 0 && isCustomerActor(a)) {
            if (a.headingToCounter) {
              a.headingToCounter = false;
              a.waitingAtCounter = true;
              a.stage = 'waiting_counter';
              a.bubble = '₫';
              a.wait = 1.5;
              notifyCounterQueue();
            } else if (a.stage === 'leaving') {
              a._despawn = true;
            }
          }
        } else {
          a.x += (dx / dist) * step;
          a.y += (dy / dist) * step;
          // Screen-space horizontal direction for flip
          const sxDir = dx - dy;
          if (Math.abs(sxDir) > 0.05) a.flip = sxDir < 0;
        }
        a.bob += dt * 11;
      } else {
        a.bob = 0;
        const _wClk = (window.GameEconomy && typeof window.GameEconomy.getShopClock === 'function') ? window.GameEconomy.getShopClock() : null;
        a.wait -= dt * (_wClk && isShopOpen() && _wClk.speed === 2 ? 1.75 : 1);
        if (a.wait <= 0) {
          a.wait = 1.8 + Math.random() * 2.6;
          const start = { x: Math.max(0, Math.min(tier.cols - 1, Math.floor(a.x))), y: Math.max(0, Math.min(tier.rows - 1, Math.floor(a.y))) };
          if (!grid[start.y][start.x]) {
            const c = pickSmartWalkableCell(grid, a);
            a.x = c.x + 0.5; a.y = c.y + 0.5;
          } else {
            let goal = null;
            if (a.kind === 'owner' && isShopOpen()) {
              // MC walks to and stands behind/at checkout counter during open hours
              const cnt = isoData.items.find(x => x.type === 'counter');
              if (cnt) {
                const curAtCounter = a.counterTile && Math.hypot(a.x - (a.counterTile.x + 0.5), a.y - (a.counterTile.y + 0.5)) < 0.35 && grid[a.counterTile.y]?.[a.counterTile.x];
                if (curAtCounter) {
                  a.wait = 2.0;
                  a.flip = false;
                  continue;
                }
                const spot = adjacentWalkableCell(grid, cnt, a);
                if (spot) {
                  a.counterTile = spot;
                  goal = spot;
                  a.wait = 1.6;
                }
              }
            } else if (a.kind === 'owner') {
              a.counterTile = null;
            }
            if (isCustomerActor(a)) {
              const stage = a.stage || 'browse_rack';
              if (stage === 'waiting_counter') {
                // Stay at counter waiting for player to click Thanh toán
                a.wait = 1.2;
                a.bubble = '₫';
                continue;
              }
              if (stage === 'leaving') {
                const doorX = Math.floor(tier.cols / 2), doorY = tier.rows - 1;
                if (Math.hypot(a.x - (doorX + 0.5), a.y - (doorY + 0.5)) < 1.1) {
                  a._despawn = true;
                  continue;
                }
                if (grid[doorY] && grid[doorY][doorX]) goal = { x: doorX, y: doorY };
              } else if (stage === 'browse_rack') {
                const racks = getPlacedRacks();
                const stocked = racks.filter(r => r.used > 0);
                const pool = stocked.length ? stocked : racks;
                if (pool.length) {
                  const totalW = pool.reduce((s, r) => s + (r.zone.attract || 1), 0);
                  let roll = Math.random() * totalW, chosen = pool[0];
                  for (const r of pool) { roll -= (r.zone.attract || 1); if (roll <= 0) { chosen = r; break; } }
                  const furnItem = isoData.items.find(x => x.uid === chosen.uid);
                  if (furnItem) goal = adjacentWalkableCell(grid, furnItem, a);
                  a.bubble = chosen.used > 0 ? (chosen.hasTrend ? '★' : '♡') : '?';
                  a.stage = 'try_mirror';
                }
              } else if (stage === 'try_mirror') {
                const mir = isoData.items.find(x => x.type === 'mirror' || x.type === 'screen');
                if (mir) goal = adjacentWalkableCell(grid, mir, a);
                a.bubble = '◈';
                a.stage = 'checkout';
              } else if (stage === 'checkout') {
                const rem = (window.GameEconomy && typeof window.GameEconomy.getRemainingVisitors === 'function')
                  ? window.GameEconomy.getRemainingVisitors()
                  : 1;
                if (rem <= 0) {
                  a.stage = 'leaving';
                  a.bubble = '';
                  const doorX = Math.floor(tier.cols / 2), doorY = tier.rows - 1;
                  if (grid[doorY] && grid[doorY][doorX]) goal = { x: doorX, y: doorY };
                } else if (hasCounterOrHeadingCustomer(a)) {
                  // Another NPC is already at/heading to checkout -> keep browsing
                  const racks = getPlacedRacks();
                  if (racks.length) {
                    const chosen = racks[Math.floor(Math.random() * racks.length)];
                    const furnItem = isoData.items.find(x => x.uid === chosen.uid);
                    if (furnItem) goal = adjacentWalkableCell(grid, furnItem, a);
                  }
                  a.bubble = '♡';
                  a.stage = 'checkout';
                } else {
                  const cnt = isoData.items.find(x => x.type === 'counter');
                  if (cnt) goal = adjacentWalkableCell(grid, cnt, a);
                  a.bubble = '₫';
                  a.headingToCounter = true;
                }
              }
            }
            if (!goal) goal = pickSmartWalkableCell(grid, a);
            const p = findPath(grid, start, goal);
            if (p && p.length > 1) {
              a.path = p.slice(1);
            } else if (isCustomerActor(a)) {
              if (a.headingToCounter) {
                a.headingToCounter = false;
                a.waitingAtCounter = true;
                a.stage = 'waiting_counter';
                a.bubble = '₫';
                a.wait = 1.5;
                notifyCounterQueue();
              } else if (a.stage === 'leaving') {
                a._despawn = true;
              }
            }
          }
        }
      }
    }
    // Remove customers who finished walking out the exit door
    for (let i = actors.length - 1; i >= 0; i--) {
      if (actors[i]._despawn) actors.splice(i, 1);
    }
    // Gentle anti-overlap nudge if two idle actors end up too close
    for (let i = 0; i < actors.length; i++) {
      for (let j = i + 1; j < actors.length; j++) {
        const a = actors[i], b = actors[j];
        if ((a.path && a.path.length) || (b.path && b.path.length)) continue;
        if (b.waitingAtCounter || (b.kind === 'owner' && shopNowOpen)) continue;
        const d = Math.hypot(a.x - b.x, a.y - b.y);
        if (d < 0.85) {
          b.wait = 0;
        }
      }
    }
  }

  // Draw Isometric diamond tile
  function drawDiamond(gx, gy, w, h, fill, stroke, lineWidth = 1) {
    const p0 = gridToScreen(gx, gy);
    const p1 = gridToScreen(gx + w, gy);
    const p2 = gridToScreen(gx + w, gy + h);
    const p3 = gridToScreen(gx, gy + h);
    ctx.beginPath();
    ctx.moveTo(p0.x, p0.y);
    ctx.lineTo(p1.x, p1.y);
    ctx.lineTo(p2.x, p2.y);
    ctx.lineTo(p3.x, p3.y);
    ctx.closePath();
    if (fill) { ctx.fillStyle = fill; ctx.fill(); }
    if (stroke) { ctx.strokeStyle = stroke; ctx.lineWidth = lineWidth; ctx.stroke(); }
  }

  // Draw Room Shell (Walls + Floor Tiles + Sconces + Raised Signboard + Front Glass Rail)
  function drawRoom(tier) {
    const cols = tier.cols, rows = tier.rows;
    const wallH = 178 * cam.zoom;
    const slabH = 16 * cam.zoom;

    const bl0 = gridToScreen(0, 0);
    const fL = gridToScreen(0, rows);
    const fB = gridToScreen(cols, rows);
    const fR = gridToScreen(cols, 0);

    // 0. Fast iOS-safe Soft Ambient Drop Shadow beneath the floating boutique room
    ctx.save();
    const shCx = (fL.x + fR.x) * 0.5;
    const shCy = (bl0.y + fB.y) * 0.5 + slabH + 18 * cam.zoom;
    const shRx = Math.max(40, Math.abs(fR.x - fL.x) * 0.56);
    const shRy = Math.max(24, Math.abs(fB.y - bl0.y) * 0.54);
    ctx.translate(shCx, shCy);
    ctx.scale(1, shRy / shRx);
    const shGrad = ctx.createRadialGradient(0, 0, shRx * 0.18, 0, 0, shRx);
    shGrad.addColorStop(0, 'rgba(0,0,0,0.48)');
    shGrad.addColorStop(0.68, 'rgba(0,0,0,0.22)');
    shGrad.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = shGrad;
    ctx.beginPath();
    ctx.arc(0, 0, shRx, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();

    // 1. Back-Left Wall (along gx = 0, gy: 0..rows)
    const gradL = ctx.createLinearGradient(bl0.x, bl0.y - wallH, fL.x, fL.y);
    gradL.addColorStop(0, tier.wallL);
    gradL.addColorStop(1, '#241611');
    ctx.beginPath();
    ctx.moveTo(bl0.x, bl0.y);
    ctx.lineTo(fL.x, fL.y);
    ctx.lineTo(fL.x, fL.y - wallH);
    ctx.lineTo(bl0.x, bl0.y - wallH);
    ctx.closePath();
    ctx.fillStyle = gradL;
    ctx.fill();

    // Baseboard molding (Left Wall)
    const baseH = 14 * cam.zoom;
    ctx.beginPath();
    ctx.moveTo(bl0.x, bl0.y); ctx.lineTo(fL.x, fL.y);
    ctx.lineTo(fL.x, fL.y - baseH); ctx.lineTo(bl0.x, bl0.y - baseH);
    ctx.closePath();
    ctx.fillStyle = 'rgba(20,11,8,0.65)';
    ctx.fill();
    ctx.strokeStyle = 'rgba(224,180,106,0.45)';
    ctx.lineWidth = 1.2 * cam.zoom;
    ctx.beginPath(); ctx.moveTo(bl0.x, bl0.y - baseH); ctx.lineTo(fL.x, fL.y - baseH); ctx.stroke();

    // Wall gold wainscot panels & warm wall sconces on Left Wall
    for (let y = 0; y < rows; y += 2) {
      const a = gridToScreen(0, y + 0.16);
      const b = gridToScreen(0, Math.min(rows - 0.16, y + 1.84));
      ctx.beginPath();
      ctx.moveTo(a.x, a.y - wallH * 0.13);
      ctx.lineTo(b.x, b.y - wallH * 0.13);
      ctx.lineTo(b.x, b.y - wallH * 0.88);
      ctx.lineTo(a.x, a.y - wallH * 0.88);
      ctx.closePath();
      ctx.strokeStyle = 'rgba(224,180,106,0.28)';
      ctx.lineWidth = 1.2 * cam.zoom;
      ctx.stroke();

      // Warm wall sconce between panels
      if (y > 0) {
        const sp = gridToScreen(0, y);
        const sy = sp.y - wallH * 0.64;
        const glow = ctx.createRadialGradient(sp.x, sy, 2, sp.x, sy, 42 * cam.zoom);
        glow.addColorStop(0, 'rgba(255,222,150,0.34)');
        glow.addColorStop(1, 'rgba(255,222,150,0)');
        ctx.fillStyle = glow;
        ctx.beginPath(); ctx.arc(sp.x, sy, 42 * cam.zoom, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = '#ffe9b0';
        ctx.beginPath(); ctx.ellipse(sp.x, sy, 3.2 * cam.zoom, 5.5 * cam.zoom, 0, 0, Math.PI * 2); ctx.fill();
      }
    }

    // Crown molding border (Left Wall)
    ctx.strokeStyle = tier.trim;
    ctx.lineWidth = 2.2 * cam.zoom;
    ctx.beginPath();
    ctx.moveTo(fL.x, fL.y); ctx.lineTo(fL.x, fL.y - wallH); ctx.lineTo(bl0.x, bl0.y - wallH); ctx.lineTo(bl0.x, bl0.y);
    ctx.stroke();

    // Raised Glowing Boutique Signboard on Upper Back-Left Wall (clears all racks & counter!)
    const signCenter = gridToScreen(0, rows * 0.44);
    ctx.save();
    ctx.translate(signCenter.x, signCenter.y - wallH * 0.74);
    ctx.transform(1, -0.5, 0, 1, 0, 0);
    const labelText = getShopName() + ' Boutique';
    const fontSize = Math.round(18 * cam.zoom);
    ctx.font = `italic 600 ${fontSize}px "Playfair Display", Georgia, serif`;
    const tw = ctx.measureText(labelText).width;
    const padX = 14 * cam.zoom, padY = 9 * cam.zoom;
    ctx.fillStyle = 'rgba(24,14,10,0.72)';
    ctx.strokeStyle = 'rgba(232,190,116,0.58)';
    ctx.lineWidth = 1.2 * cam.zoom;
    ctx.beginPath();
    if (typeof ctx.roundRect === 'function') {
      ctx.roundRect(-tw * 0.5 - padX, -fontSize * 0.78 - padY * 0.5, tw + padX * 2, fontSize + padY * 1.15, 6 * cam.zoom);
    } else {
      ctx.rect(-tw * 0.5 - padX, -fontSize * 0.78 - padY * 0.5, tw + padX * 2, fontSize + padY * 1.15);
    }
    ctx.fill();
    ctx.stroke();
    ctx.textAlign = 'center';
    ctx.fillStyle = 'rgba(42,20,8,0.55)';
    ctx.fillText(labelText, 0, 1.2 * cam.zoom);
    ctx.fillStyle = '#ffe8b5';
    ctx.fillText(labelText, 0, 0);
    ctx.restore();

    // 2. Back-Right Wall (along gy = 0, gx: 0..cols)
    const gradR = ctx.createLinearGradient(bl0.x, bl0.y - wallH, fR.x, fR.y);
    gradR.addColorStop(0, tier.wallR);
    gradR.addColorStop(1, '#1b110d');
    ctx.beginPath();
    ctx.moveTo(bl0.x, bl0.y);
    ctx.lineTo(fR.x, fR.y);
    ctx.lineTo(fR.x, fR.y - wallH);
    ctx.lineTo(bl0.x, bl0.y - wallH);
    ctx.closePath();
    ctx.fillStyle = gradR;
    ctx.fill();

    // Baseboard molding (Right Wall)
    ctx.beginPath();
    ctx.moveTo(bl0.x, bl0.y); ctx.lineTo(fR.x, fR.y);
    ctx.lineTo(fR.x, fR.y - baseH); ctx.lineTo(bl0.x, bl0.y - baseH);
    ctx.closePath();
    ctx.fillStyle = 'rgba(16,9,6,0.68)';
    ctx.fill();
    ctx.strokeStyle = 'rgba(224,180,106,0.38)';
    ctx.lineWidth = 1.2 * cam.zoom;
    ctx.beginPath(); ctx.moveTo(bl0.x, bl0.y - baseH); ctx.lineTo(fR.x, fR.y - baseH); ctx.stroke();

    // Boutique draped fitting-room alcoves & warm spotlights on Back-Right Wall
    for (let x = 1; x < cols - 1; x += 2) {
      const a = gridToScreen(x + 0.18, 0);
      const b = gridToScreen(x + 1.82, 0);
      ctx.beginPath();
      ctx.moveTo(a.x, a.y - wallH * 0.10);
      ctx.lineTo(b.x, b.y - wallH * 0.10);
      ctx.lineTo(b.x, b.y - wallH * 0.84);
      ctx.lineTo(a.x, a.y - wallH * 0.84);
      ctx.closePath();
      const curtGrad = ctx.createLinearGradient(a.x, a.y - wallH * 0.84, b.x, b.y - wallH * 0.10);
      curtGrad.addColorStop(0, 'rgba(186,124,122,0.34)');
      curtGrad.addColorStop(0.5, 'rgba(138,84,84,0.22)');
      curtGrad.addColorStop(1, 'rgba(176,118,116,0.30)');
      ctx.fillStyle = curtGrad;
      ctx.fill();

      // Subtle vertical curtain pleats
      for (let p = 0.25; p <= 0.75; p += 0.25) {
        const px = a.x + (b.x - a.x) * p;
        const py = a.y + (b.y - a.y) * p;
        ctx.beginPath();
        ctx.moveTo(px, py - wallH * 0.82);
        ctx.lineTo(px, py - wallH * 0.11);
        ctx.strokeStyle = 'rgba(255,215,205,0.14)';
        ctx.lineWidth = 1.1 * cam.zoom;
        ctx.stroke();
      }

      // Gold alcove arch frame
      ctx.strokeStyle = 'rgba(228,186,112,0.52)';
      ctx.lineWidth = 1.4 * cam.zoom;
      ctx.beginPath();
      ctx.moveTo(a.x, a.y - wallH * 0.10);
      ctx.lineTo(b.x, b.y - wallH * 0.10);
      ctx.lineTo(b.x, b.y - wallH * 0.84);
      ctx.lineTo(a.x, a.y - wallH * 0.84);
      ctx.closePath();
      ctx.stroke();

      // Warm alcove top spotlight glow
      const mx = (a.x + b.x) * 0.5;
      const my = (a.y + b.y) * 0.5 - wallH * 0.79;
      const sg = ctx.createRadialGradient(mx, my, 2, mx, my + 24 * cam.zoom, 48 * cam.zoom);
      sg.addColorStop(0, 'rgba(255,226,162,0.36)');
      sg.addColorStop(1, 'rgba(255,226,162,0)');
      ctx.fillStyle = sg;
      ctx.beginPath(); ctx.arc(mx, my + 16 * cam.zoom, 48 * cam.zoom, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#ffebb5';
      ctx.beginPath(); ctx.arc(mx, my, 2.8 * cam.zoom, 0, Math.PI * 2); ctx.fill();
    }

    // Crown molding border (Right Wall)
    ctx.strokeStyle = tier.trim;
    ctx.lineWidth = 2.2 * cam.zoom;
    ctx.beginPath();
    ctx.moveTo(bl0.x, bl0.y - wallH); ctx.lineTo(fR.x, fR.y - wallH); ctx.lineTo(fR.x, fR.y);
    ctx.stroke();

    // 3. Floor Slab Thickness (3D plinth under the room)
    ctx.beginPath();
    ctx.moveTo(fL.x, fL.y); ctx.lineTo(fB.x, fB.y); ctx.lineTo(fB.x, fB.y + slabH); ctx.lineTo(fL.x, fL.y + slabH); ctx.closePath();
    ctx.fillStyle = '#3d261a'; ctx.fill();
    ctx.strokeStyle = 'rgba(218,176,104,0.35)'; ctx.lineWidth = 1; ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(fB.x, fB.y); ctx.lineTo(fR.x, fR.y); ctx.lineTo(fR.x, fR.y + slabH); ctx.lineTo(fB.x, fB.y + slabH); ctx.closePath();
    ctx.fillStyle = '#291810'; ctx.fill();
    ctx.strokeStyle = 'rgba(218,176,104,0.25)'; ctx.lineWidth = 1; ctx.stroke();

    // 4. Checkerboard Isometric Marble/Wood Floor Tiles
    const showGrid = buildMode && !previewClean;
    for (let y = 0; y < rows; y++) {
      for (let x = 0; x < cols; x++) {
        const fill = (x + y) % 2 === 0 ? tier.floorA : tier.floorB;
        const stroke = showGrid ? 'rgba(218,178,108,0.44)' : 'rgba(120,86,52,0.16)';
        drawDiamond(x, y, 1, 1, fill, stroke, showGrid ? 1 : 0.7);
      }
    }

    // Clean seamless floor tiles (entrance highlight removed)

    // Warm chandelier ambient floor glow
    const mid = gridToScreen(cols * 0.5, rows * 0.5);
    const rad = ctx.createRadialGradient(mid.x, mid.y, 10, mid.x, mid.y, tileW() * cols * 0.48);
    rad.addColorStop(0, tier.glow);
    rad.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = rad;
    drawDiamond(0, 0, cols, rows, rad, null);

  }

  // Foreground glass & gold storefront balustrade (drawn AFTER furniture & actors so depth is 100% correct)
  function drawFrontRail(tier) {
    if (tier.level < 1) return;
    const cols = tier.cols, rows = tier.rows;
    const doorX = Math.floor(cols / 2);
    const railH = 22 * cam.zoom;
    const rStart = gridToScreen(0, rows);
    const rEnd = gridToScreen(Math.max(1, doorX - 0.5), rows);
    ctx.save();
    ctx.beginPath();
    ctx.moveTo(rStart.x, rStart.y); ctx.lineTo(rEnd.x, rEnd.y);
    ctx.lineTo(rEnd.x, rEnd.y - railH); ctx.lineTo(rStart.x, rStart.y - railH);
    ctx.closePath();
    ctx.fillStyle = 'rgba(255,238,205,0.09)';
    ctx.fill();
    ctx.strokeStyle = 'rgba(226,184,112,0.55)';
    ctx.lineWidth = 1.6 * cam.zoom;
    ctx.stroke();
    ctx.restore();
  }

  // Draw a single furniture item on the isometric grid
  function drawFurnitureItem(item, alpha = 1, highlight = null) {
    const def = byFurnId(item.type);
    if (!def) return;
    const { w, h } = itemDims(item);

    // Highlight footprint diamond if selected/hovered in build mode
    if (highlight) {
      const fill = highlight === 'valid' ? 'rgba(82,224,136,0.28)' : 'rgba(240,86,86,0.32)';
      const stroke = highlight === 'valid' ? '#66f09c' : '#ff6b6b';
      drawDiamond(item.gx, item.gy, w, h, fill, stroke, 2.2);
    }

    const im = loadImg(def.img);
    if (!im.complete || !im.naturalWidth) return;

    const pTop = gridToScreen(item.gx, item.gy);
    const pBot = gridToScreen(item.gx + w, item.gy + h);
    const pLeft = gridToScreen(item.gx, item.gy + h);
    const pRight = gridToScreen(item.gx + w, item.gy);
    const cx = (pLeft.x + pRight.x) * 0.5;
    const baseY = pBot.y;

    const footW = Math.abs(pRight.x - pLeft.x);
    const drawW = footW * def.scale;
    const drawH = drawW * (im.naturalHeight / im.naturalWidth);

    ctx.save();
    ctx.globalAlpha = alpha;
    // Soft contact shadow for non-floor items
    if (def.layer !== 'floor') {
      ctx.fillStyle = 'rgba(24,12,6,0.22)';
      ctx.beginPath();
      ctx.ellipse(cx, (pTop.y + pBot.y) * 0.5 + tileH() * 0.12, footW * 0.38, Math.abs(pBot.y - pTop.y) * 0.34, 0, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.translate(cx, baseY + drawH * (def.yOff || 0.1));
    if (item.flip) ctx.scale(-1, 1);
    ctx.drawImage(im, -drawW * 0.5, -drawH, drawW, drawH);
    ctx.restore();

    // v3.4.0 Live rack stock indicator pill (non-build mode)
    if (!buildMode && def.rackCap > 0 && alpha >= 0.99) {
      const map = (isoData.racks && isoData.racks[item.uid]) || {};
      const used = Object.values(map).reduce((a, b) => a + (b || 0), 0);
      const cap = def.rackCap;
      const hasTrend = Object.keys(map).some(id => map[id] > 0 && window.GameEconomy?.isTrendId?.(id));
      const bx = cx;
      const by = baseY - drawH * 0.88;
      const label = (hasTrend ? '★ ' : '') + used + '/' + cap;
      ctx.save();
      ctx.font = `700 ${Math.max(10, Math.round(11 * cam.zoom))}px "Be Vietnam Pro", sans-serif`;
      const tw = ctx.measureText(label).width;
      const pw = tw + 14 * cam.zoom;
      const ph = 20 * cam.zoom;
      const r = ph * 0.5;
      ctx.fillStyle = used === 0 ? 'rgba(128, 36, 36, 0.90)' : (hasTrend ? 'rgba(54, 34, 18, 0.92)' : 'rgba(38, 22, 16, 0.86)');
      ctx.strokeStyle = used === 0 ? '#f08a7e' : (hasTrend ? '#f6d27a' : '#d6aa63');
      ctx.lineWidth = 1.4;
      ctx.beginPath();
      if (typeof ctx.roundRect === 'function') ctx.roundRect(bx - pw * 0.5, by - ph * 0.5, pw, ph, r);
      else ctx.rect(bx - pw * 0.5, by - ph * 0.5, pw, ph);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = used === 0 ? '#ffd8d2' : (hasTrend ? '#ffe59c' : '#fff4de');
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(label, bx, by + 0.5);
      ctx.restore();
    }
  }

  // Draw walking chibi actor
  function drawActor(a) {
    const pos = gridToScreen(a.x, a.y);
    const im = loadImg(CHIBI_SRCS[a.sprite || a.kind]);
    const drawH = 130 * cam.zoom;

    // Owner + All Boutique NPCs (customers & staff): articulated 2D Chibi skeletal rig!
    if (window.HomeChibiRig && typeof window.HomeChibiRig.draw === 'function' && (a.kind === 'owner' || (im && im.complete && im.naturalWidth > 0))) {
      const moving = Boolean(a.path && a.path.length > 0);
      const isOwner = a.kind === 'owner';
      const poseState = moving
        ? (isOwner && a.path.length >= 4 ? 'run' : 'walk')
        : 'idle';
      const liveOutfit = (isOwner && window.HomeBridge && typeof window.HomeBridge.getState === 'function' && window.HomeBridge.getState())
        ? window.HomeBridge.getState().outfit
        : null;
      let shopExpr = null;
      if (!isOwner && a.kind === 'cust') {
        if (a.state === 'browse' || a.state === 'inspect' || a.state === 'queue') shopExpr = 'think';
        else if (a.bought || a.satisfied) shopExpr = 'love';
        else if (typeof a.patience === 'number' && a.patience < 0.25) shopExpr = 'tired';
      }
      window.HomeChibiRig.draw(ctx, {
        actorId: isOwner ? 'owner' : (a.id || (a.kind + '_' + (a.sprite || 'npc'))),
        npcSprite: isOwner ? null : (a.sprite || a.kind),
        x: pos.x,
        y: pos.y,
        zoom: cam.zoom * 1.26,
        facingLeft: Boolean(a.flip),
        state: poseState,
        nowMs: performance.now(),
        headImg: (im && im.complete && im.naturalWidth > 0) ? im : null,
        outfit: liveOutfit,
        expr: shopExpr,
        ambientTint: 'warm'
      });
    } else {
      if (!im.complete || !im.naturalWidth) return;
      const drawW = drawH * (im.naturalWidth / im.naturalHeight);
      const bounce = Math.abs(Math.sin(a.bob)) * 5.0 * cam.zoom;

      ctx.save();
      // Soft shadow
      ctx.fillStyle = 'rgba(22,11,5,0.28)';
      ctx.beginPath();
      ctx.ellipse(pos.x, pos.y + 2 * cam.zoom, 20 * cam.zoom, 9 * cam.zoom, 0, 0, Math.PI * 2);
      ctx.fill();

      ctx.translate(pos.x, pos.y - bounce);
      if (a.flip) ctx.scale(-1, 1);
      ctx.drawImage(im, -drawW * 0.5, -drawH, drawW, drawH);
      ctx.restore();
    }

    // Subtle boutique thought bubble when customer pauses at rack/mirror/counter
    if (isCustomerActor(a) && a.bubble && (!a.path || a.path.length === 0)) {
      const bx = pos.x;
      const by = pos.y - drawH - 10 * cam.zoom;
      const rad = 11 * cam.zoom;
      ctx.save();
      ctx.fillStyle = 'rgba(255, 249, 236, 0.95)';
      ctx.strokeStyle = '#c9974c';
      ctx.lineWidth = 1.4;
      ctx.beginPath();
      ctx.arc(bx, by, rad, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = a.bubble === '?' ? '#b53a2e' : (a.bubble === '♡' ? '#c84b68' : '#7a4b16');
      ctx.font = `700 ${Math.round(12 * cam.zoom)}px "Be Vietnam Pro", sans-serif`;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(a.bubble, bx, by + 0.5);
      ctx.restore();
    }
  }

  // Position floating Check / Rotate / Delete buttons above selected furniture
  function syncFloatingControls() {
    const bar = document.getElementById('isoFloatBtns');
    if (!bar) return;
    if (!buildMode || !selectedItem || previewClean) {
      bar.hidden = true;
      return;
    }
    const { w, h } = itemDims(selectedItem);
    const pTop = gridToScreen(selectedItem.gx, selectedItem.gy);
    const pLeft = gridToScreen(selectedItem.gx, selectedItem.gy + h);
    const pRight = gridToScreen(selectedItem.gx + w, selectedItem.gy);
    const cw = canvas ? (canvas.clientWidth || window.innerWidth) : window.innerWidth;
    const ch = canvas ? (canvas.clientHeight || window.innerHeight) : window.innerHeight;
    const isMobLandscape = window.innerHeight <= 520 && window.innerWidth > window.innerHeight;
    const isPC = cw >= 860 && !isMobLandscape;
    const def = byFurnId(selectedItem.type);
    const delBtn = document.getElementById('isoBtnDel');
    const sellBtn = document.getElementById('isoBtnSell');
    if (delBtn) {
      delBtn.textContent = selectedItem.isNew ? 'Hủy' : 'Cất kho';
      delBtn.title = selectedItem.isNew ? 'Hủy đặt món này' : 'Cất vào kho trang trí';
    }
    if (sellBtn) {
      if (selectedItem.isNew || !def) {
        sellBtn.hidden = true;
      } else {
        const sp = Math.max(10, Math.round((def.cost || 0) * 0.6));
        sellBtn.hidden = false;
        sellBtn.textContent = `Bán +${sp}k`;
        sellBtn.title = `Thanh lý ${def.name} hoàn ${sp}.000đ (60%)`;
      }
    }

    bar.hidden = false;
    const halfBarW = Math.max(88, Math.ceil((bar.offsetWidth || 260) * 0.5) + 6);
    const maxX = isMobLandscape ? Math.max(halfBarW, cw - 266 - halfBarW)
               : isPC ? Math.max(halfBarW, cw - 306 - halfBarW)
               : Math.max(halfBarW, cw - halfBarW);
    const minY = 52;
    const maxY = isMobLandscape ? Math.max(minY, ch - 54)
               : isPC ? Math.max(minY, ch - 82)
               : Math.max(minY, ch - Math.max(176, ch * 0.30) - 74);

    const cx = Math.max(halfBarW, Math.min(maxX, (pLeft.x + pRight.x) * 0.5));
    const cy = Math.max(minY, Math.min(maxY, pTop.y - 46 * cam.zoom));

    bar.style.left = Math.round(cx) + 'px';
    bar.style.top = Math.round(cy) + 'px';

    const okBtn = document.getElementById('isoBtnOk');
    const valid = canPlace(selectedItem, selectedItem.uid);
    if (okBtn) okBtn.disabled = !valid;
  }

  // Main render loop
  let lastT = performance.now();
  let _lastDrawMs = 0;
  let _sleepTimer = null;
  window.IsoShopWake = function () {
    if (_sleepTimer) {
      clearTimeout(_sleepTimer);
      _sleepTimer = null;
      _lastDrawMs = 0;
      requestAnimationFrame(render);
    }
  };
  function render(now) {
    // Pause 2.5D shop loop completely when tab is hidden or user is on another screen (Wardrobe/Warehouse/City)
    const shopEl = document.getElementById('shop');
    const liveEl = document.getElementById('liveOverlay');
    const modalEl = document.getElementById('modal');
    const fbEl = document.getElementById('fullBodyModal');
    const homeEl = document.getElementById('home25dOverlay');
    const blockedByOverlay = (liveEl && !liveEl.hidden) || (modalEl && !modalEl.hidden) || (fbEl && !fbEl.hidden) || (homeEl && !homeEl.hidden);
    if (document.hidden || !canvas || (shopEl && shopEl.hidden) || blockedByOverlay || canvas.clientWidth === 0) {
      lastT = now;
      _sleepTimer = setTimeout(() => { _sleepTimer = null; requestAnimationFrame(render); }, 250);
      return;
    }
    // Throttle mobile idle loop to ~30fps when not dragging/zooming to cut GPU heat & lag
    const isMob = window.innerWidth <= 768;
    const minInterval = (isMob && !(draggingCam || draggingItem)) ? 32 : 0;
    if (minInterval && (now - _lastDrawMs) < minInterval) {
      requestAnimationFrame(render);
      return;
    }
    _lastDrawMs = now;
    const dt = Math.max(0, Math.min(0.05, ((now - lastT) / 1000) || 0));
    lastT = now;
    try {

    if (canvas && canvas.clientWidth > 0 && canvas.clientHeight > 0) {
      const dpr = Math.min(1.5, window.devicePixelRatio || 1);
      const needW = Math.round(canvas.clientWidth * dpr);
      const needH = Math.round(canvas.clientHeight * dpr);
      if (canvas.width !== needW || canvas.height !== needH) {
        canvas.width = needW;
        canvas.height = needH;
        fitCameraToRoom();
      }

      ctx.save();
      ctx.scale(dpr, dpr);
      // Cached luxury dark espresso-mahogany backdrop behind the floating isometric room
      if (!render._bgGrad || render._bgW !== canvas.clientWidth || render._bgH !== canvas.clientHeight) {
        const bg = ctx.createRadialGradient(canvas.clientWidth * 0.45, canvas.clientHeight * 0.35, 30, canvas.clientWidth * 0.5, canvas.clientHeight * 0.5, Math.max(canvas.clientWidth, canvas.clientHeight) * 0.78);
        bg.addColorStop(0, '#3a251c');
        bg.addColorStop(1, '#190f0c');
        render._bgGrad = bg;
        render._bgW = canvas.clientWidth;
        render._bgH = canvas.clientHeight;
      }
      ctx.fillStyle = render._bgGrad;
      ctx.fillRect(0, 0, canvas.clientWidth, canvas.clientHeight);

      const tier = getRoomTier();
      if (!buildMode) updateActors(dt);
      else syncCustomerActors(buildWalkGrid(tier), tier);

      drawRoom(tier);

      // 1. Draw floor layer (Rugs) first
      for (const it of isoData.items) {
        if (selectedItem && selectedItem.uid === it.uid) continue;
        const def = byFurnId(it.type);
        if (def && def.layer === 'floor') drawFurnitureItem(it, 1, null);
      }

      // 2. Collect main-layer furniture + actors and depth-sort by true Isometric AABB Painter's Algorithm
      const drawables = [];
      for (const it of isoData.items) {
        if (selectedItem && selectedItem.uid === it.uid) continue;
        const def = byFurnId(it.type);
        if (!def || def.layer === 'floor') continue;
        const { w, h } = itemDims(it);
        drawables.push({ minX: it.gx, maxX: it.gx + w, minY: it.gy, maxY: it.gy + h, depth: (it.gx + w) + (it.gy + h), fn: () => drawFurnitureItem(it, 1, null) });
      }
      if (!buildMode || previewClean) {
        for (const a of actors) {
          drawables.push({ minX: a.x - 0.18, maxX: a.x + 0.18, minY: a.y - 0.18, maxY: a.y + 0.18, depth: a.x + a.y + 0.15, fn: () => drawActor(a) });
        }
      }
      if (selectedItem) {
        const { w, h } = itemDims(selectedItem);
        const valid = canPlace(selectedItem, selectedItem.uid);
        const def = byFurnId(selectedItem.type);
        if (def && def.layer === 'floor') {
          drawFurnitureItem(selectedItem, 0.92, valid ? 'valid' : 'invalid');
        } else {
          drawables.push({ minX: selectedItem.gx, maxX: selectedItem.gx + w, minY: selectedItem.gy, maxY: selectedItem.gy + h, depth: (selectedItem.gx + w) + (selectedItem.gy + h) + 0.05, fn: () => drawFurnitureItem(selectedItem, 0.92, valid ? 'valid' : 'invalid') });
        }
      }

      drawables.sort((a, b) => {
        if (a.maxX <= b.minX + 0.01 || a.maxY <= b.minY + 0.01) return -1;
        if (b.maxX <= a.minX + 0.01 || b.maxY <= a.minY + 0.01) return 1;
        return a.depth - b.depth;
      });
      for (const d of drawables) d.fn();
      drawFrontRail(tier);

      drawDayNightAmbient(canvas.clientWidth, canvas.clientHeight);
      ctx.restore();
      syncFloatingControls();
    }
    } catch (err) {
      console.error('[IsoShop render]', err);
    } finally {
      requestAnimationFrame(render);
    }
  }


  function drawDayNightAmbient(viewW, viewH) {
    if (!isShopOpen()) return;
    const clk = (window.GameEconomy && typeof window.GameEconomy.getShopClock === 'function')
      ? window.GameEconomy.getShopClock()
      : null;
    if (!clk || !Number.isFinite(clk.minutes)) return;
    const m = clk.minutes;
    const W = viewW || canvas.clientWidth || canvas.width;
    const H = viewH || canvas.clientHeight || canvas.height;
    ctx.save();
    if (m >= 930 && m < 1110) {
      // 15:30 -> 18:30 warm honey sunset glow
      const t = Math.sin(((m - 930) / 180) * Math.PI);
      ctx.fillStyle = `rgba(255, 168, 86, ${(t * 0.11).toFixed(3)})`;
      ctx.fillRect(0, 0, W, H);
    } else if (m >= 1110) {
      // 18:30 -> 21:00 cozy boutique evening with warm golden center lamp glow
      const t = Math.min(1, (m - 1110) / 150);
      ctx.fillStyle = `rgba(18, 12, 34, ${(0.05 + t * 0.16).toFixed(3)})`;
      ctx.fillRect(0, 0, W, H);
      const gr = ctx.createRadialGradient(W * 0.5, H * 0.45, 20, W * 0.5, H * 0.45, Math.max(W, H) * 0.55);
      gr.addColorStop(0, `rgba(255, 212, 130, ${(0.06 + t * 0.08).toFixed(3)})`);
      gr.addColorStop(1, 'rgba(255, 212, 130, 0)');
      ctx.fillStyle = gr;
      ctx.fillRect(0, 0, W, H);
    }
    ctx.restore();
  }

  // Hit-test placed furniture at grid cell
  function hitFurniture(gx, gy) {
    // Prefer main layer before floor rugs
    for (const layer of ['main', 'floor']) {
      for (let i = isoData.items.length - 1; i >= 0; i--) {
        const it = isoData.items[i];
        const def = byFurnId(it.type);
        if (!def || def.layer !== layer) continue;
        const { w, h } = itemDims(it);
        if (gx >= it.gx && gx < it.gx + w && gy >= it.gy && gy < it.gy + h) return it;
      }
    }
    return null;
  }

  // Build Mode UI sync
  function updateBuildUI() {
    const tier = getRoomTier();
    const used = usedTiles();
    const max = tier.cols * tier.rows;
    const lbl = document.getElementById('isoAreaLabel');
    const fill = document.getElementById('isoAreaFill');
    const warn = document.getElementById('isoPathWarn');
    const b = computeIsoBonus();
    const bonusTxt = ` · +${Math.round(b.budget * 100)}% ngân sách` + (b.patience > 0 ? ` · +${Math.round(b.patience * 100)}% kiên nhẫn` : '');
    if (lbl) lbl.textContent = `${used} / ${max} ô (${tier.cols}×${tier.rows})${bonusTxt}`;
    const mobArea = document.getElementById('isoMobArea');
    if (mobArea) mobArea.textContent = `(${used}/${max} ô)`;
    if (fill) fill.style.width = Math.min(100, Math.round((used / max) * 100)) + '%';
    if (warn) warn.hidden = !pathBlocked;

    const cash = (window.GameEconomy && typeof window.GameEconomy.getSpendableCash === 'function') ? window.GameEconomy.getSpendableCash() : ((window.GameEconomy && typeof window.GameEconomy.getCash === 'function') ? window.GameEconomy.getCash() : Infinity);
    const gridEl = document.getElementById('isoCatalogGrid');
    if (!gridEl) return;
    const totalStored = FURNITURE.reduce((sum, f) => {
      const pCnt = isoData.items.filter(x => x.type === f.id).length;
      const own = Math.max(pCnt, isoData.inventory[f.id] || 0);
      return sum + Math.max(0, own - pCnt);
    }, 0);
    const storedTabBtn = document.querySelector('#isoCatTabs button[data-cat="stored"]');
    if (storedTabBtn) storedTabBtn.textContent = totalStored > 0 ? `Kho (${totalStored})` : 'Kho';

    const filtered = activeCat === 'stored'
      ? FURNITURE.filter(f => {
          const pCnt = isoData.items.filter(x => x.type === f.id).length;
          const own = Math.max(pCnt, isoData.inventory[f.id] || 0);
          return own - pCnt > 0;
        })
      : (activeCat === 'all' ? FURNITURE : FURNITURE.filter(f => f.cat === activeCat));

    if (activeCat === 'stored' && !filtered.length) {
      gridEl.innerHTML = '<div class="iso-stored-empty">Kho trang trí đang trống. Chạm vào món đồ trên sàn rồi chọn <b>Cất kho</b> để lưu tại đây.</div>';
    } else {
      gridEl.innerHTML = filtered.map(f => {
        const placedCnt = isoData.items.filter(x => x.type === f.id).length;
        const owned = Math.max(placedCnt, isoData.inventory[f.id] || 0);
        const freeCnt = Math.max(0, owned - placedCnt);
        const cantAfford = freeCnt === 0 && cash < f.cost;
        const isSel = selectedItem && selectedItem.type === f.id && selectedItem.isNew;
        const sellVal = Math.max(10, Math.round((f.cost || 0) * 0.6));
        return `<div class="iso-cat-card-wrap">
          <button type="button" class="iso-cat-card${isSel ? ' active' : ''}${cantAfford ? ' unaffordable' : ''}" data-fid="${f.id}" title="${f.effect}">
            <span class="iso-cat-badge${cantAfford ? ' low' : ''}${freeCnt > 0 ? ' in-stock' : ''}">${freeCnt > 0 ? 'Kho: ' + freeCnt : (f.cost + 'k')}</span>
            <img src="${f.img}${V}" alt="${f.name}" draggable="false">
            <b>${f.name}</b>
            <small>${f.w}×${f.h} ô</small>
          </button>
          ${freeCnt > 0 ? `<button type="button" class="iso-cat-sell-btn" data-sell-fid="${f.id}" title="Bán 1 món trong kho (+${sellVal}.000đ)">Bán +${sellVal}k</button>` : ''}
        </div>`;
      }).join('');

      gridEl.querySelectorAll('.iso-cat-card').forEach(btn => {
        btn.onclick = () => startPlaceNew(btn.dataset.fid);
      });
      gridEl.querySelectorAll('.iso-cat-sell-btn').forEach(btn => {
        btn.onclick = (e) => {
          e.stopPropagation();
          sellStoredFurniture(btn.dataset.sellFid);
        };
      });
    }
  }

  function commitExistingIfValid() {
    if (selectedItem && !selectedItem.isNew && canPlace(selectedItem, selectedItem.uid)) {
      const idx = isoData.items.findIndex(x => x.uid === selectedItem.uid);
      if (idx >= 0) {
        isoData.items[idx].gx = selectedItem.gx;
        isoData.items[idx].gy = selectedItem.gy;
        isoData.items[idx].flip = selectedItem.flip;
        checkPathHealth();
        saveIsoData();
      }
    }
  }

  function startPlaceNew(fid) {
    const def = byFurnId(fid);
    if (!def) return;
    commitExistingIfValid();
    const tier = getRoomTier();
    // Place near center of room
    const gx = Math.max(0, Math.min(tier.cols - def.w, Math.floor((tier.cols - def.w) / 2)));
    const gy = Math.max(0, Math.min(tier.rows - def.h, Math.floor((tier.rows - def.h) / 2)));
    selectedItem = { uid: 'f_' + Date.now(), type: fid, gx, gy, flip: false, isNew: true };
    previewClean = false;
    updateBuildUI();
  }

  function confirmPlacement() {
    if (!selectedItem || !canPlace(selectedItem, selectedItem.uid)) return;
    const def = byFurnId(selectedItem.type);
    if (selectedItem.isNew) {
      const placedCnt = isoData.items.filter(x => x.type === selectedItem.type).length;
      const owned = Math.max(placedCnt, isoData.inventory[selectedItem.type] || 0);
      if (owned <= placedCnt) {
        if (window.GameEconomy && typeof window.GameEconomy.spendCash === 'function') {
          if (!window.GameEconomy.spendCash(def.cost, def.name)) return;
        }
        isoData.inventory[selectedItem.type] = owned + 1;
        showIsoToast(`Đã mua và đặt ${def.name} (−${def.cost}.000đ)`);
      } else {
        showIsoToast(`Đã đặt ${def.name} từ kho`);
      }
      isoData.items.push({ uid: selectedItem.uid, type: selectedItem.type, gx: selectedItem.gx, gy: selectedItem.gy, flip: selectedItem.flip });
    } else {
      const idx = isoData.items.findIndex(x => x.uid === selectedItem.uid);
      if (idx >= 0) {
        isoData.items[idx].gx = selectedItem.gx;
        isoData.items[idx].gy = selectedItem.gy;
        isoData.items[idx].flip = selectedItem.flip;
      }
    }
    selectedItem = null;
    checkPathHealth();
    ensureRackStorage(true);
    saveIsoData();
    updateBuildUI();
  }

  function rotateSelected() {
    if (!selectedItem) return;
    selectedItem.flip = !selectedItem.flip;
    const tier = getRoomTier();
    const { w, h } = itemDims(selectedItem);
    selectedItem.gx = Math.max(0, Math.min(tier.cols - w, selectedItem.gx));
    selectedItem.gy = Math.max(0, Math.min(tier.rows - h, selectedItem.gy));
  }

  function cancelOrRemoveSelected() {
    if (!selectedItem) return;
    const def = byFurnId(selectedItem.type);
    if (!selectedItem.isNew) {
      if (selectedItem.type === 'counter' && isoData.items.filter(x => x.type === 'counter').length <= 1) {
        showIsoToast('Cửa hàng cần giữ lại ít nhất 1 quầy thu ngân!');
        return;
      }
      const placedBefore = isoData.items.filter(x => x.type === selectedItem.type).length;
      isoData.inventory[selectedItem.type] = Math.max(placedBefore, isoData.inventory[selectedItem.type] || 0);
      isoData.items = isoData.items.filter(x => x.uid !== selectedItem.uid);
      checkPathHealth();
      ensureRackStorage(true);
      saveIsoData();
      if (def) showIsoToast(`Đã cất ${def.name} vào kho trang trí.`);
    }
    selectedItem = null;
    updateBuildUI();
  }

  function sellSelectedFurniture() {
    if (!selectedItem || selectedItem.isNew) return;
    const def = byFurnId(selectedItem.type);
    if (!def) return;
    if (selectedItem.type === 'counter' && isoData.items.filter(x => x.type === 'counter').length <= 1) {
      showIsoToast('Cửa hàng cần giữ lại ít nhất 1 quầy thu ngân!');
      return;
    }
    const placedBefore = isoData.items.filter(x => x.type === selectedItem.type).length;
    const ownedBefore = Math.max(placedBefore, isoData.inventory[selectedItem.type] || 0);
    isoData.items = isoData.items.filter(x => x.uid !== selectedItem.uid);
    const placedAfter = isoData.items.filter(x => x.type === selectedItem.type).length;
    isoData.inventory[selectedItem.type] = Math.max(placedAfter, ownedBefore - 1);
    const sellPrice = Math.max(10, Math.round((def.cost || 0) * 0.6));
    if (window.GameEconomy && typeof window.GameEconomy.addCash === 'function') {
      window.GameEconomy.addCash(sellPrice);
    }
    selectedItem = null;
    checkPathHealth();
    ensureRackStorage(true);
    saveIsoData();
    updateBuildUI();
    showIsoToast(`Đã bán ${def.name} (+${sellPrice}.000đ).`);
  }

  function sellStoredFurniture(fid) {
    const def = byFurnId(fid);
    if (!def) return;
    const placedCnt = isoData.items.filter(x => x.type === fid).length;
    const owned = Math.max(placedCnt, isoData.inventory[fid] || 0);
    const freeCnt = owned - placedCnt;
    if (freeCnt <= 0) return;
    isoData.inventory[fid] = Math.max(placedCnt, owned - 1);
    const sellPrice = Math.max(10, Math.round((def.cost || 0) * 0.6));
    if (window.GameEconomy && typeof window.GameEconomy.addCash === 'function') {
      window.GameEconomy.addCash(sellPrice);
    }
    saveIsoData();
    updateBuildUI();
    showIsoToast(`Đã bán ${def.name} từ kho (+${sellPrice}.000đ).`);
  }

  function setBuildMode(on) {
    buildMode = !!on;
    previewClean = false;
    if (!buildMode) selectedItem = null;
    const app = document.querySelector('.app');
    if (app) app.classList.toggle('iso-build-active', buildMode);
    const drawer = document.getElementById('isoBuildDrawer');
    const bar = document.getElementById('isoBuildBar');
    if (drawer) drawer.hidden = !buildMode;
    if (bar) bar.hidden = !buildMode;
    const navDec = document.getElementById('isoBuildToggleBtn');
    if (navDec) navDec.classList.toggle('active', buildMode);
    const shopTabBtn = document.querySelector('.nav button[data-tab="shop"]');
    const shopSec = document.getElementById('shop');
    if (shopTabBtn && shopSec && !shopSec.hidden) {
      shopTabBtn.classList.toggle('active', !buildMode);
    }
    fitCameraToRoom();
    updateBuildUI();
    if (!buildMode) {
      unstuckActors();
      if (window.GameEconomy && typeof window.GameEconomy.refreshShop === 'function') {
        window.GameEconomy.refreshShop();
      }
    }
  }

  // Mount Canvas + Build Overlay inside #scene
  function mount() {
    const scene = document.getElementById('scene');
    if (!scene || document.getElementById('isoCanvas')) return;

    canvas = document.createElement('canvas');
    canvas.id = 'isoCanvas';
    canvas.className = 'iso-canvas';
    scene.prepend(canvas);
    ctx = canvas.getContext('2d');

    // Floating Check / Rotate / Delete controls over canvas
    const floatBtns = document.createElement('div');
    floatBtns.id = 'isoFloatBtns';
    floatBtns.className = 'iso-float-btns';
    floatBtns.hidden = true;
    floatBtns.innerHTML = `
      <button type="button" id="isoBtnOk" class="iso-fbtn ok" title="Đặt xuống">✓ Đặt</button>
      <button type="button" id="isoBtnRot" class="iso-fbtn rot" title="Xoay hướng">↻ Xoay</button>
      <button type="button" id="isoBtnDel" class="iso-fbtn del" title="Cất vào kho">Cất kho</button>
      <button type="button" id="isoBtnSell" class="iso-fbtn sell" title="Bán vật phẩm" hidden>Bán</button>
    `;
    scene.appendChild(floatBtns);

    // Subtle Zoom Controls + Path Warning
    const zoomHud = document.createElement('div');
    zoomHud.className = 'iso-zoom-hud';
    zoomHud.innerHTML = `
      <span id="isoPathWarn" class="iso-path-warn" hidden>Lối đi đang bị chặn!</span>
      <button type="button" id="isoZoomIn" title="Phóng to">+</button>
      <button type="button" id="isoZoomOut" title="Thu nhỏ">−</button>
      <button type="button" id="isoZoomFit" title="Căn giữa">◎</button>
    `;
    scene.appendChild(zoomHud);

    // Right Drawer (PC) / Bottom Tray (Mobile) — Trang trí cửa hàng
    const drawer = document.createElement('aside');
    drawer.id = 'isoBuildDrawer';
    drawer.className = 'iso-build-drawer';
    drawer.hidden = true;
    drawer.innerHTML = `
      <div class="iso-drawer-head">
        <div class="iso-drawer-top">
          <h3>Trang trí <span id="isoMobArea" class="iso-mob-area"></span></h3>
          <button type="button" id="isoExpandBtn" class="iso-expand-btn" title="Mở rộng diện tích phòng">+ Mở rộng</button>
        </div>
        <div class="iso-cat-tabs" id="isoCatTabs">
          <button type="button" data-cat="all" class="active">Tất cả</button>
          <button type="button" data-cat="stored">Kho</button>
          <button type="button" data-cat="interior">Nội thất</button>
          <button type="button" data-cat="display">Trưng bày</button>
          <button type="button" data-cat="decor">Trang trí</button>
        </div>
      </div>
      <div class="iso-cat-grid" id="isoCatalogGrid"></div>
    `;
    document.getElementById('shop').appendChild(drawer);

    // Bottom Build Mode Action Bar (exact match to reference!)
    const bar = document.createElement('div');
    bar.id = 'isoBuildBar';
    bar.className = 'iso-build-bar';
    bar.hidden = true;
    bar.innerHTML = `
      <div class="iso-bar-left">
        <button type="button" id="isoPresetSlotBtn" class="iso-bar-btn" title="Đổi khe lưu bố cục">Mẫu 1</button>
        <button type="button" id="isoSavePreset" class="iso-bar-btn">Lưu bố cục</button>
        <button type="button" id="isoLoadPreset" class="iso-bar-btn">Tải bố cục</button>
        <button type="button" id="isoResetLayout" class="iso-bar-btn">Đặt lại</button>
      </div>
      <div class="iso-bar-mid">
        <small>Diện tích sử dụng:</small>
        <b id="isoAreaLabel">0 / 36 ô</b>
        <div class="iso-area-track"><i id="isoAreaFill"></i></div>
      </div>
      <div class="iso-bar-right">
        <button type="button" id="isoPreviewBtn" class="iso-bar-btn">Xem trước</button>
        <button type="button" id="isoApplyBtn" class="iso-bar-apply">✓ Áp dụng</button>
      </div>
    `;
    document.getElementById('shop').appendChild(bar);

    // Wire buttons
    document.getElementById('isoBtnOk').onclick = confirmPlacement;
    const expBtn = document.getElementById('isoExpandBtn');
    if (expBtn) expBtn.onclick = () => {
      if (window.GameEconomy && typeof window.GameEconomy.openUpgradeModal === 'function') {
        window.GameEconomy.openUpgradeModal();
      }
    };
    document.getElementById('isoBtnRot').onclick = rotateSelected;
    document.getElementById('isoBtnDel').onclick = cancelOrRemoveSelected;
    document.getElementById('isoBtnSell').onclick = sellSelectedFurniture;
    document.getElementById('isoZoomIn').onclick = () => { cam.zoom = Math.min(1.8, cam.zoom * 1.15); };
    document.getElementById('isoZoomOut').onclick = () => { cam.zoom = Math.max(0.5, cam.zoom / 1.15); };
    document.getElementById('isoZoomFit').onclick = fitCameraToRoom;
    document.getElementById('isoPreviewBtn').onclick = () => {
      previewClean = !previewClean;
      if (previewClean) unstuckActors();
      document.getElementById('isoPreviewBtn').classList.toggle('active', previewClean);
    };
    document.getElementById('isoApplyBtn').onclick = () => {
      if (selectedItem) {
        if (!canPlace(selectedItem, selectedItem.uid)) {
          showIsoToast('Vị trí đang bị trùng (ô đỏ)! Hãy kéo sang ô xanh hoặc bấm ✕ để hủy.');
          return;
        }
        confirmPlacement();
      }
      setBuildMode(false);
    };
    const slotBtn = document.getElementById('isoPresetSlotBtn');
    if (slotBtn) {
      slotBtn.onclick = () => {
        activePresetSlot = (activePresetSlot + 1) % 3;
        slotBtn.textContent = 'Mẫu ' + (activePresetSlot + 1);
      };
    }
    document.getElementById('isoSavePreset').onclick = () => {
      const presets = loadPresets();
      presets[activePresetSlot] = JSON.parse(JSON.stringify(isoData.items));
      savePresets(presets);
      showIsoToast(`Đã lưu bố cục hiện tại vào Mẫu ${activePresetSlot + 1}!`);
    };
    document.getElementById('isoLoadPreset').onclick = () => {
      const presets = loadPresets();
      const saved = presets[activePresetSlot];
      if (!saved || !saved.length) {
        showIsoToast(`Mẫu ${activePresetSlot + 1} chưa có bố cục nào được lưu.`);
        return;
      }
      const tier = getRoomTier();
      const counts = {};
      const validItems = [];
      for (const it of saved) {
        const def = byFurnId(it.type);
        if (!def) continue;
        const owned = isoData.inventory[it.type] || 0;
        const used = counts[it.type] || 0;
        if (used >= owned) continue;
        const { w, h } = itemDims(it);
        if (it.gx < 0 || it.gy < 0 || it.gx + w > tier.cols || it.gy + h > tier.rows) continue;
        let collides = false;
        for (const other of validItems) {
          const oDef = byFurnId(other.type);
          if (!oDef || oDef.layer !== def.layer) continue;
          const od = itemDims(other);
          if (!(it.gx + w <= other.gx || other.gx + od.w <= it.gx || it.gy + h <= other.gy || other.gy + od.h <= it.gy)) {
            collides = true;
            break;
          }
        }
        if (collides) continue;
        counts[it.type] = used + 1;
        validItems.push({ ...it });
      }
      if (!validItems.length) {
        showIsoToast(`Bố cục Mẫu ${activePresetSlot + 1} không khớp kích thước phòng hiện tại.`);
        return;
      }
      isoData.items = validItems;
      selectedItem = null;
      checkPathHealth();
      saveIsoData();
      updateBuildUI();
      showIsoToast(`Đã tải bố cục Mẫu ${activePresetSlot + 1}!`);
    };
    document.getElementById('isoResetLayout').onclick = () => {
      isoData.items = defaultLayout();
      selectedItem = null;
      checkPathHealth();
      saveIsoData();
      updateBuildUI();
      showIsoToast('Đã đặt lại bố cục mặc định.');
    };
    document.getElementById('isoCatTabs').querySelectorAll('button').forEach(b => {
      b.onclick = () => {
        activeCat = b.dataset.cat;
        document.getElementById('isoCatTabs').querySelectorAll('button').forEach(x => x.classList.toggle('active', x === b));
        updateBuildUI();
      };
    });

    // Pointer / Touch Events for Pan, Zoom & Dragging Furniture
    function getLocalXY(e) {
      const r = canvas.getBoundingClientRect();
      return { x: e.clientX - r.left, y: e.clientY - r.top };
    }

    canvas.addEventListener('pointerdown', e => {
      if (e.pointerType === 'touch' && !e.isPrimary) return;
      const p = getLocalXY(e);
      const { gx, gy } = screenToGrid(p.x, p.y);
      if (buildMode && !previewClean) {
        if (selectedItem) {
          const { w, h } = itemDims(selectedItem);
          if (gx >= selectedItem.gx && gx < selectedItem.gx + w && gy >= selectedItem.gy && gy < selectedItem.gy + h) {
            grabOff = { x: gx - selectedItem.gx, y: gy - selectedItem.gy };
            draggingItem = true;
            canvas.setPointerCapture(e.pointerId);
            return;
          }
        }
        const hit = hitFurniture(gx, gy);
        if (hit) {
          commitExistingIfValid();
          selectedItem = { ...hit, isNew: false };
          grabOff = { x: gx - hit.gx, y: gy - hit.gy };
          draggingItem = true;
          canvas.setPointerCapture(e.pointerId);
          updateBuildUI();
          return;
        }
        if (selectedItem) {
          // Tap any empty tile to move selected item straight there!
          const tier = getRoomTier();
          const { w, h } = itemDims(selectedItem);
          if (gx >= 0 && gy >= 0 && gx < tier.cols && gy < tier.rows) {
            selectedItem.gx = Math.max(0, Math.min(tier.cols - w, gx));
            selectedItem.gy = Math.max(0, Math.min(tier.rows - h, gy));
            return;
          }
        }
      }
      draggingCam = true;
      dragStart = { x: e.clientX, y: e.clientY, camX: cam.x, camY: cam.y };
      canvas.setPointerCapture(e.pointerId);
    });

    canvas.addEventListener('pointermove', e => {
      if (e.pointerType === 'touch' && !e.isPrimary) return;
      if (draggingItem && selectedItem) {
        const p = getLocalXY(e);
        const { gx, gy } = screenToGrid(p.x, p.y);
        const tier = getRoomTier();
        const { w, h } = itemDims(selectedItem);
        selectedItem.gx = Math.max(0, Math.min(tier.cols - w, gx - grabOff.x));
        selectedItem.gy = Math.max(0, Math.min(tier.rows - h, gy - grabOff.y));
        return;
      }
      if (draggingCam) {
        cam.x = dragStart.camX + (e.clientX - dragStart.x);
        cam.y = dragStart.camY + (e.clientY - dragStart.y);
      }
    });

    const endDrag = e => {
      const wasCam = draggingCam;
      draggingCam = false;
      draggingItem = false;
      if (wasCam && !buildMode && e && e.type === 'pointerup') {
        const moved = Math.hypot(e.clientX - dragStart.x, e.clientY - dragStart.y);
        if (moved < 8) {
          const p = getLocalXY(e);
          const { gx, gy } = screenToGrid(p.x, p.y);
          const hit = hitFurniture(gx, gy);
          if (hit && isDisplayFixture(hit) && window.GameEconomy && typeof window.GameEconomy.openRack === 'function') {
            window.GameEconomy.openRack(hit.uid);
          }
        }
      }
    };
    canvas.addEventListener('pointerup', endDrag);
    canvas.addEventListener('pointercancel', endDrag);
    canvas.addEventListener('pointermove', e => {
      if (buildMode || draggingCam || draggingItem) return;
      const p = getLocalXY(e);
      const { gx, gy } = screenToGrid(p.x, p.y);
      const hit = hitFurniture(gx, gy);
      canvas.style.cursor = (hit && (byFurnId(hit.type)?.bonus?.slots > 0)) ? 'pointer' : 'grab';
    });

    // PC Mouse Wheel Zoom
    canvas.addEventListener('wheel', e => {
      e.preventDefault();
      const factor = e.deltaY < 0 ? 1.1 : 0.91;
      cam.zoom = Math.max(0.5, Math.min(1.85, cam.zoom * factor));
    }, { passive: false });

    // Mobile Pinch-to-Zoom
    canvas.addEventListener('touchstart', e => {
      if (e.touches.length === 2) {
        e.preventDefault();
        draggingCam = false; draggingItem = false;
        pinchDist = Math.hypot(e.touches[0].clientX - e.touches[1].clientX, e.touches[0].clientY - e.touches[1].clientY);
        pinchZoom = cam.zoom;
      }
    }, { passive: false });
    canvas.addEventListener('touchmove', e => {
      if (e.touches.length === 2 && pinchDist > 0) {
        e.preventDefault();
        const d = Math.hypot(e.touches[0].clientX - e.touches[1].clientX, e.touches[0].clientY - e.touches[1].clientY);
        cam.zoom = Math.max(0.5, Math.min(1.85, pinchZoom * (d / pinchDist)));
      }
    }, { passive: false });
    const resetPinch = e => { if (!e.touches || e.touches.length < 2) pinchDist = 0; };
    canvas.addEventListener('touchend', resetPinch, { passive: true });
    canvas.addEventListener('touchcancel', resetPinch, { passive: true });

    // Watch shopLevel changes so upgrading rent auto-expands the isometric room smoothly
    const lvlEl = document.getElementById('shopLevel');
    if (lvlEl) {
      new MutationObserver(() => { fitCameraToRoom(); checkPathHealth(); updateBuildUI(); }).observe(lvlEl, { childList: true, characterData: true, subtree: true });
    }

    // Add "Trang trí" Build Mode button directly into the left/bottom nav!
    const nav = document.querySelector('main > .nav');
    if (nav && !document.getElementById('isoBuildToggleBtn')) {
      const b = document.createElement('button');
      b.type = 'button';
      b.id = 'isoBuildToggleBtn';
      b.innerHTML = `<span class="nav-ico"><img class="ui-ico ui-ico-nav" src="Assets/iso/furn_sofa.webp${V}" alt="" draggable="false"></span><span class="nav-full">Trang trí</span><span class="nav-short">Xây</span>`;
      b.onclick = () => {
        const shopBtn = document.querySelector('.nav button[data-tab="shop"]');
        const shopSec = document.getElementById('shop');
        if (shopSec && shopSec.hidden && shopBtn) shopBtn.click();
        setBuildMode(!buildMode);
      };
      // Insert right after "Bán hàng"
      const first = nav.querySelector('button[data-tab="shop"]');
      if (first && first.nextSibling) nav.insertBefore(b, first.nextSibling);
      else nav.appendChild(b);

      // Exit build mode when switching to any other tab
      nav.querySelectorAll('button[data-tab]').forEach(tb => {
        tb.addEventListener('click', () => { if (buildMode) setBuildMode(false); });
      });
    }

    window.addEventListener('resize', fitCameraToRoom);
    checkPathHealth();
    fitCameraToRoom();
    updateBuildUI();
    requestAnimationFrame(render);
  }

  function computeIsoBonus() {
    let budget = 0, patience = 0, closeRate = 0, slots = 0, visitorsRaw = 0, haggleMod = 0, styleMod = 0;
    const tierNow = getRoomTier();
    for (const it of isoData.items) {
      const d = byFurnId(it.type);
      if (!d || !d.bonus) continue;
      budget += d.bonus.budget || 0;
      patience += d.bonus.patience || 0;
      closeRate += d.bonus.closeRate || 0;
      slots += d.bonus.slots || 0;
      visitorsRaw += d.bonus.visitors || 0;
      haggleMod += d.bonus.haggleMod || 0;
      styleMod += d.bonus.styleMod || 0;
      if (d.rackCap > 0) {
        const map = (isoData.racks && isoData.racks[it.uid]) || {};
        const used = Object.values(map).reduce((a, b) => a + (b || 0), 0);
        if (used > 0) {
          const z = getRackZone(it, tierNow);
          budget += z.budget || 0;
          closeRate += z.closeRate || 0;
        }
      }
    }
    const visitors = Math.max(0, Math.min(4, Math.floor(visitorsRaw) - (pathBlocked ? 1 : 0)));
    return {
      budget: Math.min(0.45, Math.round(budget * 100) / 100),
      patience: Math.min(0.45, Math.round(patience * 100) / 100),
      closeRate: Math.min(0.20, Math.round(closeRate * 100) / 100),
      visitors,
      slots,
      haggleMod: Math.max(-0.16, Math.min(0.10, Math.round(haggleMod * 100) / 100)),
      styleMod: Math.max(-0.10, Math.min(0.20, Math.round(styleMod * 100) / 100)),
      count: isoData.items.length,
      used: usedTiles(),
      max: getRoomTier().cols * getRoomTier().rows
    };
  }

  function resetAll() {
    try {
      localStorage.removeItem(STORAGE_KEY);
      localStorage.removeItem(PRESET_KEY);
    } catch {}
    isoData = {
      items: defaultLayout(),
      inventory: { counter: 1, rack: 2, mirror: 1, plant: 1, rug: 1, sofa: 0, table: 0, shelf: 0 },
      racks: {},
      autoRestock: true,
      seasonPresets: {}
    };
    selectedItem = null;
    if (buildMode) setBuildMode(false);
    checkPathHealth();
    ensureRackStorage(true);
    fitCameraToRoom();
    updateBuildUI();
  }

  function exportData() {
    return {
      layout: JSON.parse(JSON.stringify(isoData)),
      presets: loadPresets()
    };
  }

  function importData(data) {
    if (!data || typeof data !== 'object') return;
    if (data.layout && Array.isArray(data.layout.items)) {
      isoData = {
        items: data.layout.items.filter(x => byFurnId(x.type)),
        inventory: data.layout.inventory && typeof data.layout.inventory === 'object' ? data.layout.inventory : { counter: 1, rack: 2, mirror: 1, plant: 1, rug: 1, sofa: 0, table: 0, shelf: 0 },
        racks: data.layout.racks && typeof data.layout.racks === 'object' ? data.layout.racks : {},
        autoRestock: typeof data.layout.autoRestock === 'boolean' ? data.layout.autoRestock : true,
        seasonPresets: data.layout.seasonPresets && typeof data.layout.seasonPresets === 'object' ? data.layout.seasonPresets : {}
      };
      saveIsoData();
    }
    if (Array.isArray(data.presets)) {
      savePresets(data.presets);
    }
    selectedItem = null;
    checkPathHealth();
    ensureRackStorage(true);
    fitCameraToRoom();
    updateBuildUI();
  }

  function handleEscape() {
    if (!buildMode) return false;
    if (selectedItem) {
      commitExistingIfValid();
      selectedItem = null;
      updateBuildUI();
      return true;
    }
    setBuildMode(false);
    return true;
  }

  window.IsoShop = {
    getRoomTier,
    toggleBuildMode: setBuildMode,
    isBuildMode: () => buildMode,
    handleEscape,
    getBonus: computeIsoBonus,
    resetAll,
    exportData,
    importData,
    getPlacedRacks,
    getTotalRackCap,
    getTotalAssignedForItem,
    setRackItemQty,
    autoFillRack,
    getAutoRestock: () => !!isoData.autoRestock,
    setAutoRestock,
    hasSeasonPreset: s => !!(isoData.seasonPresets && isoData.seasonPresets[s]),
    saveSeasonPreset,
    loadSeasonPreset,
    onItemSold,
    onNewDay,
    ensureRackStorage,
    addItemToAnyRack,
    removeItemFromAllRacks,
    hasCounterCustomer,
    releaseCounterCustomer
  };

  function bootIso() {
    mount();
    ensureRackStorage(true);
    if (window.GameEconomy && typeof window.GameEconomy.refreshShop === 'function') {
      window.GameEconomy.refreshShop();
    }
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', bootIso);
  else bootIso();
})();
