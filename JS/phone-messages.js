/* An Nhiên Boutique v7.9.0 — Proactive NPC Messaging & Invitations App */
(() => {
'use strict';

const STORAGE_KEY = 'an-nhien-phone-messages-v1';

const VENUE_OPENERS = {
  cafe:        () => window.Cafe25D && window.Cafe25D.open && window.Cafe25D.open(),
  park:        () => window.Park25D && window.Park25D.open && window.Park25D.open(),
  restaurant:  () => window.Restaurant25D && window.Restaurant25D.open && window.Restaurant25D.open(),
  mall:        () => window.Mall25D && window.Mall25D.open && window.Mall25D.open(),
  salon:       () => window.Salon25D && window.Salon25D.open && window.Salon25D.open(),
  resort:      () => window.Resort25D && window.Resort25D.open && window.Resort25D.open(),
  nightmarket: () => window.NightMarket25D && window.NightMarket25D.open && window.NightMarket25D.open(),
};

const VENUE_LABELS = {
  cafe:        'Quán cà phê Bảo Ngọc',
  park:        'Công viên Hoa Giấy',
  restaurant:  'Nhà hàng Minh Khôi',
  mall:        'Trung tâm Thương mại',
  salon:       'Salon Làm đẹp Khánh Vy',
  resort:      'Khu nghỉ dưỡng Ven sông',
  nightmarket: 'Chợ đêm Phố cổ',
};

const FALLBACK_NPC_VENUE = {
  minh_anh:    'resort',
  khanh_vy:    'salon',
  bao_ngoc:    'cafe',
  tu_linh:     'park',
  thanh_phong: 'mall',
  hoang_nam:   'park',
  gia_huy:     'nightmarket',
  minh_khoi:   'restaurant',
};

const PROACTIVE_SCRIPTS = {
  bao_ngoc: [
    {
      kind: 'invite',
      eventTitle: 'Hẹn cà phê sáng & ngắm phố',
      text: 'Chào An Nhiên, sáng nay quán mới rang mẻ hạt thơm lắm. Tớ đang ở {venue}, cậu rảnh ghé qua uống một ly rồi bàn mẫu váy mùa mới nhé?',
      acceptText: 'Mình tới liền đây, giữ cho mình một chỗ gần cửa sổ nhé!',
      acceptNpc: 'Tuyệt vời! Tớ pha sẵn trà đào cam sả chờ cậu ở {venue} rồi.',
      declineText: 'Hôm nay tiệm hơi bận, để dịp khác mình ghé bù nha.',
      declineNpc: 'Không sao đâu, khi nào xong việc ở tiệm cứ nhắn tớ nhé.',
      relDelta: 4, moodDelta: 5, repDelta: 0
    },
    {
      kind: 'chat',
      text: 'Mấy chị khách quen bên quán tớ cứ khen mẫu áo khoác lụa nhà cậu mãi. Cậu có dự định nhập thêm tông màu kem nhẹ nhàng không?',
      options: [
        {
          label: 'Mình sắp về lô lụa kem mới rồi',
          replyText: 'Đúng gu luôn, đợt tới mình sẽ nhập thêm tông kem và be sáng để trưng bày đầu tiệm.',
          npcFollowup: 'Nghe đã thấy ưng rồi! Khi nào hàng về nhớ nhắn tớ ghé thử đầu tiên nha.',
          relDelta: 4, moodDelta: 3, repDelta: 1
        },
        {
          label: 'Để mình ưu tiên phối riêng cho cậu',
          replyText: 'Cậu thích tông nào cứ nhắn, mình để riêng một bộ thật hợp cho Bảo Ngọc.',
          npcFollowup: 'Cậu chu đáo quá đi mất, nhất định tớ sẽ giới thiệu thêm khách cho tiệm!',
          relDelta: 5, moodDelta: 4, repDelta: 2
        }
      ]
    }
  ],
  minh_anh: [
    {
      kind: 'chat',
      text: 'An Nhiên ơi, tuần này phong cách thanh lịch tối giản đang được săn đón nhiều lắm. Tiệm cậu đã chuẩn bị bộ sưu tập nổi bật nào chưa?',
      options: [
        {
          label: 'Mình đang đẩy mạnh dòng công sở lụa',
          replyText: 'Tiệm mình vừa lên kệ vài mẫu váy lụa và blazer dáng nhẹ, khách thử khen nhiều lắm.',
          npcFollowup: 'Chuẩn xu hướng luôn! Chiều rảnh mình sẽ ghé xem và viết bài khen trên trang cá nhân.',
          relDelta: 4, moodDelta: 3, repDelta: 2
        },
        {
          label: 'Cậu có gợi ý bảng màu nào không?',
          replyText: 'Minh Anh có kinh nghiệm nhiều, cậu thấy bảng màu nào dễ hút khách tuần này?',
          npcFollowup: 'Trắng ngà, xanh sage và nâu caramel đang rất hợp mùa. Cậu cứ lên mannequin thử xem!',
          relDelta: 5, moodDelta: 3, repDelta: 1
        }
      ]
    },
    {
      kind: 'event',
      eventTitle: 'Thư mời: Tiệc trà Thời trang Hoàng hôn',
      text: 'Mình có hai suất khách mời cho buổi giao lưu phong cách tại {venue}. An Nhiên đi cùng mình để mở rộng mối quan hệ khách VIP nhé?',
      acceptText: 'Cảm ơn Minh Anh, mình nhận lời và qua ngay bây giờ!',
      acceptNpc: 'Hẹn gặp cậu tại {venue}! Mình đã giữ bàn đẹp nhất cho hai đứa.',
      declineText: 'Tiếc quá, hôm nay mình đang bận chốt đơn tại tiệm.',
      declineNpc: 'Tiếc thật, lần tới có buổi gặp mặt mới mình lại rủ cậu sớm nhé.',
      relDelta: 5, moodDelta: 5, repDelta: 3
    }
  ],
  khanh_vy: [
    {
      kind: 'event',
      eventTitle: 'Lời mời: Trải nghiệm Kiểu tóc & Phối đồ',
      text: 'An Nhiên này, mình đang ở {venue} và mới thử kiểu uốn sóng nhẹ cực hợp váy dạ tiệc. Cậu qua giao lưu làm đẹp cùng mình không?',
      acceptText: 'Nghe hấp dẫn quá, mình qua ngay đây!',
      acceptNpc: 'Đợi cậu ở {venue} nhé, mình sẽ tặng cậu một buổi chăm sóc tóc nhanh luôn.',
      declineText: 'Để cuối tuần rảnh mình ghé Salon của cậu sau nha.',
      declineNpc: 'Nhất trí, khi nào cần đổi phong cách cứ báo trước để mình giữ ghế VIP.',
      relDelta: 4, moodDelta: 6, repDelta: 2
    },
    {
      kind: 'chat',
      text: 'Hôm trước có khách làm tóc bên mình hỏi địa chỉ mua đầm dự tiệc thanh lịch, mình chỉ ngay sang An Nhiên Boutique đấy.',
      options: [
        {
          label: 'Cảm ơn Khánh Vy nhiều lắm',
          replyText: 'Cảm ơn cậu đã tin tưởng giới thiệu! Hôm nào mình mời cậu một chầu cà phê nhé.',
          npcFollowup: 'Khách khen tiệm cậu tư vấn khéo lắm, hai tiệm mình cứ hỗ trợ nhau dài dài.',
          relDelta: 4, moodDelta: 4, repDelta: 2
        },
        {
          label: 'Mình cũng sẽ giới thiệu khách sang Salon',
          replyText: 'Khách mua đầm tiệc bên mình hay hỏi chỗ làm tóc, mình sẽ giới thiệu thẳng qua Khánh Vy.',
          npcFollowup: 'Quá tuyệt! Hợp tác đôi bên cùng có lợi thế này thì tiệm nào cũng đông khách.',
          relDelta: 5, moodDelta: 3, repDelta: 2
        }
      ]
    }
  ],
  tu_linh: [
    {
      kind: 'invite',
      eventTitle: 'Dạo phố & ngắm hoa tìm cảm hứng',
      text: 'Trời hôm nay mát dễ chịu quá An Nhiên ơi. Mình đang dạo ở {venue}, cậu ra hít thở không khí một chút cho đỡ mỏi mắt nhé?',
      acceptText: 'Đúng lúc mình cũng muốn thư giãn một chút, ra ngay đây!',
      acceptNpc: 'Mình đang đứng gần lối đi nhiều hoa ở {venue}, gặp cậu liền nhé.',
      declineText: 'Mình xử lý nốt mấy đơn hàng đã, hẹn Tú Linh buổi sau nha.',
      declineNpc: 'Cậu nhớ nghỉ ngơi đừng làm việc quá sức đó!',
      relDelta: 4, moodDelta: 6, repDelta: 0
    },
    {
      kind: 'chat',
      text: 'Mình vừa vẽ phác thảo vài họa tiết hoa nhí cổ điển, tự dưng nghĩ ngay tới phong cách nhẹ nhàng của tiệm cậu.',
      options: [
        {
          label: 'Cho mình xem bản phác thảo với',
          replyText: 'Họa tiết hoa nhí rất hợp dáng váy midi bên mình, hôm nào cho mình xem bản vẽ nhé!',
          npcFollowup: 'Chắc chắn rồi, mình sẽ mang sổ ký họa theo khi ghé tiệm cậu.',
          relDelta: 5, moodDelta: 4, repDelta: 1
        },
        {
          label: 'Cậu thật có mắt thẩm mỹ',
          replyText: 'Tú Linh lúc nào cũng tinh tế, nghe cậu khen phong cách tiệm mà mình vui quá.',
          npcFollowup: 'Cậu xứng đáng mà, tiệm An Nhiên lúc nào cũng ấm áp và chỉn chu.',
          relDelta: 4, moodDelta: 3, repDelta: 1
        }
      ]
    }
  ],
  minh_khoi: [
    {
      kind: 'event',
      eventTitle: 'Lời mời: Thử Thực đơn Mùa mới',
      text: 'An Nhiên ơi, bếp nhà hàng vừa hoàn thiện món tráng miệng mới. Mình đang ở {venue}, mời cậu qua dùng thử và cho nhận xét nhé.',
      acceptText: 'Mình nhận lời ngay, nghe tới món mới là thấy hào hứng rồi!',
      acceptNpc: 'Bàn góc yên tĩnh ở {venue} đã sẵn sàng chờ cậu.',
      declineText: 'Cảm ơn Minh Khôi, hôm nay mình bận kiểm kho mất rồi.',
      declineNpc: 'Không sao, phần bánh ngon mình vẫn dành cho cậu dịp tới.',
      relDelta: 5, moodDelta: 6, repDelta: 1
    },
    {
      kind: 'chat',
      text: 'Bữa tối ở nhà hàng dạo này nhiều thực khách mặc đồ rất chỉn chu. Có vẻ phong cách của An Nhiên Boutique đang lan tỏa khắp phố rồi.',
      options: [
        {
          label: 'Nghe vậy mình có thêm động lực',
          replyText: 'Cảm ơn Minh Khôi đã để ý, nghe khách mặc đồ tiệm mình đi ăn tối mà vui thật sự.',
          npcFollowup: 'Thành quả xứng đáng với công sức cậu bỏ ra đó. Cứ giữ vững phong độ nhé.',
          relDelta: 4, moodDelta: 4, repDelta: 2
        },
        {
          label: 'Cậu có cần đồng phục mới cho quán không?',
          replyText: 'Khi nào nhà hàng muốn đổi mẫu tạp dề hay sơ mi nhân viên, cứ nhắn mình tư vấn nhé.',
          npcFollowup: 'Ý tưởng hay đấy! Tháng tới mình sẽ đặt lịch bàn kỹ với cậu.',
          relDelta: 5, moodDelta: 3, repDelta: 2
        }
      ]
    }
  ],
  thanh_phong: [
    {
      kind: 'invite',
      eventTitle: 'Khảo sát xu hướng tại Trung tâm',
      text: 'Chào An Nhiên, mình đang có mặt ở {venue} để xem mặt bằng trưng bày mới. Cậu có muốn ghé qua trao đổi chút kinh nghiệm kinh doanh không?',
      acceptText: 'Rất sẵn lòng, mình qua {venue} gặp cậu ngay!',
      acceptNpc: 'Tốt lắm, mình đợi cậu ở sảnh chính {venue}.',
      declineText: 'Hôm nay mình đang bận tiếp khách tại tiệm, hẹn cậu sau nhé.',
      declineNpc: 'Hiểu rồi, công việc cửa hàng luôn ưu tiên hàng đầu. Chúc cậu đắt khách.',
      relDelta: 4, moodDelta: 3, repDelta: 2
    },
    {
      kind: 'chat',
      text: 'Thị trường bán lẻ tuần này sức mua tăng khá tốt. Cậu nhớ giữ tồn kho những mẫu bán chạy nhất để tránh hụt đơn VIP nhé.',
      options: [
        {
          label: 'Cảm ơn lời khuyên thực tế của cậu',
          replyText: 'Mình sẽ kiểm tra lại kho và nhập bổ sung ngay những mẫu đang bán chạy.',
          npcFollowup: 'Quyết đoán vậy rất tốt. Cần kết nối nguồn hàng mới cứ nhắn mình.',
          relDelta: 4, moodDelta: 2, repDelta: 2
        },
        {
          label: 'Mình đang chuẩn bị thêm chương trình ưu đãi',
          replyText: 'Mình tính kết hợp livestream giới thiệu bộ sưu tập mới để đẩy doanh số tuần này.',
          npcFollowup: 'Chiến lược thông minh đấy, nhớ thông báo giờ lên sóng để mình vào ủng hộ.',
          relDelta: 5, moodDelta: 3, repDelta: 2
        }
      ]
    }
  ],
  hoang_nam: [
    {
      kind: 'invite',
      eventTitle: 'Đi bộ thư giãn & trò chuyện',
      text: 'Này An Nhiên, đừng ngồi trong tiệm cả ngày nhé. Mình đang ở {venue}, ra đi dạo vài vòng cho thoải mái đầu óc không?',
      acceptText: 'Đi luôn, mình cũng đang cần nạp lại năng lượng!',
      acceptNpc: 'Chuẩn luôn, mình chờ cậu ngay lối vào {venue}.',
      declineText: 'Đợi mình xong ca bán này đã, hôm khác đi bù nha.',
      declineNpc: 'Nhớ uống đủ nước và giãn cơ một chút đó nhé!',
      relDelta: 4, moodDelta: 6, repDelta: 0
    },
    {
      kind: 'chat',
      text: 'Mấy mẫu đồ năng động, thoáng nhẹ bên cậu mặc đi tập hay dạo phố đều rất ổn. Bạn bè mình khen suốt.',
      options: [
        {
          label: 'Mình sẽ nhập thêm dòng thể thao nhẹ',
          replyText: 'Nghe Hoàng Nam góp ý là mình thấy tự tin nhập thêm các mẫu athleisure rồi.',
          npcFollowup: 'Quá chuẩn, khi nào có mẫu mới nhớ báo mình qua chọn vài bộ nhé.',
          relDelta: 4, moodDelta: 3, repDelta: 1
        },
        {
          label: 'Cậu mặc hợp nên bạn bè mới chú ý đấy',
          replyText: 'Nhờ Hoàng Nam mặc lên dáng đẹp nên mới thành người mẫu miễn phí cho tiệm mình!',
          npcFollowup: 'Haha nói khéo ghê, vậy lần sau qua mua nhớ ưu đãi nhẹ cho mình nha.',
          relDelta: 5, moodDelta: 4, repDelta: 1
        }
      ]
    }
  ],
  gia_huy: [
    {
      kind: 'event',
      eventTitle: 'Lời mời: Chụp ảnh Street-style Phố đêm',
      text: 'Ánh đèn ở {venue} hôm nay lên hình cực nghệ thuật luôn An Nhiên ơi! Cậu ghé qua làm vài tấm Lookbook quảng bá cho tiệm không?',
      acceptText: 'Nghe mê quá, mình qua {venue} chụp vài kiểu ngay!',
      acceptNpc: 'Mình mang sẵn máy ảnh ở {venue} rồi, đảm bảo ảnh lên cực nổi bật!',
      declineText: 'Tối nay mình cần nghỉ sớm, hẹn Gia Huy buổi chụp hôm khác nhé.',
      declineNpc: 'Ok cậu, khi nào có bộ đồ mới muốn chụp Lookbook cứ hú mình.',
      relDelta: 5, moodDelta: 5, repDelta: 3
    },
    {
      kind: 'chat',
      text: 'Mình vừa chỉnh xong vài tấm ảnh phố cổ tông màu phim ấm áp. Nhìn rất hợp làm nền trưng bày cho An Nhiên Boutique.',
      options: [
        {
          label: 'Cậu gửi mình xem với nhé',
          replyText: 'Tông màu ấm rất hợp không gian tiệm mình, cảm ơn Gia Huy nhiều lắm!',
          npcFollowup: 'Mình gửi liền đây, hy vọng giúp tiệm cậu có thêm cảm hứng trang trí.',
          relDelta: 4, moodDelta: 4, repDelta: 2
        },
        {
          label: 'Hôm nào hợp tác chụp bộ sưu tập mới',
          replyText: 'Đợt tới ra mắt bộ sưu tập mới, mình muốn mời Gia Huy làm nhiếp ảnh chính nhé.',
          npcFollowup: 'Nhận lời ngay không cần suy nghĩ! Chờ tin vui từ An Nhiên.',
          relDelta: 5, moodDelta: 4, repDelta: 2
        }
      ]
    }
  ]
};

const QUICK_PING_LINES = [
  {
    label: 'Hỏi thăm',
    playerText: 'Dạo này cậu thế nào? Hôm nay có kế hoạch gì thú vị không?',
    npcReplies: [
      'Mình vẫn khỏe, hôm nay lịch khá thoải mái. Cảm ơn An Nhiên đã hỏi thăm nhé!',
      'Mọi thứ đều ổn cả! Hôm nào rảnh mình lại ghé An Nhiên Boutique chơi nha.',
      'Đang rất vui vì nhận được tin nhắn từ cậu. Chúc tiệm hôm nay đông khách nhé!'
    ]
  },
  {
    label: 'Rủ ghé tiệm',
    playerText: 'Tiệm mình mới về vài mẫu đẹp lắm, rảnh cậu ghé An Nhiên Boutique xem thử nha.',
    npcReplies: [
      'Nghe hấp dẫn quá! Sắp xếp xong việc mình sẽ ghé qua xem liền.',
      'Nhớ giữ cho mình mấy mẫu hợp gu nhé, mình thích cách cậu phối đồ lắm.',
      'Chắc chắn rồi, đi ngang phố là mình sẽ tạt vào tiệm cậu ngay.'
    ]
  },
  {
    label: 'Chúc ngày vui',
    playerText: 'Chúc cậu một ngày thật nhiều năng lượng và niềm vui nhé!',
    npcReplies: [
      'Cảm ơn An Nhiên nhiều! Cậu cũng giữ sức khỏe và bán thật đắt hàng nha.',
      'Nhận lời chúc này là thấy ngày hôm nay nhẹ nhàng hẳn lên rồi.',
      'Cảm ơn cậu, mong sớm gặp lại cậu trên phố!'
    ]
  }
];

let store = null;
let inboxFilter = 'all'; // 'all' | 'unread' | 'invite'
let bgTimer = null;

function safeLoad() {
  if (store) return store;
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (parsed && typeof parsed === 'object' && parsed.threads) {
        store = parsed;
        return store;
      }
    }
  } catch (e) {}
  store = {
    threads: {},
    lastSeedKey: '',
    initialSeeded: false,
    pingDayByNpc: {},
    seq: 1
  };
  return store;
}

