/* An Nhiên Boutique v6.7.0 — Realistic iPhone 18 Pro Max Launcher + In-Phone Contacts App */
(()=>{
'use strict';

const V = '?v=' + (window.APP_VERSION || '6.7.0');

const GRID_APPS = [
  { id: 'contacts',   name: 'Danh bạ',      icon: 'app_contacts' },
  { id: 'vip',        name: 'Đơn VIP',      icon: 'app_vip',        badge: true },
  { id: 'live',       name: 'Livestream',   icon: 'app_live' },
  { id: 'import',     name: 'Chợ sỉ',       icon: 'app_import' },
  { id: 'warehouse',  name: 'Kho hàng',     icon: 'app_warehouse' },
  { id: 'ledger',     name: 'Sổ sách',      icon: 'app_ledger' },
  { id: 'staff',      name: 'Nhân viên',    icon: 'app_staff' },
  { id: 'calendar',   name: 'Lịch sự kiện', icon: 'app_calendar' },
  { id: 'wardrobe',   name: 'Thay đồ',      icon: 'app_wardrobe' },
  { id: 'city',       name: 'Bản đồ phố',   icon: 'app_city' },
  { id: 'collection', name: 'Bộ sưu tập',   icon: 'app_collection' },
  { id: 'lookbook',   name: 'Lookbook',     icon: 'app_lookbook' },
];

const DOCK_APPS = [
  { id: 'shop',     name: 'Cửa hàng', icon: 'app_shop' },
  { id: 'home',     name: 'Về nhà',   icon: 'app_home' },
  { id: 'profile',  name: 'Hồ sơ',    icon: 'app_profile' },
  { id: 'settings', name: 'Cài đặt',  icon: 'app_settings' },
];

let backdropEl = null;
let clockTimer = null;
let activePhoneView = 'home'; // 'home' | 'contacts_list' | 'contacts_detail'
let contactsFilter = 'met';   // 'met' | 'all' | 'male' | 'female'
let contactsQuery = '';
let selectedContactId = null;
let lastReplyByNpc = {};

function playTap() {
  if (window.SoundFX && typeof window.SoundFX.play === 'function') {
    try { window.SoundFX.play('tap'); } catch (e) {}
  }
}

function appButtonHtml(app) {
  return (
    '<button type="button" class="ip18-app" data-ip-app="' + app.id + '" aria-label="' + app.name + '">' +
      '<span class="ip18-app-ico">' +
        '<img src="Assets/phone/' + app.icon + '.webp' + V + '" alt="" draggable="false">' +
        (app.badge ? '<span class="ip18-badge" id="ip18VipBadge" hidden>1</span>' : '') +
      '</span>' +
      '<span class="ip18-app-name">' + app.name + '</span>' +
    '</button>'
  );
}

function buildPhoneModal() {
  if (backdropEl) return backdropEl;
  backdropEl = document.createElement('div');
  backdropEl.id = 'anPhoneModal';
  backdropEl.className = 'ip18-backdrop';
  backdropEl.hidden = true;
  backdropEl.setAttribute('role', 'dialog');
  backdropEl.setAttribute('aria-modal', 'true');
  backdropEl.setAttribute('aria-label', 'Điện thoại iPhone 18 của An Nhiên');

  backdropEl.innerHTML =
    '<div class="ip18-shell">' +
      '<span class="ip18-btn-side ip18-btn-action" aria-hidden="true"></span>' +
      '<span class="ip18-btn-side ip18-btn-volup" aria-hidden="true"></span>' +
      '<span class="ip18-btn-side ip18-btn-voldn" aria-hidden="true"></span>' +
      '<span class="ip18-btn-side ip18-btn-power" aria-hidden="true"></span>' +
      '<span class="ip18-btn-side ip18-btn-cam" aria-hidden="true"></span>' +
      '<div class="ip18-bezel">' +
        '<div class="ip18-screen">' +
          '<div class="ip18-statusbar">' +
            '<span class="ip18-time" id="ip18Clock">09:41</span>' +
            '<div class="ip18-island" id="ip18Island" title="iPhone 18 Pro">' +
              '<span class="ip18-island-dot"></span>' +
              '<span class="ip18-island-label">IP 18</span>' +
              '<span class="ip18-island-lens"></span>' +
            '</div>' +
            '<div class="ip18-status-right">' +
              '<span class="ip18-sig" aria-hidden="true"><i></i><i></i><i></i><i></i></span>' +
              '<span class="ip18-5g">5G</span>' +
              '<span class="ip18-bat" id="ip18Bat" title="Năng lượng"><span class="ip18-bat-fill" id="ip18BatFill"></span></span>' +
            '</div>' +
          '</div>' +
          '<div class="ip18-home-view" id="ip18HomeView">' +
            '<div class="ip18-widget">' +
              '<div class="ip18-w-top">' +
                '<span class="ip18-w-brand" id="ip18Brand">An Nhiên Boutique</span>' +
                '<span class="ip18-w-right"><button type="button" class="ip18-sound-btn" id="ip18SoundBtn" title="Bật/tắt âm thanh">Âm: Bật</button><span class="ip18-w-day" id="ip18Day">Ngày 01</span></span>' +
              '</div>' +
              '<div class="ip18-w-stats">' +
                '<div class="ip18-w-stat"><small>Tiền mặt</small><b id="ip18Cash">0đ</b></div>' +
                '<div class="ip18-w-stat"><small>Danh tiếng</small><b id="ip18Rep">0</b></div>' +
                '<div class="ip18-w-stat"><small>Năng lượng</small><b id="ip18Energy">100%</b></div>' +
              '</div>' +
              '<div class="ip18-w-note" id="ip18Note">Chạm biểu tượng để mở nhanh tính năng của tiệm</div>' +
            '</div>' +
            '<div class="ip18-grid">' + GRID_APPS.map(appButtonHtml).join('') + '</div>' +
            '<div class="ip18-dock">' + DOCK_APPS.map(appButtonHtml).join('') + '</div>' +
          '</div>' +
          '<div class="ip18-contacts-view" id="ip18ContactsView" hidden></div>' +
          '<div class="ip18-homebar-wrap" id="ip18HomeBar" title="Về màn hình chính / Cất điện thoại">' +
            '<span class="ip18-homebar"></span>' +
          '</div>' +
        '</div>' +
      '</div>' +
    '</div>' +
    '<button type="button" class="ip18-close-pill" id="ip18CloseBtn">Cất điện thoại</button>';

  document.body.appendChild(backdropEl);

  backdropEl.addEventListener('click', (e) => {
    if (e.target === backdropEl) closePhone();
  });
  backdropEl.querySelector('#ip18CloseBtn').onclick = closePhone;
  backdropEl.querySelector('#ip18HomeBar').onclick = () => {
    playTap();
    if (activePhoneView !== 'home') {
      showHomeView();
    } else {
      closePhone();
    }
  };
  backdropEl.querySelector('#ip18Island').onclick = () => launchApp('vip');
  backdropEl.querySelector('#ip18SoundBtn').onclick = () => {
    const sb = document.getElementById('soundToggle');
    if (sb) sb.click();
    setTimeout(syncPhoneData, 30);
  };

  backdropEl.querySelectorAll('[data-ip-app]').forEach((btn) => {
    btn.addEventListener('click', () => {
      launchApp(btn.getAttribute('data-ip-app'));
    });
  });

  return backdropEl;
}

function showHomeView() {
  activePhoneView = 'home';
  selectedContactId = null;
  if (!backdropEl) return;
  const hv = backdropEl.querySelector('#ip18HomeView');
  const cv = backdropEl.querySelector('#ip18ContactsView');
  if (hv) hv.hidden = false;
  if (cv) cv.hidden = true;
}

function openContactsApp(contactId) {
  buildPhoneModal();
  const hv = backdropEl.querySelector('#ip18HomeView');
  const cv = backdropEl.querySelector('#ip18ContactsView');
  if (hv) hv.hidden = true;
  if (cv) cv.hidden = false;
  if (contactId) {
    activePhoneView = 'contacts_detail';
    selectedContactId = contactId;
    renderContactDetail(contactId);
  } else {
    activePhoneView = 'contacts_list';
    selectedContactId = null;
    renderContactsList();
  }
}

function getAllContacts() {
  if (window.PhoneContactsBridge && typeof window.PhoneContactsBridge.getContacts === 'function') {
    return window.PhoneContactsBridge.getContacts();
  }
  return [];
}

function renderContactsList() {
  if (!backdropEl) return;
  const cv = backdropEl.querySelector('#ip18ContactsView');
  if (!cv) return;
  const all = getAllContacts();
  const metCount = all.filter(c => c.met).length;
  const q = contactsQuery.trim().toLowerCase();

  const filtered = all.filter(c => {
    if (contactsFilter === 'met' && !c.met) return false;
    if (contactsFilter === 'male' && c.gender !== 'male') return false;
    if (contactsFilter === 'female' && c.gender !== 'female') return false;
    if (q) {
      const hay = (c.name + ' ' + c.job + ' ' + c.curLocName + ' ' + c.favStyle).toLowerCase();
      if (!hay.includes(q)) return false;
    }
    return true;
  });

  const tabs = [
    ['met', 'Đã quen (' + metCount + ')'],
    ['all', 'Tất cả (' + all.length + ')'],
    ['male', 'Nam'],
    ['female', 'Nữ']
  ];

  cv.innerHTML =
    '<div class="ipc-head">' +
      '<button type="button" class="ipc-back" id="ipcBackHome">‹ Màn hình</button>' +
      '<div class="ipc-title">Danh bạ</div>' +
      '<span class="ipc-count">' + metCount + '/' + all.length + '</span>' +
    '</div>' +
    '<div class="ipc-search-wrap">' +
      '<input type="text" class="ipc-search" id="ipcSearchInput" placeholder="Tìm tên, nghề nghiệp, địa điểm..." value="' + contactsQuery.replace(/"/g, '&quot;') + '">' +
    '</div>' +
    '<div class="ipc-filters">' +
      tabs.map(([k, lbl]) => '<button type="button" class="ipc-pill ' + (contactsFilter === k ? 'active' : '') + '" data-ipc-flt="' + k + '">' + lbl + '</button>').join('') +
    '</div>' +
    '<div class="ipc-list">' +
      (filtered.length
        ? filtered.map(c => {
            const hStr = '♥'.repeat(c.hearts) + '♡'.repeat(5 - c.hearts);
            return (
              '<button type="button" class="ipc-row ' + (c.met ? 'is-met' : 'is-unmet') + '" data-ipc-open="' + c.id + '">' +
                '<span class="ipc-avatar" style="border-color:' + c.accent + '">' +
                  '<img src="' + c.portraitReal + V + '" alt="' + c.name + '">' +
                '</span>' +
                '<span class="ipc-row-body">' +
                  '<span class="ipc-row-top">' +
                    '<b>' + c.name + '</b>' +
                    (c.isSpouse ? '<em class="ipc-rom-tag is-spouse">Bạn đời</em>' : (c.isPartner ? '<em class="ipc-rom-tag is-partner">Người yêu</em>' : (c.romanceable ? '<em class="ipc-rom-tag">' + (c.stage ? c.stage.label : 'Hẹn hò') + '</em>' : ''))) +
                    '<span class="ipc-met-tag ' + (c.met ? 'met' : '') + '">' + (c.met ? 'Đã quen' : 'Chưa quen') + '</span>' +
                  '</span>' +
                  '<span class="ipc-row-sub">' + c.job + ' · ' + c.age + 't</span>' +
                  '<span class="ipc-row-meta">' +
                    '<span class="ipc-hearts">' + hStr + '</span>' +
                    '<span class="ipc-loc">Ở: ' + c.curLocName + '</span>' +
                  '</span>' +
                '</span>' +
                '<span class="ipc-chev">›</span>' +
              '</button>'
            );
          }).join('')
        : '<div class="ipc-empty">Chưa có liên hệ phù hợp. Hãy dạo quanh thành phố để làm quen thêm nhiều người mới nhé!</div>'
      ) +
    '</div>';

  const backBtn = cv.querySelector('#ipcBackHome');
  if (backBtn) backBtn.onclick = () => { playTap(); showHomeView(); };

  const sInp = cv.querySelector('#ipcSearchInput');
  if (sInp) {
    sInp.oninput = () => {
      contactsQuery = sInp.value;
      renderContactsList();
      const ni = cv.querySelector('#ipcSearchInput');
      if (ni) { ni.focus(); ni.setSelectionRange(ni.value.length, ni.value.length); }
    };
  }

  cv.querySelectorAll('[data-ipc-flt]').forEach(btn => {
    btn.onclick = () => {
      playTap();
      contactsFilter = btn.getAttribute('data-ipc-flt');
      renderContactsList();
    };
  });

  cv.querySelectorAll('[data-ipc-open]').forEach(btn => {
    btn.onclick = () => {
      playTap();
      openContactsApp(btn.getAttribute('data-ipc-open'));
    };
  });
}

function renderContactDetail(npcId) {
  if (!backdropEl) return;
  const cv = backdropEl.querySelector('#ip18ContactsView');
  if (!cv) return;
  const all = getAllContacts();
  const c = all.find(x => x.id === npcId);
  if (!c) { openContactsApp(null); return; }

  const hStr = '♥'.repeat(c.hearts) + '♡'.repeat(5 - c.hearts);
  const locNames = { park: 'Công viên', cafe: 'Cà phê', salon: 'Salon', market: 'Chợ sỉ', mall: 'TTTM', studio: 'Studio', gala: 'Hội trường', resort: 'Ven sông', home: 'Nhà riêng' };
  const schedItems = [['Sáng', 'morning'], ['Trưa', 'noon'], ['Chiều', 'afternoon'], ['Tối', 'evening'], ['Đêm', 'night']]
    .map(([lbl, k]) => '<span><b>' + lbl + ':</b> ' + (locNames[c.schedule[k]] || 'Phố') + '</span>').join('');
  const replyTxt = lastReplyByNpc[c.id] || '';

  cv.innerHTML =
    '<div class="ipc-head">' +
      '<button type="button" class="ipc-back" id="ipcBackList">‹ Danh bạ</button>' +
      '<div class="ipc-title">Hồ sơ liên hệ</div>' +
      '<span class="ipc-count">' + (c.gender === 'male' ? 'Nam' : 'Nữ') + '</span>' +
    '</div>' +
    '<div class="ipc-detail-scroll">' +
      '<div class="ipc-hero">' +
        '<div class="ipc-hero-photo" style="border-color:' + c.accent + '">' +
          '<img src="' + c.portraitReal + V + '" alt="' + c.name + '">' +
        '</div>' +
        '<div class="ipc-hero-name">' + c.name + (c.isSpouse ? ' <em class="ipc-rom-tag is-spouse">Bạn đời</em>' : (c.isPartner ? ' <em class="ipc-rom-tag is-partner">Người yêu</em>' : (c.romanceable ? ' <em class="ipc-rom-tag">' + (c.stage ? c.stage.label : 'Có thể hẹn hò') + '</em>' : ''))) + '</div>' +
        '<div class="ipc-hero-sub">' + c.age + ' tuổi · ' + c.job + '</div>' +
        '<div class="ipc-hero-phone">' + (c.met ? c.phoneNumber : 'Chưa lưu số điện thoại') + '</div>' +
        '<div class="ipc-hero-hearts">' + hStr + ' <small>(' + c.rel + '/100 thân thiết)</small></div>' +
      '</div>' +
      '<div class="ipc-actions">' +
        '<button type="button" class="ipc-act-btn primary" id="ipcMsgBtn" ' + ((!c.met || c.textedToday) ? 'disabled' : '') + '>' +
          (!c.met ? 'Gặp để lưu số' : (c.textedToday ? 'Đã nhắn hôm nay' : 'Nhắn tin (+3đ)')) +
        '</button>' +
        '<button type="button" class="ipc-act-btn gold" id="ipcMeetBtn">Đi gặp · ' + c.curLocName + '</button>' +
      '</div>' +
      '<div class="ipc-actions rom-row">' +
        '<button type="button" class="ipc-act-btn soft" id="ipcGiftBtn" ' + (c.giftedToday ? 'disabled' : '') + '>' + (c.giftedToday ? 'Đã tặng quà' : 'Tặng quà') + '</button>' +
        (c.romanceable
          ? (c.canPropose
              ? '<button type="button" class="ipc-act-btn wedding" id="ipcProposeBtn">Cầu hôn ngay</button>'
              : (c.canConfess
                  ? '<button type="button" class="ipc-act-btn confess" id="ipcConfessBtn">Tỏ tình ngay</button>'
                  : '<button type="button" class="ipc-act-btn rose" id="ipcDateBtn" ' + ((c.canDate && !c.datedToday) ? '' : 'disabled') + '>' + (c.datedToday ? 'Đã hẹn hôm nay' : (c.canDate ? 'Rủ hẹn hò' : 'Hẹn hò (40đ)')) + '</button>'))
          : '<button type="button" class="ipc-act-btn soft" id="ipcFullProfBtn">Hồ sơ lớn</button>') +
      '</div>' +
      (replyTxt ? '<div class="ipc-reply-bubble"><small>Tin nhắn từ ' + c.name + '</small><p>"' + replyTxt + '"</p></div>' : '') +
      (!c.met ? '<div class="ipc-unmet-note">Bạn chưa làm quen trực tiếp với ' + c.name + '. Hãy bấm <b>Đi gặp</b> tới <b>' + c.curLocName + '</b> để trò chuyện và lưu số vào Danh bạ.</div>' : '') +
      '<div class="ipc-card">' +
        '<small>Giới thiệu</small>' +
        '<p>' + c.bio + '</p>' +
      '</div>' +
      '<div class="ipc-grid2">' +
        '<div class="ipc-card"><small>Tính cách</small><b>' + (c.personality || 'Thân thiện') + '</b></div>' +
        '<div class="ipc-card"><small>Gu thời trang</small><b>' + c.favStyle + '</b></div>' +
      '</div>' +
      '<div class="ipc-card">' +
        '<small>Sở thích</small>' +
        '<div class="ipc-tags">' + c.hobbies.map(h => '<span class="ipc-tag">' + h + '</span>').join('') + '</div>' +
      '</div>' +
      '<div class="ipc-card">' +
        '<small>Quà tặng yêu thích</small>' +
        '<div class="ipc-tags">' + c.favGifts.map(gf => '<span class="ipc-tag gift">' + gf + '</span>').join('') + '</div>' +
      '</div>' +
      '<div class="ipc-card">' +
        '<small>Lịch trình thường ngày</small>' +
        '<div class="ipc-sched">' + schedItems + '</div>' +
      '</div>' +
      '<div class="ipc-card ' + (c.rel >= 40 ? 'unlocked' : '') + '">' +
        '<small>Đặc quyền (40 điểm thân thiết)</small>' +
        '<p>' + (c.rel >= 40 ? '[Đã mở] ' : '') + c.perk + '</p>' +
      '</div>' +
      (c.memory && c.memory.lastItemName ? '<div class="ipc-card"><small>Ký ức mua sắm</small><p>Từng mua <b>' + c.memory.lastItemName + '</b> (Ngày ' + c.memory.lastDay + ').</p></div>' : '') +
    '</div>';

  const backBtn = cv.querySelector('#ipcBackList');
  if (backBtn) backBtn.onclick = () => { playTap(); openContactsApp(null); };

  const msgBtn = cv.querySelector('#ipcMsgBtn');
  if (msgBtn) {
    msgBtn.onclick = () => {
      if (!window.PhoneContactsBridge || !window.PhoneContactsBridge.sendQuickMessage) return;
      const res = window.PhoneContactsBridge.sendQuickMessage(c.id);
      if (res && res.ok) {
        lastReplyByNpc[c.id] = res.reply;
        renderContactDetail(c.id);
      }
    };
  }

  const meetBtn = cv.querySelector('#ipcMeetBtn');
  if (meetBtn) {
    meetBtn.onclick = () => {
      playTap();
      if (window.PhoneContactsBridge && window.PhoneContactsBridge.goMeetContact) {
        window.PhoneContactsBridge.goMeetContact(c.id);
      }
    };
  }
  const giftBtn = cv.querySelector('#ipcGiftBtn');
  if (giftBtn) giftBtn.onclick = () => { playTap(); if (window.PhoneContactsBridge && window.PhoneContactsBridge.openGift) window.PhoneContactsBridge.openGift(c.id); };
  const dateBtn = cv.querySelector('#ipcDateBtn');
  if (dateBtn) dateBtn.onclick = () => { playTap(); if (window.PhoneContactsBridge && window.PhoneContactsBridge.openDate) window.PhoneContactsBridge.openDate(c.id); };
  const confBtn = cv.querySelector('#ipcConfessBtn');
  if (confBtn) confBtn.onclick = () => { playTap(); if (window.PhoneContactsBridge && window.PhoneContactsBridge.openConfess) window.PhoneContactsBridge.openConfess(c.id); };
  const propBtn = cv.querySelector('#ipcProposeBtn');
  if (propBtn) propBtn.onclick = () => { playTap(); if (window.PhoneContactsBridge && window.PhoneContactsBridge.openPropose) window.PhoneContactsBridge.openPropose(c.id); };
  const fpBtn = cv.querySelector('#ipcFullProfBtn');
  if (fpBtn) fpBtn.onclick = () => { playTap(); if (window.PhoneContactsBridge && window.PhoneContactsBridge.openFullProfile) window.PhoneContactsBridge.openFullProfile(c.id); };
}

function readText(id, fallback) {
  const el = document.getElementById(id);
  return el && el.textContent ? el.textContent.trim() : fallback;
}

function syncPhoneData() {
  if (!backdropEl) return;
  const now = new Date();
  const hh = String(now.getHours()).padStart(2, '0');
  const mm = String(now.getMinutes()).padStart(2, '0');
  const clk = backdropEl.querySelector('#ip18Clock');
  if (clk) clk.textContent = hh + ':' + mm;

  const pName = readText('brandPlayerName', 'An Nhiên');
  const dayVal = readText('day', '01');
  const cashVal = readText('cash', '0đ');
  const repVal = readText('rep', '0');
  const engVal = readText('topEnergy', '100%');
  const engPct = Math.max(0, Math.min(100, parseInt(engVal, 10) || 0));

  const elBrand = backdropEl.querySelector('#ip18Brand');
  const elDay = backdropEl.querySelector('#ip18Day');
  const elCash = backdropEl.querySelector('#ip18Cash');
  const elRep = backdropEl.querySelector('#ip18Rep');
  const elEng = backdropEl.querySelector('#ip18Energy');
  const elBat = backdropEl.querySelector('#ip18Bat');
  const elBatFill = backdropEl.querySelector('#ip18BatFill');
  const elNote = backdropEl.querySelector('#ip18Note');
  const elVipBadge = backdropEl.querySelector('#ip18VipBadge');

  if (elBrand) elBrand.textContent = pName + ' Boutique';
  if (elDay) elDay.textContent = 'Ngày ' + dayVal;
  if (elCash) elCash.textContent = cashVal;
  if (elRep) elRep.textContent = repVal;
  if (elEng) elEng.textContent = engPct + '%';
  if (elBatFill) elBatFill.style.width = Math.max(8, engPct) + '%';
  if (elBat) elBat.classList.toggle('is-low', engPct <= 25);

  const hasVip = !!(document.getElementById('deliverVipBtn') || (document.getElementById('topVipBtn') && document.getElementById('topVipBtn').classList.contains('has-vip-dot')));
  if (elVipBadge) elVipBadge.hidden = !hasVip;
  const elSnd = backdropEl.querySelector('#ip18SoundBtn');
  const sb = document.getElementById('soundToggle');
  if (elSnd && sb) {
    const muted = sb.classList.contains('muted') || sb.getAttribute('aria-pressed') === 'false' || (sb.title && sb.title.toLowerCase().includes('tắt'));
    elSnd.textContent = muted ? 'Âm: Tắt' : 'Âm: Bật';
    elSnd.classList.toggle('is-muted', !!muted);
  }

  const weatherTxt = readText('hudWeather', '');
  if (elNote) {
    elNote.textContent = hasVip
      ? 'Đang có Đơn VIP chờ phối đồ và giao hàng'
      : (weatherTxt || 'Chạm biểu tượng để mở nhanh tính năng của tiệm');
  }
}

function triggerTab(tabName) {
  const btn = document.querySelector('.nav [data-tab="' + tabName + '"], .top-actions [data-tab="' + tabName + '"]');
  if (btn) {
    btn.click();
    return true;
  }
  return false;
}

function launchApp(appId) {
  playTap();
  if (appId === 'contacts') {
    openContactsApp(null);
    return;
  }
  closePhone();
  if (appId !== 'home' && window.Home25D && typeof window.Home25D.isOpen === 'function' && window.Home25D.isOpen()) {
    try { window.Home25D.close(false); } catch (e) {}
  }

  switch (appId) {
    case 'vip':
      triggerTab('vip');
      break;
    case 'live': {
      const b = document.getElementById('openLiveBtn');
      if (b) b.click();
      break;
    }
    case 'import':
      triggerTab('import');
      break;
    case 'warehouse':
      triggerTab('warehouse');
      break;
    case 'ledger':
      triggerTab('ledger');
      break;
    case 'staff': {
      const b = document.getElementById('openStaffBtn');
      if (b) b.click();
      break;
    }
    case 'calendar':
      triggerTab('calendar');
      break;
    case 'wardrobe':
      triggerTab('wardrobe');
      break;
    case 'city':
      triggerTab('life');
      break;
    case 'collection': {
      const b = document.getElementById('openCollection');
      if (b) b.click();
      break;
    }
    case 'lookbook': {
      const b = document.getElementById('openLookbook');
      if (b) b.click();
      break;
    }
    case 'upgrade':
      if (!triggerTab('upgrade')) {
        const uBtn = document.querySelector('[data-tab="upgrade"]');
        if (uBtn) uBtn.click();
        else if (typeof window.openUpgradeTab === 'function') window.openUpgradeTab();
      }
      break;
    case 'shop':
      triggerTab('shop');
      break;
    case 'home':
      triggerTab('home');
      break;
    case 'profile': {
      const b = document.getElementById('openProfile');
      if (b) b.click();
      break;
    }
    case 'settings': {
      const b = document.getElementById('openSettings');
      if (b) b.click();
      break;
    }
    default:
      break;
  }
}

function openPhone() {
  buildPhoneModal();
  showHomeView();
  syncPhoneData();
  backdropEl.hidden = false;
  if (clockTimer) clearInterval(clockTimer);
  clockTimer = setInterval(syncPhoneData, 15000);
}

function closePhone() {
  if (backdropEl) backdropEl.hidden = true;
  if (clockTimer) {
    clearInterval(clockTimer);
    clockTimer = null;
  }
}

window.AnPhone = {
  open: openPhone,
  close: closePhone,
  openContacts: (npcId) => { openPhone(); openContactsApp(npcId || null); },
  isOpen: () => !!(backdropEl && !backdropEl.hidden),
  sync: syncPhoneData,
};
})();
