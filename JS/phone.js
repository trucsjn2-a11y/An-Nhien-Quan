/* An Nhiên Boutique v5.0.0 — Realistic iPhone 18 Pro Max Launcher */
(()=>{
'use strict';

const V = '?v=' + (window.APP_VERSION || '5.0.1');

const GRID_APPS = [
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
  { id: 'upgrade',    name: 'Nâng cấp',     icon: 'app_upgrade' },
];

const DOCK_APPS = [
  { id: 'shop',     name: 'Cửa hàng', icon: 'app_shop' },
  { id: 'home',     name: 'Về nhà',   icon: 'app_home' },
  { id: 'profile',  name: 'Hồ sơ',    icon: 'app_profile' },
  { id: 'settings', name: 'Cài đặt',  icon: 'app_settings' },
];

let backdropEl = null;
let clockTimer = null;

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
          '<div class="ip18-homebar-wrap" id="ip18HomeBar" title="Cất điện thoại">' +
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
  backdropEl.querySelector('#ip18HomeBar').onclick = closePhone;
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

  // Escape toggle is handled centrally in JS/game.js so it respects active modals

  return backdropEl;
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

  // Sync live VIP badge & status note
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
  closePhone();
  if (window.SoundFX && typeof window.SoundFX.play === 'function') {
    try { window.SoundFX.play('tap'); } catch (e) {}
  }
  // If Home 2.5D overlay is currently open, close it cleanly before switching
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
        // Fallback: open upgrade section directly if no button carries data-tab="upgrade"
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
      const b = document.getElementById('settings');
      if (b) b.click();
      break;
    }
  }
}

function openPhone() {
  buildPhoneModal();
  syncPhoneData();
  backdropEl.hidden = false;
  if (clockTimer) clearInterval(clockTimer);
  clockTimer = setInterval(syncPhoneData, 15000);
}

function closePhone() {
  if (!backdropEl) return;
  backdropEl.hidden = true;
  if (clockTimer) {
    clearInterval(clockTimer);
    clockTimer = null;
  }
}

window.AnPhone = {
  open: openPhone,
  close: closePhone,
  isOpen: () => !!(backdropEl && !backdropEl.hidden),
  sync: syncPhoneData,
};
})();