function safeSave() {
  if (!store) return;
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(store));
  } catch (e) {}
}

function getGameClock() {
  let day = 1;
  let hour = 9;
  let min = 0;
  if (window.HomeBridge && typeof window.HomeBridge.getShopClock === 'function') {
    try {
      const c = window.HomeBridge.getShopClock();
      if (c) {
        if (Number.isFinite(c.day)) day = c.day;
        if (Number.isFinite(c.hour)) hour = c.hour;
        else if (Number.isFinite(c.minutes)) hour = Math.floor(c.minutes / 60);
        if (Number.isFinite(c.minute)) min = c.minute;
        else if (Number.isFinite(c.minutes)) min = c.minutes % 60;
      }
    } catch (e) {}
  }
  const dayEl = document.getElementById('day');
  if (dayEl && dayEl.textContent) {
    const dNum = parseInt(dayEl.textContent.replace(/\D+/g, ''), 10);
    if (Number.isFinite(dNum) && dNum > 0) day = dNum;
  }
  const period = hour < 12 ? 'morning' : (hour < 18 ? 'afternoon' : 'evening');
  const hh = String(hour).padStart(2, '0');
  const mm = String(min).padStart(2, '0');
  return { day, hour, min, period, timeLabel: 'Ngày ' + day + ' · ' + hh + ':' + mm };
}

