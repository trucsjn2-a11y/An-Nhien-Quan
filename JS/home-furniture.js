/* === An Nhiên Boutique v4.6.2 — Home 2.5D Furniture Catalog (20 Semi-Realistic Assets) & Starter Layout === */
(function () {
  'use strict';

  const V = '4.6.2';
  const fImg = id => 'Assets/Home/Furniture/' + id + '.webp?v=' + V;

  const HOME_TIERS = {
    home_room: {
      id: 'home_room',
      name: 'Phòng trọ ban đầu',
      tierLabel: 'Cấp 1 · 8×8',
      gridSize: 8,
      spawn: { x: 3, y: 2 },
      floorA: '#d7be9e', floorB: '#cfb492',
      wallLeft: '#e4d5c0', wallRight: '#d8c5ab',
      bathZone: { x0: 0, y0: 5, x1: 1, y1: 6 },
      windows: [{ y0: 1.5, y1: 3.7 }]
    },
    home_studio: {
      id: 'home_studio',
      name: 'Căn hộ mini có ban công',
      tierLabel: 'Cấp 2 · 10×10',
      gridSize: 10,
      spawn: { x: 4, y: 3 },
      floorA: '#dcc29d', floorB: '#d3b891',
      wallLeft: '#e9dcc9', wallRight: '#ddd0bc',
      bathZone: { x0: 0, y0: 7, x1: 1, y1: 8 },
      balconyZone: { x0: 8, y0: 0, x1: 9, y1: 9 },
      windows: [{ y0: 1.2, y1: 3.4 }, { y0: 4.4, y1: 6.4 }]
    },
    home_apt: {
      id: 'home_apt',
      name: 'Căn hộ riêng view sông',
      tierLabel: 'Cấp 3 · 12×12',
      gridSize: 12,
      spawn: { x: 5, y: 4 },
      floorA: '#cfb08c', floorB: '#c5a580',
      wallLeft: '#ece1d1', wallRight: '#dfd2bf',
      bathZone: { x0: 0, y0: 9, x1: 2, y1: 11 },
      windows: [{ y0: 1.2, y1: 4.0 }, { y0: 4.8, y1: 7.8 }]
    },
    home_penthouse: {
      id: 'home_penthouse',
      name: 'Penthouse trung tâm',
      tierLabel: 'Cấp 4 · 14×14',
      gridSize: 14,
      spawn: { x: 6, y: 5 },
      floorA: '#b89672', floorB: '#ae8c68',
      wallLeft: '#f1e8da', wallRight: '#e4d8c6',
      brassTrim: true,
      bathZone: { x0: 0, y0: 11, x1: 2, y1: 13 },
      balconyZone: { x0: 11, y0: 0, x1: 13, y1: 13 },
      windows: [{ y0: 1.0, y1: 4.6 }, { y0: 5.4, y1: 9.2 }]
    },
    home_villa: {
      id: 'home_villa',
      name: 'Biệt thự ven sông',
      tierLabel: 'Cấp 5 · 16×16',
      gridSize: 16,
      spawn: { x: 6, y: 6 },
      floorA: '#e4d8c5', floorB: '#dad0bd',
      wallLeft: '#f4ede1', wallRight: '#e8decb',
      brassTrim: true,
      bathZone: { x0: 0, y0: 12, x1: 2, y1: 14 },
      gardenZone: { x0: 12, y0: 0, x1: 15, y1: 15 },
      poolZone: { x0: 13, y0: 2, x1: 14, y1: 11 },
      windows: [{ y0: 1.2, y1: 5.0 }, { y0: 6.0, y1: 10.2 }]
    }
  };

  /* 20 semi-realistic isometric furniture assets covering all 9 interactive groups + decor & upgrades */
  const CATALOG = {
    bed_single: {
      id: 'bed_single',
      name: 'Giường ngủ gỗ sồi',
      category: 'bed',
      desc: 'Nghỉ ngơi, hồi năng lượng nhẹ nhàng hoặc đọc sách trước khi ngủ.',
      w: 2,
      h: 2,
      price: 650,
      heightPx: 54,
      walkable: false,
      color: '#d9c8b4',
      accent: '#9a785c',
      sprite: fImg('bed_single'),
      spriteScale: 1.06,
      spriteOffsetY: 14,
      actions: [
        {
          id: 'nap',
          label: 'Nghỉ ngơi ngắn',
          meta: '30 phút · Năng lượng +15 · Tâm trạng +5',
          minutes: 30,
          effects: { energy: 15, mood: 5 }
        },
        {
          id: 'sleep_2h',
          label: 'Ngủ 2 tiếng',
          meta: '120 phút · Năng lượng +40 · Tâm trạng +10 · No bụng -10',
          minutes: 120,
          effects: { energy: 40, mood: 10, hunger: -10 }
        },
        {
          id: 'read_book',
          label: 'Đọc tạp chí thời trang',
          meta: '30 phút · Tâm trạng +12 · Năng lượng +5',
          minutes: 30,
          effects: { mood: 12, energy: 5 }
        }
      ]
    },
    bed_luxury: {
      id: 'bed_luxury',
      name: 'Giường đôi nệm kem cao cấp',
      category: 'bed',
      desc: 'Giường bọc vải kem chần nút sang trọng kèm đèn ngủ đồng ấm.',
      w: 2,
      h: 2,
      price: 1850,
      heightPx: 62,
      walkable: false,
      color: '#e7dac9',
      accent: '#b99362',
      sprite: fImg('bed_luxury'),
      spriteScale: 1.1,
      spriteOffsetY: 14,
      actions: [
        {
          id: 'nap_lux',
          label: 'Nghỉ trưa êm ái',
          meta: '30 phút · Năng lượng +20 · Tâm trạng +10',
          minutes: 30,
          effects: { energy: 20, mood: 10 }
        },
        {
          id: 'sleep_lux',
          label: 'Ngủ sâu 2 tiếng',
          meta: '120 phút · Năng lượng +50 · Tâm trạng +15 · No bụng -8',
          minutes: 120,
          effects: { energy: 50, mood: 15, hunger: -8 }
        }
      ]
    },
    wardrobe_basic: {
      id: 'wardrobe_basic',
      name: 'Tủ quần áo gỗ ấm',
      category: 'wardrobe',
      desc: 'Mở thẳng phòng thay đồ toàn thân hoặc chỉnh trang nhanh.',
      w: 2,
      h: 1,
      price: 720,
      heightPx: 88,
      walkable: false,
      color: '#b88f64',
      accent: '#7d5b3b',
      sprite: fImg('wardrobe_basic'),
      spriteScale: 0.96,
      spriteOffsetY: 10,
      actions: [
        {
          id: 'open_wardrobe',
          label: 'Mở phòng thay đồ toàn thân',
          meta: 'Dùng tủ đồ & hệ thống phối trang phục hiện có',
          bridge: 'openWardrobe'
        },
        {
          id: 'freshen_outfit',
          label: 'Ủi đồ & chỉnh trang nhanh',
          meta: '15 phút · Tâm trạng +8 · Vệ sinh +10',
          minutes: 15,
          effects: { mood: 8, hygiene: 10 }
        }
      ]
    },
    wardrobe_glass: {
      id: 'wardrobe_glass',
      name: 'Tủ kính đèn LED Boutique',
      category: 'wardrobe',
      desc: 'Tủ trưng bày váy áo & túi xách có đèn LED âm tủ đẳng cấp.',
      w: 2,
      h: 1,
      price: 2100,
      heightPx: 92,
      walkable: false,
      color: '#c9a679',
      accent: '#e4be77',
      sprite: fImg('wardrobe_glass'),
      spriteScale: 0.98,
      spriteOffsetY: 10,
      actions: [
        {
          id: 'open_wardrobe_glass',
          label: 'Mở phòng thay đồ toàn thân',
          meta: 'Dùng tủ đồ & lưu bộ phối cá nhân',
          bridge: 'openWardrobe'
        },
        {
          id: 'curate_closet',
          label: 'Sắp xếp tủ đồ theo màu sắc',
          meta: '20 phút · Tâm trạng +14 · Vệ sinh +10',
          minutes: 20,
          effects: { mood: 14, hygiene: 10 }
        }
      ]
    },
    vanity_basic: {
      id: 'vanity_basic',
      name: 'Bàn trang điểm',
      category: 'vanity',
      desc: 'Trang điểm, đổi kiểu tóc hoặc chăm sóc da thư giãn.',
      w: 1,
      h: 1,
      price: 580,
      heightPx: 66,
      walkable: false,
      color: '#e5d4be',
      accent: '#c89b6e',
      sprite: fImg('vanity_basic'),
      spriteScale: 1.02,
      spriteOffsetY: 10,
      actions: [
        {
          id: 'open_beauty',
          label: 'Trang điểm & chỉnh tóc',
          meta: 'Mở tab Làm đẹp của nhân vật An Nhiên',
          bridge: 'openBeauty'
        },
        {
          id: 'skincare',
          label: 'Dưỡng da nhẹ nhàng',
          meta: '20 phút · Vệ sinh +14 · Tâm trạng +10',
          minutes: 20,
          effects: { hygiene: 14, mood: 10 }
        }
      ]
    },
    kitchen_mini: {
      id: 'kitchen_mini',
      name: 'Nhà bếp mini',
      category: 'kitchen',
      desc: 'Nấu bữa ăn ấm hoặc pha cà phê để nạp năng lượng.',
      w: 2,
      h: 1,
      price: 890,
      heightPx: 78,
      walkable: false,
      color: '#dcd3c4',
      accent: '#8f7254',
      sprite: fImg('kitchen_mini'),
      spriteScale: 1.02,
      spriteOffsetY: 10,
      actions: [
        {
          id: 'cook_meal',
          label: 'Nấu bữa ăn tại nhà',
          meta: '30 phút · No bụng +35 · Tâm trạng +10 · Chi phí 25.000đ',
          minutes: 30,
          cost: 25,
          effects: { hunger: 35, mood: 10, energy: 6 }
        },
        {
          id: 'brew_coffee',
          label: 'Pha cà phê sữa đá',
          meta: '15 phút · Năng lượng +18 · No bụng +12 · Tâm trạng +8',
          minutes: 15,
          effects: { energy: 18, hunger: 12, mood: 8 }
        }
      ]
    },
    bath_compact: {
      id: 'bath_compact',
      name: 'Phòng tắm',
      category: 'bathroom',
      desc: 'Tắm nước ấm và chăm sóc bản thân sau giờ mở tiệm.',
      w: 2,
      h: 2,
      price: 1150,
      heightPx: 74,
      walkable: false,
      color: '#c9d7d9',
      accent: '#6f969e',
      sprite: fImg('bath_compact'),
      spriteScale: 1.04,
      spriteOffsetY: 16,
      actions: [
        {
          id: 'warm_shower',
          label: 'Tắm nước ấm thư giãn',
          meta: '25 phút · Vệ sinh +42 · Tâm trạng +12 · Năng lượng +8',
          minutes: 25,
          effects: { hygiene: 42, mood: 12, energy: 8 }
        },
        {
          id: 'wash_face',
          label: 'Rửa mặt cho tỉnh táo',
          meta: '10 phút · Vệ sinh +18 · Tâm trạng +5',
          minutes: 10,
          effects: { hygiene: 18, mood: 5 }
        }
      ]
    },
    sofa_tv: {
      id: 'sofa_tv',
      name: 'Sofa linen kem',
      category: 'sofa',
      desc: 'Ngồi nghỉ, xem show thời trang hoặc tiếp bạn bè.',
      w: 2,
      h: 1,
      price: 780,
      heightPx: 54,
      walkable: false,
      color: '#c9b7a2',
      accent: '#8f745c',
      sprite: fImg('sofa_tv'),
      spriteScale: 1.04,
      spriteOffsetY: 12,
      actions: [
        {
          id: 'watch_fashion',
          label: 'Xem show thời trang',
          meta: '40 phút · Tâm trạng +22 · Năng lượng +10',
          minutes: 40,
          effects: { mood: 22, energy: 10 }
        },
        {
          id: 'relax_sofa',
          label: 'Ngồi nghỉ trên sofa',
          meta: '20 phút · Năng lượng +10 · Tâm trạng +12',
          minutes: 20,
          effects: { energy: 10, mood: 12 }
        }
      ]
    },
    sofa_velvet: {
      id: 'sofa_velvet',
      name: 'Sofa nhung hồng đất',
      category: 'sofa',
      desc: 'Sofa nhung cong chân đồng sang trọng cho phòng khách cao cấp.',
      w: 2,
      h: 1,
      price: 1680,
      heightPx: 56,
      walkable: false,
      color: '#cfa0a4',
      accent: '#b78950',
      sprite: fImg('sofa_velvet'),
      spriteScale: 1.05,
      spriteOffsetY: 12,
      actions: [
        {
          id: 'relax_velvet',
          label: 'Thư giãn đọc sách trên sofa',
          meta: '30 phút · Tâm trạng +24 · Năng lượng +14',
          minutes: 30,
          effects: { mood: 24, energy: 14 }
        }
      ]
    },
    pc_desk: {
      id: 'pc_desk',
      name: 'Bàn máy tính',
      category: 'computer',
      desc: 'Quản lý boutique từ xa, nhập hàng chợ sỉ online và kiểm tra sổ sách.',
      w: 1,
      h: 2,
      price: 920,
      heightPx: 66,
      walkable: false,
      color: '#c6a57f',
      accent: '#4a5568',
      sprite: fImg('pc_desk'),
      spriteScale: 1.06,
      spriteOffsetY: 14,
      actions: [
        {
          id: 'open_import',
          label: 'Nhập hàng online (Chợ sỉ)',
          meta: 'Mở ngay danh mục nhập sỉ của boutique',
          bridge: 'openImport'
        },
        {
          id: 'open_ledger',
          label: 'Kiểm tra sổ sách tài chính',
          meta: 'Xem doanh thu, chi phí và đánh giá khách hàng',
          bridge: 'openLedger'
        },
        {
          id: 'study_trend',
          label: 'Nghiên cứu xu hướng mới',
          meta: '30 phút · Tâm trạng +10 · Năng lượng -5',
          minutes: 30,
          effects: { mood: 10, energy: -5 }
        }
      ]
    },
    livestream_corner: {
      id: 'livestream_corner',
      name: 'Góc livestream',
      category: 'livestream',
      desc: 'Phát sóng bán hàng ngay tại nhà với đèn ring-light và sào váy.',
      w: 1,
      h: 1,
      price: 1100,
      heightPx: 82,
      walkable: false,
      color: '#3a322d',
      accent: '#f0c97a',
      sprite: fImg('livestream_corner'),
      spriteScale: 1.18,
      spriteOffsetY: 10,
      actions: [
        {
          id: 'start_livestream',
          label: 'Phát sóng Livestream ngay',
          meta: 'Mở hệ thống Livestream bán hàng của cửa hàng',
          bridge: 'openLivestream'
        },
        {
          id: 'prep_lighting',
          label: 'Căn chỉnh góc máy & đèn',
          meta: '15 phút · Tâm trạng +8',
          minutes: 15,
          effects: { mood: 8 }
        }
      ]
    },
    treadmill_compact: {
      id: 'treadmill_compact',
      name: 'Máy tập tại nhà',
      category: 'fitness',
      desc: 'Đi bộ nhẹ nâng cao sức khỏe và giải tỏa căng thẳng.',
      w: 1,
      h: 1,
      price: 960,
      heightPx: 66,
      walkable: false,
      color: '#464341',
      accent: '#b68c54',
      sprite: fImg('treadmill_compact'),
      spriteScale: 1.05,
      spriteOffsetY: 10,
      actions: [
        {
          id: 'light_walk',
          label: 'Đi bộ thư giãn 30 phút',
          meta: '30 phút · Tâm trạng +18 · Vệ sinh -10 · No bụng -10',
          minutes: 30,
          effects: { mood: 18, hygiene: -10, hunger: -10 }
        }
      ]
    },
    coffee_table: {
      id: 'coffee_table',
      name: 'Bàn trà gỗ',
      category: 'decor',
      desc: 'Bàn trà gỗ tròn kèm bộ ấm trà gốm, tạo điểm nhấn ấm cúng.',
      w: 1,
      h: 1,
      price: 320,
      heightPx: 36,
      walkable: false,
      color: '#ad865b',
      accent: '#7a5938',
      sprite: fImg('coffee_table'),
      spriteScale: 0.92,
      spriteOffsetY: 8,
      actions: [
        {
          id: 'drink_tea',
          label: 'Uống trà hoa cúc',
          meta: '15 phút · Tâm trạng +10 · Năng lượng +6',
          minutes: 15,
          effects: { mood: 10, energy: 6 }
        }
      ]
    },
    rug_warm: {
      id: 'rug_warm',
      name: 'Thảm dệt ấm',
      category: 'decor',
      desc: 'Thảm trải sàn dệt len họa tiết tối giản đi lại êm chân.',
      w: 3,
      h: 2,
      price: 280,
      heightPx: 2,
      walkable: true,
      color: '#d8c5aa',
      accent: '#b89f7d',
      sprite: fImg('rug_warm'),
      spriteScale: 1.06,
      spriteOffsetY: 2,
      actions: []
    },
    plant_monstera: {
      id: 'plant_monstera',
      name: 'Chậu cây Monstera',
      category: 'decor',
      desc: 'Tưới nước cho cây xanh giúp căn phòng thêm sức sống.',
      w: 1,
      h: 1,
      price: 220,
      heightPx: 64,
      walkable: false,
      color: '#5c8559',
      accent: '#b97e54',
      sprite: fImg('plant_monstera'),
      spriteScale: 0.9,
      spriteOffsetY: 8,
      actions: [
        {
          id: 'water_plant',
          label: 'Tưới nước cho cây',
          meta: '10 phút · Tâm trạng +8',
          minutes: 10,
          effects: { mood: 8 }
        }
      ]
    },
    floor_lamp: {
      id: 'floor_lamp',
      name: 'Đèn cây đồng ánh vàng',
      category: 'decor',
      desc: 'Đèn đứng chao vải linen tạo ánh sáng ấm áp vào buổi tối.',
      w: 1,
      h: 1,
      price: 360,
      heightPx: 74,
      walkable: false,
      color: '#e5cc99',
      accent: '#b98d4b',
      sprite: fImg('floor_lamp'),
      spriteScale: 0.62,
      spriteOffsetY: 6,
      emitsWarmLight: true,
      actions: [
        {
          id: 'enjoy_ambient',
          label: 'Thư giãn dưới ánh đèn vàng',
          meta: '15 phút · Tâm trạng +10',
          minutes: 15,
          effects: { mood: 10 }
        }
      ]
    },
    bookshelf_warm: {
      id: 'bookshelf_warm',
      name: 'Kệ sách & Túi xách',
      category: 'decor',
      desc: 'Kệ gỗ trưng bày tạp chí thời trang và bộ sưu tập túi.',
      w: 1,
      h: 1,
      price: 540,
      heightPx: 82,
      walkable: false,
      color: '#c9a47a',
      accent: '#8b6844',
      sprite: fImg('bookshelf_warm'),
      spriteScale: 0.92,
      spriteOffsetY: 8,
      actions: [
        {
          id: 'browse_lookbooks',
          label: 'Lật xem tạp chí thiết kế',
          meta: '20 phút · Tâm trạng +12',
          minutes: 20,
          effects: { mood: 12 }
        }
      ]
    },
    dining_set: {
      id: 'dining_set',
      name: 'Bàn ăn tròn 2 ghế',
      category: 'kitchen',
      desc: 'Bàn ăn gỗ sồi tinh tế dùng bữa sáng hoặc tiếp khách thân thiết.',
      w: 2,
      h: 2,
      price: 980,
      heightPx: 54,
      walkable: false,
      color: '#d8be9e',
      accent: '#9c7852',
      sprite: fImg('dining_set'),
      spriteScale: 0.96,
      spriteOffsetY: 14,
      actions: [
        {
          id: 'enjoy_brunch',
          label: 'Thưởng thức bữa ăn nhẹ',
          meta: '25 phút · No bụng +28 · Tâm trạng +12',
          minutes: 25,
          effects: { hunger: 28, mood: 12 }
        }
      ]
    },
    tv_console: {
      id: 'tv_console',
      name: 'Kệ TV hiện đại',
      category: 'sofa',
      desc: 'Kệ gỗ sồi kèm TV màn hình phẳng cho góc giải trí.',
      w: 2,
      h: 1,
      price: 860,
      heightPx: 58,
      walkable: false,
      color: '#c7a47c',
      accent: '#2c2c2c',
      sprite: fImg('tv_console'),
      spriteScale: 1.0,
      spriteOffsetY: 10,
      actions: [
        {
          id: 'watch_documentary',
          label: 'Xem phim tài liệu thời trang',
          meta: '35 phút · Tâm trạng +20 · Năng lượng +8',
          minutes: 35,
          effects: { mood: 20, energy: 8 }
        }
      ]
    },
    cat_tree: {
      id: 'cat_tree',
      name: 'Nhà cây cho mèo',
      category: 'decor',
      desc: 'Góc leo trèo bọc nỉ kem cho thú cưng trong nhà.',
      w: 1,
      h: 1,
      price: 440,
      heightPx: 74,
      walkable: false,
      color: '#dcc9b0',
      accent: '#a88762',
      sprite: fImg('cat_tree'),
      spriteScale: 0.88,
      spriteOffsetY: 8,
      actions: [
        {
          id: 'play_pet_corner',
          label: 'Chơi đùa cùng thú cưng',
          meta: '15 phút · Tâm trạng +16',
          minutes: 15,
          effects: { mood: 16 }
        }
      ]
    }
  };

  function isPoolTile(tierId, tx, ty) {
    const t = HOME_TIERS[tierId];
    if (!t || !t.poolZone) return false;
    const p = t.poolZone;
    return tx >= p.x0 && tx <= p.x1 && ty >= p.y0 && ty <= p.y1;
  }

  function getStarterLayout() {
    return getStarterLayoutForTier('home_room');
  }

  function getStarterLayoutForTier(homeId) {
    if (homeId === 'home_studio') {
      return [
        { uid: 's_rug_1', type: 'rug_warm', x: 3, y: 4, rot: 0 },
        { uid: 's_bed_1', type: 'bed_single', x: 0, y: 0, rot: 0 },
        { uid: 's_vanity_1', type: 'vanity_basic', x: 2, y: 0, rot: 0 },
        { uid: 's_wardrobe_1', type: 'wardrobe_basic', x: 3, y: 0, rot: 0 },
        { uid: 's_kitchen_1', type: 'kitchen_mini', x: 5, y: 0, rot: 0 },
        { uid: 's_plant_1', type: 'plant_monstera', x: 8, y: 0, rot: 0 },
        { uid: 's_pc_1', type: 'pc_desk', x: 0, y: 3, rot: 0 },
        { uid: 's_bath_1', type: 'bath_compact', x: 0, y: 7, rot: 0 },
        { uid: 's_sofa_1', type: 'sofa_tv', x: 4, y: 4, rot: 0 },
        { uid: 's_table_1', type: 'coffee_table', x: 4, y: 6, rot: 0 },
        { uid: 's_dining_1', type: 'dining_set', x: 6, y: 2, rot: 0 },
        { uid: 's_live_1', type: 'livestream_corner', x: 6, y: 7, rot: 0 },
        { uid: 's_tread_1', type: 'treadmill_compact', x: 8, y: 4, rot: 0 },
        { uid: 's_lamp_1', type: 'floor_lamp', x: 8, y: 7, rot: 0 }
      ];
    }
    if (homeId === 'home_apt') {
      return [
        { uid: 'a_rug_1', type: 'rug_warm', x: 4, y: 4, rot: 0 },
        { uid: 'a_bed_1', type: 'bed_luxury', x: 0, y: 0, rot: 0 },
        { uid: 'a_vanity_1', type: 'vanity_basic', x: 2, y: 0, rot: 0 },
        { uid: 'a_wardrobe_1', type: 'wardrobe_glass', x: 3, y: 0, rot: 0 },
        { uid: 'a_book_1', type: 'bookshelf_warm', x: 5, y: 0, rot: 0 },
        { uid: 'a_kitchen_1', type: 'kitchen_mini', x: 7, y: 0, rot: 0 },
        { uid: 'a_plant_1', type: 'plant_monstera', x: 10, y: 0, rot: 0 },
        { uid: 'a_pc_1', type: 'pc_desk', x: 0, y: 4, rot: 0 },
        { uid: 'a_bath_1', type: 'bath_compact', x: 0, y: 9, rot: 0 },
        { uid: 'a_sofa_1', type: 'sofa_tv', x: 4, y: 4, rot: 0 },
        { uid: 'a_table_1', type: 'coffee_table', x: 5, y: 6, rot: 0 },
        { uid: 'a_tv_1', type: 'tv_console', x: 4, y: 8, rot: 0 },
        { uid: 'a_dining_1', type: 'dining_set', x: 8, y: 3, rot: 0 },
        { uid: 'a_live_1', type: 'livestream_corner', x: 9, y: 8, rot: 0 },
        { uid: 'a_tread_1', type: 'treadmill_compact', x: 10, y: 5, rot: 0 },
        { uid: 'a_lamp_1', type: 'floor_lamp', x: 10, y: 9, rot: 0 }
      ];
    }
    if (homeId === 'home_penthouse') {
      return [
        { uid: 'p_rug_1', type: 'rug_warm', x: 5, y: 5, rot: 0 },
        { uid: 'p_bed_1', type: 'bed_luxury', x: 0, y: 0, rot: 0 },
        { uid: 'p_vanity_1', type: 'vanity_basic', x: 2, y: 0, rot: 0 },
        { uid: 'p_wardrobe_1', type: 'wardrobe_glass', x: 4, y: 0, rot: 0 },
        { uid: 'p_wardrobe_2', type: 'wardrobe_basic', x: 6, y: 0, rot: 0 },
        { uid: 'p_kitchen_1', type: 'kitchen_mini', x: 8, y: 0, rot: 0 },
        { uid: 'p_plant_1', type: 'plant_monstera', x: 12, y: 1, rot: 0 },
        { uid: 'p_pc_1', type: 'pc_desk', x: 0, y: 4, rot: 0 },
        { uid: 'p_book_1', type: 'bookshelf_warm', x: 0, y: 7, rot: 0 },
        { uid: 'p_bath_1', type: 'bath_compact', x: 0, y: 11, rot: 0 },
        { uid: 'p_sofa_1', type: 'sofa_velvet', x: 5, y: 5, rot: 0 },
        { uid: 'p_table_1', type: 'coffee_table', x: 6, y: 7, rot: 0 },
        { uid: 'p_tv_1', type: 'tv_console', x: 5, y: 9, rot: 0 },
        { uid: 'p_dining_1', type: 'dining_set', x: 8, y: 3, rot: 0 },
        { uid: 'p_live_1', type: 'livestream_corner', x: 9, y: 9, rot: 0 },
        { uid: 'p_tread_1', type: 'treadmill_compact', x: 11, y: 5, rot: 0 },
        { uid: 'p_cat_1', type: 'cat_tree', x: 3, y: 11, rot: 0 },
        { uid: 'p_lamp_1', type: 'floor_lamp', x: 12, y: 9, rot: 0 }
      ];
    }
    if (homeId === 'home_villa') {
      return [
        { uid: 'v_rug_1', type: 'rug_warm', x: 5, y: 5, rot: 0 },
        { uid: 'v_bed_1', type: 'bed_luxury', x: 0, y: 0, rot: 0 },
        { uid: 'v_vanity_1', type: 'vanity_basic', x: 2, y: 0, rot: 0 },
        { uid: 'v_wardrobe_1', type: 'wardrobe_glass', x: 4, y: 0, rot: 0 },
        { uid: 'v_wardrobe_2', type: 'wardrobe_glass', x: 6, y: 0, rot: 0 },
        { uid: 'v_kitchen_1', type: 'kitchen_mini', x: 9, y: 0, rot: 0 },
        { uid: 'v_pc_1', type: 'pc_desk', x: 0, y: 4, rot: 0 },
        { uid: 'v_book_1', type: 'bookshelf_warm', x: 0, y: 7, rot: 0 },
        { uid: 'v_bath_1', type: 'bath_compact', x: 0, y: 12, rot: 0 },
        { uid: 'v_sofa_1', type: 'sofa_velvet', x: 5, y: 5, rot: 0 },
        { uid: 'v_table_1', type: 'coffee_table', x: 6, y: 7, rot: 0 },
        { uid: 'v_tv_1', type: 'tv_console', x: 5, y: 9, rot: 0 },
        { uid: 'v_dining_1', type: 'dining_set', x: 9, y: 3, rot: 0 },
        { uid: 'v_live_1', type: 'livestream_corner', x: 9, y: 10, rot: 0 },
        { uid: 'v_tread_1', type: 'treadmill_compact', x: 9, y: 7, rot: 0 },
        { uid: 'v_cat_1', type: 'cat_tree', x: 3, y: 12, rot: 0 },
        { uid: 'v_plant_1', type: 'plant_monstera', x: 12, y: 1, rot: 0 },
        { uid: 'v_plant_2', type: 'plant_monstera', x: 12, y: 13, rot: 0 },
        { uid: 'v_lamp_1', type: 'floor_lamp', x: 12, y: 12, rot: 0 }
      ];
    }
    return [
      { uid: 'f_rug_1', type: 'rug_warm', x: 3, y: 3, rot: 0 },
      { uid: 'f_bed_1', type: 'bed_single', x: 0, y: 0, rot: 0 },
      { uid: 'f_vanity_1', type: 'vanity_basic', x: 2, y: 0, rot: 0 },
      { uid: 'f_wardrobe_1', type: 'wardrobe_basic', x: 3, y: 0, rot: 0 },
      { uid: 'f_kitchen_1', type: 'kitchen_mini', x: 5, y: 0, rot: 0 },
      { uid: 'f_plant_1', type: 'plant_monstera', x: 7, y: 0, rot: 0 },
      { uid: 'f_pc_1', type: 'pc_desk', x: 0, y: 3, rot: 0 },
      { uid: 'f_bath_1', type: 'bath_compact', x: 0, y: 5, rot: 0 },
      { uid: 'f_sofa_1', type: 'sofa_tv', x: 4, y: 3, rot: 0 },
      { uid: 'f_table_1', type: 'coffee_table', x: 4, y: 5, rot: 0 },
      { uid: 'f_live_1', type: 'livestream_corner', x: 6, y: 5, rot: 0 },
      { uid: 'f_tread_1', type: 'treadmill_compact', x: 6, y: 2, rot: 0 },
      { uid: 'f_lamp_1', type: 'floor_lamp', x: 7, y: 3, rot: 0 }
    ];
  }

  function getFootprint(item) {
    const def = CATALOG[item.type];
    if (!def) return { w: 1, h: 1 };
    const rot = ((item.rot || 0) % 4 + 4) % 4;
    return (rot === 1 || rot === 3) ? { w: def.h, h: def.w } : { w: def.w, h: def.h };
  }

  function getDef(type) {
    return CATALOG[type] || null;
  }

  function getTier(homeId) {
    return HOME_TIERS[homeId] || HOME_TIERS.home_room;
  }

  const CATEGORIES = [
    { id: 'all', label: 'Tất cả' },
    { id: 'bed', label: 'Giường' },
    { id: 'wardrobe', label: 'Tủ đồ' },
    { id: 'vanity', label: 'Trang điểm' },
    { id: 'sofa', label: 'Sofa & TV' },
    { id: 'kitchen', label: 'Bếp & Ăn' },
    { id: 'bathroom', label: 'Phòng tắm' },
    { id: 'computer', label: 'Làm việc' },
    { id: 'livestream', label: 'Livestream' },
    { id: 'fitness', label: 'Tập luyện' },
    { id: 'decor', label: 'Trang trí' }
  ];

  /* Max 2 color variants per design (permanent project rule) */
  const TONES = [
    { id: 0, label: 'Tông Sáng', filter: 'none' },
    { id: 1, label: 'Tông Trầm', filter: 'sepia(0.24) brightness(0.87) contrast(1.06)' }
  ];

  function getSellPrice(type) {
    const def = CATALOG[type];
    return def ? Math.max(50, Math.round((def.price || 300) * 0.65)) : 100;
  }

  function canPlace(gridSize, layout, type, x, y, rot, ignoreUid, tierId) {
    const def = CATALOG[type];
    if (!def) return { ok: false, reason: 'Không tìm thấy mẫu nội thất.' };
    const fp = getFootprint({ type, rot: rot || 0 });
    if (x < 0 || y < 0 || x + fp.w > gridSize || y + fp.h > gridSize) {
      return { ok: false, reason: 'Vị trí vượt ra ngoài sàn phòng.' };
    }
    if (tierId) {
      for (let dx = 0; dx < fp.w; dx++) {
        for (let dy = 0; dy < fp.h; dy++) {
          if (isPoolTile(tierId, x + dx, y + dy)) {
            return { ok: false, reason: 'Không thể đặt nội thất lên mặt hồ bơi.' };
          }
        }
      }
    }
    for (const other of layout || []) {
      if (ignoreUid && other.uid === ignoreUid) continue;
      const oDef = CATALOG[other.type];
      if (!oDef) continue;
      if (Boolean(def.walkable) !== Boolean(oDef.walkable)) continue;
      const ofp = getFootprint(other);
      const overlapX = x < other.x + ofp.w && x + fp.w > other.x;
      const overlapY = y < other.y + ofp.h && y + fp.h > other.y;
      if (overlapX && overlapY) {
        return { ok: false, reason: 'Đang bị chồng lên ' + oDef.name + '.' };
      }
    }
    return { ok: true };
  }

  function findFirstFreeSpot(gridSize, layout, type, rot, tierId) {
    for (let y = 0; y < gridSize; y++) {
      for (let x = 0; x < gridSize; x++) {
        if (canPlace(gridSize, layout, type, x, y, rot || 0, null, tierId).ok) {
          return { x, y };
        }
      }
    }
    return { x: 0, y: 0 };
  }

  function findNearestWalkable(gridSize, layout, pos, tierId) {
    const isBlocked = (tx, ty) => {
      if (tierId && isPoolTile(tierId, tx, ty)) return true;
      for (const it of layout || []) {
        const d = CATALOG[it.type];
        if (!d || d.walkable) continue;
        const fp = getFootprint(it);
        if (tx >= it.x && tx < it.x + fp.w && ty >= it.y && ty < it.y + fp.h) return true;
      }
      return false;
    };
    const px = Math.max(0, Math.min(gridSize - 1, Math.round(pos.x || 0)));
    const py = Math.max(0, Math.min(gridSize - 1, Math.round(pos.y || 0)));
    if (!isBlocked(px, py)) return { x: px, y: py };
    let best = null, bestD = 999;
    for (let y = 0; y < gridSize; y++) {
      for (let x = 0; x < gridSize; x++) {
        if (isBlocked(x, y)) continue;
        const d = Math.abs(x - px) + Math.abs(y - py);
        if (d < bestD) { bestD = d; best = { x, y }; }
      }
    }
    return best || { x: 3, y: 2 };
  }

  window.HomeFurniture = {
    HOME_TIERS,
    CATALOG,
    CATEGORIES,
    TONES,
    CHARACTER_SPRITE: 'Assets/Home/Characters/an_nhien_25d.webp?v=' + V,
    isPoolTile,
    getStarterLayout,
    getStarterLayoutForTier,
    getFootprint,
    getDef,
    getTier,
    getSellPrice,
    canPlace,
    findFirstFreeSpot,
    findNearestWalkable
  };
})();
