/* An Nhiên Boutique v7.13.15 — StyleFeed Social Network App (Synced Outfit + Gradual Score-Based Likes & Comments) */
(() => {
'use strict';

const STORAGE_KEY = 'an-nhien-phone-social-v1';

const VENUE_BACKDROPS = {
  cafe:        'Assets/Cafe/table_set.webp',
  park:        'Assets/Park/tree_blossom.webp',
  restaurant:  'Assets/Restaurant/dining_table.webp',
  mall:        'Assets/Mall/luxury_boutique.webp',
  salon:       'Assets/Salon/styling_station.webp',
  resort:      'Assets/Resort/photo_gazebo.webp',
  nightmarket: 'Assets/NightMarket/lantern_arch.webp',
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

const NPC_FEED_TEMPLATES = [
  {
    authorId: 'minh_anh',
    venueId: 'resort',
    styleTag: 'Thanh lịch',
    caption: 'Hoàng hôn ven sông hôm nay dịu nhẹ quá. Khoác thêm chiếc váy lụa tông kem vừa chọn ở An Nhiên Boutique là đúng chuẩn nghỉ dưỡng.',
    baseLikes: 28,
    seedComments: [
      { authorId: 'khanh_vy', authorName: 'Khánh Vy', text: 'Tông màu kem lên da sáng lắm luôn chị ơi!' },
      { authorId: 'bao_ngoc', authorName: 'Bảo Ngọc', text: 'Góc chụp này đẹp quá, hôm nào rủ An Nhiên đi cùng nhé.' }
    ],
    quickComments: [
      { label: 'Bộ này hợp chị lắm!', text: 'Tông kem lụa này tôn dáng chị Minh Anh lắm luôn ạ!', npcReply: 'Cảm ơn An Nhiên đã chọn mẫu quá chuẩn gu cho mình nhé!' },
      { label: 'Góc chụp rất thanh lịch', text: 'Ánh sáng hoàng hôn kết hợp bộ váy nhìn sang thật sự.', npcReply: 'Bữa sau có mẫu mới về nhớ nhắn mình qua thử đầu tiên nha.' }
    ]
  },
  {
    authorId: 'bao_ngoc',
    venueId: 'cafe',
    styleTag: 'Cổ điển',
    caption: 'Mẻ cà phê sáng mới rang thơm khắp góc phố. Hôm nay chọn áo blouse cổ nơ nhẹ nhàng để đón khách quen ghé quán.',
    baseLikes: 24,
    seedComments: [
      { authorId: 'tu_linh', authorName: 'Tú Linh', text: 'Nhìn ấm áp quá, lát nữa mình ghé gọi một ly trà đào nhé!' }
    ],
    quickComments: [
      { label: 'Phong cách rất dịu dàng', text: 'Áo cổ nơ hợp với không gian quán cà phê của Bảo Ngọc quá!', npcReply: 'Cảm ơn cậu, hôm nào rảnh qua quán tớ mời bánh mới ra lò nha.' },
      { label: 'Sáng nay quán đông khách nhé', text: 'Chúc Bảo Ngọc một ngày bán thật đắt hàng nhé!', npcReply: 'Cảm ơn An Nhiên, chúc tiệm cậu cũng chốt thật nhiều đơn VIP!' }
    ]
  },
  {
    authorId: 'khanh_vy',
    venueId: 'salon',
    styleTag: 'Tiệc tối',
    caption: 'Vừa hoàn thiện kiểu tóc uốn sóng nhẹ cho khách chuẩn bị đi tiệc tối. Chỉ cần thêm một chiếc đầm lụa trễ vai nữa là hoàn hảo.',
    baseLikes: 31,
    seedComments: [
      { authorId: 'minh_anh', authorName: 'Minh Anh', text: 'Kiểu sóng này giữ nếp tự nhiên quá Khánh Vy ơi.' }
    ],
    quickComments: [
      { label: 'Kiểu tóc sang quá!', text: 'Kiểu sóng nhẹ này phối cùng đầm tiệc bên tiệm mình là hết ý luôn.', npcReply: 'Chuẩn luôn, khách nào hỏi váy tiệc mình chỉ ngay sang An Nhiên Boutique!' },
      { label: 'Hôm nào ghé làm tóc nhé', text: 'Đợi cuối tuần rảnh mình qua Salon nhờ Khánh Vy tư vấn kiểu mới nha.', npcReply: 'Lúc nào cũng sẵn sàng giữ ghế đẹp nhất cho An Nhiên.' }
    ]
  },
  {
    authorId: 'gia_huy',
    venueId: 'nightmarket',
    styleTag: 'Dạo phố',
    caption: 'Đèn lồng phố cổ tối nay lên màu ấm đẹp bất ngờ. Ai muốn chụp một bộ ảnh street-style mang hơi hướng điện ảnh thì ghé chợ đêm nhé.',
    baseLikes: 35,
    seedComments: [
      { authorId: 'hoang_nam', authorName: 'Hoàng Nam', text: 'Góc máy đỉnh quá ông ơi, nhìn như poster phim luôn.' }
    ],
    quickComments: [
      { label: 'Màu ảnh quá nghệ thuật', text: 'Ánh đèn lồng lên tông màu phim nhìn cuốn mắt quá Gia Huy ơi!', npcReply: 'Cảm ơn An Nhiên, hôm nào tiệm ra mẫu mới mình chụp Lookbook miễn phí cho nhé.' },
      { label: 'Hẹn một buổi chụp Lookbook', text: 'Bộ sưu tập tới nhất định phải mời Gia Huy bấm máy rồi!', npcReply: 'Nhận kèo ngay, mình chuẩn bị sẵn ống kính chân dung đẹp nhất!' }
    ]
  },
  {
    authorId: 'tu_linh',
    venueId: 'park',
    styleTag: 'Cổ điển',
    caption: 'Ngồi dưới tán hoa giấy phác thảo vài mẫu họa tiết mùa mới. Thỉnh thoảng chậm lại một nhịp mới thấy thành phố này bình yên đến vậy.',
    baseLikes: 22,
    seedComments: [
      { authorId: 'bao_ngoc', authorName: 'Bảo Ngọc', text: 'Đúng chất Tú Linh luôn, nhìn bức ảnh là thấy dịu mát.' }
    ],
    quickComments: [
      { label: 'Khung cảnh bình yên quá', text: 'Nhìn ảnh của Tú Linh xong mình cũng muốn ra công viên hít thở một chút.', npcReply: 'Cậu rảnh cứ ra dạo cùng mình nhé, đi bộ một vòng là khỏe ngay.' },
      { label: 'Mong xem bản vẽ mới', text: 'Họa tiết hoa giấy mà in lên váy lụa chắc chắn sẽ bán chạy lắm!', npcReply: 'Hôm nào hoàn thiện mình mang qua tiệm cho An Nhiên xem đầu tiên.' }
    ]
  },
  {
    authorId: 'minh_khoi',
    venueId: 'restaurant',
    styleTag: 'Thanh lịch',
    caption: 'Hoàn tất khâu bày trí bàn tiệc tối cùng thực đơn tráng miệng mới. Một bộ trang phục chỉnh tề luôn khiến bữa tối trở nên đáng nhớ hơn.',
    baseLikes: 27,
    seedComments: [
      { authorId: 'thanh_phong', authorName: 'Thanh Phong', text: 'Cuối tuần này cho anh đặt một bàn tiếp đối tác nhé Khôi.' }
    ],
    quickComments: [
      { label: 'Không gian rất sang trọng', text: 'Bàn tiệc bày trí tinh tế quá, rất hợp phong cách thanh lịch!', npcReply: 'Cảm ơn An Nhiên, bữa nào rảnh ghé nhà hàng mình mời món tráng miệng mới.' },
      { label: 'Chúc nhà hàng đông khách', text: 'Chúc bếp nhà hàng tối nay kín bàn nhé Minh Khôi!', npcReply: 'Cảm ơn cậu nhiều, chúc An Nhiên Boutique cũng luôn rực rỡ.' }
    ]
  },
  {
    authorId: 'thanh_phong',
    venueId: 'mall',
    styleTag: 'Thanh lịch',
    caption: 'Đi khảo sát các gian hàng thời trang tại Trung tâm Thương mại. Điểm khác biệt lớn nhất vẫn là sự tinh tế trong cách chọn chất liệu.',
    baseLikes: 19,
    seedComments: [
      { authorId: 'minh_khoi', authorName: 'Minh Khôi', text: 'Góc nhìn chuẩn dân kinh doanh luôn anh Phong.' }
    ],
    quickComments: [
      { label: 'Rất đồng tình về chất liệu', text: 'Đúng vậy ạ, tiệm mình cũng luôn ưu tiên chất vải đẹp để giữ khách lâu dài.', npcReply: 'Đó chính là lý do An Nhiên Boutique ngày càng có uy tín trên phố đấy.' },
      { label: 'Cảm ơn góc nhìn hay', text: 'Nghe anh chia sẻ giúp mình có thêm ý tưởng bày trí cửa hàng.', npcReply: 'Cần trao đổi thêm về trưng bày cứ nhắn mình bất cứ lúc nào.' }
    ]
  },
  {
    authorId: 'hoang_nam',
    venueId: 'park',
    styleTag: 'Năng động',
    caption: 'Hoàn thành 5km chạy bộ buổi sáng quanh công viên. Trang phục thoáng nhẹ giúp buổi tập hiệu quả hơn hẳn.',
    baseLikes: 26,
    seedComments: [
      { authorId: 'gia_huy', authorName: 'Gia Huy', text: 'Năng lượng buổi sáng nhìn đã thấy tỉnh táo rồi!' }
    ],
    quickComments: [
      { label: 'Tinh thần thể thao quá đỉnh', text: 'Ngưỡng mộ kỷ luật tập luyện mỗi sáng của Hoàng Nam luôn!', npcReply: 'Cậu cũng nhớ vận động nhẹ sau giờ bán hàng để giữ sức nhé!' },
      { label: 'Đồ năng động rất hợp dáng', text: 'Tông đồ thể thao gọn gàng này rất hợp phong cách của cậu.', npcReply: 'Hôm nào tiệm về mẫu năng động mới nhớ nhắn mình qua xem nha.' }
    ]
  }
];

const PLAYER_STYLE_OPTIONS = ['Thanh lịch', 'Dạo phố', 'Tiệc tối', 'Cổ điển', 'Năng động'];

const PLAYER_CAPTION_PRESETS = [
  'Gợi ý phối đồ hôm nay tại An Nhiên Boutique: nhẹ nhàng, tinh tế và dễ ứng dụng cả ngày dài.',
  'Vừa hoàn thiện một set đồ mới trong tủ đồ của tiệm. Mọi người thấy bảng màu này có hợp mùa này không?',
  'Một chút cảm hứng thời trang cho ngày mới đầy năng lượng. Ghé An Nhiên Boutique để thử đồ trực tiếp nhé!',
  'Phong cách tối giản nhưng vẫn giữ điểm nhấn riêng biệt — bộ trang phục yêu thích nhất tuần này của mình.'
];

const NPC_AUTO_REACTIONS = {
  'Thanh lịch': [
    { id: 'minh_anh', name: 'Minh Anh', text: 'Phối màu quá tinh tế luôn An Nhiên ơi, nhìn rất có gu!' },
    { id: 'thanh_phong', name: 'Thanh Phong', text: 'Bộ này rất hợp khách công sở cao cấp, chắc chắn sẽ đắt hàng.' },
    { id: 'minh_khoi', name: 'Minh Khôi', text: 'Khí chất nhẹ nhàng mà sang trọng quá, chấm điểm tuyệt đối luôn!' },
    { id: 'khanh_vy', name: 'Khánh Vy', text: 'Từng chi tiết phụ kiện ăn ý với tổng thể ghê, mai cho mình qua thử nhé.' }
  ],
  'Dạo phố': [
    { id: 'gia_huy', name: 'Gia Huy', text: 'Set đồ này ra phố chụp ảnh là lên hình cực nổi bật luôn!' },
    { id: 'bao_ngoc', name: 'Bảo Ngọc', text: 'Trẻ trung và thoải mái quá, mặc đi uống cà phê hết ý.' },
    { id: 'hoang_nam', name: 'Hoàng Nam', text: 'Gọn gàng, năng động mà vẫn giữ nét riêng của An Nhiên Boutique.' },
    { id: 'tu_linh', name: 'Tú Linh', text: 'Màu sắc phối nhẹ mắt lắm, nhìn là thấy cảm hứng dạo phố liền.' }
  ],
  'Tiệc tối': [
    { id: 'khanh_vy', name: 'Khánh Vy', text: 'Xuất sắc! Phối thêm kiểu tóc sóng nhẹ nữa là tâm điểm buổi tiệc.' },
    { id: 'minh_khoi', name: 'Minh Khôi', text: 'Bộ trang phục sang trọng quá, rất hợp không khí bữa tối ánh nến.' },
    { id: 'minh_anh', name: 'Minh Anh', text: 'Lên dáng quá đỉnh luôn An Nhiên, tiệm còn mẫu này không để chị giữ một bộ!' },
    { id: 'gia_huy', name: 'Gia Huy', text: 'Ánh đèn lên chất liệu vải nhìn lộng lẫy như tạp chí thời trang.' }
  ],
  'Cổ điển': [
    { id: 'tu_linh', name: 'Tú Linh', text: 'Đậm chất thơ luôn An Nhiên ơi, mình thích sự dịu dàng của set này.' },
    { id: 'bao_ngoc', name: 'Bảo Ngọc', text: 'Nhìn ấm áp và thanh thoát quá, đúng phong cách tiệm cậu.' },
    { id: 'minh_anh', name: 'Minh Anh', text: 'Nét cổ điển pha chút hiện đại rất cuốn mắt, điểm 10 cho sự chỉn chu!' },
    { id: 'khanh_vy', name: 'Khánh Vy', text: 'Tổng thể hài hòa quá, nhìn dịu dàng mà vẫn cực kỳ nổi bật.' }
  ],
  'Năng động': [
    { id: 'hoang_nam', name: 'Hoàng Nam', text: 'Gọn gàng mà vẫn thời trang, mặc vận động hay dạo phố đều chuẩn!' },
    { id: 'gia_huy', name: 'Gia Huy', text: 'Năng lượng tươi mới quá, nhìn là thấy tràn đầy sức sống.' },
    { id: 'bao_ngoc', name: 'Bảo Ngọc', text: 'Khỏe khoắn mà vẫn dễ thương, rất hợp cho buổi sáng cuối tuần.' },
    { id: 'tu_linh', name: 'Tú Linh', text: 'Cách phối lớp đồ rất khéo, vừa thoải mái vừa tôn dáng.' }
  ]
};

const HIGH_SCORE_EXTRA_COMMENTS = [
  { id: 'minh_anh', name: 'Minh Anh', text: 'Bộ phối hôm nay quá xuất sắc, khách xem bài này chắc chắn kéo tới tiệm đông lắm!' },
  { id: 'gia_huy', name: 'Gia Huy', text: 'Tỉ lệ trang phục, túi và giày ăn khớp hoàn hảo luôn — chuẩn ảnh bìa Lookbook!' },
  { id: 'khanh_vy', name: 'Khánh Vy', text: 'Thật sự ấn tượng, An Nhiên phối đồ ngày càng lên tay quá!' },
  { id: 'thanh_phong', name: 'Thanh Phong', text: 'Set đồ hoàn thiện ở mức cao cấp, rất đáng để trưng bày làm mẫu chủ lực.' }
];

const MID_SCORE_COMMENTS = [
  { id: 'bao_ngoc', name: 'Bảo Ngọc', text: 'Phối đồ nhẹ nhàng dễ thương quá An Nhiên ơi.' },
  { id: 'tu_linh', name: 'Tú Linh', text: 'Nhìn khá ổn áp rồi, thêm một món phụ kiện điểm nhấn nữa là còn lung linh hơn.' },
  { id: 'gia_huy', name: 'Gia Huy', text: 'Góc nhìn tự nhiên lắm, lần sau thử phối thêm áo khoác hoặc túi đồng điệu xem sao nhé.' }
];

const LOW_SCORE_COMMENTS = [
  { id: 'khanh_vy', name: 'Khánh Vy', text: 'Bộ này hơi đơn giản một chút, cậu thử phối thêm giày, túi hoặc phụ kiện cho nổi bật hơn nhé!' },
  { id: 'bao_ngoc', name: 'Bảo Ngọc', text: 'Phong cách nhẹ nhàng đời thường, hôm nào thử phối đủ set cùng thẻ phong cách xem lượng tương tác tăng mạnh đó.' }
];

const MISMATCH_COMMENTS = {
  sleep: [
    { id: 'bao_ngoc', name: 'Bảo Ngọc', text: 'Nhìn mặc ở nhà dễ thương lắm, mà hôm nào thử phối váy áo ra phố chụp StyleFeed chắc hút tương tác hơn nữa đó!' },
    { id: 'khanh_vy', name: 'Khánh Vy', text: 'Đồ ngủ nhìn mềm mại quá, bữa sau phối thêm set đi tiệc hoặc dạo phố cho đúng chủ đề nhé cậu.' }
  ],
  swim: [
    { id: 'gia_huy', name: 'Gia Huy', text: 'Bộ này hợp chụp ở khu nghỉ dưỡng ven sông hơn đó An Nhiên ơi, lên hình biển chắc đẹp lắm.' },
    { id: 'minh_anh', name: 'Minh Anh', text: 'Phong cách đi biển rất mát mẻ, nhưng nếu chọn thẻ này thì thử đổi sang đầm dạo phố sẽ hợp hơn nhé.' }
  ],
  sport_formal: [
    { id: 'khanh_vy', name: 'Khánh Vy', text: 'Set này năng động trẻ trung lắm, gắn thẻ Dạo phố hoặc Năng động sẽ khớp tinh thần hơn nhiều!' }
  ],
  formal_sport: [
    { id: 'tu_linh', name: 'Tú Linh', text: 'Trang phục lộng lẫy quá, bộ này gắn thẻ Tiệc tối hoặc Cổ điển thì đúng chuẩn luôn.' }
  ]
};

let store = null;
let feedFilter = 'all';   // 'all' | 'trend' | 'mine'
let viewLayout = 'feed';  // 'feed' | 'grid'
let activeMode = 'list';  // 'list' | 'compose'
let composeState = {
  styleTag: 'Thanh lịch',
  captionIdx: 0,
  customCaption: '',
  lookIdx: -1
};
let liveTimer = null;
let activeFeedContainer = null;

function safeLoad() {
  if (store) return store;
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (parsed && Array.isArray(parsed.posts)) {
        store = parsed;
        return store;
      }
    }
  } catch (e) {}
  store = {
    posts: [],
    lastSeedKey: '',
    initialSeeded: false,
    unseenCount: 0,
    postedCountByDay: {},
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

function cloneOutfit(o) {
  if (!o || typeof o !== 'object') return null;
  try {
    return JSON.parse(JSON.stringify(o));
  } catch (e) {
    return { ...o };
  }
}

function getGameClock() {
  let day = 1, hour = 9, min = 0;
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
    const d = parseInt(dayEl.textContent.replace(/\D+/g, ''), 10);
    if (Number.isFinite(d) && d > 0) day = d;
  }
  const period = hour < 12 ? 'morning' : (hour < 18 ? 'afternoon' : 'evening');
  return {
    day, hour, min, period,
    timeLabel: 'Ngày ' + day + ' · ' + String(hour).padStart(2, '0') + ':' + String(min).padStart(2, '0')
  };
}

function getContactsMap() {
  const map = {};
  if (window.PhoneContactsBridge && typeof window.PhoneContactsBridge.getContacts === 'function') {
    for (const c of (window.PhoneContactsBridge.getContacts() || [])) map[c.id] = c;
  }
  return map;
}

function getLookbookEntries() {
  try {
    const gs = window.HomeBridge && window.HomeBridge.getState ? window.HomeBridge.getState() : null;
    if (gs && Array.isArray(gs.lookbook)) return gs.lookbook.slice(0, 6);
  } catch (e) {}
  return [];
}

function getTargetOutfitInfo(lookIdx) {
  let gs = null;
  try {
    gs = window.HomeBridge && window.HomeBridge.getState ? window.HomeBridge.getState() : null;
  } catch (e) {}
  const looks = getLookbookEntries();
  const chosenLook = (lookIdx >= 0 && looks[lookIdx]) ? looks[lookIdx] : null;
  const rawOutfit = (chosenLook && chosenLook.outfit) ? chosenLook.outfit : (gs && gs.outfit ? gs.outfit : null);
  const outfit = cloneOutfit(rawOutfit);
  const bodyShape = (gs && gs.bodyShape) || 'standard';
  return { outfit, bodyShape, chosenLook };
}

function evaluateOutfitForSocial(outfit, styleTag) {
  if (window.HomeBridge && typeof window.HomeBridge.evalSocialOutfit === 'function') {
    try {
      return window.HomeBridge.evalSocialOutfit(outfit, styleTag);
    } catch (e) {}
  }
  const parts = outfit ? Object.values(outfit).filter(v => typeof v === 'string' && v.trim()) : [];
  const score = Math.min(92, Math.max(28, 30 + parts.length * 9));
  const rank = score >= 88 ? 'Xuất sắc' : (score >= 75 ? 'Rất ấn tượng' : (score >= 58 ? 'Hài hòa' : (score >= 42 ? 'Khá ổn' : 'Cần phối thêm')));
  return {
    score,
    rank,
    pieceCount: parts.length,
    detectedStyle: styleTag || 'Thanh lịch',
    suggestedTag: styleTag || 'Thanh lịch',
    repReward: score >= 88 ? 5 : (score >= 75 ? 4 : (score >= 55 ? 3 : 2)),
    bodyShape: 'standard'
  };
}

function getCurrentOutfitSummary(lookIdx) {
  const { outfit, chosenLook } = getTargetOutfitInfo(lookIdx != null ? lookIdx : -1);
  if (chosenLook && chosenLook.name) return 'Lookbook: ' + chosenLook.name;
  if (outfit) {
    const parts = window.Fitting && typeof window.Fitting.wearing === 'function'
      ? window.Fitting.wearing(window.Fitting.normalize(outfit))
      : Object.values(outfit).filter(v => typeof v === 'string' && v.trim());
    if (parts.length) return 'Trang phục đang mặc (' + parts.length + ' món phối)';
  }
  return 'Trang phục hiện tại của An Nhiên';
}

function buildScheduledEngagement(score, styleTag, day, mismatchReason) {
  // Determine target likes & scheduled NPC comments based on outfitScore (18..100)
  const dayBonus = Math.min(25, Math.max(0, (day - 1) * 2));
  let minL, maxL, targetCmtCount;
  if (score >= 88) {
    minL = 135; maxL = 185; targetCmtCount = 6;
  } else if (score >= 75) {
    minL = 78; maxL = 122; targetCmtCount = 5;
  } else if (score >= 58) {
    minL = 36; maxL = 68; targetCmtCount = 3;
  } else if (score >= 42) {
    minL = 16; maxL = 32; targetCmtCount = 2;
  } else {
    minL = 6; maxL = 14; targetCmtCount = 1;
  }
  const frac = (score % 13) / 12;
  const targetLikes = Math.round(minL + (maxL - minL) * frac) + Math.round(dayBonus * (score / 100));

  // Build comment pool matched to score tier + styleTag
  const stylePool = (NPC_AUTO_REACTIONS[styleTag] || NPC_AUTO_REACTIONS['Thanh lịch']).slice();
  const pool = [];
  if (mismatchReason && MISMATCH_COMMENTS[mismatchReason]) {
    pool.push(...MISMATCH_COMMENTS[mismatchReason], ...LOW_SCORE_COMMENTS);
  } else if (score >= 75) {
    pool.push(...stylePool, ...HIGH_SCORE_EXTRA_COMMENTS);
  } else if (score >= 48) {
    pool.push(stylePool[0], ...MID_SCORE_COMMENTS, stylePool[1]);
  } else {
    pool.push(...LOW_SCORE_COMMENTS, stylePool[0]);
  }

  // Deduplicate by NPC id so each commenter is distinct
  const chosen = [];
  const usedIds = new Set();
  for (const item of pool) {
    if (!item || usedIds.has(item.id)) continue;
    usedIds.add(item.id);
    chosen.push(item);
    if (chosen.length >= targetCmtCount) break;
  }

  // Stagger comment unlock timestamps in seconds (starts at 3s, then gradually flows in)
  const scheduleSecs = [3, 8, 15, 24, 35, 48];
  const pendingComments = chosen.map((r, idx) => ({
    authorId: r.id,
    authorName: r.name,
    text: r.text,
    unlockSec: scheduleSecs[idx] || (48 + (idx - 5) * 14)
  }));

  return { targetLikes, pendingComments };
}

function syncLiveEngagement(nowMs) {
  const st = safeLoad();
  const now = nowMs || Date.now();
  let anyChanged = false;
  let anyStillGrowing = false;
  const newlyAddedByPost = {};

  for (const p of st.posts) {
    if (!p.isPlayer || !p.createdAtMs || !p.targetLikes) continue;
    const elapsedSec = Math.max(0, (now - p.createdAtMs) / 1000);
    // Smooth exponential approach to targetLikes over ~115s
    let organicLikes;
    if (elapsedSec >= 115) {
      organicLikes = p.targetLikes;
    } else if (elapsedSec < 1.2) {
      organicLikes = 0;
    } else {
      const progress = 1 - Math.exp(-elapsedSec / 26);
      organicLikes = Math.min(p.targetLikes, Math.max(1, Math.round(p.targetLikes * progress)));
    }
    const prevOrganic = p.organicLikes || 0;
    if (organicLikes > prevOrganic) {
      p.organicLikes = organicLikes;
      p.likes = organicLikes + (p.likedByMe ? 1 : 0);
      anyChanged = true;
    }

    if (Array.isArray(p.pendingComments) && p.pendingComments.length > 0) {
      const stillPending = [];
      for (const cm of p.pendingComments) {
        if (elapsedSec >= (cm.unlockSec || 0)) {
          const added = { authorId: cm.authorId, authorName: cm.authorName, text: cm.text };
          p.comments.push(added);
          if (!newlyAddedByPost[p.id]) newlyAddedByPost[p.id] = [];
          newlyAddedByPost[p.id].push(added);
          anyChanged = true;
        } else {
          stillPending.push(cm);
        }
      }
      p.pendingComments = stillPending;
    }

    if ((p.organicLikes || 0) < p.targetLikes || (p.pendingComments && p.pendingComments.length > 0)) {
      anyStillGrowing = true;
    }
  }

  if (anyChanged) safeSave();
  return { anyChanged, anyStillGrowing, newlyAddedByPost };
}

function stopLiveTimer() {
  if (liveTimer) {
    clearInterval(liveTimer);
    liveTimer = null;
  }
}

function ensureLiveTimer(containerEl) {
  activeFeedContainer = containerEl;
  stopLiveTimer();
  const check = syncLiveEngagement();
  if (!check.anyStillGrowing) return;

  liveTimer = setInterval(() => {
    if (!activeFeedContainer || !document.body.contains(activeFeedContainer) || activeMode !== 'list') {
      stopLiveTimer();
      return;
    }
    const res = syncLiveEngagement();
    if (res.anyChanged) {
      const st = safeLoad();
      let hadNewComment = false;
      for (const p of st.posts) {
        if (!p.isPlayer) continue;
        // Update like button count in feed card
        const likeBtn = activeFeedContainer.querySelector('[data-ips-like="' + p.id + '"]');
        if (likeBtn) {
          likeBtn.textContent = (p.likedByMe ? 'Đã thích' : 'Thích') + ' (' + p.likes + ')';
        }
        // Update grid tile like count
        const gridLike = activeFeedContainer.querySelector('[data-ips-grid-likes="' + p.id + '"]');
        if (gridLike) {
          gridLike.textContent = p.likes + ' thích';
        }
        // Update comment counter
        const cmtCount = activeFeedContainer.querySelector('[data-ips-cmt-count="' + p.id + '"]');
        if (cmtCount) {
          cmtCount.textContent = p.comments.length + ' bình luận';
        }
        // Append newly unlocked comments directly (no full DOM re-render so canvases never flicker)
        const addedList = res.newlyAddedByPost[p.id];
        if (addedList && addedList.length) {
          hadNewComment = true;
          const cmtBox = activeFeedContainer.querySelector('[data-ips-cmt-list="' + p.id + '"]');
          if (cmtBox) {
            const emptyHint = cmtBox.querySelector('.ips-cmt-wait');
            if (emptyHint) emptyHint.remove();
            for (const cm of addedList) {
              const div = document.createElement('div');
              div.className = 'ips-cmt ips-cmt-new';
              div.innerHTML = '<b>' + escHtml(cm.authorName) + ':</b> ' + escHtml(cm.text);
              cmtBox.appendChild(div);
            }
          }
        }
      }
      if (hadNewComment) playSfx('tap');
    }
    if (!res.anyStillGrowing) {
      stopLiveTimer();
    }
  }, 1800);
}

function drawCrispCropped(srcCanvas, dstCanvas, crop, outW, outH) {
  // Multi-step high-quality downscale prevents browser 6.5x bilinear aliasing/jaggies
  const midW = Math.max(outW * 2, Math.round(crop.sw * 0.5));
  const midH = Math.max(outH * 2, Math.round(crop.sh * 0.5));
  const step1 = document.createElement('canvas');
  step1.width = midW;
  step1.height = midH;
  const c1 = step1.getContext('2d');
  c1.imageSmoothingEnabled = true;
  c1.imageSmoothingQuality = 'high';
  c1.drawImage(srcCanvas, crop.sx, crop.sy, crop.sw, crop.sh, 0, 0, midW, midH);

  dstCanvas.width = outW;
  dstCanvas.height = outH;
  const c2 = dstCanvas.getContext('2d');
  c2.imageSmoothingEnabled = true;
  c2.imageSmoothingQuality = 'high';
  c2.clearRect(0, 0, outW, outH);
  c2.drawImage(step1, 0, 0, midW, midH, 0, 0, outW, outH);
}

function renderOutfitCanvases(rootEl, outfitRegistry) {
  if (!rootEl || !window.Fitting || typeof window.Fitting.draw !== 'function') return;
  const canvases = rootEl.querySelectorAll('canvas[data-ips-outfit-key]');
  if (!canvases.length) return;

  // Group canvases by serialized outfit + bodyShape so Fitting.draw only runs once per unique outfit
  const groups = new Map();
  canvases.forEach(cv => {
    const key = cv.getAttribute('data-ips-outfit-key');
    const rec = outfitRegistry[key];
    if (!rec || !rec.outfit) return;
    if (cv.dataset.drawnKey === key) return;
    cv.dataset.drawnKey = key;
    const sig = JSON.stringify(rec.outfit) + '|' + (rec.bodyShape || 'standard');
    if (!groups.has(sig)) groups.set(sig, { rec, targets: [] });
    groups.get(sig).targets.push(cv);
  });

  groups.forEach(({ rec, targets }) => {
    const off = document.createElement('canvas');
    window.Fitting.draw(off, rec.outfit, { bodyShape: rec.bodyShape || 'standard' }).then(() => {
      const fw = off.width || 768;
      const fh = off.height || 2048;
      // Half-body portrait crop (top of hair down to mid-waist/chest, 4:5 ratio, centered on x=0.52)
      const halfCrop = {
        sx: Math.round(fw * 0.16),
        sy: Math.round(fh * 0.025),
        sw: Math.round(fw * 0.68),
        sh: Math.round(fh * 0.315)
      };
      // Close-up face avatar crop (1:1 square around head & neck)
      const avCrop = {
        sx: Math.round(fw * 0.25),
        sy: Math.round(fh * 0.03),
        sw: Math.round(fw * 0.50),
        sh: Math.round(fw * 0.50)
      };
      targets.forEach(cv => {
        if (!document.body.contains(cv)) return;
        const isAv = cv.classList.contains('ips-av-canvas');
        const rect = cv.getBoundingClientRect();
        const dpr = Math.min(2, window.devicePixelRatio || 1.5);
        const cssW = Math.max(32, Math.round(rect.width || (isAv ? 32 : 116)));
        const cssH = Math.max(32, Math.round(rect.height || (isAv ? 32 : 144)));
        const outW = Math.round(cssW * dpr);
        const outH = Math.round(cssH * dpr);
        if (isAv) {
          drawCrispCropped(off, cv, avCrop, outW, outH);
        } else {
          // Preserve aspect ratio cleanly inside target box (cover crop)
          const targetAspect = outW / outH;
          const cropAspect = halfCrop.sw / halfCrop.sh;
          let sx = halfCrop.sx, sy = halfCrop.sy, sw = halfCrop.sw, sh = halfCrop.sh;
          if (cropAspect > targetAspect) {
            const newSw = Math.round(sh * targetAspect);
            sx += Math.round((sw - newSw) / 2);
            sw = newSw;
          } else {
            const newSh = Math.round(sw / targetAspect);
            sh = newSh;
          }
          drawCrispCropped(off, cv, { sx, sy, sw, sh }, outW, outH);
        }
      });
    }).catch(() => {});
  });
}

function createNpcPost(tplIdx, clk) {
  const st = safeLoad();
  const tpl = NPC_FEED_TEMPLATES[tplIdx % NPC_FEED_TEMPLATES.length];
  const cmap = getContactsMap();
  const c = cmap[tpl.authorId] || {};
  let venueId = tpl.venueId;
  let venueName = VENUE_LABELS[venueId] || 'Thành phố';
  if (window.CityNpcLife && typeof window.CityNpcLife.getNpcCurrentLocation === 'function') {
    const live = window.CityNpcLife.getNpcCurrentLocation(tpl.authorId, clk.hour);
    if (live && live.venueId && VENUE_BACKDROPS[live.venueId]) {
      venueId = live.venueId;
      venueName = live.venueName || venueName;
    }
  }
  return {
    id: 'p_' + (st.seq++),
    authorId: tpl.authorId,
    authorName: c.name || tpl.authorId,
    authorJob: c.job || 'Cư dân thành phố',
    authorAvatar: c.portraitReal || c.portrait || ('Assets/portraits/' + tpl.authorId + '.webp'),
    isPlayer: false,
    venueId,
    venueName,
    backdrop: VENUE_BACKDROPS[venueId] || 'Assets/Resort/photo_gazebo.webp',
    styleTag: tpl.styleTag,
    caption: tpl.caption,
    timeLabel: clk.timeLabel,
    likes: tpl.baseLikes + (clk.day * 2),
    likedByMe: false,
    commentedByMe: false,
    comments: tpl.seedComments.map(cm => ({ ...cm })),
    quickComments: tpl.quickComments.map(q => ({ ...q }))
  };
}

function tickFeed() {
  const st = safeLoad();
  const clk = getGameClock();
  const seedKey = clk.day + '-' + clk.period;
  let changed = false;

  if (!st.initialSeeded) {
    st.posts.unshift(createNpcPost(2, clk));
    st.posts.unshift(createNpcPost(1, clk));
    st.posts.unshift(createNpcPost(0, clk));
    st.initialSeeded = true;
    st.lastSeedKey = seedKey;
    st.unseenCount = 3;
    safeSave();
    changed = true;
  } else if (st.lastSeedKey !== seedKey) {
    const idx = (clk.day * 3 + (clk.period === 'morning' ? 0 : clk.period === 'afternoon' ? 1 : 2)) % NPC_FEED_TEMPLATES.length;
    st.posts.unshift(createNpcPost(idx, clk));
    if (st.posts.length > 24) st.posts = st.posts.slice(0, 24);
    st.lastSeedKey = seedKey;
    st.unseenCount = Math.min(9, (st.unseenCount || 0) + 1);
    safeSave();
    changed = true;
  }
  syncLiveEngagement();
  updateBadge();
  return changed;
}

function getUnseenCount() {
  const st = safeLoad();
  return Math.max(0, st.unseenCount || 0);
}

function updateBadge() {
  const badge = document.getElementById('ip18SocialBadge');
  if (!badge) return;
  const n = getUnseenCount();
  badge.textContent = n > 9 ? '9+' : String(n);
  badge.hidden = n <= 0;
}

function markSeen() {
  const st = safeLoad();
  if (st.unseenCount > 0) {
    st.unseenCount = 0;
    safeSave();
    updateBadge();
  }
}

function playSfx(name) {
  if (window.SoundFX && typeof window.SoundFX.play === 'function') {
    try { window.SoundFX.play(name || 'tap'); } catch (e) {}
  }
}

function applyReward(npcId, relDelta, moodDelta, repDelta) {
  if (window.PhoneContactsBridge && typeof window.PhoneContactsBridge.applyMessageReward === 'function') {
    try {
      window.PhoneContactsBridge.applyMessageReward(npcId || 'minh_anh', relDelta || 0, moodDelta || 0, repDelta || 0);
      return;
    } catch (e) {}
  }
}

function toggleLike(postId) {
  const st = safeLoad();
  const post = st.posts.find(p => p.id === postId);
  if (!post) return false;
  if (post.likedByMe) {
    post.likedByMe = false;
    post.likes = Math.max(0, post.likes - 1);
    playSfx('tap');
  } else {
    post.likedByMe = true;
    post.likes += 1;
    if (!post.isPlayer && !post.likeRewarded) {
      post.likeRewarded = true;
      applyReward(post.authorId, 1, 1, 0);
    }
    playSfx('like');
  }
  safeSave();
  return true;
}

function postQuickComment(postId, qIdx) {
  const st = safeLoad();
  const post = st.posts.find(p => p.id === postId);
  if (!post || post.commentedByMe || !Array.isArray(post.quickComments)) return false;
  const q = post.quickComments[qIdx];
  if (!q) return false;

  const pName = (document.getElementById('brandPlayerName') && document.getElementById('brandPlayerName').textContent.trim()) || 'An Nhiên';
  post.commentedByMe = true;
  post.comments.push({ authorId: 'player', authorName: pName, text: q.text });
  if (q.npcReply) {
    post.comments.push({ authorId: post.authorId, authorName: post.authorName, text: q.npcReply });
  }
  applyReward(post.authorId, 2, 1, 1);
  playSfx('heart');
  safeSave();
  return true;
}

function publishPlayerPost() {
  const st = safeLoad();
  const clk = getGameClock();
  const pName = (document.getElementById('brandPlayerName') && document.getElementById('brandPlayerName').textContent.trim()) || 'An Nhiên';
  const styleTag = composeState.styleTag || 'Thanh lịch';
  const caption = (composeState.customCaption || '').trim() || PLAYER_CAPTION_PRESETS[composeState.captionIdx % PLAYER_CAPTION_PRESETS.length];
  const { outfit, bodyShape, chosenLook } = getTargetOutfitInfo(composeState.lookIdx);
  const evalRes = evaluateOutfitForSocial(outfit, styleTag);
  const venueLabel = chosenLook && chosenLook.name
    ? 'Lookbook: ' + chosenLook.name
    : 'An Nhiên Boutique · ' + getCurrentOutfitSummary(composeState.lookIdx);

  const { targetLikes, pendingComments } = buildScheduledEngagement(evalRes.score, styleTag, clk.day, evalRes.mismatchReason);
  const firstNpc = pendingComments[0] || { authorId: 'minh_anh', authorName: 'Minh Anh' };

  const post = {
    id: 'p_' + (st.seq++),
    authorId: 'player',
    authorName: pName,
    authorJob: 'Chủ tiệm An Nhiên Boutique',
    authorAvatar: 'Assets/ui/avatar.webp',
    isPlayer: true,
    outfit: outfit || null,
    bodyShape: bodyShape || 'standard',
    outfitScore: evalRes.score,
    outfitRank: evalRes.rank,
    venueId: 'shop',
    venueName: venueLabel,
    backdrop: 'Assets/Mall/luxury_boutique.webp',
    styleTag,
    caption,
    timeLabel: clk.timeLabel,
    createdAtMs: Date.now(),
    organicLikes: 0,
    targetLikes,
    likes: 0,
    likedByMe: false,
    commentedByMe: true,
    comments: [],
    pendingComments
  };

  st.posts.unshift(post);
  if (st.posts.length > 24) st.posts = st.posts.slice(0, 24);

  if (!st.postedCountByDay) st.postedCountByDay = {};
  const todayCnt = st.postedCountByDay[clk.day] || 0;
  let rewardMsg = '';
  if (todayCnt < 2) {
    st.postedCountByDay[clk.day] = todayCnt + 1;
    const repGain = evalRes.repReward || 3;
    const moodGain = evalRes.score >= 75 ? 5 : 3;
    applyReward(firstNpc.authorId, 2, moodGain, repGain);
    rewardMsg = 'Đã đăng bài · +' + repGain + ' Danh tiếng · +' + moodGain + ' tâm trạng';
  } else {
    rewardMsg = 'Đã đăng bài thành công (đã nhận đủ thưởng đăng bài hôm nay)';
  }
  post.rewardNote = rewardMsg;

  composeState.customCaption = '';
  activeMode = 'list';
  feedFilter = 'all';
  viewLayout = 'feed';
  playSfx('camera');
  safeSave();
  return post;
}

function escHtml(s) {
  return String(s || '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function renderCompose(containerEl, onBackHome) {
  stopLiveTimer();
  const looks = getLookbookEntries();
  const V = '?v=' + (window.APP_VERSION || '7.13.15');
  const { outfit, bodyShape, chosenLook } = getTargetOutfitInfo(composeState.lookIdx);
  const outfitSummary = getCurrentOutfitSummary(composeState.lookIdx);
  const evalRes = evaluateOutfitForSocial(outfit, composeState.styleTag);
  const registry = {};
  const prevKey = 'compose_' + composeState.lookIdx + '_' + Date.now();
  if (outfit) registry[prevKey] = { outfit, bodyShape };

  const previewAvatarHtml = outfit
    ? '<div class="ips-prev-outfit-wrap"><canvas class="ips-outfit-canvas" data-ips-outfit-key="' + prevKey + '"></canvas></div>'
    : '<img class="ips-prev-av" src="Assets/ui/avatar.webp' + V + '" alt="">';

  containerEl.innerHTML =
    '<div class="ipc-head">' +
      '<button type="button" class="ipc-back" id="ipsCancelCompose">‹ Bảng tin</button>' +
      '<div class="ipc-title">Đăng bài phối đồ</div>' +
      '<span class="ipc-count">StyleFeed</span>' +
    '</div>' +
    '<div class="ips-compose">' +
      '<div class="ips-preview-box">' +
        '<img class="ips-prev-bg" src="Assets/Mall/luxury_boutique.webp' + V + '" alt="">' +
        previewAvatarHtml +
        '<div class="ips-prev-meta">' +
          '<b>' + escHtml(chosenLook && chosenLook.name ? chosenLook.name : outfitSummary) + '</b>' +
          '<span>Phong cách: ' + escHtml(composeState.styleTag) + '</span>' +
        '</div>' +
      '</div>' +
      '<div class="ips-field">' +
        '<label>Chọn nguồn ảnh</label>' +
        '<div class="ips-chip-row">' +
          '<button type="button" class="ips-chip' + (composeState.lookIdx < 0 ? ' active' : '') + '" data-ips-look="-1">Đồ đang mặc</button>' +
          looks.map((lk, i) => '<button type="button" class="ips-chip' + (composeState.lookIdx === i ? ' active' : '') + '" data-ips-look="' + i + '">' + escHtml(lk.name || ('Lookbook #' + (i + 1))) + '</button>').join('') +
        '</div>' +
      '</div>' +
      '<div class="ips-field">' +
        '<label>Thẻ phong cách</label>' +
        '<div class="ips-chip-row">' +
          PLAYER_STYLE_OPTIONS.map(st => '<button type="button" class="ips-chip' + (composeState.styleTag === st ? ' active' : '') + '" data-ips-style="' + escHtml(st) + '">' + escHtml(st) + '</button>').join('') +
        '</div>' +
      '</div>' +
      '<div class="ips-field">' +
        '<label>Dòng trạng thái mẫu</label>' +
        '<div class="ips-presets">' +
          PLAYER_CAPTION_PRESETS.map((txt, idx) =>
            '<button type="button" class="ips-preset-btn' + (composeState.captionIdx === idx && !composeState.customCaption ? ' active' : '') + '" data-ips-preset="' + idx + '">' + escHtml(txt) + '</button>'
          ).join('') +
        '</div>' +
      '</div>' +
      '<div class="ips-field">' +
        '<label>Hoặc tự viết chú thích</label>' +
        '<textarea id="ipsCustomCaption" class="ips-textarea" rows="2" maxlength="160" placeholder="Chia sẻ cảm hứng phối đồ hôm nay của bạn...">' + escHtml(composeState.customCaption) + '</textarea>' +
      '</div>' +
      '<button type="button" class="ips-publish-btn" id="ipsPublishBtn">Đăng lên Bảng tin</button>' +
    '</div>';

  renderOutfitCanvases(containerEl, registry);

  const cancelBtn = containerEl.querySelector('#ipsCancelCompose');
  if (cancelBtn) cancelBtn.onclick = () => { playSfx('tap'); activeMode = 'list'; renderFeed(containerEl, onBackHome); };

  containerEl.querySelectorAll('[data-ips-look]').forEach(btn => {
    btn.onclick = () => {
      playSfx('tap');
      composeState.lookIdx = parseInt(btn.getAttribute('data-ips-look'), 10);
      renderCompose(containerEl, onBackHome);
    };
  });
  containerEl.querySelectorAll('[data-ips-style]').forEach(btn => {
    btn.onclick = () => {
      playSfx('tap');
      composeState.styleTag = btn.getAttribute('data-ips-style');
      renderCompose(containerEl, onBackHome);
    };
  });
  containerEl.querySelectorAll('[data-ips-preset]').forEach(btn => {
    btn.onclick = () => {
      playSfx('tap');
      composeState.captionIdx = parseInt(btn.getAttribute('data-ips-preset'), 10);
      composeState.customCaption = '';
      renderCompose(containerEl, onBackHome);
    };
  });
  const ta = containerEl.querySelector('#ipsCustomCaption');
  if (ta) {
    ta.oninput = () => { composeState.customCaption = ta.value; };
  }
  const pubBtn = containerEl.querySelector('#ipsPublishBtn');
  if (pubBtn) {
    pubBtn.onclick = () => {
      publishPlayerPost();
      renderFeed(containerEl, onBackHome);
    };
  }
}

function renderFeed(containerEl, onBackHome) {
  if (!containerEl) return;
  tickFeed();
  markSeen();

  if (activeMode === 'compose') {
    renderCompose(containerEl, onBackHome);
    return;
  }

  const st = safeLoad();
  const V = '?v=' + (window.APP_VERSION || '7.13.15');
  const registry = {};

  const filtered = st.posts.filter(p => {
    if (feedFilter === 'mine') return !!p.isPlayer;
    if (feedFilter === 'trend') return p.likes >= 25 || (p.outfitScore && p.outfitScore >= 75) || !!p.isPlayer;
    return true;
  });

  const tabs = [
    ['all', 'Tất cả (' + st.posts.length + ')'],
    ['trend', 'Nổi bật'],
    ['mine', 'Bài của tôi']
  ];

  let bodyHtml = '';
  if (!filtered.length) {
    bodyHtml = '<div class="ipc-empty">Chưa có bài viết nào. Hãy bấm Đăng bài để chia sẻ phối đồ của bạn!</div>';
  } else if (viewLayout === 'grid') {
    bodyHtml =
      '<div class="ips-grid-2">' +
        filtered.map(p => {
          let visHtml = '<img class="ips-gt-av" src="' + p.authorAvatar + V + '" alt="">';
          if (p.isPlayer && p.outfit) {
            const gKey = 'grid_' + p.id;
            registry[gKey] = { outfit: p.outfit, bodyShape: p.bodyShape || 'standard' };
            visHtml = '<div class="ips-gt-outfit-wrap"><canvas class="ips-outfit-canvas" data-ips-outfit-key="' + gKey + '"></canvas></div>';
          }
          return (
            '<button type="button" class="ips-grid-tile" data-ips-focus="' + p.id + '">' +
              '<img class="ips-gt-bg" src="' + p.backdrop + V + '" alt="">' +
              visHtml +
              '<span class="ips-gt-tag">' + escHtml(p.styleTag) + '</span>' +
              '<span class="ips-gt-foot">' +
                '<b>' + escHtml(p.authorName) + '</b>' +
                '<small data-ips-grid-likes="' + p.id + '">' + p.likes + ' thích</small>' +
              '</span>' +
            '</button>'
          );
        }).join('') +
      '</div>';
  } else {
    bodyHtml =
      '<div class="ips-feed-list">' +
        filtered.map(p => {
          let avHtml = '<img class="ips-av" src="' + p.authorAvatar + V + '" alt="">';
          let visPortHtml = '<img class="ips-vis-port" src="' + p.authorAvatar + V + '" alt="">';
          if (p.isPlayer && p.outfit) {
            const avKey = 'av_' + p.id;
            const visKey = 'vis_' + p.id;
            registry[avKey] = { outfit: p.outfit, bodyShape: p.bodyShape || 'standard' };
            registry[visKey] = { outfit: p.outfit, bodyShape: p.bodyShape || 'standard' };
            avHtml = '<span class="ips-av-wrap"><canvas class="ips-outfit-canvas ips-av-canvas" data-ips-outfit-key="' + avKey + '"></canvas></span>';
            visPortHtml = '<div class="ips-vis-outfit-wrap"><canvas class="ips-outfit-canvas" data-ips-outfit-key="' + visKey + '"></canvas></div>';
          }
          const isGrowing = p.isPlayer && p.pendingComments && p.pendingComments.length > 0 && p.comments.length === 0;
          return (
            '<article class="ips-card" id="ips_post_' + p.id + '">' +
              '<div class="ips-card-head">' +
                avHtml +
                '<div class="ips-author">' +
                  '<b>' + escHtml(p.authorName) + '</b>' +
                  '<small>' + escHtml(p.venueName) + ' · ' + escHtml(p.timeLabel) + '</small>' +
                '</div>' +
                '<span class="ips-style-pill">' + escHtml(p.styleTag) + '</span>' +
              '</div>' +
              '<div class="ips-visual' + (p.isPlayer && p.outfit ? ' is-player-vis' : '') + '">' +
                '<img class="ips-vis-bg" src="' + p.backdrop + V + '" alt="">' +
                visPortHtml +
                '<span class="ips-vis-badge">' + escHtml(p.isPlayer ? 'An Nhiên Lookbook' : 'StyleFeed') + '</span>' +
              '</div>' +
              '<p class="ips-caption">' + escHtml(p.caption) + '</p>' +
              (p.rewardNote ? '<div class="ips-reward-pill">' + escHtml(p.rewardNote) + '</div>' : '') +
              '<div class="ips-actions">' +
                '<button type="button" class="ips-act-btn' + (p.likedByMe ? ' is-liked' : '') + '" data-ips-like="' + p.id + '">' +
                  (p.likedByMe ? 'Đã thích' : 'Thích') + ' (' + p.likes + ')' +
                '</button>' +
                '<span class="ips-cmt-count" data-ips-cmt-count="' + p.id + '">' + p.comments.length + ' bình luận</span>' +
              '</div>' +
              '<div class="ips-comments" data-ips-cmt-list="' + p.id + '">' +
                (p.comments.length
                  ? p.comments.map(cm =>
                      '<div class="ips-cmt"><b>' + escHtml(cm.authorName) + ':</b> ' + escHtml(cm.text) + '</div>'
                    ).join('')
                  : (isGrowing ? '<div class="ips-cmt ips-cmt-wait">Vừa đăng · Mọi người đang xem bài viết của bạn...</div>' : '')) +
              '</div>' +
              (!p.isPlayer && !p.commentedByMe && Array.isArray(p.quickComments)
                ? '<div class="ips-cmt-chips">' +
                    p.quickComments.map((q, qi) =>
                      '<button type="button" class="ips-cmt-btn" data-ips-cmt="' + p.id + ':' + qi + '">Bình luận: ' + escHtml(q.label) + '</button>'
                    ).join('') +
                  '</div>'
                : '') +
            '</article>'
          );
        }).join('') +
      '</div>';
  }

  containerEl.innerHTML =
    '<div class="ipc-head">' +
      '<button type="button" class="ipc-back" id="ipsBackHome">‹ Màn hình</button>' +
      '<div class="ipc-title">Bảng tin</div>' +
      '<button type="button" class="ips-new-btn" id="ipsOpenCompose">+ Đăng bài</button>' +
    '</div>' +
    '<div class="ips-bar">' +
      '<div class="ipc-tabs ips-tabs-inline">' +
        tabs.map(([k, lbl]) => '<button type="button" class="ipc-tab' + (feedFilter === k ? ' active' : '') + '" data-ips-tab="' + k + '">' + lbl + '</button>').join('') +
      '</div>' +
      '<button type="button" class="ips-layout-btn" id="ipsToggleLayout">' + (viewLayout === 'feed' ? 'Lưới ảnh' : 'Dạng thẻ') + '</button>' +
    '</div>' +
    '<div class="ips-scroll">' + bodyHtml + '</div>';

  renderOutfitCanvases(containerEl, registry);
  ensureLiveTimer(containerEl);

  const backBtn = containerEl.querySelector('#ipsBackHome');
  if (backBtn) backBtn.onclick = () => { stopLiveTimer(); playSfx('tap'); if (onBackHome) onBackHome(); };

  const compBtn = containerEl.querySelector('#ipsOpenCompose');
  if (compBtn) compBtn.onclick = () => {
    playSfx('tap');
    activeMode = 'compose';
    renderFeed(containerEl, onBackHome);
  };

  const layBtn = containerEl.querySelector('#ipsToggleLayout');
  if (layBtn) layBtn.onclick = () => { playSfx('tap'); viewLayout = (viewLayout === 'feed' ? 'grid' : 'feed'); renderFeed(containerEl, onBackHome); };

  containerEl.querySelectorAll('[data-ips-tab]').forEach(btn => {
    btn.onclick = () => {
      playSfx('tap');
      feedFilter = btn.getAttribute('data-ips-tab');
      renderFeed(containerEl, onBackHome);
    };
  });

  containerEl.querySelectorAll('[data-ips-focus]').forEach(btn => {
    btn.onclick = () => {
      playSfx('tap');
      const pid = btn.getAttribute('data-ips-focus');
      viewLayout = 'feed';
      renderFeed(containerEl, onBackHome);
      const el = containerEl.querySelector('#ips_post_' + pid);
      if (el && el.scrollIntoView) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    };
  });

  containerEl.querySelectorAll('[data-ips-like]').forEach(btn => {
    btn.onclick = () => {
      const pid = btn.getAttribute('data-ips-like');
      if (toggleLike(pid)) renderFeed(containerEl, onBackHome);
    };
  });

  containerEl.querySelectorAll('[data-ips-cmt]').forEach(btn => {
    btn.onclick = () => {
      const [pid, qi] = btn.getAttribute('data-ips-cmt').split(':');
      if (postQuickComment(pid, parseInt(qi, 10))) renderFeed(containerEl, onBackHome);
    };
  });
}

function initSocialSync() {
  setTimeout(() => tickFeed(), 1500);
}

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', initSocialSync);
} else {
  initSocialSync();
}

window.AnPhoneSocial = {
  tickFeed,
  getUnseenCount,
  updateBadge,
  renderFeed,
  toggleLike,
  postQuickComment,
  publishPlayerPost,
  openCompose: (containerEl, onBackHome) => {
    activeMode = 'compose';
    renderFeed(containerEl, onBackHome);
  }
};
})();