function getContactsMap() {
  const map = {};
  if (window.PhoneContactsBridge && typeof window.PhoneContactsBridge.getContacts === 'function') {
    const list = window.PhoneContactsBridge.getContacts() || [];
    for (const c of list) map[c.id] = c;
  }
  return map;
}

function resolveLiveVenue(npcId, hour) {
  if (window.CityNpcLife && typeof window.CityNpcLife.getNpcCurrentLocation === 'function') {
    const loc = window.CityNpcLife.getNpcCurrentLocation(npcId, hour);
    if (loc && loc.venueId && VENUE_LABELS[loc.venueId]) {
      return { venueId: loc.venueId, venueName: loc.venueName || VENUE_LABELS[loc.venueId] };
    }
  }
  const fallbackId = FALLBACK_NPC_VENUE[npcId] || 'cafe';
  return { venueId: fallbackId, venueName: VENUE_LABELS[fallbackId] || 'Quán cà phê Bảo Ngọc' };
}

function ensureThread(npcId) {
  const st = safeLoad();
  if (!st.threads[npcId]) {
    st.threads[npcId] = { npcId, unread: 0, lastTs: 0, messages: [] };
  }
  return st.threads[npcId];
}

function appendNpcProactive(npcId, scriptIdx, clk) {
  const scripts = PROACTIVE_SCRIPTS[npcId];
  if (!scripts || !scripts.length) return false;
  const tpl = scripts[scriptIdx % scripts.length];
  const st = safeLoad();
  const th = ensureThread(npcId);
  const live = resolveLiveVenue(npcId, clk.hour);
  const text = tpl.text.replace(/\{venue\}/g, live.venueName);

  const msg = {
    id: 'm_' + (st.seq++),
    from: 'npc',
    kind: tpl.kind || 'chat',
    text,
    timeLabel: clk.timeLabel,
    ts: Date.now()
  };

  if (tpl.kind === 'invite' || tpl.kind === 'event') {
    msg.eventTitle = tpl.eventTitle || 'Lời mời gặp mặt';
    msg.venueId = live.venueId;
    msg.venueName = live.venueName;
    msg.inviteStatus = 'pending';
    msg.acceptText = tpl.acceptText.replace(/\{venue\}/g, live.venueName);
    msg.acceptNpc = tpl.acceptNpc.replace(/\{venue\}/g, live.venueName);
    msg.declineText = tpl.declineText;
    msg.declineNpc = tpl.declineNpc;
    msg.relDelta = tpl.relDelta || 4;
    msg.moodDelta = tpl.moodDelta || 5;
    msg.repDelta = tpl.repDelta || 0;
  } else if (Array.isArray(tpl.options)) {
    msg.options = tpl.options.map(o => ({ ...o }));
    msg.chosen = -1;
  }

  th.messages.push(msg);
  if (th.messages.length > 24) th.messages = th.messages.slice(-24);
  th.unread = (th.unread || 0) + 1;
  th.lastTs = msg.ts;
  safeSave();
  return true;
}

