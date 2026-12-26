// An Nhiên Boutique v4.6.6 — Livestream Phối Đồ, Phòng Quay Riêng & Đơn Hàng Online
(() => {
  'use strict';

  const MAX_SESSIONS_PER_DAY = 1;
  const BASE_ENERGY_COST = 15;
  const BASE_SESSION_SECONDS = 75;
  const BASE_MAX_SUBMITS = 6;
  const MAX_REP_PER_SESSION = 5;
  const PLATFORM_FEE = 0.12;
  const SELL_LAYERS = new Set(['top', 'bottom', 'dress', 'outer', 'shoes', 'bag', 'accessory', 'earring', 'headwear']);

  const RANKS = [
    { id: 0, name: 'Tân binh Live', min: 0, maxBurst: 1, baseSubmits: 4, baseViewers: 32, unlockNote: 'Mở khóa phòng quay cơ bản (4 lượt chốt/phiên)' },
    { id: 1, name: 'Kênh Tiềm năng', min: 300, maxBurst: 2, baseSubmits: 5, baseViewers: 75, unlockNote: 'Mở 5 lượt chốt/phiên, Sảnh Đêm Paris & Bộ Softbox 3 Điểm' },
    { id: 2, name: 'Hot Boutique', min: 800, maxBurst: 2, baseSubmits: 6, baseViewers: 180, unlockNote: 'Mở 6 lượt chốt/phiên, Sàn Diễn Hoàng Kim & Người mẫu thuê' },
    { id: 3, name: 'Triệu View', min: 2000, maxBurst: 3, baseSubmits: 6, baseViewers: 420, unlockNote: 'Mở trần nổ tối đa 3 đơn nguyên bộ mỗi lượt' },
    { id: 4, name: 'Biểu tượng Thời trang', min: 5000, maxBurst: 3, baseSubmits: 6, baseViewers: 900, unlockNote: 'Kênh biểu tượng với lượng mắt xem tự nhiên cao nhất' }
  ];

  const STUDIO_GEAR = {
    backdrop: [
      { id: 'bg_basic', name: 'Nền kem cơ bản', price: 0, reqRank: 0, cls: '', viewerMult: 1.0, followMult: 1.0, desc: 'Phông vải kem sáng tiêu chuẩn của tiệm.' },
      { id: 'bg_sunlit', name: 'Góc Studio Ánh Nắng', price: 1200, reqRank: 0, cls: 'bg-sunlit', viewerMult: 1.15, followMult: 1.05, desc: 'Phông nắng ấm sang trọng, tăng +15% mắt xem khởi điểm.' },
      { id: 'bg_paris', name: 'Sảnh Đêm Paris', price: 2800, reqRank: 1, cls: 'bg-paris', viewerMult: 1.30, followMult: 1.12, desc: 'Phông tối tôn ánh sáng đầm tiệc, +30% mắt xem và +12% theo dõi.' },
      { id: 'bg_runway', name: 'Sàn Diễn Hoàng Kim', price: 5500, reqRank: 2, cls: 'bg-runway', viewerMult: 1.50, followMult: 1.22, desc: 'Phông sàn diễn chuyên nghiệp, +50% mắt xem và +22% theo dõi.' }
    ],
    lighting: [
      { id: 'light_basic', name: 'Đèn bàn tự nhiên', price: 0, reqRank: 0, cls: '', extraSec: 0, missPenalty: 3, desc: 'Thời lượng tiêu chuẩn 75 giây/phiên.' },
      { id: 'light_ring', name: 'Đèn Ring Light Studio', price: 1500, reqRank: 0, cls: 'light-ring', extraSec: 10, missPenalty: 2, desc: 'Ánh sáng đều tôn chất vải, +10 giây mỗi phiên (85 giây).' },
      { id: 'light_softbox', name: 'Bộ Softbox 3 Điểm', price: 3500, reqRank: 1, cls: 'light-softbox', extraSec: 15, missPenalty: 1, desc: 'Ánh sáng tạp chí, +15 giây mỗi phiên (90 giây) và giảm phạt phối sai.' }
    ],
    crew: [
      { id: 'crew_solo', name: 'Tự quay một mình', price: 0, reqRank: 0, energyCost: 15, extraSubmits: 0, keepViewersOnSkip: false, followMult: 1.0, desc: 'Tốn 15 thể lực/phiên, số lượt chốt theo hạng kênh (4–6 lượt).' },
      { id: 'crew_assist', name: 'Trợ lý chốt đơn', price: 2200, reqRank: 0, energyCost: 10, extraSubmits: 0, keepViewersOnSkip: true, followMult: 1.05, desc: 'Giảm còn 10 thể lực/phiên và không tụt mắt xem khi đổi khách.' },
      { id: 'crew_model', name: 'Người mẫu thuê chuyên nghiệp', price: 4800, reqRank: 2, energyCost: 8, extraSubmits: 1, keepViewersOnSkip: true, followMult: 1.15, desc: 'Chỉ tốn 8 thể lực, cộng thêm +1 lượt chốt/phiên (tối đa 7 lượt) và +15% theo dõi.' }
    ]
  };

  const THEMES = [
    {
      id: 'office',
      title: 'Phối đồ đi làm thanh lịch',
      desc: 'Khách công sở chuộng phong cách Thanh lịch, Tối giản, dễ phối áo sơ mi, quần âu và blazer.',
      focusStyles: ['Thanh lịch', 'Tối giản', 'Cơ bản'],
      bonusLabel: 'Giảm phí sàn còn 6%'
    },
    {
      id: 'party',
      title: 'Tiệc cuối tuần & Dạ hội',
      desc: 'Khách tìm Đầm, Đồ bộ nổi bật phong cách Sang trọng hoặc Nữ tính, giá trị đơn cao hơn.',
      focusStyles: ['Sang trọng', 'Nữ tính'],
      bonusLabel: 'Giảm phí sàn còn 5%'
    },
    {
      id: 'street',
      title: 'Dạo phố & Hẹn hò chuẩn mùa',
      desc: 'Khách trẻ săn đồ Đường phố, Cơ bản và các mẫu hợp mùa hiện tại, tăng tương tác nhanh.',
      focusStyles: ['Đường phố', 'Cơ bản', 'Nữ tính'],
      bonusLabel: '+30% người theo dõi'
    }
  ];

  const VIEWER_NAMES = [
    'Minh Thư', 'Bảo Ngọc', 'Khánh Linh', 'Thu Hà', 'Phương Anh',
    'Gia Hân', 'Quỳnh Chi', 'Thanh Trúc', 'Tường Vy', 'Ngọc Diệp',
    'Yến Nhi', 'Hải Yến', 'Thảo My', 'Lan Anh', 'Nhật Hạ', 'Tú Anh'
  ];

  const AMBIENT_COMMENTS = [
    'Chất vải nhìn lên form đẹp quá shop ơi!',
    'Shop phối thêm một bộ đi cà phê cuối tuần đi ạ.',
    'Hôm trước mua đầm bên An Nhiên mặc ai cũng khen.',
    'Ánh sáng hôm nay đẹp quá, nhìn rõ từng đường may luôn.',
    'Có freeship nội thành không shop ơi?',
    'Giữ cho em size M mẫu vừa rồi nha!',
    'Tiệm phối màu tinh tế thật sự.',
    'Đang chờ lên thêm mẫu mới để chốt một lượt luôn.'
  ];

  const ORDER_REACTIONS_FULL = [
    'Đẹp xuất sắc, chốt nguyên bộ nha shop!',
    'Đúng gu em tìm bấy lâu nay, vừa đặt cả set xong!',
    'Lên dáng sang quá, em chốt nguyên bộ diện cuối tuần!',
    'Phối chuẩn bài luôn shop ơi, chốt trọn bộ liền tay!'
  ];

  const ORDER_REACTIONS_PARTIAL = [
    'Tiếc quá thiếu món hết kho, em chốt lẻ những món còn nhé!',
    'Shop cho em mua lẻ mấy món còn hàng trong set này ạ!',
    'Không đủ nguyên bộ nhưng vẫn mê quá, em đặt lẻ trước nha!'
  ];

  const CATS = [
    { id: 'all', label: 'Tất cả' },
    { id: 'top', label: 'Áo' },
    { id: 'bottom', label: 'Quần / Váy' },
    { id: 'dress', label: 'Đầm / Bộ' },
    { id: 'outer', label: 'Khoác' },
    { id: 'shoes', label: 'Giày' },
    { id: 'bag', label: 'Túi' },
    { id: 'accessory', label: 'Phụ kiện' }
  ];

  let overlayEl = null;
  let mode = 'lobby'; // 'lobby' | 'live' | 'summary'
  let lobbyTab = 'broadcast'; // 'broadcast' | 'studio'
  let selectedTheme = THEMES[0];
  let liveTimer = null;
  let chatTimer = null;
  let burstTimer = null;
  let sessionDuration = BASE_SESSION_SECONDS;
  let maxSubmits = BASE_MAX_SUBMITS;
  let timeLeft = BASE_SESSION_SECONDS;
  let viewers = 35;
  let peakViewers = 35;
  let combo = 0;
  let sessionBestCombo = 0;
  let sessionSubmits = 0;
  let sessionFullSets = 0;
  let sessionSingleOrders = 0;
  let sessionRevenue = 0;
  let sessionFeePaid = 0;
  let sessionFollowers = 0;
  let sessionRep = 0;
  let activeCat = 'all';
  let liveOutfit = null;
  let pinnedReq = null;
  let chatLog = [];

  function bridge() {
    return window.LivestreamBridge || null;
  }

  function getLsState() {
    const b = bridge();
    if (!b) return null;
    const s = b.getState();
    if (!s.livestream || typeof s.livestream !== 'object') {
      s.livestream = {
        followers: 120,
        totalSessions: 0,
        totalOrders: 0,
        totalRevenue: 0,
        bestCombo: 0,
        lastDay: s.day || 1,
        sessionsToday: 0
      };
    }
    const ls = s.livestream;
    ls.followers = Number.isFinite(ls.followers) ? Math.max(0, Math.floor(ls.followers)) : 120;
    ls.totalSessions = Number.isFinite(ls.totalSessions) ? Math.max(0, Math.floor(ls.totalSessions)) : 0;
    ls.totalOrders = Number.isFinite(ls.totalOrders) ? Math.max(0, Math.floor(ls.totalOrders)) : 0;
    ls.totalRevenue = Number.isFinite(ls.totalRevenue) ? Math.max(0, Math.round(ls.totalRevenue)) : 0;
    ls.bestCombo = Number.isFinite(ls.bestCombo) ? Math.max(0, Math.floor(ls.bestCombo)) : 0;
    ls.sessionsToday = Number.isFinite(ls.sessionsToday) ? Math.max(0, Math.floor(ls.sessionsToday)) : 0;
    if (ls.lastDay !== s.day) {
      ls.lastDay = s.day;
      ls.sessionsToday = 0;
    }
    if (!Array.isArray(ls.gearOwned)) ls.gearOwned = ['bg_basic', 'light_basic', 'crew_solo'];
    for (const def of ['bg_basic', 'light_basic', 'crew_solo']) {
      if (!ls.gearOwned.includes(def)) ls.gearOwned.push(def);
    }
    if (!ls.gear || typeof ls.gear !== 'object') {
      ls.gear = { backdrop: 'bg_basic', lighting: 'light_basic', crew: 'crew_solo' };
    }
    if (!STUDIO_GEAR.backdrop.some(x => x.id === ls.gear.backdrop) || !ls.gearOwned.includes(ls.gear.backdrop)) ls.gear.backdrop = 'bg_basic';
    if (!STUDIO_GEAR.lighting.some(x => x.id === ls.gear.lighting) || !ls.gearOwned.includes(ls.gear.lighting)) ls.gear.lighting = 'light_basic';
    if (!STUDIO_GEAR.crew.some(x => x.id === ls.gear.crew) || !ls.gearOwned.includes(ls.gear.crew)) ls.gear.crew = 'crew_solo';
    return ls;
  }

  function getEquippedGear() {
    const ls = getLsState();
    const bg = STUDIO_GEAR.backdrop.find(x => x.id === ls.gear.backdrop) || STUDIO_GEAR.backdrop[0];
    const light = STUDIO_GEAR.lighting.find(x => x.id === ls.gear.lighting) || STUDIO_GEAR.lighting[0];
    const crew = STUDIO_GEAR.crew.find(x => x.id === ls.gear.crew) || STUDIO_GEAR.crew[0];
    return { bg, light, crew };
  }

  function getEnergy() {
    const s = bridge().getState();
    return s && s.life && Number.isFinite(s.life.energy) ? s.life.energy : 100;
  }

  function getRank(followers) {
    let cur = RANKS[0];
    let next = RANKS[1] || null;
    for (let i = 0; i < RANKS.length; i++) {
      if (followers >= RANKS[i].min) {
        cur = RANKS[i];
        next = RANKS[i + 1] || null;
      }
    }
    return { cur, next };
  }

  function getInStockSellables() {
    const b = bridge();
    const s = b.getState();
    return b.getItems().filter(p => SELL_LAYERS.has(p.layer) && (s.stock[p.id] || 0) > 0);
  }

  function getPrice(p) {
    const s = bridge().getState();
    return Number.isFinite(s.prices[p.id]) ? s.prices[p.id] : p.price;
  }

  function wearingSellables(outfit) {
    const b = bridge();
    const items = b.getItems();
    const ids = window.Fitting.wearing(outfit);
    return ids
      .map(id => items.find(p => p.id === id))
      .filter(p => p && SELL_LAYERS.has(p.layer));
  }

  function pick(arr) {
    return arr[Math.floor(Math.random() * arr.length)];
  }

  function generateRequest() {
    const b = bridge();
    const inStock = getInStockSellables();
    const season = b.getSeason();
    const viewer = pick(VIEWER_NAMES);

    const stockStyles = [...new Set(inStock.map(p => p.style).filter(Boolean))];
    const themeMatches = selectedTheme.focusStyles.filter(st => stockStyles.includes(st));
    const targetStyle = themeMatches.length ? pick(themeMatches) : (stockStyles.length ? pick(stockStyles) : 'Thanh lịch');

    const hasDress = inStock.some(p => p.layer === 'dress');
    const hasTopBottom = inStock.some(p => p.layer === 'top') && inStock.some(p => p.layer === 'bottom');
    const hasOuter = inStock.some(p => p.layer === 'outer');
    const hasAccOrBag = inStock.some(p => p.layer === 'bag' || p.layer === 'accessory' || p.layer === 'earring' || p.layer === 'headwear');
    const hasSeason = inStock.some(p => p.season === season);

    const formPool = [];
    if (hasDress) formPool.push({ kind: 'dress', label: 'Mặc Đầm hoặc Đồ bộ' });
    if (hasTopBottom) formPool.push({ kind: 'separates', label: 'Phối Áo + Quần/Váy' });
    if (hasOuter) formPool.push({ kind: 'outer', label: 'Có thêm Áo khoác' });
    if (hasAccOrBag) formPool.push({ kind: 'acc', label: 'Kèm Túi hoặc Phụ kiện' });
    if (hasSeason) formPool.push({ kind: 'season', label: 'Có đồ hợp mùa ' + season });
    const formReq = formPool.length ? pick(formPool) : { kind: 'any', label: 'Tối thiểu 2 món đồ' };

    const styled = inStock.filter(p => p.style === targetStyle);
    const avgPrice = styled.length
      ? styled.reduce((acc, p) => acc + getPrice(p), 0) / styled.length
      : 650;
    const isHighEnd = selectedTheme.id === 'party' && avgPrice >= 600 && Math.random() < 0.45;
    const budgetVal = isHighEnd
      ? Math.max(900, Math.round((avgPrice * 1.2) / 100) * 100)
      : Math.max(1100, Math.round((avgPrice * 2.1 + 300) / 100) * 100);

    const budgetReq = isHighEnd
      ? { kind: 'min', val: budgetVal, label: 'Set cao cấp từ ' + b.fmt(budgetVal) }
      : { kind: 'max', val: budgetVal, label: 'Tổng giá dưới ' + b.fmt(budgetVal) };

    const quoteTemplates = [
      `Shop ơi phối giúp em 1 set phong cách ${targetStyle}, ${formReq.label.toLowerCase()}, ${budgetReq.label.toLowerCase()} nhé!`,
      `Em đang cần đồ ${targetStyle} (${formReq.label.toLowerCase()}), tầm ${budgetReq.label.toLowerCase()} để chốt ngay ạ.`,
      `Lên giúp mình một bộ ${targetStyle} thật cuốn, yêu cầu ${formReq.label.toLowerCase()} và ${budgetReq.label.toLowerCase()}!`
    ];

    return {
      viewer,
      style: targetStyle,
      formReq,
      budgetReq,
      season,
      quote: pick(quoteTemplates)
    };
  }

  function evaluateOutfit(outfit, req) {
    const s = bridge().getState();
    const worn = wearingSellables(outfit);
    const total = worn.reduce((sum, p) => sum + getPrice(p), 0);
    const inStockWorn = worn.filter(p => (s.stock[p.id] || 0) > 0);
    const missingWorn = worn.filter(p => (s.stock[p.id] || 0) <= 0);
    const isFullSetAvailable = worn.length > 0 && missingWorn.length === 0;

    const styleOk = worn.some(p => p.style === req.style);

    let formOk = false;
    const k = req.formReq.kind;
    if (k === 'dress') formOk = worn.some(p => p.layer === 'dress');
    else if (k === 'separates') formOk = worn.some(p => p.layer === 'top') && worn.some(p => p.layer === 'bottom');
    else if (k === 'outer') formOk = worn.some(p => p.layer === 'outer');
    else if (k === 'acc') formOk = worn.some(p => p.layer === 'bag' || p.layer === 'accessory' || p.layer === 'earring' || p.layer === 'headwear');
    else if (k === 'season') formOk = worn.some(p => p.season === req.season);
    else formOk = worn.length >= 2;

    const budgetOk = worn.length > 0 && (
      req.budgetReq.kind === 'max' ? total <= req.budgetReq.val : total >= req.budgetReq.val
    );

    const passed = (styleOk ? 1 : 0) + (formOk ? 1 : 0) + (budgetOk ? 1 : 0);
    return { worn, inStockWorn, missingWorn, isFullSetAvailable, total, styleOk, formOk, budgetOk, passed };
  }

  function pushChat(author, text, isOrder = false) {
    chatLog.push({ author, text, isOrder });
    if (chatLog.length > 5) chatLog.shift();
    const feed = overlayEl && overlayEl.querySelector('#liveChatFeed');
    if (feed) {
      feed.innerHTML = chatLog.map(m =>
        `<div class="live-chat-msg${m.isOrder ? ' order-msg' : ''}"><b>${m.author}:</b>${m.text}</div>`
      ).join('');
    }
  }

  function showBurst(text) {
    const el = overlayEl && overlayEl.querySelector('#liveBurstSlot');
    if (el) {
      el.innerHTML = `<div class="live-burst">${text}</div>`;
      clearTimeout(burstTimer);
      burstTimer = setTimeout(() => {
        if (el) el.innerHTML = '';
      }, 2100);
    }
  }

  function ensureOverlay() {
    if (overlayEl) return overlayEl;
    overlayEl = document.createElement('div');
    overlayEl.id = 'liveOverlay';
    overlayEl.className = 'live-overlay';
    overlayEl.hidden = true;
    overlayEl.addEventListener('click', (e) => {
      if (e.target === overlayEl && mode !== 'live') closeModal();
    });
    document.body.appendChild(overlayEl);
    return overlayEl;
  }

  function stopTimers() {
    clearInterval(liveTimer);
    clearInterval(chatTimer);
    clearTimeout(burstTimer);
    liveTimer = null;
    chatTimer = null;
  }

  function closeModal() {
    if (mode === 'live') {
      endLiveSession();
      return;
    }
    stopTimers();
    if (overlayEl) overlayEl.hidden = true;
    if (window.IsoShopWake) window.IsoShopWake();
    updateOpenBtn();
  }

  function updateOpenBtn() {
    const btn = document.getElementById('openLiveBtn');
    const ls = getLsState();
    if (!btn || !ls) return;
    const { crew } = getEquippedGear();
    const rem = Math.max(0, MAX_SESSIONS_PER_DAY - ls.sessionsToday);
    btn.classList.toggle('live-done', rem === 0);
    btn.title = rem > 0
      ? `Livestream phối đồ (${rem}/${MAX_SESSIONS_PER_DAY} phiên hôm nay, tốn ${crew.energyCost} thể lực)`
      : 'Đã phát sóng xong hôm nay (mở lại vào ngày mới)';
  }

  function renderStudioGearHtml() {
    const b = bridge();
    const s = b.getState();
    const ls = getLsState();
    const { cur } = getRank(ls.followers);

    const sections = [
      { key: 'backdrop', title: 'Phông nền phòng quay', items: STUDIO_GEAR.backdrop },
      { key: 'lighting', title: 'Thiết bị ánh sáng', items: STUDIO_GEAR.lighting },
      { key: 'crew', title: 'Đội ngũ & Người mẫu hỗ trợ', items: STUDIO_GEAR.crew }
    ];

    return sections.map(sec => `
      <div class="live-gear-section">
        <h3>${sec.title}</h3>
        <div class="live-gear-grid">
          ${sec.items.map(g => {
            const owned = ls.gearOwned.includes(g.id);
            const equipped = ls.gear[sec.key] === g.id;
            const rankLocked = cur.id < g.reqRank;
            const reqName = RANKS[g.reqRank] ? RANKS[g.reqRank].name : '';
            const canAfford = (s.cash || 0) >= g.price;
            let actionBtn = '';
            if (equipped) {
              actionBtn = `<button type="button" class="live-btn-soft" disabled>Đang sử dụng</button>`;
            } else if (owned) {
              actionBtn = `<button type="button" class="live-btn-primary" data-gear-equip="${sec.key}:${g.id}">Lắp đặt</button>`;
            } else if (rankLocked) {
              actionBtn = `<button type="button" class="live-btn-soft" disabled>Cần hạng ${reqName}</button>`;
            } else {
              actionBtn = `<button type="button" class="live-btn-primary" data-gear-buy="${sec.key}:${g.id}" ${canAfford ? '' : 'disabled'}>Mua · ${b.fmt(g.price)}</button>`;
            }
            return `
              <div class="live-gear-card${equipped ? ' equipped' : ''}">
                <div>
                  <b>${g.name}</b>
                  <p>${g.desc}</p>
                  ${rankLocked ? `<div class="live-gear-req">Mở khóa ở hạng ${reqName}</div>` : ''}
                </div>
                <div class="live-gear-foot">
                  <span class="live-note">${g.price === 0 ? 'Mặc định' : (owned ? 'Đã sở hữu' : b.fmt(g.price))}</span>
                  ${actionBtn}
                </div>
              </div>
            `;
          }).join('')}
        </div>
      </div>
    `).join('');
  }

  function renderLobby() {
    const b = bridge();
    const ls = getLsState();
    const { bg, light, crew } = getEquippedGear();
    const energy = getEnergy();
    const { cur, next } = getRank(ls.followers);
    const inStock = getInStockSellables();
    const rem = Math.max(0, MAX_SESSIONS_PER_DAY - ls.sessionsToday);
    const dur = BASE_SESSION_SECONDS + light.extraSec;
    const subCap = (cur.baseSubmits || BASE_MAX_SUBMITS) + crew.extraSubmits;
    const pct = next
      ? Math.min(100, Math.round(((ls.followers - cur.min) / (next.min - cur.min)) * 100))
      : 100;

    let disabledReason = '';
    if (rem <= 0) disabledReason = 'Đã phát sóng xong hôm nay (mở lại vào ngày mới).';
    else if (energy < crew.energyCost) disabledReason = `Cần ít nhất ${crew.energyCost} thể lực để lên sóng (hiện có ${energy}).`;
    else if (inStock.length < 3) disabledReason = 'Kho hàng cần ít nhất 3 món đang có tồn kho để bắt đầu livestream.';

    const bodyHtml = lobbyTab === 'studio'
      ? renderStudioGearHtml()
      : `
        <div class="live-lobby">
          <div class="live-channel-card">
            <span class="live-channel-rank">${cur.name}</span>
            <h3 class="live-channel-name">Kênh An Nhiên Live</h3>
            <div class="live-stat-grid">
              <div class="live-stat-box"><small>Người theo dõi</small><b>${ls.followers.toLocaleString('vi-VN')}</b></div>
              <div class="live-stat-box"><small>Tổng đơn online</small><b>${ls.totalOrders.toLocaleString('vi-VN')}</b></div>
              <div class="live-stat-box"><small>Doanh thu ròng</small><b>${b.fmt(ls.totalRevenue)}</b></div>
              <div class="live-stat-box"><small>Combo kỷ lục</small><b>x${ls.bestCombo}</b></div>
            </div>
            <div class="live-rank-bar"><span style="width:${pct}%"></span></div>
            <div class="live-rank-hint">${next ? `Cần thêm ${(next.min - ls.followers).toLocaleString('vi-VN')} theo dõi lên hạng ${next.name}: ${next.unlockNote}.` : 'Đã đạt cấp kênh cao nhất!'}</div>
            <div class="live-gear-mini">
              <div><b>Phông:</b> ${bg.name}</div>
              <div><b>Đèn:</b> ${light.name} (${dur} giây)</div>
              <div><b>Hỗ trợ:</b> ${crew.name} (-${crew.energyCost} thể lực)</div>
            </div>
          </div>
          <div class="live-themes-wrap">
            <h3>Chọn chủ đề phiên phát sóng (${dur} giây · tối đa ${subCap} lượt chốt)</h3>
            <p class="live-themes-desc">Livestream giúp đẩy tồn kho nhanh nhưng bị trừ phí sàn thương mại điện tử. Nếu bộ phối có món hết tồn kho, khách sẽ tự chuyển sang <b>mua lẻ</b> những món còn hàng thay vì đơn nguyên bộ.</p>
            <div class="live-theme-list">
              ${THEMES.map(t => `
                <button type="button" class="live-theme-card${selectedTheme.id === t.id ? ' selected' : ''}" data-live-theme="${t.id}">
                  <div>
                    <b>${t.title}</b>
                    <span>${t.desc}</span>
                  </div>
                  <span class="live-theme-pill">${t.bonusLabel}</span>
                </button>
              `).join('')}
            </div>
            <div class="live-start-row">
              <span class="live-note">${disabledReason || `Kho có ${inStock.length} mẫu sẵn sàng · Thể lực hiện tại: ${energy}/100`}</span>
              <button type="button" class="live-start-btn" id="liveStartBtn" ${disabledReason ? 'disabled' : ''}>
                ${rem <= 0 ? 'Đã hết lượt hôm nay' : `Lên sóng (-${crew.energyCost} thể lực)`}
              </button>
            </div>
          </div>
        </div>
      `;

    overlayEl.innerHTML = `
      <div class="live-modal" role="dialog" aria-modal="true" aria-label="Livestream Phối Đồ">
        <div class="live-header">
          <div class="live-header-left">
            <span class="live-badge idle"><span class="live-badge-dot"></span>LIVE STUDIO</span>
            <div>
              <h2 class="live-title">Livestream Phối Đồ & Phòng Quay Studio</h2>
              <div class="live-sub">Mùa ${b.getSeason()} · ${rem}/${MAX_SESSIONS_PER_DAY} phiên/ngày · Thời lượng ${dur} giây · Phí sàn 12%</div>
            </div>
          </div>
          <button type="button" class="live-close-btn" id="liveCloseBtn" aria-label="Đóng">×</button>
        </div>
        <div class="live-tabs">
          <button type="button" class="live-tab-btn${lobbyTab === 'broadcast' ? ' active' : ''}" data-live-tab="broadcast">Phát sóng</button>
          <button type="button" class="live-tab-btn${lobbyTab === 'studio' ? ' active' : ''}" data-live-tab="studio">Phòng quay & Thiết bị</button>
        </div>
        <div class="live-body">${bodyHtml}</div>
      </div>
    `;

    overlayEl.querySelector('#liveCloseBtn').onclick = closeModal;
    overlayEl.querySelectorAll('[data-live-tab]').forEach(btn => {
      btn.onclick = () => {
        lobbyTab = btn.dataset.liveTab;
        b.sfx('tap');
        renderLobby();
      };
    });
    overlayEl.querySelectorAll('[data-live-theme]').forEach(btn => {
      btn.onclick = () => {
        selectedTheme = THEMES.find(t => t.id === btn.dataset.liveTheme) || THEMES[0];
        b.sfx('tap');
        renderLobby();
      };
    });
    overlayEl.querySelectorAll('[data-gear-equip]').forEach(btn => {
      btn.onclick = () => {
        const [sec, id] = btn.dataset.gearEquip.split(':');
        ls.gear[sec] = id;
        b.save();
        b.sfx('tap');
        updateOpenBtn();
        renderLobby();
      };
    });
    overlayEl.querySelectorAll('[data-gear-buy]').forEach(btn => {
      btn.onclick = () => {
        const [sec, id] = btn.dataset.gearBuy.split(':');
        const list = STUDIO_GEAR[sec];
        const item = list && list.find(x => x.id === id);
        if (!item || ls.gearOwned.includes(id)) return;
        const { cur: rankNow } = getRank(ls.followers);
        if (rankNow.id < item.reqRank) {
          b.toast('Kênh chưa đạt hạng yêu cầu để mở khóa thiết bị này.');
          return;
        }
        if (typeof b.spendCash !== 'function' || !b.spendCash(item.price)) {
          b.toast('Không đủ tiền mặt để mua thiết bị này.');
          return;
        }
        ls.gearOwned.push(id);
        ls.gear[sec] = id;
        b.save();
        b.sfx('coin');
        b.toast(`Đã lắp đặt ${item.name} cho phòng quay!`);
        updateOpenBtn();
        renderLobby();
      };
    });
    const startBtn = overlayEl.querySelector('#liveStartBtn');
    if (startBtn) startBtn.onclick = startLiveSession;
  }

  function startLiveSession() {
    if (mode === 'live') return;
    const b = bridge();
    if (!b) return;
    const ls = getLsState();
    if (!ls || ls.sessionsToday >= MAX_SESSIONS_PER_DAY) {
      b.toast('Hôm nay đã phát sóng đủ số phiên cho phép.');
      return;
    }
    if (getInStockSellables().length === 0) {
      b.toast('Kho đang hết hàng, hãy nhập thêm mẫu trước khi lên sóng.');
      return;
    }
    const { bg, light, crew } = getEquippedGear();
    if (getEnergy() < crew.energyCost) {
      b.toast(`Không đủ thể lực (cần ${crew.energyCost} thể lực để livestream).`);
      return;
    }
    const { cur } = getRank(ls.followers);
    b.spendEnergy(crew.energyCost);
    ls.sessionsToday += 1;
    ls.totalSessions += 1;
    b.save();
    updateOpenBtn();

    mode = 'live';
    sessionDuration = BASE_SESSION_SECONDS + light.extraSec;
    maxSubmits = (cur.baseSubmits || BASE_MAX_SUBMITS) + crew.extraSubmits;
    timeLeft = sessionDuration;
    viewers = Math.round((cur.baseViewers + Math.floor(Math.random() * 14)) * bg.viewerMult);
    peakViewers = viewers;
    combo = 0;
    sessionBestCombo = 0;
    sessionSubmits = 0;
    sessionFullSets = 0;
    sessionSingleOrders = 0;
    sessionRevenue = 0;
    sessionFeePaid = 0;
    sessionFollowers = 0;
    sessionRep = 0;
    activeCat = 'all';
    chatLog = [];

    const baseState = b.getState();
    liveOutfit = window.Fitting.normalize({
      ...baseState.outfit,
      top: baseState.outfit.top || 'tee',
      bottom: baseState.outfit.bottom || 'jeans',
      dress: baseState.outfit.dress || null,
      outer: baseState.outfit.outer || null,
      shoes: baseState.outfit.shoes || null,
      bag: baseState.outfit.bag || null,
      accessory: baseState.outfit.accessory || null,
      earring: baseState.outfit.earring || null,
      headwear: baseState.outfit.headwear || null
    });

    pinnedReq = generateRequest();
    b.sfx('open');
    renderLiveShell();
    pushChat(pinnedReq.viewer, pinnedReq.quote, false);

    stopTimers();
    liveTimer = setInterval(() => {
      timeLeft -= 1;
      const drift = Math.floor((Math.random() - 0.42) * (5 + combo * 3));
      viewers = Math.max(12, viewers + drift);
      if (viewers > peakViewers) peakViewers = viewers;
      updateLiveHud();
      if (timeLeft <= 0) {
        endLiveSession();
      }
    }, 1000);

    chatTimer = setInterval(() => {
      if (mode !== 'live') return;
      pushChat(pick(VIEWER_NAMES), pick(AMBIENT_COMMENTS), false);
    }, 2800);
  }

  function renderLiveShell() {
    const b = bridge();
    const { bg, light, crew } = getEquippedGear();
    const phoneClasses = ['live-phone', bg.cls, light.cls].filter(Boolean).join(' ');

    overlayEl.innerHTML = `
      <div class="live-modal" role="dialog" aria-modal="true" aria-label="Đang phát sóng Livestream">
        <div class="live-header">
          <div class="live-header-left">
            <span class="live-badge"><span class="live-badge-dot"></span>ĐANG PHÁT SÓNG</span>
            <div>
              <h2 class="live-title">${selectedTheme.title}</h2>
              <div class="live-sub" id="liveHeaderStats">Lượt chốt 0/${maxSubmits} · Nguyên bộ: 0 · Mua lẻ: 0 · Thực nhận 0đ</div>
            </div>
          </div>
          <button type="button" class="live-close-btn" id="liveEndEarlyBtn" title="Kết thúc phiên Live">×</button>
        </div>
        <div class="live-body">
          <div class="live-stage-grid">
            <div class="${phoneClasses}">
              <div class="live-phone-top">
                <div class="live-phone-metrics">
                  <span class="live-pill-dark" id="liveViewersPill">${viewers} mắt xem</span>
                  <span class="live-pill-combo" id="liveComboPill">Combo x0</span>
                  <span class="live-pill-dark" id="liveTimePill">${timeLeft}s</span>
                </div>
                <div class="live-timer-track"><div class="live-timer-fill" id="liveTimerFill" style="width:100%"></div></div>
              </div>
              <div class="live-canvas-wrap">
                <div id="liveBurstSlot"></div>
                <canvas id="liveCanvas"></canvas>
              </div>
              <div class="live-chat-feed" id="liveChatFeed"></div>
            </div>

            <div class="live-work">
              <div class="live-pinned" id="livePinnedBox"></div>
              <div class="live-cats" id="liveCatsBar">
                ${CATS.map(c => `<button type="button" class="live-cat-btn${activeCat === c.id ? ' active' : ''}" data-live-cat="${c.id}">${c.label}</button>`).join('')}
              </div>
              <div class="live-wardrobe-grid" id="liveWardrobeGrid"></div>
              <div class="live-actions">
                <div class="live-outfit-status">
                  <div class="live-outfit-price" id="liveOutfitPrice">Giá bộ hiện tại: <b>0đ</b></div>
                  <div class="live-order-mode full" id="liveOrderMode">Đủ hàng chốt đơn nguyên bộ</div>
                </div>
                <div class="live-btn-group">
                  <button type="button" class="live-btn-soft" id="liveResetBtn">Cởi phụ kiện</button>
                  <button type="button" class="live-btn-soft" id="liveSkipBtn">Đổi khách</button>
                  <button type="button" class="live-btn-primary" id="liveSubmitBtn">Chốt lên sóng!</button>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    `;

    overlayEl.querySelector('#liveEndEarlyBtn').onclick = endLiveSession;
    overlayEl.querySelector('#liveResetBtn').onclick = () => {
      liveOutfit = window.Fitting.normalize({
        ...liveOutfit,
        outer: null,
        bag: null,
        accessory: null,
        earring: null,
        headwear: null
      });
      b.sfx('tap');
      refreshLiveView();
    };
    overlayEl.querySelector('#liveSkipBtn').onclick = () => {
      combo = 0;
      if (!crew.keepViewersOnSkip) {
        viewers = Math.max(12, Math.round(viewers * 0.94));
      }
      pinnedReq = generateRequest();
      b.sfx('tap');
      pushChat(pinnedReq.viewer, pinnedReq.quote, false);
      refreshLiveView();
      updateLiveHud();
    };
    overlayEl.querySelector('#liveSubmitBtn').onclick = submitLiveOutfit;

    overlayEl.querySelectorAll('[data-live-cat]').forEach(btn => {
      btn.onclick = () => {
        activeCat = btn.dataset.liveCat;
        overlayEl.querySelectorAll('[data-live-cat]').forEach(x => x.classList.toggle('active', x === btn));
        b.sfx('tap');
        renderWardrobeGrid();
      };
    });

    refreshLiveView();
  }

  function updateLiveHud() {
    if (!overlayEl || mode !== 'live') return;
    const b = bridge();
    const vp = overlayEl.querySelector('#liveViewersPill');
    const cp = overlayEl.querySelector('#liveComboPill');
    const tp = overlayEl.querySelector('#liveTimePill');
    const tf = overlayEl.querySelector('#liveTimerFill');
    const hs = overlayEl.querySelector('#liveHeaderStats');
    if (vp) vp.textContent = `${viewers.toLocaleString('vi-VN')} mắt xem`;
    if (cp) cp.textContent = `Combo x${combo}`;
    if (tp) tp.textContent = `${Math.max(0, timeLeft)}s`;
    if (tf) tf.style.width = `${Math.max(0, (timeLeft / sessionDuration) * 100)}%`;
    if (hs) hs.textContent = `Lượt chốt ${sessionSubmits}/${maxSubmits} · Nguyên bộ: ${sessionFullSets} · Mua lẻ: ${sessionSingleOrders} · Thực nhận ${b.fmt(sessionRevenue)}`;
  }

  function refreshLiveView() {
    if (!overlayEl || mode !== 'live') return;
    const b = bridge();
    const canvas = overlayEl.querySelector('#liveCanvas');
    if (canvas && window.Fitting) {
      window.Fitting.draw(canvas, liveOutfit, {}).catch(() => {});
    }

    const ev = evaluateOutfit(liveOutfit, pinnedReq);
    const pinnedBox = overlayEl.querySelector('#livePinnedBox');
    if (pinnedBox) {
      pinnedBox.innerHTML = `
        <div class="live-pinned-top">
          <span class="live-pinned-tag">Bình luận đang ghim · ${pinnedReq.viewer}</span>
          <span class="live-pinned-stats">Khớp ${ev.passed}/3 tiêu chí</span>
        </div>
        <p class="live-pinned-quote">"${pinnedReq.quote}"</p>
        <div class="live-criteria">
          <span class="live-crit${ev.styleOk ? ' pass' : ''}">${ev.styleOk ? '[Đạt] ' : ''}Phong cách: ${pinnedReq.style}</span>
          <span class="live-crit${ev.formOk ? ' pass' : ''}">${ev.formOk ? '[Đạt] ' : ''}${pinnedReq.formReq.label}</span>
          <span class="live-crit${ev.budgetOk ? ' pass' : ''}">${ev.budgetOk ? '[Đạt] ' : ''}${pinnedReq.budgetReq.label}</span>
        </div>
      `;
    }

    const priceEl = overlayEl.querySelector('#liveOutfitPrice');
    if (priceEl) {
      priceEl.innerHTML = `Giá bộ hiện tại (${ev.worn.length} món): <b>${b.fmt(ev.total)}</b>`;
    }

    const modeEl = overlayEl.querySelector('#liveOrderMode');
    const submitBtn = overlayEl.querySelector('#liveSubmitBtn');
    if (modeEl) {
      if (ev.inStockWorn.length === 0) {
        modeEl.className = 'live-order-mode partial';
        modeEl.textContent = 'Các món đang mặc đều hết tồn kho — hãy chọn đồ trong kho';
      } else if (ev.isFullSetAvailable) {
        modeEl.className = 'live-order-mode full';
        modeEl.textContent = `Đơn nguyên bộ: đủ hàng cả ${ev.worn.length}/${ev.worn.length} món`;
      } else {
        modeEl.className = 'live-order-mode partial';
        modeEl.textContent = `Đơn mua lẻ: chỉ còn kho ${ev.inStockWorn.length}/${ev.worn.length} món (thiếu ${ev.missingWorn.map(x => x.name).join(', ')})`;
      }
    }
    if (submitBtn) {
      submitBtn.textContent = ev.isFullSetAvailable ? 'Chốt đơn nguyên bộ' : 'Chốt đơn mua lẻ';
    }

    renderWardrobeGrid();
  }

  function renderWardrobeGrid() {
    const grid = overlayEl && overlayEl.querySelector('#liveWardrobeGrid');
    if (!grid) return;
    const b = bridge();
    const s = b.getState();
    const wornSet = new Set(window.Fitting.wearing(liveOutfit));
    let list = getInStockSellables();
    if (activeCat !== 'all') {
      list = list.filter(p => p.layer === activeCat);
    }
    list.sort((a, c) => {
      const am = a.style === pinnedReq.style ? 0 : 1;
      const cm = c.style === pinnedReq.style ? 0 : 1;
      if (am !== cm) return am - cm;
      return getPrice(a) - getPrice(c);
    });

    if (!list.length) {
      grid.innerHTML = '<div class="live-note" style="grid-column:1/-1;padding:12px 4px">Không còn món nào có tồn kho ở mục này.</div>';
      return;
    }

    grid.innerHTML = list.map(p => {
      const isWorn = wornSet.has(p.id);
      const stk = s.stock[p.id] || 0;
      return `
        <button type="button" class="live-item-card${isWorn ? ' wearing' : ''}" data-live-item="${p.id}">
          <div class="live-item-thumb">
            <img src="${b.getAsset(p.id)}" alt="${p.name}" loading="lazy">
            <span class="live-item-stk">x${stk}</span>
          </div>
          <div class="live-item-name">${p.name}</div>
          <div class="live-item-meta"><span>${p.style}</span><b>${b.fmt(getPrice(p))}</b></div>
        </button>
      `;
    }).join('');

    grid.querySelectorAll('[data-live-item]').forEach(btn => {
      btn.onclick = () => {
        const id = btn.dataset.liveItem;
        const p = b.getItems().find(x => x.id === id);
        if (!p) return;
        const worn = new Set(window.Fitting.wearing(liveOutfit));
        if (worn.has(id) && ['outer', 'bag', 'accessory', 'earring', 'headwear', 'shoes'].includes(p.layer)) {
          liveOutfit = window.Fitting.normalize({ ...liveOutfit, [p.layer]: null });
        } else {
          liveOutfit = window.Fitting.choose(liveOutfit, id);
        }
        b.sfx('tap');
        refreshLiveView();
      };
    });
  }

  function submitLiveOutfit() {
    if (mode !== 'live') return;
    const b = bridge();
    const s = b.getState();
    const ls = getLsState();
    const { bg, light, crew } = getEquippedGear();
    const { cur } = getRank(ls.followers);
    const ev = evaluateOutfit(liveOutfit, pinnedReq);

    if (!ev.inStockWorn.length) {
      b.toast('Các món đang mặc đã hết tồn kho, hãy chọn mẫu khác trong kho!');
      return;
    }

    if (ev.passed <= 1) {
      combo = 0;
      viewers = Math.max(10, Math.round(viewers * 0.85));
      timeLeft = Math.max(1, timeLeft - light.missPenalty);
      b.sfx('tap');
      showBurst(`Chưa khớp yêu cầu (-${light.missPenalty} giây · tụt mắt xem)`);
      pushChat(pinnedReq.viewer, 'Bộ này chưa đúng ý em lắm, shop xem kỹ lại yêu cầu nha!', false);
      updateLiveHud();
      return;
    }

    let targetBursts = 1;
    let feeRate = PLATFORM_FEE;
    let followGain = 3;
    let repGain = 0;

    if (ev.passed === 3) {
      combo += 1;
      if (combo > sessionBestCombo) sessionBestCombo = combo;
      if (combo > ls.bestCombo) ls.bestCombo = combo;

      const comboBurst = combo >= 4 ? 3 : (combo >= 3 ? 2 : 1);
      targetBursts = Math.min(cur.maxBurst, comboBurst);

      if (selectedTheme.id === 'party') feeRate = 0.05;
      else if (selectedTheme.id === 'office') feeRate = 0.06;
      else feeRate = 0.10;

      const themeFollow = selectedTheme.id === 'street' ? 1.3 : 1.0;
      followGain = Math.round((6 + combo * 2) * themeFollow * bg.followMult * crew.followMult);
      repGain = sessionRep < MAX_REP_PER_SESSION ? 1 : 0;
      viewers += 10 + combo * 5;
      if (viewers > peakViewers) peakViewers = viewers;
    } else {
      targetBursts = 1;
      feeRate = PLATFORM_FEE;
      followGain = Math.round(2 * bg.followMult);
      repGain = 0;
      viewers += 3;
    }

    const netRate = 1 - feeRate;
    let grossRevenue = 0;
    let orderRevenue = 0;
    let orderCost = 0;
    let actualItemsSold = 0;
    let fullSetsThisTurn = 0;
    let singleOrdersThisTurn = 0;
    const soldCounts = {};

    for (let k = 0; k < targetBursts; k++) {
      // Check if every worn item still has stock for a FULL SET
      const canSellFullSet = ev.worn.length > 0 && ev.worn.every(p => ((s.stock[p.id] || 0) - (soldCounts[p.id] || 0)) > 0);
      if (canSellFullSet) {
        for (const p of ev.worn) {
          const gp = getPrice(p);
          soldCounts[p.id] = (soldCounts[p.id] || 0) + 1;
          grossRevenue += gp;
          orderRevenue += Math.round(gp * netRate);
          orderCost += p.cost || 0;
          actualItemsSold += 1;
        }
        fullSetsThisTurn += 1;
      } else {
        // Partial / single-item order for whatever items remain in stock
        let soldAny = false;
        for (const p of ev.worn) {
          const rem = (s.stock[p.id] || 0) - (soldCounts[p.id] || 0);
          if (rem > 0) {
            const gp = getPrice(p);
            soldCounts[p.id] = (soldCounts[p.id] || 0) + 1;
            grossRevenue += gp;
            orderRevenue += Math.round(gp * netRate);
            orderCost += p.cost || 0;
            actualItemsSold += 1;
            soldAny = true;
          }
        }
        if (soldAny) {
          singleOrdersThisTurn += 1;
        } else {
          break;
        }
      }
    }

    if (actualItemsSold === 0) {
      b.toast('Hết hàng trong kho để chốt đơn!');
      return;
    }

    const feePaid = Math.max(0, grossRevenue - orderRevenue);
    const totalOrdersThisTurn = fullSetsThisTurn + singleOrdersThisTurn;

    b.commitOrder({
      soldCounts,
      revenue: orderRevenue,
      cost: orderCost,
      itemsSold: actualItemsSold,
      ordersCount: totalOrdersThisTurn,
      repGain,
      followersGain: followGain
    });

    sessionSubmits += 1;
    sessionFullSets += fullSetsThisTurn;
    sessionSingleOrders += singleOrdersThisTurn;
    sessionRevenue += orderRevenue;
    sessionFeePaid += feePaid;
    sessionFollowers += followGain;
    sessionRep += repGain;

    b.sfx('coin');

    let orderSummaryTag = '';
    if (fullSetsThisTurn > 0 && singleOrdersThisTurn > 0) {
      orderSummaryTag = `${fullSetsThisTurn} đơn nguyên bộ + ${singleOrdersThisTurn} đơn mua lẻ`;
    } else if (fullSetsThisTurn > 0) {
      orderSummaryTag = `${fullSetsThisTurn} đơn nguyên bộ`;
    } else {
      orderSummaryTag = `${singleOrdersThisTurn} đơn mua lẻ (${actualItemsSold} món)`;
    }

    showBurst(`Chốt ${orderSummaryTag} · +${b.fmt(orderRevenue)} (phí ${Math.round(feeRate * 100)}%)`);
    pushChat(
      pinnedReq.viewer,
      (fullSetsThisTurn > 0 ? pick(ORDER_REACTIONS_FULL) : pick(ORDER_REACTIONS_PARTIAL)) + ` [${orderSummaryTag}]`,
      true
    );

    if (sessionSubmits >= maxSubmits) {
      endLiveSession();
      return;
    }

    pinnedReq = generateRequest();
    pushChat(pinnedReq.viewer, pinnedReq.quote, false);
    refreshLiveView();
    updateLiveHud();
  }

  function endLiveSession() {
    stopTimers();
    mode = 'summary';
    const b = bridge();
    const ls = getLsState();
    const { cur, next } = getRank(ls.followers);
    b.save();
    b.render();
    updateOpenBtn();

    overlayEl.innerHTML = `
      <div class="live-modal" role="dialog" aria-modal="true" aria-label="Tổng kết Livestream">
        <div class="live-header">
          <div class="live-header-left">
            <span class="live-badge idle"><span class="live-badge-dot"></span>ĐÃ KẾT THÚC</span>
            <div>
              <h2 class="live-title">Tổng kết phiên Livestream</h2>
              <div class="live-sub">${selectedTheme.title}</div>
            </div>
          </div>
          <button type="button" class="live-close-btn" id="liveCloseSumBtn" aria-label="Đóng">×</button>
        </div>
        <div class="live-body">
          <div class="live-summary">
            <h3>Hoàn tất phiên phát sóng!</h3>
            <p class="live-summary-sub">Kênh <b>An Nhiên Live</b> đang ở hạng <b>${cur.name}</b> với <b>${ls.followers.toLocaleString('vi-VN')}</b> người theo dõi.</p>
            <div class="live-summary-grid">
              <div class="live-summary-card"><small>Đơn nguyên bộ</small><b>${sessionFullSets} bộ</b></div>
              <div class="live-summary-card"><small>Đơn mua lẻ</small><b>${sessionSingleOrders} đơn</b></div>
              <div class="live-summary-card"><small>Thực nhận (sau phí)</small><b>${b.fmt(sessionRevenue)}</b></div>
              <div class="live-summary-card"><small>Phí sàn đã trừ</small><b>-${b.fmt(sessionFeePaid)}</b></div>
              <div class="live-summary-card"><small>Đỉnh mắt xem</small><b>${peakViewers.toLocaleString('vi-VN')}</b></div>
              <div class="live-summary-card"><small>Theo dõi / Uy tín</small><b>+${sessionFollowers} / +${sessionRep}</b></div>
            </div>
            <div class="live-summary-bonus">
              ${next
                ? `Còn ${(next.min - ls.followers).toLocaleString('vi-VN')} người theo dõi nữa để lên hạng <b>${next.name}</b> (${next.unlockNote}).`
                : 'Kênh đã đạt hạng Biểu tượng Thời trang và mở khóa toàn bộ thiết bị phòng quay!'}
            </div>
            <button type="button" class="live-btn-primary" id="liveDoneBtn">Về cửa tiệm</button>
          </div>
        </div>
      </div>
    `;

    overlayEl.querySelector('#liveCloseSumBtn').onclick = closeModal;
    overlayEl.querySelector('#liveDoneBtn').onclick = closeModal;
  }

  function openLivestream() {
    if (!bridge()) return;
    ensureOverlay();
    mode = 'lobby';
    lobbyTab = 'broadcast';
    overlayEl.hidden = false;
    renderLobby();
  }

  function init() {
    const btn = document.getElementById('openLiveBtn');
    if (btn) {
      btn.addEventListener('click', openLivestream);
      updateOpenBtn();
    }
    window.addEventListener('keydown', (e) => {
      if (!overlayEl || overlayEl.hidden) return;
      if (e.key === 'Escape' && mode !== 'live') closeModal();
      if (e.key === 'Enter' && mode === 'live') {
        const tag = e.target && e.target.tagName;
        if (tag === 'BUTTON' || tag === 'INPUT' || tag === 'TEXTAREA') return;
        e.preventDefault();
        submitLiveOutfit();
      }
    });
  }

  function forceReset() {
    stopTimers();
    mode = 'lobby';
    if (overlayEl) overlayEl.hidden = true;
    if (window.IsoShopWake) window.IsoShopWake();
    updateOpenBtn();
  }

  window.Livestream = {
    open: openLivestream,
    close: closeModal,
    reset: forceReset,
    isOpen: () => !!(overlayEl && !overlayEl.hidden),
    updateButton: updateOpenBtn
  };
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