function tickProactive() {
  const st = safeLoad();
  const clk = getGameClock();
  const seedKey = clk.day + '-' + clk.period;
  let changed = false;

  if (!st.initialSeeded) {
    appendNpcProactive('bao_ngoc', 0, clk);
    appendNpcProactive('minh_anh', 0, clk);
    st.initialSeeded = true;
    st.lastSeedKey = seedKey;
    safeSave();
    changed = true;
  } else if (st.lastSeedKey !== seedKey) {
    const npcIds = Object.keys(PROACTIVE_SCRIPTS);
    const periodOffset = clk.period === 'morning' ? 0 : (clk.period === 'afternoon' ? 3 : 6);
    const pickIdx = (clk.day * 2 + periodOffset) % npcIds.length;
    const npcId = npcIds[pickIdx];
    const th = st.threads[npcId];
    const scriptIdx = th ? th.messages.filter(m => m.from === 'npc').length : 0;
    appendNpcProactive(npcId, scriptIdx, clk);
    st.lastSeedKey = seedKey;
    safeSave();
    playSfx('msg');
    changed = true;
  }

  updateHudBadges();
  return changed;
}

function getTotalUnread() {
  const st = safeLoad();
  let total = 0;
  for (const k of Object.keys(st.threads)) {
    total += Math.max(0, st.threads[k].unread || 0);
  }
  return total;
}

function getLatestUnreadPreview() {
  const st = safeLoad();
  const cmap = getContactsMap();
  let best = null;
  for (const k of Object.keys(st.threads)) {
    const th = st.threads[k];
    if ((th.unread || 0) > 0 && th.messages.length) {
      if (!best || (th.lastTs || 0) > (best.lastTs || 0)) {
        best = th;
      }
    }
  }
  if (!best) return '';
  const last = best.messages[best.messages.length - 1];
  const name = (cmap[best.npcId] && cmap[best.npcId].name) || best.npcId;
  return 'Tin mới từ ' + name + ': ' + last.text;
}

function updateHudBadges() {
  const unread = getTotalUnread();
  const navBtn = document.getElementById('navPhoneBtn');
  if (navBtn) {
    let badge = document.getElementById('navPhoneUnreadBadge');
    if (!badge) {
      badge = document.createElement('span');
      badge.id = 'navPhoneUnreadBadge';
      badge.className = 'ip18-nav-badge';
      navBtn.style.position = 'relative';
      navBtn.appendChild(badge);
    }
    badge.textContent = unread > 9 ? '9+' : String(unread);
    badge.hidden = unread <= 0;
  }
  const appBadge = document.getElementById('ip18MsgBadge');
  if (appBadge) {
    appBadge.textContent = unread > 9 ? '9+' : String(unread);
    appBadge.hidden = unread <= 0;
  }
}

function applyReward(npcId, relDelta, moodDelta, repDelta) {
  if (window.PhoneContactsBridge && typeof window.PhoneContactsBridge.applyMessageReward === 'function') {
    try {
      window.PhoneContactsBridge.applyMessageReward(npcId, relDelta || 0, moodDelta || 0, repDelta || 0);
      return;
    } catch (e) {}
  }
}

function playSfx(name) {
  if (window.SoundFX && typeof window.SoundFX.play === 'function') {
    try { window.SoundFX.play(name || 'tap'); } catch (e) {}
  }
}

function openVenueDirect(venueId) {
  if (window.AnPhone && typeof window.AnPhone.close === 'function') {
    window.AnPhone.close();
  }
  if (window.Home25D && typeof window.Home25D.isOpen === 'function' && window.Home25D.isOpen()) {
    try { window.Home25D.close(false); } catch (e) {}
  }
  const opener = VENUE_OPENERS[venueId];
  if (typeof opener === 'function') {
    setTimeout(() => {
      try { opener(); } catch (e) {}
    }, 60);
    return true;
  }
  if (window.IsoCityScene && typeof window.IsoCityScene.open === 'function') {
    setTimeout(() => {
      try { window.IsoCityScene.open(venueId); } catch (e) {}
    }, 60);
    return true;
  }
  return false;
}

function chooseOption(npcId, msgId, optIdx) {
  const st = safeLoad();
  const th = st.threads[npcId];
  if (!th) return false;
  const msg = th.messages.find(m => m.id === msgId);
  if (!msg || !Array.isArray(msg.options) || msg.chosen >= 0) return false;
  const opt = msg.options[optIdx];
  if (!opt) return false;

  msg.chosen = optIdx;
  const clk = getGameClock();
  th.messages.push({
    id: 'm_' + (st.seq++),
    from: 'player',
    kind: 'chat',
    text: opt.replyText,
    timeLabel: clk.timeLabel,
    ts: Date.now()
  });
  th.messages.push({
    id: 'm_' + (st.seq++),
    from: 'npc',
    kind: 'chat',
    text: opt.npcFollowup,
    timeLabel: clk.timeLabel,
    ts: Date.now() + 1
  });
  const rewardParts = [];
  if (opt.relDelta) rewardParts.push('+' + opt.relDelta + ' thân thiết');
  if (opt.moodDelta) rewardParts.push('+' + opt.moodDelta + ' tâm trạng');
  if (opt.repDelta) rewardParts.push('+' + opt.repDelta + ' Danh tiếng');
  if (rewardParts.length) {
    th.messages.push({
      id: 'm_' + (st.seq++),
      from: 'system',
      text: 'Phần thưởng tương tác: ' + rewardParts.join(' · '),
      ts: Date.now() + 2
    });
  }
  th.lastTs = Date.now() + 2;
  th.unread = 0;
  applyReward(npcId, opt.relDelta, opt.moodDelta, opt.repDelta);
  playSfx('heart');
  safeSave();
  updateHudBadges();
  return true;
}

function respondInvite(npcId, msgId, accept) {
  const st = safeLoad();
  const th = st.threads[npcId];
  if (!th) return false;
  const msg = th.messages.find(m => m.id === msgId);
  if (!msg || msg.inviteStatus !== 'pending') return false;

  const clk = getGameClock();
  msg.inviteStatus = accept ? 'accepted' : 'declined';
  th.messages.push({
    id: 'm_' + (st.seq++),
    from: 'player',
    kind: 'chat',
    text: accept ? msg.acceptText : msg.declineText,
    timeLabel: clk.timeLabel,
    ts: Date.now()
  });
  th.messages.push({
    id: 'm_' + (st.seq++),
    from: 'npc',
    kind: 'chat',
    text: accept ? msg.acceptNpc : msg.declineNpc,
    timeLabel: clk.timeLabel,
    ts: Date.now() + 1
  });
  if (accept) {
    const rewardParts = [];
    if (msg.relDelta) rewardParts.push('+' + msg.relDelta + ' thân thiết');
    if (msg.moodDelta) rewardParts.push('+' + msg.moodDelta + ' tâm trạng');
    if (msg.repDelta) rewardParts.push('+' + msg.repDelta + ' Danh tiếng');
    if (rewardParts.length) {
      th.messages.push({
        id: 'm_' + (st.seq++),
        from: 'system',
        text: 'Đã nhận lời mời: ' + rewardParts.join(' · '),
        ts: Date.now() + 2
      });
    }
    applyReward(npcId, msg.relDelta, msg.moodDelta, msg.repDelta);
    playSfx('heart');
  } else {
    playSfx('tap');
  }
  th.lastTs = Date.now() + 2;
  th.unread = 0;
  safeSave();
  updateHudBadges();

  if (accept && msg.venueId) {
    openVenueDirect(msg.venueId);
  }
  return true;
}

function sendQuickPing(npcId, pingIdx) {
  const st = safeLoad();
  const clk = getGameClock();
  const tpl = QUICK_PING_LINES[pingIdx % QUICK_PING_LINES.length];
  const th = ensureThread(npcId);
  const reply = tpl.npcReplies[(clk.day + pingIdx + npcId.length) % tpl.npcReplies.length];

  th.messages.push({
    id: 'm_' + (st.seq++),
    from: 'player',
    kind: 'chat',
    text: tpl.playerText,
    timeLabel: clk.timeLabel,
    ts: Date.now()
  });
  th.messages.push({
    id: 'm_' + (st.seq++),
    from: 'npc',
    kind: 'chat',
    text: reply,
    timeLabel: clk.timeLabel,
    ts: Date.now() + 1
  });

  const pingKey = npcId + ':' + clk.day;
  if (!st.pingDayByNpc) st.pingDayByNpc = {};
  if (!st.pingDayByNpc[pingKey]) {
    st.pingDayByNpc[pingKey] = true;
    applyReward(npcId, 2, 2, 0);
    th.messages.push({
      id: 'm_' + (st.seq++),
      from: 'system',
      text: 'Nhắn tin hỏi thăm hôm nay: +2 thân thiết · +2 tâm trạng',
      ts: Date.now() + 2
    });
    playSfx('heart');
  } else {
    playSfx('tap');
  }
  th.lastTs = Date.now() + 2;
  th.unread = 0;
  safeSave();
  updateHudBadges();
  return true;
}

function pushQuickExchange(npcId, playerText, npcReply) {
  const st = safeLoad();
  const clk = getGameClock();
  const th = ensureThread(npcId);
  th.messages.push({
    id: 'm_' + (st.seq++),
    from: 'player',
    kind: 'chat',
    text: playerText || 'Chào cậu, hôm nay cậu có khỏe không?',
    timeLabel: clk.timeLabel,
    ts: Date.now()
  });
  if (npcReply) {
    th.messages.push({
      id: 'm_' + (st.seq++),
      from: 'npc',
      kind: 'chat',
      text: npcReply,
      timeLabel: clk.timeLabel,
      ts: Date.now() + 1
    });
  }
  th.lastTs = Date.now() + 1;
  th.unread = 0;
  safeSave();
  updateHudBadges();
}

function markRead(npcId) {
  const st = safeLoad();
  if (st.threads[npcId] && st.threads[npcId].unread > 0) {
    st.threads[npcId].unread = 0;
    safeSave();
    updateHudBadges();
  }
}

function escHtml(s) {
  return String(s || '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function renderInbox(containerEl, onBackHome, onOpenThread) {
  if (!containerEl) return;
  tickProactive();
  const st = safeLoad();
  const cmap = getContactsMap();
  const V = '?v=' + (window.APP_VERSION || '7.9.0');
  const clk = getGameClock();

  const allNpcIds = Object.keys(PROACTIVE_SCRIPTS);
  const rows = allNpcIds.map(id => {
    const th = st.threads[id] || { npcId: id, unread: 0, lastTs: 0, messages: [] };
    const c = cmap[id] || { id, name: id, job: 'Cư dân thành phố', portraitReal: 'Assets/ui/phone_wallpaper.webp', accent: '#d8b48a', rel: 0 };
    const lastMsg = th.messages.length ? th.messages[th.messages.length - 1] : null;
    const hasPendingInvite = th.messages.some(m => (m.kind === 'invite' || m.kind === 'event') && m.inviteStatus === 'pending');
    const live = resolveLiveVenue(id, clk.hour);
    return { id, th, c, lastMsg, hasPendingInvite, live };
  });

  rows.sort((a, b) => {
    if ((b.th.unread > 0) !== (a.th.unread > 0)) return b.th.unread > 0 ? 1 : -1;
    if (b.hasPendingInvite !== a.hasPendingInvite) return b.hasPendingInvite ? 1 : -1;
    return (b.th.lastTs || 0) - (a.th.lastTs || 0);
  });

  const filtered = rows.filter(r => {
    if (inboxFilter === 'unread') return (r.th.unread || 0) > 0;
    if (inboxFilter === 'invite') return r.hasPendingInvite;
    return true;
  });

  const totalUnread = getTotalUnread();
  const pendingInvites = rows.filter(r => r.hasPendingInvite).length;
  const tabs = [
    ['all', 'Tất cả (' + rows.length + ')'],
    ['unread', 'Chưa đọc (' + totalUnread + ')'],
    ['invite', 'Lời mời (' + pendingInvites + ')']
  ];

  containerEl.innerHTML =
    '<div class="ipc-head">' +
      '<button type="button" class="ipc-back" id="ipmBackHome">‹ Màn hình</button>' +
      '<div class="ipc-title">Tin nhắn</div>' +
      '<span class="ipc-count">' + (totalUnread > 0 ? totalUnread + ' mới' : 'Đã xem') + '</span>' +
    '</div>' +
    '<div class="ipc-tabs">' +
      tabs.map(([k, lbl]) => '<button type="button" class="ipc-tab' + (inboxFilter === k ? ' active' : '') + '" data-ipm-tab="' + k + '">' + lbl + '</button>').join('') +
    '</div>' +
    '<div class="ipm-list">' +
      (filtered.length ? filtered.map(r => {
        const preview = r.lastMsg
          ? (r.lastMsg.from === 'player' ? 'Bạn: ' : '') + r.lastMsg.text
          : 'Chưa có tin nhắn · Đang ở ' + r.live.venueName;
        return (
          '<button type="button" class="ipm-row' + ((r.th.unread || 0) > 0 ? ' is-unread' : '') + '" data-ipm-open="' + r.id + '">' +
            '<span class="ipc-av" style="border-color:' + (r.c.accent || '#d8b48a') + '">' +
              '<img src="' + (r.c.portraitReal || r.c.portrait || '') + V + '" alt="">' +
              ((r.th.unread || 0) > 0 ? '<span class="ipm-dot"></span>' : '') +
            '</span>' +
            '<span class="ipm-info">' +
              '<span class="ipm-top">' +
                '<b>' + escHtml(r.c.name) + '</b>' +
                (r.hasPendingInvite ? '<span class="ipm-inv-tag">Lời mời</span>' : '<small>' + escHtml(r.lastMsg ? r.lastMsg.timeLabel : r.live.venueName) + '</small>') +
              '</span>' +
              '<span class="ipm-preview">' + escHtml(preview) + '</span>' +
              '<span class="ipm-loc">Đang ở: ' + escHtml(r.live.venueName) + '</span>' +
            '</span>' +
          '</button>'
        );
      }).join('') : '<div class="ipc-empty">Chưa có hội thoại nào trong mục này.</div>') +
    '</div>';

  const backBtn = containerEl.querySelector('#ipmBackHome');
  if (backBtn) backBtn.onclick = () => { playSfx('tap'); if (onBackHome) onBackHome(); };
  containerEl.querySelectorAll('[data-ipm-tab]').forEach(btn => {
    btn.onclick = () => {
      playSfx('tap');
      inboxFilter = btn.getAttribute('data-ipm-tab');
      renderInbox(containerEl, onBackHome, onOpenThread);
    };
  });
  containerEl.querySelectorAll('[data-ipm-open]').forEach(btn => {
    btn.onclick = () => {
      playSfx('tap');
      const id = btn.getAttribute('data-ipm-open');
      if (onOpenThread) onOpenThread(id);
    };
  });
}

function renderThread(containerEl, npcId, onBackInbox) {
  if (!containerEl) return;
  markRead(npcId);
  const st = safeLoad();
  const th = ensureThread(npcId);
  const cmap = getContactsMap();
  const c = cmap[npcId] || { id: npcId, name: npcId, job: 'Cư dân', portraitReal: '', accent: '#d8b48a', rel: 0 };
  const clk = getGameClock();
  const live = resolveLiveVenue(npcId, clk.hour);
  const V = '?v=' + (window.APP_VERSION || '7.9.0');

  const bubblesHtml = th.messages.length ? th.messages.map(m => {
    if (m.from === 'system') {
      return '<div class="ipm-sys">' + escHtml(m.text) + '</div>';
    }
    const isMe = m.from === 'player';
    let extraHtml = '';

    if (!isMe && (m.kind === 'invite' || m.kind === 'event')) {
      const statusTxt = m.inviteStatus === 'accepted'
        ? '<span class="ipm-card-status is-ok">Đã nhận lời</span>'
        : (m.inviteStatus === 'declined'
            ? '<span class="ipm-card-status is-no">Đã hẹn dịp khác</span>'
            : '<div class="ipm-card-acts">' +
                '<button type="button" class="ipm-act-go" data-ipm-accept="' + m.id + '">' + (m.kind === 'event' ? 'Tham dự ngay' : 'Nhận lời & đi ngay') + '</button>' +
                '<button type="button" class="ipm-act-no" data-ipm-decline="' + m.id + '">Để dịp khác</button>' +
              '</div>');
      extraHtml =
        '<div class="ipm-invite-card">' +
          '<div class="ipm-card-title">' + escHtml(m.eventTitle || 'Lời mời gặp mặt') + '</div>' +
          '<div class="ipm-card-place">Địa điểm: ' + escHtml(m.venueName || live.venueName) + '</div>' +
          statusTxt +
        '</div>';
    } else if (!isMe && Array.isArray(m.options) && m.chosen < 0) {
      extraHtml =
        '<div class="ipm-opts">' +
          m.options.map((opt, idx) =>
            '<button type="button" class="ipm-opt-btn" data-ipm-opt="' + m.id + ':' + idx + '">' + escHtml(opt.label) + '</button>'
          ).join('') +
        '</div>';
    }

    return (
      '<div class="ipm-msg ' + (isMe ? 'is-me' : 'is-npc') + '">' +
        '<div class="ipm-bubble">' +
          '<p>' + escHtml(m.text) + '</p>' +
          extraHtml +
          (m.timeLabel ? '<span class="ipm-time">' + escHtml(m.timeLabel) + '</span>' : '') +
        '</div>' +
      '</div>'
    );
  }).join('') : '<div class="ipm-sys">Hãy gửi lời chào để bắt đầu trò chuyện cùng ' + escHtml(c.name) + '.</div>';

  containerEl.innerHTML =
    '<div class="ipc-head">' +
      '<button type="button" class="ipc-back" id="ipmBackInbox">‹ Tin nhắn</button>' +
      '<div class="ipm-thread-head">' +
        '<img class="ipm-mini-av" src="' + (c.portraitReal || c.portrait || '') + V + '" alt="">' +
        '<div><b>' + escHtml(c.name) + '</b><small>' + escHtml(live.venueName) + '</small></div>' +
      '</div>' +
      '<button type="button" class="ipm-go-btn" id="ipmGoVenue" title="Tới địa điểm NPC đang có mặt">Tới gặp</button>' +
    '</div>' +
    '<div class="ipm-chat-scroll" id="ipmChatScroll">' + bubblesHtml + '</div>' +
    '<div class="ipm-composer">' +
      '<div class="ipm-comp-label">Nhắn nhanh:</div>' +
      '<div class="ipm-comp-row">' +
        QUICK_PING_LINES.map((p, i) => '<button type="button" class="ipm-ping-btn" data-ipm-ping="' + i + '">' + escHtml(p.label) + '</button>').join('') +
      '</div>' +
    '</div>';

  const scroll = containerEl.querySelector('#ipmChatScroll');
  if (scroll) scroll.scrollTop = scroll.scrollHeight;

  const backBtn = containerEl.querySelector('#ipmBackInbox');
  if (backBtn) backBtn.onclick = () => { playSfx('tap'); if (onBackInbox) onBackInbox(); };

  const goBtn = containerEl.querySelector('#ipmGoVenue');
  if (goBtn) goBtn.onclick = () => { playSfx('tap'); openVenueDirect(live.venueId); };

  containerEl.querySelectorAll('[data-ipm-opt]').forEach(btn => {
    btn.onclick = () => {
      const [mid, idxStr] = btn.getAttribute('data-ipm-opt').split(':');
      if (chooseOption(npcId, mid, parseInt(idxStr, 10))) {
        renderThread(containerEl, npcId, onBackInbox);
      }
    };
  });

  containerEl.querySelectorAll('[data-ipm-accept]').forEach(btn => {
    btn.onclick = () => {
      const mid = btn.getAttribute('data-ipm-accept');
      respondInvite(npcId, mid, true);
    };
  });

  containerEl.querySelectorAll('[data-ipm-decline]').forEach(btn => {
    btn.onclick = () => {
      const mid = btn.getAttribute('data-ipm-decline');
      if (respondInvite(npcId, mid, false)) {
        renderThread(containerEl, npcId, onBackInbox);
      }
    };
  });

  containerEl.querySelectorAll('[data-ipm-ping]').forEach(btn => {
    btn.onclick = () => {
      const idx = parseInt(btn.getAttribute('data-ipm-ping'), 10);
      if (sendQuickPing(npcId, idx)) {
        renderThread(containerEl, npcId, onBackInbox);
      }
    };
  });
}

function initBackgroundSync() {
  setTimeout(() => {
    tickProactive();
  }, 1200);
  if (bgTimer) clearInterval(bgTimer);
  bgTimer = setInterval(() => {
    tickProactive();
  }, 20000);
}

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', initBackgroundSync);
} else {
  initBackgroundSync();
}

window.AnPhoneMessages = {
  tickProactive,
  getTotalUnread,
  getLatestUnreadPreview,
  updateHudBadges,
  renderInbox,
  renderThread,
  pushQuickExchange,
  chooseOption,
  respondInvite,
  sendQuickPing,
  openVenueDirect,
};
})();
