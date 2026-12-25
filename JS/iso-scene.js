/* ==========================================================================
   JS/iso-scene.js — An Nhiên Boutique v4.6.6
   2.5D Isometric Enterable City Scenes & Home Decorator Engine
   - All 9 non-boutique City Locations enterable in 2:1 Isometric Canvas 2D
   - Free tap-to-walk BFS pathfinding for Chibi An Nhiên
   - Live scheduled City NPCs (tap to talk) + Ambient Strollers (outfit reactions)
   - Interactive Venue Hotspots wired to real city actions & modals
   - Private Home (5 tiers) with full Buy & Place Home Decor System + Pet Mèo Mỡ
   ========================================================================== */
(() => {
  'use strict';

  const V = '?v=' + (window.APP_VERSION || '6.0.3');
  const TILE_W = 86;
  const TILE_H = 43;

  // 18 Curated Home Decor Items (reusing crisp hand-painted isometric sprites)
  const HOME_DECOR_CATALOG = [
    { id: 'sofa', cat: 'furniture', name: 'Sofa đôi phòng khách', w: 2, h: 1, layer: 'main', cost: 240, cozy: 4, img: 'Assets/iso/furn_sofa.webp', scale: 0.96, yOff: 0.05, desc: 'Êm ái tiếp khách & đọc tạp chí (+4 ấm cúng).' },
    { id: 'armchair', cat: 'furniture', name: 'Ghế bành vải kem', w: 1, h: 1, layer: 'main', cost: 170, cozy: 3, img: 'Assets/iso/furn_armchair.webp', scale: 1.04, yOff: 0.04, desc: 'Góc đọc sách thư giãn (+3 ấm cúng).' },
    { id: 'table', cat: 'furniture', name: 'Bàn trà gỗ ấm', w: 2, h: 1, layer: 'main', cost: 130, cozy: 2, img: 'Assets/iso/furn_table.webp', scale: 0.74, yOff: 0.04, desc: 'Đặt tách trà nóng mỗi tối (+2 ấm cúng).' },
    { id: 'vanity', cat: 'furniture', name: 'Bàn trang điểm gương', w: 2, h: 1, layer: 'main', cost: 260, cozy: 4, img: 'Assets/iso/furn_vanity.webp', scale: 0.80, yOff: 0.04, desc: 'Chỉnh trang rạng rỡ mỗi sáng (+4 ấm cúng).' },
    { id: 'mirror', cat: 'furniture', name: 'Gương đứng toàn thân', w: 1, h: 1, layer: 'main', cost: 145, cozy: 2, img: 'Assets/iso/furn_mirror.webp', scale: 0.95, yOff: 0.03, desc: 'Ngắm outfit trước khi ra phố (+2 ấm cúng).' },
    { id: 'ottoman', cat: 'furniture', name: 'Đôn nhung êm ái', w: 1, h: 1, layer: 'main', cost: 120, cozy: 2, img: 'Assets/iso/furn_ottoman.webp', scale: 0.94, yOff: 0.04, desc: 'Ghế đôn nhỏ gọn tinh tế (+2 ấm cúng).' },
    { id: 'bench', cat: 'furniture', name: 'Ghế băng cửa sổ', w: 1, h: 2, layer: 'main', cost: 185, cozy: 3, img: 'Assets/iso/furn_bench.webp', scale: 0.94, yOff: 0.04, desc: 'Ngồi ngắm phố phường về đêm (+3 ấm cúng).' },
    { id: 'screen', cat: 'furniture', name: 'Bình phong mây đồng', w: 2, h: 1, layer: 'main', cost: 165, cozy: 3, img: 'Assets/iso/furn_screen.webp', scale: 0.96, yOff: 0.04, desc: 'Ngăn góc thay đồ riêng tư (+3 ấm cúng).' },
    { id: 'tea_cart', cat: 'furniture', name: 'Xe đẩy trà chiều', w: 1, h: 2, layer: 'main', cost: 210, cozy: 3, img: 'Assets/iso/furn_tea_cart.webp', scale: 0.76, yOff: 0.04, desc: 'Thưởng trà hoa cúc tại nhà (+3 ấm cúng).' },
    { id: 'vinyl', cat: 'decor', name: 'Máy đĩa than cổ điển', w: 1, h: 1, layer: 'main', cost: 195, cozy: 4, img: 'Assets/iso/furn_vinyl.webp', scale: 0.84, yOff: 0.04, desc: 'Nhạc jazz dịu nhẹ cả căn phòng (+4 ấm cúng).' },
    { id: 'rug', cat: 'lighting', name: 'Thảm trải phòng khách', w: 3, h: 2, layer: 'floor', cost: 110, cozy: 2, img: 'Assets/iso/furn_rug.webp', scale: 1.02, yOff: 0.01, desc: 'Lớp sàn, có thể đặt bàn ghế lên (+2 ấm cúng).' },
    { id: 'round_rug', cat: 'lighting', name: 'Thảm tròn hoa văn', w: 2, h: 2, layer: 'floor', cost: 135, cozy: 3, img: 'Assets/iso/furn_round_rug.webp', scale: 1.04, yOff: 0.01, desc: 'Tạo điểm nhấn ấm áp cho sàn (+3 ấm cúng).' },
    { id: 'runner_rug', cat: 'lighting', name: 'Thảm lối đi mềm mại', w: 1, h: 3, layer: 'floor', cost: 125, cozy: 2, img: 'Assets/iso/furn_runner_rug.webp', scale: 1.04, yOff: 0.01, desc: 'Lót dọc lối đi trong nhà (+2 ấm cúng).' },
    { id: 'lamp', cat: 'lighting', name: 'Đèn cây ánh vàng', w: 1, h: 1, layer: 'main', cost: 125, cozy: 3, img: 'Assets/iso/furn_lamp.webp', scale: 0.62, yOff: 0.03, desc: 'Ánh đèn ngủ dịu mắt ban đêm (+3 ấm cúng).' },
    { id: 'plant', cat: 'decor', name: 'Cây xanh góc phòng', w: 1, h: 1, layer: 'main', cost: 85, cozy: 2, img: 'Assets/iso/furn_plant.webp', scale: 0.95, yOff: 0.04, desc: 'Lọc không khí tươi mát (+2 ấm cúng).' },
    { id: 'olive_tree', cat: 'decor', name: 'Cây ô-liu chậu gốm', w: 1, h: 1, layer: 'main', cost: 130, cozy: 3, img: 'Assets/iso/furn_olive_tree.webp', scale: 0.96, yOff: 0.04, desc: 'Phong cách Địa Trung Hải tinh tế (+3 ấm cúng).' },
    { id: 'orchid_pot', cat: 'decor', name: 'Chậu lan hồ điệp trắng', w: 1, h: 1, layer: 'main', cost: 150, cozy: 3, img: 'Assets/iso/furn_orchid_pot.webp', scale: 0.80, yOff: 0.04, desc: 'Hương hoa thanh tao mỗi sớm (+3 ấm cúng).' },
    { id: 'vase', cat: 'decor', name: 'Bình hoa gốm nghệ thuật', w: 1, h: 1, layer: 'main', cost: 105, cozy: 2, img: 'Assets/iso/furn_vase.webp', scale: 0.72, yOff: 0.04, desc: 'Điểm nhấn nghệ thuật góc tường (+2 ấm cúng).' },
    { id: 'perfume_shelf', cat: 'decor', name: 'Kệ nến thơm & nước hoa', w: 2, h: 1, layer: 'main', cost: 190, cozy: 4, img: 'Assets/iso/furn_perfume_shelf.webp', scale: 0.68, yOff: 0.04, desc: 'Hương thơm thư giãn trọn căn nhà (+4 ấm cúng).' }
  ];

  // Shared sprite specs for static venue furniture props
  const PROP_SPECS = {
    counter: { img: 'Assets/iso/furn_counter.webp', w: 2, h: 3, scale: 0.96, yOff: 0.05, layer: 'main' },
    rack: { img: 'Assets/iso/furn_rack.webp', w: 1, h: 2, scale: 0.94, yOff: 0.04, layer: 'main' },
    shelf: { img: 'Assets/iso/furn_shelf.webp', w: 2, h: 2, scale: 0.78, yOff: 0.05, layer: 'main' },
    mirror: { img: 'Assets/iso/furn_mirror.webp', w: 1, h: 1, scale: 0.95, yOff: 0.03, layer: 'main' },
    sofa: { img: 'Assets/iso/furn_sofa.webp', w: 2, h: 1, scale: 0.96, yOff: 0.05, layer: 'main' },
    table: { img: 'Assets/iso/furn_table.webp', w: 2, h: 1, scale: 0.74, yOff: 0.04, layer: 'main' },
    rug: { img: 'Assets/iso/furn_rug.webp', w: 3, h: 2, scale: 1.02, yOff: 0.01, layer: 'floor' },
    plant: { img: 'Assets/iso/furn_plant.webp', w: 1, h: 1, scale: 0.95, yOff: 0.04, layer: 'main' },
    vitrine: { img: 'Assets/iso/furn_vitrine.webp', w: 2, h: 1, scale: 0.82, yOff: 0.04, layer: 'main' },
    arch_rack: { img: 'Assets/iso/furn_arch_rack.webp', w: 1, h: 2, scale: 0.78, yOff: 0.04, layer: 'main' },
    ottoman: { img: 'Assets/iso/furn_ottoman.webp', w: 1, h: 1, scale: 0.94, yOff: 0.04, layer: 'main' },
    tea_cart: { img: 'Assets/iso/furn_tea_cart.webp', w: 1, h: 2, scale: 0.76, yOff: 0.04, layer: 'main' },
    lamp: { img: 'Assets/iso/furn_lamp.webp', w: 1, h: 1, scale: 0.62, yOff: 0.03, layer: 'main' },
    vase: { img: 'Assets/iso/furn_vase.webp', w: 1, h: 1, scale: 0.72, yOff: 0.04, layer: 'main' },
    fold_table: { img: 'Assets/iso/furn_fold_table.webp', w: 2, h: 1, scale: 0.96, yOff: 0.04, layer: 'main' },
    perfume_shelf: { img: 'Assets/iso/furn_perfume_shelf.webp', w: 2, h: 1, scale: 0.68, yOff: 0.04, layer: 'main' },
    vanity: { img: 'Assets/iso/furn_vanity.webp', w: 2, h: 1, scale: 0.80, yOff: 0.04, layer: 'main' },
    vinyl: { img: 'Assets/iso/furn_vinyl.webp', w: 1, h: 1, scale: 0.84, yOff: 0.04, layer: 'main' },
    round_rug: { img: 'Assets/iso/furn_round_rug.webp', w: 2, h: 2, scale: 1.04, yOff: 0.01, layer: 'floor' },
    screen: { img: 'Assets/iso/furn_screen.webp', w: 2, h: 1, scale: 0.96, yOff: 0.04, layer: 'main' },
    welcome_sign: { img: 'Assets/iso/furn_welcome_sign.webp', w: 1, h: 1, scale: 0.78, yOff: 0.04, layer: 'main' },
    runner_rug: { img: 'Assets/iso/furn_runner_rug.webp', w: 1, h: 3, scale: 1.04, yOff: 0.01, layer: 'floor' },
    olive_tree: { img: 'Assets/iso/furn_olive_tree.webp', w: 1, h: 1, scale: 0.96, yOff: 0.04, layer: 'main' },
    island_display: { img: 'Assets/iso/furn_island_display.webp', w: 2, h: 2, scale: 0.98, yOff: 0.04, layer: 'main' },
    bench: { img: 'Assets/iso/furn_bench.webp', w: 1, h: 2, scale: 0.94, yOff: 0.04, layer: 'main' },
    bag_tree: { img: 'Assets/iso/furn_bag_tree.webp', w: 1, h: 1, scale: 0.74, yOff: 0.04, layer: 'main' },
    gown_wardrobe: { img: 'Assets/iso/furn_gown_wardrobe.webp', w: 2, h: 1, scale: 0.80, yOff: 0.04, layer: 'main' },
    gift_table: { img: 'Assets/iso/furn_gift_table.webp', w: 2, h: 1, scale: 0.84, yOff: 0.04, layer: 'main' },
    armchair: { img: 'Assets/iso/furn_armchair.webp', w: 1, h: 1, scale: 1.04, yOff: 0.04, layer: 'main' },
    orchid_pot: { img: 'Assets/iso/furn_orchid_pot.webp', w: 1, h: 1, scale: 0.80, yOff: 0.04, layer: 'main' },
    bed: { img: 'Assets/iso/furn_bed.webp', w: 2, h: 2, scale: 1.00, yOff: 0.04, layer: 'main' },
    wardrobe_door: { img: 'Assets/iso/furn_wardrobe_door.webp', w: 2, h: 1, scale: 0.90, yOff: 0.04, layer: 'main' },
    jacuzzi: { img: 'Assets/iso/furn_jacuzzi.webp', w: 2, h: 2, scale: 1.02, yOff: 0.04, layer: 'main' },
    park_tree: { img: 'Assets/iso/furn_park_tree.webp', w: 1, h: 1, scale: 1.65, yOff: 0.04, layer: 'main' },
    flowerbed: { img: 'Assets/iso/furn_flowerbed.webp', w: 2, h: 1, scale: 1.00, yOff: 0.02, layer: 'main' },
    fountain: { img: 'Assets/iso/furn_fountain.webp', w: 2, h: 2, scale: 1.04, yOff: 0.04, layer: 'main' },
    street_lamp: { img: 'Assets/iso/furn_street_lamp.webp', w: 1, h: 1, scale: 0.56, yOff: 0.02, layer: 'main' },
    canopy: { img: 'Assets/iso/furn_canopy.webp', w: 3, h: 1, scale: 1.04, yOff: 0.04, layer: 'main' }
  };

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
    cust10: 'Assets/iso/chibi_cust10.webp',
    vendor_lottery: 'Assets/iso/chibi_vendor_lottery.webp',
    vendor_fortune: 'Assets/iso/chibi_vendor_fortune.webp',
    vendor_thrift: 'Assets/iso/chibi_vendor_thrift.webp',
    vendor_blindbox: 'Assets/iso/chibi_vendor_blindbox.webp',
    male_thanh_phong: 'Assets/iso/chibi_male_thanh_phong.webp',
    male_hoang_nam: 'Assets/iso/chibi_male_hoang_nam.webp',
    male_gia_huy: 'Assets/iso/chibi_male_gia_huy.webp',
    male_minh_khoi: 'Assets/iso/chibi_male_minh_khoi.webp'
  };

  // Contextual speech bubble lines for scheduled City NPCs by venue
  const CITY_NPC_SCENE_LINES = {
    park: [
      'Gió công viên mát quá, đi dạo thích thật!',
      'Nghe nói góc công viên có thầy gieo quẻ chuẩn lắm.',
      'Chào An Nhiên, hôm nay diện đồ đẹp quá nha!'
    ],
    cafe: [
      'Ly cà phê sáng nay đậm vị ghê!',
      'Chị chủ An Nhiên thử mua tờ vé số chiều 16h30 xem!',
      'Bàn bên đang khen mấy mẫu mới nhà bạn đó.'
    ],
    salon: [
      'Làm lại kiểu tóc nhìn tươi hẳn lên liền!',
      'Màu son tông đào hôm nay đang rất hợp mốt đó.',
      'Đổi diện mạo chút cho ngày mới thêm rạng rỡ!'
    ],
    market: [
      'Chợ đầu mối sáng nay nhộn nhịp quá trời!',
      'Sạp hàng Si phía góc kia mới khui kiện mới kìa.',
      'Chọn sớm được toàn mẫu vải đẹp giá mềm!'
    ],
    mall: [
      'Khu trưng bày mùa này phối màu sang quá!',
      'Quầy túi mù phụ kiện góc kia đang hot lắm đó.',
      'Phong cách An Nhiên Boutique không thua hãng lớn đâu!'
    ],
    studio: [
      'Ánh sáng studio hôm nay lên ảnh cực kỳ sắc nét!',
      'Tạo dáng thêm vài kiểu cho album Lookbook nhé!'
    ],
    gala: [
      'Sân khấu đêm thời trang nhìn choáng ngợp quá!',
      'Chờ xem màn trình diễn phối đồ của An Nhiên nè!'
    ],
    resort: [
      'Ngồi ngắm sông thế này bao nhiêu mệt mỏi tan biến hết.',
      'Khu nghỉ dưỡng yên tĩnh, nạp năng lượng quá chuẩn!'
    ]
  };

  const imgCache = {};
  function loadImg(src) {
    if (!src) return null;
    if (imgCache[src]) return imgCache[src];
    const im = new Image();
    im.src = src + V;
    imgCache[src] = im;
    return im;
  }
  Object.values(CHIBI_SRCS).forEach(loadImg);
  Object.values(PROP_SPECS).forEach(p => loadImg(p.img));

  // Home tier configurations
  const HOME_TIERS = {
    home_room: { cols: 6, rows: 6, floorA: '#dfc7a7', floorB: '#d5ba96', wallL: '#63483a', wallR: '#4f382c', trim: '#d4a65e', title: 'Phòng trọ ấm cúng', hasPoolEdge: false },
    home_studio: { cols: 7, rows: 7, floorA: '#e7d5bc', floorB: '#dcc7aa', wallL: '#5c463c', wallR: '#49362e', trim: '#dcb068', title: 'Căn hộ mini có ban công', hasPoolEdge: false },
    home_apt: { cols: 8, rows: 8, floorA: '#ece0cf', floorB: '#e1d3bf', wallL: '#4a3a36', wallR: '#3a2c29', trim: '#e4ba72', title: 'Căn hộ riêng view sông', hasPoolEdge: false },
    home_penthouse: { cols: 10, rows: 9, floorA: '#f2eadf', floorB: '#e7dccd', wallL: '#3a2c2d', wallR: '#2c2022', trim: '#f0c87a', title: 'Penthouse trung tâm', hasPoolEdge: false },
    home_villa: { cols: 11, rows: 9, floorA: '#f4eee5', floorB: '#e9e0d3', wallL: '#342c2a', wallR: '#261f1e', trim: '#f4cf84', title: 'Biệt thự ven sông', hasPoolEdge: true }
  };

  // Build scene blueprint for each of the 9 non-boutique locations
  function buildSceneConfig(locId) {
    const api = window.CitySceneBridge;
    if (locId === 'home') {
      const hId = (api && api.getHomeId && api.getHomeId()) || 'home_room';
      const ht = HOME_TIERS[hId] || HOME_TIERS.home_room;
      const ownedPersonal = (api && api.getOwnedPersonalItems && api.getOwnedPersonalItems()) || [];
      const props = [
        // Fixed bed & wardrobe anchors
        { kind: 'bed', gx: 0, gy: 0, w: 2, h: 2, fixed: true, label: 'Giường nghỉ' },
        { kind: 'wardrobe_door', gx: ht.cols - 2, gy: 0, w: 2, h: 1, fixed: true, label: 'Tủ đồ' }
      ];
      // Show owned lifestyle personalItems visually in the home!
      if (ownedPersonal.includes('walkin_closet') && ht.cols >= 7) {
        props.push({ type: 'gown_wardrobe', gx: ht.cols - 4, gy: 0, flip: false, fixed: true });
      }
      if (ownedPersonal.includes('espresso') && ht.rows >= 6) {
        props.push({ type: 'tea_cart', gx: 0, gy: 2, flip: false, fixed: true });
      }
      if (ownedPersonal.includes('home_jacuzzi') && ht.cols >= 8) {
        props.push({ kind: 'jacuzzi', gx: ht.cols - 2, gy: ht.rows - 3, w: 2, h: 2, fixed: true });
      }
      const waterTiles = [];
      if (ht.hasPoolEdge) {
        for (let x = 0; x < ht.cols; x++) {
          waterTiles.push({ gx: x, gy: ht.rows - 1 });
        }
      }
      const hotspots = [
        { id: 'home_rest', gx: 1, gy: 1, label: 'Nghỉ ngơi', act: 'home_rest', color: '#e6b86a' },
        { id: 'go_wardrobe', gx: ht.cols - 1, gy: 0.5, label: 'Tủ đồ', act: 'go_wardrobe', color: '#e288b0' }
      ];
      if (api && api.canSleep && api.canSleep()) {
        hotspots.push({ id: 'sleep_next', gx: 0.5, gy: 1.5, label: 'Đi ngủ qua ngày', act: 'sleep_next', color: '#8ab8f0' });
      }
      return {
        id: 'home',
        name: ht.title,
        outdoor: false,
        cols: ht.cols,
        rows: ht.rows,
        floorA: ht.floorA,
        floorB: ht.floorB,
        wallL: ht.wallL,
        wallR: ht.wallR,
        trim: ht.trim,
        slabColor: '#2a1d17',
        spawn: { x: Math.floor(ht.cols / 2), y: ht.hasPoolEdge ? ht.rows - 2 : ht.rows - 1 },
        props,
        waterTiles,
        hotspots,
        hasCat: ownedPersonal.includes('cat'),
        ambientCount: 0,
        ambientLines: []
      };
    }

    if (locId === 'park') {
      const pathTiles = new Set();
      for (let i = 0; i < 10; i++) {
        pathTiles.add(`4,${i}`); pathTiles.add(`5,${i}`);
        pathTiles.add(`${i},4`); pathTiles.add(`${i},5`);
      }
      return {
        id: 'park',
        name: 'Công viên xanh',
        outdoor: true,
        cols: 10,
        rows: 10,
        floorA: '#7bb268',
        floorB: '#70a85d',
        pathA: '#e4d8c3',
        pathB: '#d8cab2',
        pathTiles,
        slabColor: '#5b4432',
        trim: '#9cc97c',
        spawn: { x: 4, y: 9 },
        waterTiles: [{ gx: 4, gy: 4 }, { gx: 5, gy: 4 }, { gx: 4, gy: 5 }, { gx: 5, gy: 5 }],
        zones: [
          { id: 'garden_w', name: 'Vườn hoa Tây', x: 0, y: 0, w: 4, h: 4, floorA: '#84bc70', floorB: '#79b265', border: 'rgba(255,244,196,0.34)' },
          { id: 'garden_e', name: 'Vườn hoa Đông', x: 6, y: 0, w: 4, h: 4, floorA: '#84bc70', floorB: '#79b265', border: 'rgba(255,244,196,0.34)' },
          { id: 'fortune_corner', name: 'Góc Gieo Quẻ', x: 0, y: 6, w: 4, h: 4, floorA: '#cfc3a1', floorB: '#c3b693', border: 'rgba(246,214,138,0.52)' },
          { id: 'relax_lawn', name: 'Góc Thư Giãn', x: 6, y: 6, w: 4, h: 4, floorA: '#74ad62', floorB: '#6aa258', border: 'rgba(220,245,200,0.34)' }
        ],
        props: [
          // Trung tâm: Quảng trường đài phun nước
          { kind: 'fountain', gx: 4, gy: 4, w: 2, h: 2 },
          // Vườn hoa Tây
          { kind: 'park_tree', gx: 0, gy: 0, w: 1, h: 1 },
          { type: 'olive_tree', gx: 3, gy: 0, flip: false },
          { kind: 'flowerbed', gx: 1, gy: 1, w: 2, h: 1 },
          { type: 'bench', gx: 0, gy: 2, flip: false },
          { kind: 'street_lamp', gx: 3, gy: 3, w: 1, h: 1 },
          // Vườn hoa Đông
          { type: 'olive_tree', gx: 6, gy: 0, flip: true },
          { kind: 'park_tree', gx: 9, gy: 0, w: 1, h: 1 },
          { kind: 'flowerbed', gx: 7, gy: 1, w: 2, h: 1 },
          { type: 'bench', gx: 9, gy: 2, flip: false },
          { kind: 'street_lamp', gx: 6, gy: 3, w: 1, h: 1 },
          // Góc Gieo Quẻ (dưới trái)
          { type: 'table', gx: 0, gy: 6, flip: false },
          { type: 'lamp', gx: 2, gy: 6, flip: false },
          { type: 'bench', gx: 3, gy: 7, flip: false },
          { type: 'plant', gx: 0, gy: 9, flip: false },
          // Góc Thư Giãn (dưới phải)
          { kind: 'street_lamp', gx: 6, gy: 6, w: 1, h: 1 },
          { kind: 'flowerbed', gx: 7, gy: 7, w: 2, h: 1 },
          { type: 'bench', gx: 6, gy: 8, flip: true },
          { kind: 'park_tree', gx: 9, gy: 8, w: 1, h: 1 }
        ],
        hotspots: [
          { id: 'park_walk', gx: 4.5, gy: 4.5, label: 'Dạo quanh đài phun nước', act: 'park_walk', color: '#78d99a' }
        ],
        vendors: [
          {
            id: 'vendor_fortune',
            name: 'Thầy Minh Gieo Quẻ',
            shortLabel: 'Gieo quẻ màu may mắn',
            sprite: 'vendor_fortune',
            act: 'open_daily_fortune',
            gx: 1, gy: 7, flip: false,
            lines: [
              'Gieo quẻ màu may mắn miễn phí đầu ngày!',
              'Mặc đúng màu hợp quẻ hôm nay là đắt khách lắm!',
              'Lại đây rút một quẻ lấy lộc buôn bán nào!'
            ]
          }
        ],
        ambientCount: 3,
        ambientLines: [
          'Không khí công viên hôm nay dễ chịu quá!',
          'Bộ đồ bạn mặc hợp tiết trời ghê luôn.',
          'Nghe nói An Nhiên Boutique mới về nhiều mẫu xinh lắm!',
          'Dạo bộ một vòng thấy đầu óc nhẹ hẳn ra.'
        ]
      };
    }

    if (locId === 'cafe') {
      return {
        id: 'cafe',
        name: 'Quán cà phê góc phố',
        outdoor: false,
        cols: 8,
        rows: 8,
        floorA: '#dec7ae',
        floorB: '#cfb497',
        wallL: '#56392c',
        wallR: '#422a20',
        trim: '#d6a05c',
        slabColor: '#2b1b14',
        spawn: { x: 4, y: 7 },
        waterTiles: [],
        zones: [
          { id: 'bar_zone', name: 'Quầy Pha Chế', x: 0, y: 0, w: 4, h: 4, floorA: '#bfa387', floorB: '#b39679', border: 'rgba(240,198,132,0.48)' },
          { id: 'lounge_zone', name: 'Sofa Lounge', x: 4, y: 0, w: 4, h: 4, floorA: '#d9be9d', floorB: '#ceb18e', border: 'rgba(240,198,132,0.42)' },
          { id: 'table_zone', name: 'Khu Bàn Đôi', x: 0, y: 4, w: 4, h: 4, floorA: '#e2ccb4', floorB: '#d6bda3', border: 'rgba(240,198,132,0.38)' },
          { id: 'entry_zone', name: 'Góc Vé Số', x: 5, y: 4, w: 3, h: 4, floorA: '#e9d8c2', floorB: '#decbb3', border: 'rgba(240,198,132,0.38)' }
        ],
        props: [
          // Quầy Pha Chế
          { type: 'counter', gx: 0, gy: 0, flip: false },
          { type: 'tea_cart', gx: 2, gy: 0, flip: true },
          { type: 'vinyl', gx: 0, gy: 3, flip: false },
          // Sofa Lounge (sofa + bàn trà sát cụm + ghế bành)
          { type: 'rug', gx: 5, gy: 0, flip: false },
          { type: 'lamp', gx: 4, gy: 0, flip: false },
          { type: 'sofa', gx: 5, gy: 0, flip: false },
          { type: 'olive_tree', gx: 7, gy: 0, flip: false },
          { type: 'table', gx: 5, gy: 1, flip: false },
          { type: 'armchair', gx: 7, gy: 2, flip: true },
          // Khu Bàn Đôi (thảm + bàn + 2 ghế đối diện)
          { type: 'round_rug', gx: 1, gy: 5, flip: false },
          { type: 'armchair', gx: 0, gy: 5, flip: false },
          { type: 'table', gx: 1, gy: 5, flip: false },
          { type: 'armchair', gx: 3, gy: 5, flip: true },
          { type: 'plant', gx: 0, gy: 7, flip: false },
          // Góc Vé Số & Lối vào
          { type: 'orchid_pot', gx: 7, gy: 4, flip: false },
          { type: 'welcome_sign', gx: 7, gy: 7, flip: false }
        ],
        hotspots: [
          { id: 'cafe_visit', gx: 2.5, gy: 2.0, label: 'Gọi cà phê & Hóng xu hướng', act: 'cafe_visit', color: '#e6b267' }
        ],
        vendors: [
          {
            id: 'vendor_lottery',
            name: 'Cô Ba Vé Số',
            shortLabel: 'Mua vé số 16:30',
            sprite: 'vendor_lottery',
            act: 'open_daily_lottery',
            gx: 6, gy: 5, flip: true,
            lines: [
              'Vé số kiến thiết 16h30 xổ đây!',
              '10k một tờ, biết đâu chiều trúng Độc Đắc!',
              'Mua vài tờ lấy hên đi chị chủ An Nhiên ơi!'
            ]
          }
        ],
        ambientCount: 2,
        ambientLines: [
          'Cà phê sữa đá ở đây thơm nức luôn!',
          'Mình đang nghe bàn bên bàn tán về mốt tuần sau nè.',
          'Gu phối đồ của chị chủ An Nhiên nhìn mê thật!'
        ]
      };
    }

    if (locId === 'salon') {
      return {
        id: 'salon',
        name: 'Tiệm tóc & Làm đẹp',
        outdoor: false,
        cols: 8,
        rows: 7,
        floorA: '#f2e2e0',
        floorB: '#e8d4d2',
        wallL: '#63434c',
        wallR: '#4d323a',
        trim: '#e8b69b',
        slabColor: '#2d1c22',
        spawn: { x: 3, y: 6 },
        waterTiles: [],
        zones: [
          { id: 'styling_zone', name: 'Khu Làm Tóc & Trang Điểm', x: 1, y: 0, w: 7, h: 3, floorA: '#f7e9e7', floorB: '#eedcd9', border: 'rgba(232,162,178,0.48)' },
          { id: 'cosmetic_zone', name: 'Khu Mỹ Phẩm', x: 0, y: 2, w: 2, h: 4, floorA: '#ecd7d4', floorB: '#e2cac6', border: 'rgba(222,158,168,0.45)' },
          { id: 'vip_wait', name: 'Khu Chờ VIP', x: 4, y: 3, w: 4, h: 4, floorA: '#f5eadc', floorB: '#ebddcd', border: 'rgba(228,186,138,0.48)' }
        ],
        props: [
          // Khu Làm Tóc & Trang Điểm (vanity thẳng trục ghế ottoman)
          { type: 'orchid_pot', gx: 0, gy: 0, flip: false },
          { type: 'vanity', gx: 1, gy: 0, flip: false },
          { type: 'ottoman', gx: 1, gy: 1, flip: false },
          { type: 'vanity', gx: 4, gy: 0, flip: false },
          { type: 'ottoman', gx: 4, gy: 1, flip: false },
          { type: 'orchid_pot', gx: 7, gy: 0, flip: false },
          { type: 'mirror', gx: 7, gy: 1, flip: true },
          // Khu Mỹ Phẩm (sát tường trái)
          { type: 'perfume_shelf', gx: 0, gy: 2, flip: true },
          { type: 'vase', gx: 0, gy: 5, flip: false },
          // Khu Chờ VIP (sofa + bàn trà liền cụm trên thảm)
          { type: 'round_rug', gx: 5, gy: 4, flip: false },
          { type: 'sofa', gx: 5, gy: 3, flip: false },
          { type: 'lamp', gx: 7, gy: 3, flip: false },
          { type: 'table', gx: 5, gy: 4, flip: false },
          { type: 'plant', gx: 7, gy: 6, flip: false }
        ],
        hotspots: [
          { id: 'open_salon', gx: 3.0, gy: 1.5, label: 'Đổi kiểu tóc & Trang điểm', act: 'open_salon', color: '#f08fb3' }
        ],
        ambientCount: 2,
        ambientLines: [
          'Đổi kiểu tóc nhẹ cái là thần thái khác liền!',
          'Tiệm này sấy phồng tự nhiên đẹp lắm chị ơi.',
          'Trang điểm tông nhẹ hợp với bộ đồ chị đang mặc đó.'
        ]
      };
    }

    if (locId === 'market') {
      const pathTiles = new Set();
      for (let x = 0; x < 10; x++) pathTiles.add(`${x},3`);
      for (let y = 3; y < 8; y++) { pathTiles.add(`4,${y}`); pathTiles.add(`5,${y}`); }
      return {
        id: 'market',
        name: 'Chợ đầu mối',
        outdoor: true,
        cols: 10,
        rows: 8,
        floorA: '#c9c2b8',
        floorB: '#beb6ab',
        pathA: '#dcd3c5',
        pathB: '#d1c7b8',
        pathTiles,
        slabColor: '#50473f',
        trim: '#d99a5b',
        spawn: { x: 5, y: 7 },
        waterTiles: [],
        zones: [
          { id: 'stalls_zone', name: 'Dãy Sạp Vải Sỉ', x: 0, y: 0, w: 10, h: 3, floorA: '#d4c3b0', floorB: '#cab7a2', border: 'rgba(217,154,91,0.48)' },
          { id: 'trade_zone', name: 'Khu Giao Dịch Sỉ', x: 0, y: 4, w: 4, h: 4, floorA: '#ddd2c3', floorB: '#d3c7b6', border: 'rgba(222,175,112,0.45)' },
          { id: 'thrift_zone', name: 'Góc Hàng Si', x: 6, y: 4, w: 4, h: 4, floorA: '#d6c6ad', floorB: '#cbb99e', border: 'rgba(222,175,112,0.45)' }
        ],
        props: [
          // 3 dãy sạp vải xếp thẳng dưới 3 mái che
          { kind: 'canopy', gx: 0, gy: 0, w: 3, h: 1, colorA: '#d96b4e', colorB: '#f5e6d3' },
          { kind: 'canopy', gx: 3, gy: 0, w: 3, h: 1, colorA: '#3d828c', colorB: '#f5e6d3' },
          { kind: 'canopy', gx: 7, gy: 0, w: 3, h: 1, colorA: '#c9903e', colorB: '#f5e6d3' },
          { type: 'fold_table', gx: 0, gy: 1, flip: false },
          { type: 'rack', gx: 2, gy: 1, flip: false },
          { type: 'fold_table', gx: 3, gy: 1, flip: false },
          { type: 'bag_tree', gx: 5, gy: 1, flip: false },
          { type: 'fold_table', gx: 7, gy: 1, flip: false },
          { type: 'rack', gx: 9, gy: 1, flip: false },
          // Khu Giao Dịch Sỉ (dưới trái)
          { type: 'plant', gx: 0, gy: 4, flip: false },
          { type: 'island_display', gx: 1, gy: 4, flip: false },
          { type: 'welcome_sign', gx: 0, gy: 7, flip: false },
          // Góc Hàng Si Chị Lan (dưới phải)
          { type: 'gift_table', gx: 6, gy: 4, flip: false },
          { type: 'rack', gx: 9, gy: 4, flip: false },
          { type: 'plant', gx: 9, gy: 7, flip: false }
        ],
        hotspots: [
          { id: 'go_market_import', gx: 2.0, gy: 5.5, label: 'Nhập hàng sỉ ngay', act: 'go_market_import', color: '#f0b65a' },
          { id: 'market_scout', gx: 4.5, gy: 2.0, label: 'Khảo giá & Mặc cả chủ sạp', act: 'market_scout', color: '#78d99a' }
        ],
        vendors: [
          {
            id: 'vendor_thrift',
            name: 'Chị Lan Hàng Si',
            shortLabel: 'Săn hàng Si 50k',
            sprite: 'vendor_thrift',
            act: 'open_daily_thrift',
            gx: 7, gy: 6, flip: true,
            lines: [
              'Khui thùng hàng Si xịn chỉ 50k nè!',
              'Kiện mới về nhiều mẫu Hot Trend lắm luôn!',
              'Vào chọn 1 trong 3 thùng đồ săn hời nào!'
            ]
          }
        ],
        ambientCount: 3,
        ambientLines: [
          'Hàng sỉ sáng nay về nhiều mẫu vải linen đẹp lắm!',
          'Mặc đồ gọn gàng đi chợ sỉ chủ sạp quý liền à.',
          'Lấy sớm còn đủ size nha chị chủ ơi!'
        ]
      };
    }

    if (locId === 'mall') {
      return {
        id: 'mall',
        name: 'Trung tâm thương mại',
        outdoor: false,
        cols: 10,
        rows: 8,
        floorA: '#f2ece2',
        floorB: '#e6ded0',
        wallL: '#363138',
        wallR: '#28232a',
        trim: '#e8c174',
        slabColor: '#211c24',
        spawn: { x: 5, y: 7 },
        waterTiles: [],
        zones: [
          { id: 'couture_wing', name: 'Thời Trang Cao Cấp', x: 0, y: 0, w: 10, h: 2, floorA: '#f7f0e4', floorB: '#eee5d6', border: 'rgba(232,193,116,0.52)' },
          { id: 'atrium_zone', name: 'Đại Sảnh Luxury', x: 3, y: 2, w: 4, h: 4, floorA: '#faf5ec', floorB: '#f2eadc', border: 'rgba(232,193,116,0.48)' },
          { id: 'blindbox_wing', name: 'Khu Phụ Kiện & Túi Mù', x: 0, y: 3, w: 3, h: 5, floorA: '#f2e7dc', floorB: '#e8dbd0', border: 'rgba(218,174,132,0.42)' },
          { id: 'lifestyle_wing', name: 'Khu Đời Sống', x: 7, y: 3, w: 3, h: 5, floorA: '#f0e9df', floorB: '#e6ddd2', border: 'rgba(218,174,132,0.42)' }
        ],
        props: [
          // Cánh Thời Trang Cao Cấp đối xứng
          { type: 'olive_tree', gx: 0, gy: 0, flip: false },
          { type: 'gown_wardrobe', gx: 1, gy: 0, flip: false },
          { type: 'vitrine', gx: 4, gy: 0, flip: false },
          { type: 'gown_wardrobe', gx: 7, gy: 0, flip: false },
          { type: 'olive_tree', gx: 9, gy: 0, flip: false },
          // Đại Sảnh Luxury
          { type: 'runner_rug', gx: 4, gy: 2, flip: false },
          { type: 'island_display', gx: 4, gy: 3, flip: false },
          // Khu Phụ Kiện & Túi Mù (trái)
          { type: 'vitrine', gx: 0, gy: 3, flip: false },
          { type: 'bench', gx: 0, gy: 5, flip: false },
          { type: 'orchid_pot', gx: 2, gy: 7, flip: false },
          // Khu Đời Sống (phải)
          { type: 'shelf', gx: 8, gy: 3, flip: false },
          { type: 'bench', gx: 9, gy: 5, flip: false },
          { type: 'orchid_pot', gx: 7, gy: 7, flip: false }
        ],
        hotspots: [
          { id: 'mall_study', gx: 4.5, gy: 3.5, label: 'Khảo sát thương hiệu lớn', act: 'mall_study', color: '#e8c174' },
          { id: 'go_shop_tab', gx: 8.0, gy: 4.5, label: 'Mua sắm đồ dùng cá nhân', act: 'go_shop_tab', color: '#9ec4f5' }
        ],
        vendors: [
          {
            id: 'vendor_blindbox',
            name: 'Bé My Túi Mù',
            shortLabel: 'Túi mù phụ kiện',
            sprite: 'vendor_blindbox',
            act: 'open_daily_blindbox',
            gx: 2, gy: 5, flip: false,
            lines: [
              'Túi mù phụ kiện hot trend 90k đây!',
              'Có phiếu giảm nhập sỉ -15% hôm nay đó nha!',
              'Bóc một túi mù thử vận may đi chị ơi!'
            ]
          }
        ],
        ambientCount: 3,
        ambientLines: [
          'Cách xếp đèn ở khu trưng bày này sang quá.',
          'Mùa này các hãng lớn đều chuộng tông màu thanh lịch.',
          'Phong cách của bạn nhìn chuyên nghiệp như stylist vậy!'
        ]
      };
    }

    if (locId === 'studio') {
      return {
        id: 'studio',
        name: 'Studio chụp ảnh Lookbook',
        outdoor: false,
        cols: 8,
        rows: 8,
        floorA: '#43404a',
        floorB: '#3a3740',
        wallL: '#27242e',
        wallR: '#1e1b24',
        trim: '#e8c67a',
        slabColor: '#15131a',
        spawn: { x: 4, y: 7 },
        waterTiles: [],
        zones: [
          { id: 'shoot_zone', name: 'Khu Phông Nền', x: 1, y: 0, w: 6, h: 5, floorA: '#4c4856', floorB: '#433f4d', border: 'rgba(232,198,122,0.48)' },
          { id: 'backstage_zone', name: 'Hậu Trường', x: 6, y: 3, w: 2, h: 5, floorA: '#504258', floorB: '#46384e', border: 'rgba(222,164,196,0.42)' },
          { id: 'album_zone', name: 'Bàn Duyệt Ảnh', x: 0, y: 5, w: 3, h: 3, floorA: '#524b5c', floorB: '#484152', border: 'rgba(158,196,245,0.42)' }
        ],
        props: [
          // Khu Phông Nền & Ánh sáng đối xứng
          { kind: 'backdrop_sweep', gx: 2, gy: 0, w: 4, h: 2, floorProp: true },
          { type: 'ottoman', gx: 3, gy: 1, flip: false },
          { kind: 'softbox', gx: 1, gy: 2, w: 1, h: 1 },
          { kind: 'softbox', gx: 6, gy: 2, w: 1, h: 1 },
          { kind: 'camera_tripod', gx: 3, gy: 4, w: 1, h: 1 },
          { type: 'arch_rack', gx: 0, gy: 2, flip: false },
          { type: 'plant', gx: 7, gy: 0, flip: false },
          // Khu Hậu Trường (phải)
          { type: 'ottoman', gx: 6, gy: 4, flip: false },
          { type: 'vanity', gx: 7, gy: 4, flip: true },
          { type: 'mirror', gx: 7, gy: 6, flip: true },
          // Khu Bàn Duyệt Ảnh (dưới trái)
          { type: 'armchair', gx: 0, gy: 5, flip: false },
          { type: 'table', gx: 0, gy: 6, flip: false },
          { type: 'lamp', gx: 2, gy: 7, flip: false }
        ],
        hotspots: [
          { id: 'open_studio', gx: 3.5, gy: 1.5, label: 'Chụp ảnh Lookbook', act: 'open_studio', color: '#f2c96d' },
          { id: 'open_studio_album', gx: 1.0, gy: 6.0, label: 'Xem Album Lookbook', act: 'open_studio_album', color: '#9ec4f5' }
        ],
        ambientCount: 1,
        ambientLines: [
          'Ánh đèn softbox hôm nay chuẩn góc đẹp lắm, vào tạo dáng đi!'
        ]
      };
    }

    if (locId === 'gala') {
      const pathTiles = new Set();
      for (let y = 1; y <= 7; y++) {
        pathTiles.add(`4,${y}`);
        pathTiles.add(`5,${y}`);
      }
      return {
        id: 'gala',
        name: 'Hội trường thời trang',
        outdoor: false,
        cols: 10,
        rows: 9,
        floorA: '#2d2638',
        floorB: '#261f30',
        pathA: '#8c2338',
        pathB: '#7a1c30',
        pathTiles,
        wallL: '#21182c',
        wallR: '#171020',
        trim: '#f2cb74',
        slabColor: '#120c18',
        spawn: { x: 5, y: 8 },
        waterTiles: [],
        zones: [
          { id: 'cocktail_zone', name: 'Tiệc Cocktail VIP', x: 0, y: 0, w: 2, h: 8, floorA: '#3d283e', floorB: '#332034', border: 'rgba(242,203,116,0.45)' },
          { id: 'seat_l', name: 'Khán Đài Trái', x: 2, y: 2, w: 2, h: 6, floorA: '#322940', floorB: '#2b2238', border: 'rgba(242,203,116,0.34)' },
          { id: 'seat_r', name: 'Khán Đài Phải', x: 6, y: 2, w: 2, h: 6, floorA: '#322940', floorB: '#2b2238', border: 'rgba(242,203,116,0.34)' },
          { id: 'vip_lounge', name: 'Khách Mời VIP', x: 8, y: 0, w: 2, h: 8, floorA: '#3d283e', floorB: '#332034', border: 'rgba(242,203,116,0.45)' }
        ],
        props: [
          // Sân khấu & Đèn Catwalk
          { kind: 'catwalk_stage', gx: 3, gy: 0, w: 4, h: 1 },
          { type: 'lamp', gx: 3, gy: 1, flip: false },
          { type: 'lamp', gx: 6, gy: 1, flip: false },
          // Hai hàng ghế Khán giả & Giám khảo đối xứng
          { type: 'armchair', gx: 2, gy: 2, flip: false },
          { type: 'armchair', gx: 2, gy: 4, flip: false },
          { type: 'armchair', gx: 2, gy: 6, flip: false },
          { type: 'armchair', gx: 7, gy: 2, flip: true },
          { type: 'armchair', gx: 7, gy: 4, flip: true },
          { type: 'armchair', gx: 7, gy: 6, flip: true },
          // Khu Tiệc Cocktail VIP (trái)
          { type: 'orchid_pot', gx: 0, gy: 0, flip: false },
          { type: 'tea_cart', gx: 0, gy: 2, flip: false },
          { type: 'table', gx: 0, gy: 5, flip: true },
          { type: 'lamp', gx: 0, gy: 7, flip: false },
          // Khu Khách Mời VIP (phải)
          { type: 'sofa', gx: 8, gy: 0, flip: false },
          { type: 'table', gx: 8, gy: 1, flip: false },
          { type: 'orchid_pot', gx: 9, gy: 7, flip: false }
        ],
        hotspots: [
          { id: 'open_contest', gx: 4.5, gy: 1.5, label: 'Lên sàn Thi Phối Đồ', act: 'open_contest', color: '#f5cc6e' },
          { id: 'gala_attend', gx: 1.0, gy: 3.5, label: 'Dự tiệc giao lưu thiết kế', act: 'gala_attend', color: '#e68bb5' }
        ],
        ambientCount: 3,
        ambientLines: [
          'Sân khấu tối nay lộng lẫy quá!',
          'Ban giám khảo chấm điểm gắt nhưng rất công tâm.',
          'Bộ cánh của bạn nổi bật giữa hội trường luôn đó!'
        ]
      };
    }

    // Default: 'resort'
    const waterTiles = [];
    for (let x = 0; x < 10; x++) {
      for (let y = 0; y < 3; y++) {
        waterTiles.push({ gx: x, gy: y });
      }
    }
    return {
      id: 'resort',
      name: 'Khu nghỉ dưỡng ven sông',
      outdoor: true,
      cols: 10,
      rows: 9,
      floorA: '#d9bc94',
      floorB: '#cca97e',
      slabColor: '#5c432c',
      trim: '#8dd6e6',
      spawn: { x: 5, y: 8 },
      waterTiles,
      zones: [
        { id: 'deck_zone', name: 'Sàn Gỗ Ven Hồ', x: 0, y: 3, w: 10, h: 3, floorA: '#c99f70', floorB: '#be9362', border: 'rgba(255,235,192,0.52)' },
        { id: 'garden_walk', name: 'Khu Quầy Trà & Vườn Đèn', x: 0, y: 6, w: 10, h: 3, floorA: '#dfc49d', floorB: '#d2b48a', border: 'rgba(255,235,192,0.38)' }
      ],
      props: [
        // Sàn gỗ deck ven hồ bơi
        { type: 'olive_tree', gx: 0, gy: 3, flip: false },
        { type: 'olive_tree', gx: 9, gy: 3, flip: false },
        { type: 'sofa', gx: 1, gy: 4, flip: false },
        { type: 'table', gx: 1, gy: 5, flip: false },
        { type: 'bench', gx: 6, gy: 4, flip: true },
        { type: 'bench', gx: 8, gy: 4, flip: false },
        // Khu Quầy Trà & Vườn Đèn
        { type: 'tea_cart', gx: 4, gy: 6, flip: true },
        { type: 'vase', gx: 0, gy: 7, flip: false },
        { type: 'lamp', gx: 2, gy: 7, flip: false },
        { type: 'lamp', gx: 7, gy: 7, flip: false },
        { type: 'plant', gx: 9, gy: 7, flip: false }
      ],
      hotspots: [
        { id: 'resort_relax', gx: 4.5, gy: 3.5, label: 'Thư giãn bên hồ bơi vô cực', act: 'resort_relax', color: '#6fd3e8' }
      ],
      ambientCount: 2,
      ambientLines: [
        'Gió sông mát rượi, quên hết mệt mỏi luôn!',
        'Nước hồ bơi trong vắt, nghỉ một buổi là đầy pin liền.'
      ]
    };
  }

  // Runtime state
  let activeLocId = null;
  let sceneCfg = null;
  let mountEl = null;
  let canvas = null;
  let ctx = null;
  let rafId = 0;
  let lastTs = 0;
  let animTime = 0;

  let cam = { ox: 0, oy: 0, zoom: 1, userZoom: 1, userPanX: 0, userPanY: 0 };
  let player = { x: 4, y: 4, path: [], flip: false, bob: 0, pendingAction: null, targetTile: null, targetTimer: 0 };
  let npcs = [];
  let catActor = null;
  let floatingBubble = null; // { x, y, text, timer }

  // Home Decor Editor state
  let decorMode = false;
  let decorCat = 'furniture';
  let placingType = null; // catalog item id being placed from inventory
  let selectedDecorUid = null;
  let hoverTile = null;

  // Pointer & multi-touch pinch/drag/tap state
  let ptrDown = null;
  let isDraggingCam = false;
  let activePointers = new Map();
  let pinchStartDist = 0;
  let pinchStartZoom = 1;
  let wasPinching = false;
  let resizeBound = false;

  function getBridge() {
    return window.CitySceneBridge || null;
  }

  function getHomeDecorState() {
    const b = getBridge();
    if (b && b.getHomeDecor) return b.getHomeDecor();
    return { inventory: {}, items: [] };
  }

  function getDecorDef(typeId) {
    return HOME_DECOR_CATALOG.find(x => x.id === typeId) || null;
  }

  function itemDims(def, flip) {
    if (!def) return { w: 1, h: 1 };
    return flip ? { w: def.h, h: def.w } : { w: def.w, h: def.h };
  }

  function getHomeDecorBonus() {
    const hd = getHomeDecorState();
    const items = Array.isArray(hd.items) ? hd.items : [];
    let cozy = 0;
    for (const it of items) {
      const def = getDecorDef(it.type);
      if (def) cozy += def.cozy || 1;
    }
    return {
      cozy,
      count: items.length,
      energy: Math.min(20, Math.floor(cozy * 0.6)),
      mood: Math.min(25, Math.floor(cozy * 0.8))
    };
  }

  // Projection matching JS/iso-shop.js
  function tileW() { return TILE_W * cam.zoom; }
  function tileH() { return TILE_H * cam.zoom; }

  function gridToScreen(gx, gy) {
    const tw = tileW(), th = tileH();
    return {
      x: cam.ox + (gx - gy) * (tw * 0.5),
      y: cam.oy + (gx + gy) * (th * 0.5)
    };
  }

  function screenToGrid(sx, sy) {
    const tw = tileW(), th = tileH();
    const dx = sx - cam.ox;
    const dy = sy - cam.oy;
    const gx = (dx / (tw * 0.5) + dy / (th * 0.5)) * 0.5;
    const gy = (dy / (th * 0.5) - dx / (tw * 0.5)) * 0.5;
    return { gx: Math.floor(gx), gy: Math.floor(gy), fx: gx, fy: gy };
  }

  function fitCamera() {
    if (!canvas || !sceneCfg) return;
    const vw = canvas.clientWidth || 640;
    const vh = canvas.clientHeight || 420;
    const span = sceneCfg.cols + sceneCfg.rows;
    const totalW = span * (TILE_W * 0.5) + 120;
    const totalH = span * (TILE_H * 0.5) + (sceneCfg.outdoor ? 150 : 230);
    const baseZ = Math.max(0.52, Math.min(1.15, Math.min(vw / totalW, vh / totalH)));
    const z = Math.max(0.45, Math.min(1.65, baseZ * (cam.userZoom || 1)));
    cam.zoom = z;
    const topPad = sceneCfg.outdoor ? 78 * z : 138 * z;
    const diamondH = span * (TILE_H * 0.5) * z;
    const offsetX = (sceneCfg.rows - sceneCfg.cols) * (TILE_W * 0.25) * z;
    cam.ox = vw * 0.5 + offsetX + cam.userPanX;
    cam.oy = Math.max(topPad, (vh - diamondH) * 0.5 + (sceneCfg.outdoor ? 18 : 42) * z) + cam.userPanY;
  }

  // Build walkability grid (true = walkable)
  function buildWalkGrid(ignoreDecorUid = null) {
    const cols = sceneCfg.cols, rows = sceneCfg.rows;
    const g = Array.from({ length: rows }, () => Array(cols).fill(true));

    // Block water tiles
    for (const wt of (sceneCfg.waterTiles || [])) {
      if (wt.gy >= 0 && wt.gy < rows && wt.gx >= 0 && wt.gx < cols) {
        g[wt.gy][wt.gx] = false;
      }
    }

    // Block static main props
    for (const p of (sceneCfg.props || [])) {
      if (p.floorProp) continue;
      const spec = p.type ? PROP_SPECS[p.type] : null;
      if (spec && spec.layer === 'floor') continue;
      const w = p.w || (spec ? (p.flip ? spec.h : spec.w) : 1);
      const h = p.h || (spec ? (p.flip ? spec.w : spec.h) : 1);
      for (let dy = 0; dy < h; dy++) {
        for (let dx = 0; dx < w; dx++) {
          const x = p.gx + dx, y = p.gy + dy;
          if (y >= 0 && y < rows && x >= 0 && x < cols) g[y][x] = false;
        }
      }
    }

    // Block placed Home Decor main items
    if (sceneCfg.id === 'home') {
      const hd = getHomeDecorState();
      for (const it of (hd.items || [])) {
        if (it.uid === ignoreDecorUid) continue;
        const def = getDecorDef(it.type);
        if (!def || def.layer === 'floor') continue;
        const { w, h } = itemDims(def, it.flip);
        for (let dy = 0; dy < h; dy++) {
          for (let dx = 0; dx < w; dx++) {
            const x = it.gx + dx, y = it.gy + dy;
            if (y >= 0 && y < rows && x >= 0 && x < cols) g[y][x] = false;
          }
        }
      }
    }
    return g;
  }

  function canPlaceHomeDecor(typeId, gx, gy, flip, ignoreUid = null) {
    if (!sceneCfg || sceneCfg.id !== 'home') return false;
    const def = getDecorDef(typeId);
    if (!def) return false;
    const { w, h } = itemDims(def, flip);
    if (gx < 0 || gy < 0 || gx + w > sceneCfg.cols || gy + h > sceneCfg.rows) return false;

    // Never overlap water tiles or fixed architectural props
    for (let dy = 0; dy < h; dy++) {
      for (let dx = 0; dx < w; dx++) {
        const cx = gx + dx, cy = gy + dy;
        if ((sceneCfg.waterTiles || []).some(wt => wt.gx === cx && wt.gy === cy)) return false;
        for (const p of (sceneCfg.props || [])) {
          const spec = p.type ? PROP_SPECS[p.type] : null;
          const pw = p.w || (spec ? (p.flip ? spec.h : spec.w) : 1);
          const ph = p.h || (spec ? (p.flip ? spec.w : spec.h) : 1);
          if (cx >= p.gx && cx < p.gx + pw && cy >= p.gy && cy < p.gy + ph) return false;
        }
      }
    }

    // Check overlap with other placed home decor on the same layer
    const hd = getHomeDecorState();
    for (const it of (hd.items || [])) {
      if (it.uid === ignoreUid) continue;
      const oDef = getDecorDef(it.type);
      if (!oDef) continue;
      if (oDef.layer !== def.layer) continue; // floor rugs can sit under main furniture!
      const od = itemDims(oDef, it.flip);
      const overlap = !(gx + w <= it.gx || gx >= it.gx + od.w || gy + h <= it.gy || gy >= it.gy + od.h);
      if (overlap) return false;
    }
    return true;
  }

  // Clean out-of-bounds home decor if player switched to a smaller home tier
  function clampHomeDecorToRoom() {
    if (!sceneCfg || sceneCfg.id !== 'home') return;
    const hd = getHomeDecorState();
    if (!Array.isArray(hd.items)) return;
    let changed = false;
    const kept = [];
    for (const it of hd.items) {
      const def = getDecorDef(it.type);
      if (!def) { changed = true; continue; }
      const { w, h } = itemDims(def, it.flip);
      let conflict = it.gx < 0 || it.gy < 0 || it.gx + w > sceneCfg.cols || it.gy + h > sceneCfg.rows;
      if (!conflict) {
        for (let dy = 0; dy < h && !conflict; dy++) {
          for (let dx = 0; dx < w && !conflict; dx++) {
            const cx = it.gx + dx, cy = it.gy + dy;
            if ((sceneCfg.waterTiles || []).some(wt => wt.gx === cx && wt.gy === cy)) {
              conflict = true;
              break;
            }
            for (const p of (sceneCfg.props || [])) {
              if (p.floorProp) continue;
              const spec = p.type ? PROP_SPECS[p.type] : null;
              if (spec && spec.layer === 'floor') continue;
              const pw = p.w || (spec ? (p.flip ? spec.h : spec.w) : 1);
              const ph = p.h || (spec ? (p.flip ? spec.w : spec.h) : 1);
              if (cx >= p.gx && cx < p.gx + pw && cy >= p.gy && cy < p.gy + ph) {
                conflict = true;
                break;
              }
            }
          }
        }
      }
      if (conflict) {
        hd.inventory[it.type] = (hd.inventory[it.type] || 0) + 1;
        changed = true;
      } else {
        kept.push(it);
      }
    }
    if (changed) {
      hd.items = kept;
      const b = getBridge();
      if (b && b.save) b.save();
    }
  }

  // BFS shortest path
  function findPath(grid, start, goal) {
    const rows = grid.length, cols = grid[0].length;
    const sx = Math.max(0, Math.min(cols - 1, Math.round(start.x)));
    const sy = Math.max(0, Math.min(rows - 1, Math.round(start.y)));
    let gx = Math.max(0, Math.min(cols - 1, Math.round(goal.x)));
    let gy = Math.max(0, Math.min(rows - 1, Math.round(goal.y)));

    if (!grid[gy][gx]) {
      // Find nearest walkable tile around goal
      let best = null, bestD = 999;
      for (let r = 0; r < rows; r++) {
        for (let c = 0; c < cols; c++) {
          if (!grid[r][c]) continue;
          const d = Math.abs(c - gx) + Math.abs(r - gy);
          if (d < bestD) { bestD = d; best = { x: c, y: r }; }
        }
      }
      if (!best) return [];
      gx = best.x; gy = best.y;
    }

    if (sx === gx && sy === gy) return [{ x: gx, y: gy }];
    const q = [{ x: sx, y: sy }];
    const prev = new Map();
    const key = (x, y) => `${x},${y}`;
    prev.set(key(sx, sy), null);
    const dirs = [[1, 0], [-1, 0], [0, 1], [0, -1]];

    while (q.length) {
      const cur = q.shift();
      if (cur.x === gx && cur.y === gy) {
        const path = [];
        let k = key(gx, gy);
        while (k) {
          const [px, py] = k.split(',').map(Number);
          path.push({ x: px, y: py });
          k = prev.get(k);
        }
        return path.reverse();
      }
      for (const [dx, dy] of dirs) {
        const nx = cur.x + dx, ny = cur.y + dy;
        if (nx < 0 || ny < 0 || nx >= cols || ny >= rows) continue;
        if (!grid[ny][nx] && !(nx === gx && ny === gy)) continue;
        const nk = key(nx, ny);
        if (!prev.has(nk)) {
          prev.set(nk, key(cur.x, cur.y));
          q.push({ x: nx, y: ny });
        }
      }
    }
    return [];
  }

  function pickWalkableTile(grid, avoidList = []) {
    const cells = [];
    for (let r = 0; r < grid.length; r++) {
      for (let c = 0; c < grid[0].length; c++) {
        if (!grid[r][c]) continue;
        if (avoidList.some(a => Math.hypot(a.x - c, a.y - r) < 1.3)) continue;
        cells.push({ x: c, y: r });
      }
    }
    if (!cells.length) {
      for (let r = 0; r < grid.length; r++) {
        for (let c = 0; c < grid[0].length; c++) {
          if (grid[r][c]) cells.push({ x: c, y: r });
        }
      }
    }
    return cells.length ? cells[Math.floor(Math.random() * cells.length)] : { x: 1, y: 1 };
  }

  function spawnSceneActors() {
    const grid = buildWalkGrid();
    const b = getBridge();

    // Place player at spawn (or nearest walkable)
    const sp = sceneCfg.spawn || { x: Math.floor(sceneCfg.cols / 2), y: sceneCfg.rows - 1 };
    const pCell = (grid[sp.y] && grid[sp.y][sp.x]) ? sp : pickWalkableTile(grid);
    player = { x: pCell.x + 0.5, y: pCell.y + 0.5, path: [], flip: false, bob: 0, pendingAction: null, targetTile: null, targetTimer: 0 };

    // Populate dedicated Venue Vendors + scheduled City NPCs + Ambient Strollers
    npcs = [];
    const occupied = [{ x: pCell.x, y: pCell.y }];
    const venueVendors = sceneCfg.vendors || [];
    for (let vi = 0; vi < venueVendors.length; vi++) {
      const v = venueVendors[vi];
      const vx = Math.max(0, Math.min(sceneCfg.cols - 1, Math.floor(v.gx)));
      const vy = Math.max(0, Math.min(sceneCfg.rows - 1, Math.floor(v.gy)));
      const vCell = (grid[vy] && grid[vy][vx]) ? { x: vx, y: vy } : pickWalkableTile(grid, occupied);
      occupied.push(vCell);
      const vLines = (v.lines && v.lines.length) ? v.lines : ['Chào mừng ghé quầy!'];
      npcs.push({
        kind: 'vendor',
        id: v.id,
        name: v.name,
        shortLabel: v.shortLabel || v.name,
        act: v.act,
        portrait: CHIBI_SRCS[v.sprite] || CHIBI_SRCS.staff,
        x: vCell.x + 0.5,
        y: vCell.y + 0.5,
        path: [],
        flip: !!v.flip,
        bob: vi * 1.1,
        wait: 999,
        bubbleLines: vLines,
        bubbleIdx: 0,
        bubbleText: vLines[0],
        bubbleShowing: true,
        bubbleTimer: 4.6
      });
    }

    const cityLines = CITY_NPC_SCENE_LINES[sceneCfg.id] || sceneCfg.ambientLines || ['Chào An Nhiên!'];
    const scheduled = (b && b.getNpcsAtLocation) ? b.getNpcsAtLocation(sceneCfg.id) : [];
    for (let si = 0; si < scheduled.length; si++) {
      const n = scheduled[si];
      const cell = pickWalkableTile(grid, occupied);
      occupied.push(cell);
      npcs.push({
        kind: 'city_npc',
        id: n.id,
        name: n.name,
        job: n.job,
        portrait: n.portrait,
        talked: !!n.talked,
        x: cell.x + 0.5,
        y: cell.y + 0.5,
        path: [],
        flip: Math.random() < 0.5,
        bob: Math.random() * Math.PI * 2,
        wait: 1.5 + Math.random() * 2.5,
        bubbleLines: cityLines,
        bubbleIdx: si % cityLines.length,
        bubbleText: cityLines[si % cityLines.length],
        bubbleShowing: si === 0,
        bubbleTimer: si === 0 ? 3.8 : (2.2 + si * 2.6)
      });
    }

    // Add ambient strollers for public venues
    const ambientSprites = ['cust7', 'cust8', 'cust9', 'cust10', 'staff'];
    const ambLines = (sceneCfg.ambientLines && sceneCfg.ambientLines.length) ? sceneCfg.ambientLines : ['Hôm nay trời đẹp quá!'];
    const ambCount = sceneCfg.ambientCount || 0;
    for (let i = 0; i < ambCount; i++) {
      const cell = pickWalkableTile(grid, occupied);
      occupied.push(cell);
      const spKey = ambientSprites[(i + sceneCfg.id.length) % ambientSprites.length];
      const startShow = (i === 0 && scheduled.length === 0);
      npcs.push({
        kind: 'ambient',
        id: 'amb_' + i,
        name: '',
        portrait: CHIBI_SRCS[spKey],
        x: cell.x + 0.5,
        y: cell.y + 0.5,
        path: [],
        flip: Math.random() < 0.5,
        bob: Math.random() * Math.PI * 2,
        wait: 1.0 + Math.random() * 3.0,
        bubbleLines: ambLines,
        bubbleIdx: i % ambLines.length,
        bubbleText: ambLines[i % ambLines.length],
        bubbleShowing: startShow,
        bubbleTimer: startShow ? 3.5 : (1.8 + i * 3.1)
      });
    }

    // Mèo tam thể "Mỡ" in home if owned!
    if (sceneCfg.id === 'home' && sceneCfg.hasCat) {
      const cCell = pickWalkableTile(grid, occupied);
      catActor = {
        x: cCell.x + 0.5,
        y: cCell.y + 0.5,
        path: [],
        flip: false,
        bob: 0,
        wait: 2.5
      };
    } else {
      catActor = null;
    }
  }

  // Drawing Helpers
  function drawDiamond(gx, gy, w, h, fill, stroke, lw = 1) {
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
    if (stroke) { ctx.strokeStyle = stroke; ctx.lineWidth = lw; ctx.stroke(); }
  }

  function drawIsoBox(gx, gy, w, h, zH, topCol, leftCol, rightCol, strokeCol) {
    const p0 = gridToScreen(gx, gy);
    const p1 = gridToScreen(gx + w, gy);
    const p2 = gridToScreen(gx + w, gy + h);
    const p3 = gridToScreen(gx, gy + h);
    const hh = zH * cam.zoom;

    // Left visible face (p3 -> p2)
    ctx.beginPath();
    ctx.moveTo(p3.x, p3.y);
    ctx.lineTo(p2.x, p2.y);
    ctx.lineTo(p2.x, p2.y - hh);
    ctx.lineTo(p3.x, p3.y - hh);
    ctx.closePath();
    ctx.fillStyle = leftCol;
    ctx.fill();
    if (strokeCol) { ctx.strokeStyle = strokeCol; ctx.lineWidth = 1; ctx.stroke(); }

    // Right visible face (p2 -> p1)
    ctx.beginPath();
    ctx.moveTo(p2.x, p2.y);
    ctx.lineTo(p1.x, p1.y);
    ctx.lineTo(p1.x, p1.y - hh);
    ctx.lineTo(p2.x, p2.y - hh);
    ctx.closePath();
    ctx.fillStyle = rightCol;
    ctx.fill();
    if (strokeCol) { ctx.strokeStyle = strokeCol; ctx.lineWidth = 1; ctx.stroke(); }

    // Top face
    ctx.beginPath();
    ctx.moveTo(p0.x, p0.y - hh);
    ctx.lineTo(p1.x, p1.y - hh);
    ctx.lineTo(p2.x, p2.y - hh);
    ctx.lineTo(p3.x, p3.y - hh);
    ctx.closePath();
    ctx.fillStyle = topCol;
    ctx.fill();
    if (strokeCol) { ctx.strokeStyle = strokeCol; ctx.lineWidth = 1; ctx.stroke(); }
  }

  function drawSceneShell() {
    const cols = sceneCfg.cols, rows = sceneCfg.rows;
    const slabH = 18 * cam.zoom;
    const bl0 = gridToScreen(0, 0);
    const fL = gridToScreen(0, rows);
    const fB = gridToScreen(cols, rows);
    const fR = gridToScreen(cols, 0);

    // Soft floating diorama drop shadow
    ctx.save();
    const shCx = (fL.x + fR.x) * 0.5;
    const shCy = (bl0.y + fB.y) * 0.5 + slabH + 16 * cam.zoom;
    const shRx = Math.max(40, Math.abs(fR.x - fL.x) * 0.56);
    const shRy = Math.max(24, Math.abs(fB.y - bl0.y) * 0.54);
    ctx.translate(shCx, shCy);
    ctx.scale(1, shRy / shRx);
    const shGrad = ctx.createRadialGradient(0, 0, shRx * 0.16, 0, 0, shRx);
    shGrad.addColorStop(0, 'rgba(0,0,0,0.42)');
    shGrad.addColorStop(0.68, 'rgba(0,0,0,0.18)');
    shGrad.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = shGrad;
    ctx.beginPath();
    ctx.arc(0, 0, shRx, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();

    // Indoor walls
    if (!sceneCfg.outdoor) {
      const wallH = 152 * cam.zoom;
      // Back-Left Wall
      const gL = ctx.createLinearGradient(bl0.x, bl0.y - wallH, fL.x, fL.y);
      gL.addColorStop(0, sceneCfg.wallL);
      gL.addColorStop(1, '#1f1614');
      ctx.beginPath();
      ctx.moveTo(bl0.x, bl0.y); ctx.lineTo(fL.x, fL.y);
      ctx.lineTo(fL.x, fL.y - wallH); ctx.lineTo(bl0.x, bl0.y - wallH);
      ctx.closePath();
      ctx.fillStyle = gL; ctx.fill();

      // Back-Right Wall
      const gR = ctx.createLinearGradient(bl0.x, bl0.y - wallH, fR.x, fR.y);
      gR.addColorStop(0, sceneCfg.wallR);
      gR.addColorStop(1, '#181110');
      ctx.beginPath();
      ctx.moveTo(bl0.x, bl0.y); ctx.lineTo(fR.x, fR.y);
      ctx.lineTo(fR.x, fR.y - wallH); ctx.lineTo(bl0.x, bl0.y - wallH);
      ctx.closePath();
      ctx.fillStyle = gR; ctx.fill();

      // Trim molding along wall tops & baseboards
      ctx.strokeStyle = sceneCfg.trim;
      ctx.lineWidth = 2.2 * cam.zoom;
      ctx.beginPath();
      ctx.moveTo(fL.x, fL.y - wallH);
      ctx.lineTo(bl0.x, bl0.y - wallH);
      ctx.lineTo(fR.x, fR.y - wallH);
      ctx.stroke();

      // Subtle architectural wall panels & window glow
      for (let y = 0; y < rows; y += 2) {
        const a = gridToScreen(0, y + 0.2);
        const b = gridToScreen(0, Math.min(rows - 0.2, y + 1.8));
        ctx.beginPath();
        ctx.moveTo(a.x, a.y - wallH * 0.16); ctx.lineTo(b.x, b.y - wallH * 0.16);
        ctx.lineTo(b.x, b.y - wallH * 0.84); ctx.lineTo(a.x, a.y - wallH * 0.84);
        ctx.closePath();
        ctx.strokeStyle = 'rgba(236, 200, 130, 0.22)';
        ctx.lineWidth = 1.1 * cam.zoom;
        ctx.stroke();
      }
      // Large sunlit window on back-right wall for home/cafe/salon/mall
      if (sceneCfg.id === 'home' || sceneCfg.id === 'cafe' || sceneCfg.id === 'salon' || sceneCfg.id === 'mall') {
        const wa = gridToScreen(Math.max(1, Math.floor(cols * 0.28)), 0);
        const wb = gridToScreen(Math.min(cols - 1, Math.floor(cols * 0.72)), 0);
        const period = getCurrentPeriodId();
        const winFill = period === 'night' ? 'rgba(62, 92, 148, 0.55)'
          : period === 'evening' ? 'rgba(224, 138, 112, 0.52)'
          : 'rgba(255, 245, 214, 0.45)';
        ctx.beginPath();
        ctx.moveTo(wa.x, wa.y - wallH * 0.24); ctx.lineTo(wb.x, wb.y - wallH * 0.24);
        ctx.lineTo(wb.x, wb.y - wallH * 0.80); ctx.lineTo(wa.x, wa.y - wallH * 0.80);
        ctx.closePath();
        ctx.fillStyle = winFill; ctx.fill();
        ctx.strokeStyle = sceneCfg.trim; ctx.lineWidth = 1.8 * cam.zoom; ctx.stroke();
      }
    }

    // Floor Slab Edges (left-front & right-front thickness)
    ctx.beginPath();
    ctx.moveTo(fL.x, fL.y); ctx.lineTo(fB.x, fB.y);
    ctx.lineTo(fB.x, fB.y + slabH); ctx.lineTo(fL.x, fL.y + slabH);
    ctx.closePath();
    ctx.fillStyle = sceneCfg.slabColor || '#2a1d17';
    ctx.fill();

    ctx.beginPath();
    ctx.moveTo(fB.x, fB.y); ctx.lineTo(fR.x, fR.y);
    ctx.lineTo(fR.x, fR.y + slabH); ctx.lineTo(fB.x, fB.y + slabH);
    ctx.closePath();
    ctx.fillStyle = '#1b120e';
    ctx.fill();

    // Floor Tiles
    const waterSet = new Set((sceneCfg.waterTiles || []).map(w => `${w.gx},${w.gy}`));
    for (let y = 0; y < rows; y++) {
      for (let x = 0; x < cols; x++) {
        const key = `${x},${y}`;
        if (waterSet.has(key)) {
          const wave = Math.sin(animTime * 2.4 + x * 0.8 + y * 0.7) * 0.5 + 0.5;
          const col = wave > 0.5 ? '#55bdd4' : '#47afc8';
          drawDiamond(x, y, 1, 1, col, 'rgba(255,255,255,0.22)', 0.9);
          // Shimmer highlight line
          const pc = gridToScreen(x + 0.5, y + 0.5);
          ctx.strokeStyle = `rgba(255,255,255,${0.18 + wave * 0.28})`;
          ctx.lineWidth = 1.4 * cam.zoom;
          ctx.beginPath();
          ctx.moveTo(pc.x - 10 * cam.zoom, pc.y);
          ctx.lineTo(pc.x + 10 * cam.zoom, pc.y - 2 * cam.zoom);
          ctx.stroke();
          continue;
        }
        let col = (x + y) % 2 === 0 ? sceneCfg.floorA : sceneCfg.floorB;
        if (sceneCfg.zones && sceneCfg.zones.length) {
          for (const zn of sceneCfg.zones) {
            if (x >= zn.x && x < zn.x + zn.w && y >= zn.y && y < zn.y + zn.h) {
              col = (x + y) % 2 === 0 ? zn.floorA : zn.floorB;
              break;
            }
          }
        }
        if (sceneCfg.pathTiles && sceneCfg.pathTiles.has(key)) {
          col = (x + y) % 2 === 0 ? sceneCfg.pathA : sceneCfg.pathB;
        }
        const gridLine = decorMode ? 'rgba(255,235,190,0.34)' : 'rgba(255,255,255,0.08)';
        drawDiamond(x, y, 1, 1, col, gridLine, decorMode ? 1.1 : 0.7);
      }
    }

    // Subtle zone dividers for city venues
    if (sceneCfg.zones && sceneCfg.zones.length) {
      for (const zn of sceneCfg.zones) {
        drawDiamond(zn.x, zn.y, zn.w, zn.h, null, zn.border || 'rgba(255,235,195,0.38)', 1.45);
      }
    }

    // Gala glowing catwalk edge lights
    if (sceneCfg.id === 'gala') {
      for (let y = 1; y <= 7; y++) {
        const pL = gridToScreen(4, y + 0.5);
        const pR = gridToScreen(6, y + 0.5);
        const pulse = 0.65 + 0.35 * Math.sin(animTime * 3 + y);
        ctx.fillStyle = `rgba(255, 224, 130, ${pulse})`;
        ctx.beginPath(); ctx.arc(pL.x, pL.y, 2.8 * cam.zoom, 0, Math.PI * 2); ctx.fill();
        ctx.beginPath(); ctx.arc(pR.x, pR.y, 2.8 * cam.zoom, 0, Math.PI * 2); ctx.fill();
      }
    }

    // Walking target tile ripple
    if (player.targetTile && player.targetTimer > 0) {
      const p = gridToScreen(player.targetTile.x + 0.5, player.targetTile.y + 0.5);
      const prog = 1 - player.targetTimer / 0.6;
      ctx.save();
      ctx.strokeStyle = `rgba(255, 224, 132, ${Math.max(0, 1 - prog)})`;
      ctx.lineWidth = 2 * cam.zoom;
      ctx.beginPath();
      ctx.ellipse(p.x, p.y, (10 + prog * 18) * cam.zoom, (5 + prog * 9) * cam.zoom, 0, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();
    }
  }

  // Procedural Isometric Special Landmarks (Fountain, Trees, Bed, Canopies, Softbox, Catwalk, Jacuzzi)
  function drawProceduralProp(p) {
    const z = cam.zoom;
    if (p.kind === 'bed' || p.kind === 'wardrobe_door' || p.kind === 'jacuzzi' || p.kind === 'park_tree' || p.kind === 'flowerbed' || p.kind === 'canopy') {
      const sp = PROP_SPECS[p.kind];
      if (sp) {
        const w = p.w || sp.w, h = p.h || sp.h;
        drawSpriteProp(p, { img: sp.img, w, h, scale: sp.scale, yOff: sp.yOff, layer: sp.layer });
      }
      return;
    }
    if (p.kind === 'fountain') {
      const sp = PROP_SPECS.fountain;
      drawSpriteProp(p, sp);
      // Subtle animated water sparkle overlay on top of the carved stone fountain
      const c = gridToScreen(p.gx + 1, p.gy + 1);
      ctx.save();
      const pulse = 0.35 + 0.35 * Math.sin(animTime * 4.5);
      ctx.fillStyle = `rgba(225,250,255,${pulse})`;
      ctx.beginPath(); ctx.ellipse(c.x, c.y - 34 * z, 10 * z, 4 * z, 0, 0, Math.PI * 2); ctx.fill();
      ctx.restore();
      return;
    }
    if (p.kind === 'street_lamp') {
      const sp = PROP_SPECS.street_lamp;
      drawSpriteProp(p, sp);
      const per = getCurrentPeriodId();
      if (per === 'evening' || per === 'night') {
        const c = gridToScreen(p.gx + 0.5, p.gy + 0.5);
        ctx.save();
        const g = ctx.createRadialGradient(c.x, c.y - 68 * z, 4 * z, c.x, c.y - 68 * z, 52 * z);
        g.addColorStop(0, 'rgba(255, 226, 138, 0.52)');
        g.addColorStop(1, 'rgba(255, 226, 138, 0)');
        ctx.fillStyle = g;
        ctx.beginPath(); ctx.arc(c.x, c.y - 68 * z, 52 * z, 0, Math.PI * 2); ctx.fill();
        ctx.restore();
      }
      return;
    }
    if (p.kind === 'backdrop_sweep') {
      drawIsoBox(p.gx, p.gy, p.w, p.h, 4, '#f5f2ed', '#ded8cf', '#cbc4ba', null);
      // White studio backdrop wall
      const a = gridToScreen(p.gx, p.gy);
      const b = gridToScreen(p.gx + p.w, p.gy);
      const bh = 112 * z;
      ctx.beginPath();
      ctx.moveTo(a.x, a.y - 4 * z); ctx.lineTo(b.x, b.y - 4 * z);
      ctx.lineTo(b.x, b.y - bh); ctx.lineTo(a.x, a.y - bh);
      ctx.closePath();
      ctx.fillStyle = '#faf8f5'; ctx.fill();
      ctx.strokeStyle = '#d4cdc2'; ctx.lineWidth = 1.5 * z; ctx.stroke();
      return;
    }
    if (p.kind === 'softbox') {
      const c = gridToScreen(p.gx + 0.5, p.gy + 0.5);
      ctx.strokeStyle = '#222'; ctx.lineWidth = 2.6 * z;
      ctx.beginPath(); ctx.moveTo(c.x, c.y); ctx.lineTo(c.x, c.y - 64 * z); ctx.stroke();
      ctx.fillStyle = '#fff9e6'; ctx.strokeStyle = '#333'; ctx.lineWidth = 2 * z;
      ctx.fillRect(c.x - 14 * z, c.y - 84 * z, 28 * z, 22 * z);
      ctx.strokeRect(c.x - 14 * z, c.y - 84 * z, 28 * z, 22 * z);
      return;
    }
    if (p.kind === 'camera_tripod') {
      const c = gridToScreen(p.gx + 0.5, p.gy + 0.5);
      ctx.strokeStyle = '#2a2a32'; ctx.lineWidth = 2.4 * z;
      ctx.beginPath();
      ctx.moveTo(c.x - 10 * z, c.y); ctx.lineTo(c.x, c.y - 42 * z);
      ctx.moveTo(c.x + 10 * z, c.y); ctx.lineTo(c.x, c.y - 42 * z);
      ctx.moveTo(c.x, c.y + 4 * z); ctx.lineTo(c.x, c.y - 42 * z);
      ctx.stroke();
      ctx.fillStyle = '#202028';
      ctx.fillRect(c.x - 11 * z, c.y - 54 * z, 22 * z, 14 * z);
      ctx.fillStyle = '#6ec6f5';
      ctx.beginPath(); ctx.arc(c.x, c.y - 47 * z, 4.5 * z, 0, Math.PI * 2); ctx.fill();
      return;
    }
    if (p.kind === 'catwalk_stage') {
      drawIsoBox(p.gx, p.gy, p.w, p.h, 18, '#a62842', '#70182b', '#52101f', '#f0c874');
      const mid = gridToScreen(p.gx + p.w * 0.5, p.gy + 0.2);
      ctx.save();
      const sg = ctx.createRadialGradient(mid.x, mid.y - 24 * z, 6 * z, mid.x, mid.y - 24 * z, 86 * z);
      sg.addColorStop(0, 'rgba(255, 226, 146, 0.34)');
      sg.addColorStop(1, 'rgba(255, 226, 146, 0)');
      ctx.fillStyle = sg;
      ctx.beginPath(); ctx.arc(mid.x, mid.y - 24 * z, 86 * z, 0, Math.PI * 2); ctx.fill();
      ctx.restore();
    }
  }

  function drawSpriteProp(item, spec, highlight = null) {
    if (!spec) return;
    const w = item.flip ? spec.h : spec.w;
    const h = item.flip ? spec.w : spec.h;
    if (highlight) {
      const fill = highlight === 'valid' ? 'rgba(82,224,136,0.28)' : 'rgba(240,86,86,0.32)';
      const stroke = highlight === 'valid' ? '#66f09c' : '#ff6b6b';
      drawDiamond(item.gx, item.gy, w, h, fill, stroke, 2.2);
    }
    const im = loadImg(spec.img);
    if (!im || !im.complete || !im.naturalWidth) return;

    const pTop = gridToScreen(item.gx, item.gy);
    const pBot = gridToScreen(item.gx + w, item.gy + h);
    const pLeft = gridToScreen(item.gx, item.gy + h);
    const pRight = gridToScreen(item.gx + w, item.gy);
    const cx = (pLeft.x + pRight.x) * 0.5;
    const baseY = pBot.y;
    const footW = Math.abs(pRight.x - pLeft.x);
    const drawW = footW * (spec.scale || 0.9);
    const drawH = drawW * (im.naturalHeight / im.naturalWidth);

    ctx.save();
    if (spec.layer !== 'floor') {
      ctx.fillStyle = 'rgba(24,12,6,0.20)';
      ctx.beginPath();
      ctx.ellipse(cx, (pTop.y + pBot.y) * 0.5 + tileH() * 0.12, footW * 0.36, Math.abs(pBot.y - pTop.y) * 0.32, 0, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.translate(cx, baseY + drawH * (spec.yOff || 0.04));
    if (item.flip) ctx.scale(-1, 1);
    ctx.drawImage(im, -drawW * 0.5, -drawH, drawW, drawH);
    ctx.restore();
  }

  function drawChibi(actor, isPlayer = false) {
    const src = isPlayer ? CHIBI_SRCS.owner : actor.portrait;
    const im = loadImg(src);
    if (!im || !im.complete || !im.naturalWidth) return;
    const pos = gridToScreen(actor.x, actor.y);
    const z = cam.zoom;
    const drawH = 118 * z;
    const drawW = drawH * (im.naturalWidth / im.naturalHeight);
    const bounce = Math.abs(Math.sin(actor.bob || 0)) * 4.5 * z;

    ctx.save();
    // Player golden ring or Vendor amber marker ring
    if (isPlayer) {
      ctx.strokeStyle = 'rgba(246, 208, 122, 0.85)';
      ctx.lineWidth = 2.2 * z;
      ctx.beginPath();
      ctx.ellipse(pos.x, pos.y + 2 * z, 24 * z, 11 * z, 0, 0, Math.PI * 2);
      ctx.stroke();
    } else if (actor.kind === 'vendor') {
      const pulse = 0.62 + 0.28 * Math.sin(animTime * 3.2);
      ctx.strokeStyle = `rgba(248, 198, 92, ${pulse.toFixed(2)})`;
      ctx.lineWidth = 2.0 * z;
      ctx.beginPath();
      ctx.ellipse(pos.x, pos.y + 2 * z, 23 * z, 10.5 * z, 0, 0, Math.PI * 2);
      ctx.stroke();
    }
    if (window.HomeChibiRig && typeof window.HomeChibiRig.draw === 'function') {
      const moving = Boolean(actor.path && actor.path.length > 0);
      const poseState = moving ? (isPlayer && actor.path.length >= 4 ? 'run' : 'walk') : 'idle';
      const liveOutfit = (isPlayer && window.HomeBridge && typeof window.HomeBridge.getState === 'function' && window.HomeBridge.getState())
        ? window.HomeBridge.getState().outfit
        : null;
      window.HomeChibiRig.draw(ctx, {
        actorId: isPlayer ? 'owner' : ('city_' + (actor.id || actor.name || actor.portrait || 'npc')),
        npcSprite: isPlayer ? null : (actor.portrait || actor.sprite || 'cust1'),
        x: pos.x,
        y: pos.y,
        zoom: z * 1.16,
        facingLeft: Boolean(actor.flip),
        state: poseState,
        nowMs: performance.now(),
        headImg: (im && im.complete && im.naturalWidth > 0) ? im : null,
        outfit: liveOutfit
      });
      ctx.restore();
    } else {
      // Shadow
      ctx.fillStyle = 'rgba(22,11,5,0.28)';
      ctx.beginPath();
      ctx.ellipse(pos.x, pos.y + 2 * z, 19 * z, 8.5 * z, 0, 0, Math.PI * 2);
      ctx.fill();

      ctx.translate(pos.x, pos.y - bounce);
      if (actor.flip) ctx.scale(-1, 1);
      ctx.drawImage(im, -drawW * 0.5, -drawH, drawW, drawH);
      ctx.restore();
    }

    // Name pill above City NPCs & Vendors
    if (!isPlayer && actor.kind === 'city_npc') {
      const label = actor.name + (actor.talked ? '' : ' •');
      const bx = pos.x;
      const by = pos.y - drawH - 12 * z;
      drawPillTag(bx, by, label, actor.talked ? 'rgba(38,28,44,0.82)' : 'rgba(58,34,46,0.92)', actor.talked ? '#c9b4d4' : '#f7cf7c');
    } else if (!isPlayer && actor.kind === 'vendor') {
      const bx = pos.x;
      const by = pos.y - drawH - 12 * z;
      drawPillTag(bx, by, actor.name, 'rgba(62,36,16,0.92)', '#f5c45e');
    }
  }

  function drawCatActor(c) {
    const pos = gridToScreen(c.x, c.y);
    const z = cam.zoom;
    const bob = Math.abs(Math.sin(c.bob || 0)) * 2.4 * z;
    ctx.save();
    ctx.fillStyle = 'rgba(20,10,5,0.22)';
    ctx.beginPath(); ctx.ellipse(pos.x, pos.y + 1 * z, 12 * z, 5.5 * z, 0, 0, Math.PI * 2); ctx.fill();
    ctx.translate(pos.x, pos.y - bob);
    if (c.flip) ctx.scale(-1, 1);
    // Calico cat "Mỡ" body
    ctx.fillStyle = '#fff5e6';
    ctx.beginPath(); ctx.ellipse(0, -8 * z, 11 * z, 7.5 * z, 0, 0, Math.PI * 2); ctx.fill();
    // Orange & dark calico patches
    ctx.fillStyle = '#e08a42';
    ctx.beginPath(); ctx.arc(-4 * z, -10 * z, 4.5 * z, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#3d2c24';
    ctx.beginPath(); ctx.arc(4 * z, -7 * z, 3.5 * z, 0, Math.PI * 2); ctx.fill();
    // Head + ears
    ctx.fillStyle = '#fff5e6';
    ctx.beginPath(); ctx.arc(9 * z, -14 * z, 7 * z, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#e08a42';
    ctx.beginPath(); ctx.moveTo(5 * z, -19 * z); ctx.lineTo(7 * z, -26 * z); ctx.lineTo(10 * z, -20 * z); ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#3d2c24';
    ctx.beginPath(); ctx.moveTo(10 * z, -20 * z); ctx.lineTo(13 * z, -26 * z); ctx.lineTo(15 * z, -18 * z); ctx.closePath(); ctx.fill();
    // Eyes
    ctx.fillStyle = '#241a16';
    ctx.beginPath(); ctx.arc(11 * z, -14.5 * z, 1.3 * z, 0, Math.PI * 2); ctx.fill();
    // Tail
    ctx.strokeStyle = '#e08a42'; ctx.lineWidth = 2.6 * z; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(-10 * z, -9 * z); ctx.quadraticCurveTo(-17 * z, -16 * z, -13 * z, -21 * z); ctx.stroke();
    ctx.restore();

    drawPillTag(pos.x, pos.y - 34 * z, 'Mèo Mỡ', 'rgba(48,30,24,0.85)', '#f7cf86');
  }

  function drawPillTag(bx, by, text, bg, border) {
    const z = cam.zoom;
    ctx.save();
    ctx.font = `700 ${Math.max(10, Math.round(11 * z))}px "Be Vietnam Pro", sans-serif`;
    const tw = ctx.measureText(text).width;
    const pw = tw + 14 * z;
    const ph = 20 * z;
    ctx.fillStyle = bg;
    ctx.strokeStyle = border;
    ctx.lineWidth = 1.4;
    ctx.beginPath();
    if (typeof ctx.roundRect === 'function') ctx.roundRect(bx - pw * 0.5, by - ph * 0.5, pw, ph, ph * 0.5);
    else ctx.rect(bx - pw * 0.5, by - ph * 0.5, pw, ph);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#fff6e8';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(text, bx, by + 0.5);
    ctx.restore();
  }

  function getCurrentPeriodId() {
    const b = getBridge();
    return (b && b.getPeriodId && b.getPeriodId()) || 'morning';
  }

  function drawTimeAmbient(viewW, viewH) {
    const p = getCurrentPeriodId();
    if (p === 'noon') return;
    ctx.save();
    if (p === 'morning') {
      const g = ctx.createLinearGradient(0, 0, viewW, viewH);
      g.addColorStop(0, 'rgba(255, 224, 152, 0.12)');
      g.addColorStop(1, 'rgba(255, 240, 200, 0.02)');
      ctx.fillStyle = g; ctx.fillRect(0, 0, viewW, viewH);
    } else if (p === 'afternoon') {
      const g = ctx.createLinearGradient(viewW, 0, 0, viewH);
      g.addColorStop(0, 'rgba(255, 178, 92, 0.14)');
      g.addColorStop(1, 'rgba(180, 96, 62, 0.05)');
      ctx.fillStyle = g; ctx.fillRect(0, 0, viewW, viewH);
    } else if (p === 'evening') {
      ctx.fillStyle = 'rgba(92, 46, 98, 0.16)';
      ctx.fillRect(0, 0, viewW, viewH);
    } else if (p === 'night') {
      ctx.fillStyle = 'rgba(20, 26, 56, 0.30)';
      ctx.fillRect(0, 0, viewW, viewH);
    }
    ctx.restore();
  }

  // Update movement & AI
  function updateActorWalk(a, dt, speed) {
    if (!a.path || !a.path.length) {
      a.bob = 0;
      return false;
    }
    const next = a.path[0];
    const tx = next.x + 0.5, ty = next.y + 0.5;
    const dx = tx - a.x, dy = ty - a.y;
    const dist = Math.hypot(dx, dy);
    if (dist < 0.08) {
      a.x = tx; a.y = ty;
      a.path.shift();
      return a.path.length > 0;
    }
    const step = Math.min(dist, speed * dt);
    a.x += (dx / dist) * step;
    a.y += (dy / dist) * step;
    const screenDx = (dx - dy);
    if (Math.abs(screenDx) > 0.02) a.flip = screenDx < 0;
    a.bob += dt * 11;
    return true;
  }

  function update(dt) {
    animTime += dt;
    if (player.targetTimer > 0) player.targetTimer = Math.max(0, player.targetTimer - dt);
    if (floatingBubble) {
      floatingBubble.timer -= dt;
      if (floatingBubble.timer <= 0) floatingBubble = null;
    }

    const moving = updateActorWalk(player, dt, 3.1);
    if (!moving && player.pendingAction) {
      const act = player.pendingAction;
      player.pendingAction = null;
      executePendingAction(act);
    }

    // Gentle roaming + contextual speech bubbles for all NPCs
    const grid = buildWalkGrid();
    let activeNonVendorBubbles = 0;
    for (const n of npcs) {
      if (n.kind !== 'vendor' && n.bubbleShowing) activeNonVendorBubbles++;
    }
    for (const n of npcs) {
      if (n.kind === 'vendor') {
        n.bob = (n.bob || 0) + dt * 2.1;
      } else {
        const nMoving = updateActorWalk(n, dt, 1.35);
        if (!nMoving) {
          n.wait -= dt;
          if (n.wait <= 0) {
            n.wait = 2.6 + Math.random() * 3.8;
            const target = pickWalkableTile(grid, [{ x: player.x, y: player.y }]);
            const p = findPath(grid, { x: Math.floor(n.x), y: Math.floor(n.y) }, target);
            n.path = p.length > 1 ? p.slice(1) : [];
          }
        }
      }
      if (n.bubbleLines && n.bubbleLines.length) {
        n.bubbleTimer = (n.bubbleTimer || 0) - dt;
        if (n.bubbleTimer <= 0) {
          if (n.bubbleShowing) {
            n.bubbleShowing = false;
            if (n.kind !== 'vendor') activeNonVendorBubbles = Math.max(0, activeNonVendorBubbles - 1);
            n.bubbleTimer = n.kind === 'vendor' ? (2.2 + Math.random() * 1.4) : (4.2 + Math.random() * 4.5);
          } else {
            if (n.kind === 'vendor' || activeNonVendorBubbles < 2) {
              n.bubbleIdx = ((n.bubbleIdx || 0) + 1) % n.bubbleLines.length;
              n.bubbleText = n.bubbleLines[n.bubbleIdx];
              n.bubbleShowing = true;
              if (n.kind !== 'vendor') activeNonVendorBubbles++;
              n.bubbleTimer = n.kind === 'vendor' ? 4.8 : (3.6 + Math.random() * 1.2);
            } else {
              n.bubbleTimer = 1.6 + Math.random() * 1.5;
            }
          }
        }
      }
    }

    // Gentle roaming for Mèo Mỡ
    if (catActor) {
      const cMoving = updateActorWalk(catActor, dt, 1.1);
      if (!cMoving) {
        catActor.wait -= dt;
        if (catActor.wait <= 0) {
          catActor.wait = 3.2 + Math.random() * 4.0;
          const target = pickWalkableTile(grid);
          const p = findPath(grid, { x: Math.floor(catActor.x), y: Math.floor(catActor.y) }, target);
          catActor.path = p.length > 1 ? p.slice(1) : [];
        }
      }
    }
  }

  function render() {
    if (!canvas || !ctx || !sceneCfg) return;
    const dpr = Math.min(window.innerWidth <= 768 ? 1.5 : 2, window.devicePixelRatio || 1);
    const vw = canvas.clientWidth || 640;
    const vh = canvas.clientHeight || 420;
    if (canvas.width !== Math.round(vw * dpr) || canvas.height !== Math.round(vh * dpr)) {
      canvas.width = Math.round(vw * dpr);
      canvas.height = Math.round(vh * dpr);
      fitCamera();
    }

    ctx.save();
    ctx.scale(dpr, dpr);
    ctx.clearRect(0, 0, vw, vh);

    // Rich atmospheric backdrop gradient
    const bgGrad = ctx.createRadialGradient(vw * 0.5, vh * 0.35, 40, vw * 0.5, vh * 0.5, Math.max(vw, vh) * 0.78);
    if (sceneCfg.outdoor) {
      const per = getCurrentPeriodId();
      if (per === 'night') {
        bgGrad.addColorStop(0, '#222b44'); bgGrad.addColorStop(1, '#111626');
      } else if (per === 'evening') {
        bgGrad.addColorStop(0, '#5a3a52'); bgGrad.addColorStop(1, '#261a2b');
      } else {
        bgGrad.addColorStop(0, '#3a4b4e'); bgGrad.addColorStop(1, '#1d252b');
      }
    } else {
      bgGrad.addColorStop(0, '#2c2233');
      bgGrad.addColorStop(1, '#16111c');
    }
    ctx.fillStyle = bgGrad;
    ctx.fillRect(0, 0, vw, vh);

    drawSceneShell();

    // 1. Floor-layer items (rugs & floor sweeps)
    for (const p of (sceneCfg.props || [])) {
      if (p.floorProp && p.kind) {
        drawProceduralProp(p);
      } else if (p.type && PROP_SPECS[p.type] && PROP_SPECS[p.type].layer === 'floor') {
        drawSpriteProp(p, PROP_SPECS[p.type]);
      }
    }
    if (sceneCfg.id === 'home') {
      const hd = getHomeDecorState();
      for (const it of (hd.items || [])) {
        const def = getDecorDef(it.type);
        if (def && def.layer === 'floor') {
          const hl = (decorMode && selectedDecorUid === it.uid) ? 'valid' : null;
          drawSpriteProp(it, def, hl);
        }
      }
    }

    // 2. Depth-sorted render queue (main props, home decor, actors, cat)
    const drawables = [];
    for (const p of (sceneCfg.props || [])) {
      if (p.type && PROP_SPECS[p.type]) {
        const spec = PROP_SPECS[p.type];
        if (spec.layer === 'floor') continue;
        const w = p.flip ? spec.h : spec.w;
        const h = p.flip ? spec.w : spec.h;
        drawables.push({ depth: p.gx + p.gy + (w + h) * 0.5, draw: () => drawSpriteProp(p, spec) });
      } else if (p.kind && !p.floorProp) {
        drawables.push({ depth: p.gx + p.gy + ((p.w || 1) + (p.h || 1)) * 0.5, draw: () => drawProceduralProp(p) });
      }
    }

    if (sceneCfg.id === 'home') {
      const hd = getHomeDecorState();
      for (const it of (hd.items || [])) {
        const def = getDecorDef(it.type);
        if (!def || def.layer === 'floor') continue;
        const { w, h } = itemDims(def, it.flip);
        const hl = (decorMode && selectedDecorUid === it.uid) ? 'valid' : null;
        drawables.push({ depth: it.gx + it.gy + (w + h) * 0.5, draw: () => drawSpriteProp(it, def, hl) });
      }
    }

    // Hover placement preview in Home Decor mode
    if (decorMode && placingType && hoverTile) {
      const def = getDecorDef(placingType);
      if (def) {
        const ok = canPlaceHomeDecor(placingType, hoverTile.gx, hoverTile.gy, false);
        const { w, h } = itemDims(def, false);
        drawables.push({
          depth: hoverTile.gx + hoverTile.gy + (w + h) * 0.5 + 0.01,
          draw: () => {
            ctx.save();
            ctx.globalAlpha = 0.72;
            drawSpriteProp({ gx: hoverTile.gx, gy: hoverTile.gy, flip: false }, def, ok ? 'valid' : 'invalid');
            ctx.restore();
          }
        });
      }
    }

    // Actors
    drawables.push({ depth: player.x + player.y, draw: () => drawChibi(player, true) });
    for (const n of npcs) {
      drawables.push({ depth: n.x + n.y, draw: () => drawChibi(n, false) });
    }
    if (catActor) {
      drawables.push({ depth: catActor.x + catActor.y, draw: () => drawCatActor(catActor) });
    }

    drawables.sort((a, b) => a.depth - b.depth);
    for (const d of drawables) d.draw();

    // Compact zone badges along outer/front edges (drawn above props so never clipped)
    if (sceneCfg.zones && sceneCfg.zones.length) {
      ctx.save();
      const fontSize = Math.max(9, Math.min(11, 9.8 * cam.zoom));
      ctx.font = `600 ${fontSize}px "Be Vietnam Pro", system-ui, sans-serif`;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      for (const zn of sceneCfg.zones) {
        if (!zn.name) continue;
        // Anchor along the outer perimeter of the zone so it stays clear of interior props
        const lx = zn.lx !== undefined ? zn.lx : (zn.x === 0 ? 0.15 : (zn.x + zn.w >= sceneCfg.cols ? sceneCfg.cols - 0.15 : zn.x + zn.w * 0.5));
        const ly = zn.ly !== undefined ? zn.ly : (zn.y + zn.h >= sceneCfg.rows ? sceneCfg.rows + 0.22 : (zn.y === 0 ? -0.22 : zn.y + zn.h - 0.12));
        const p = gridToScreen(lx, ly);
        const tw = ctx.measureText(zn.name).width;
        const padX = 7;
        const bh = fontSize + 6;
        const bw = tw + padX * 2;
        ctx.fillStyle = 'rgba(22, 14, 18, 0.72)';
        ctx.beginPath();
        if (ctx.roundRect) ctx.roundRect(p.x - bw / 2, p.y - bh / 2, bw, bh, bh / 2);
        else ctx.rect(p.x - bw / 2, p.y - bh / 2, bw, bh);
        ctx.fill();
        ctx.strokeStyle = zn.border || 'rgba(255,235,195,0.45)';
        ctx.lineWidth = 0.9;
        ctx.stroke();
        ctx.fillStyle = '#fff5e1';
        ctx.fillText(zn.name, p.x, p.y + 0.5);
      }
      ctx.restore();
    }

    // 3. Interactive Hotspot labels (when not in Home Decor edit mode)
    if (!decorMode) {
      const bob = Math.sin(animTime * 2.8) * 3 * cam.zoom;
      for (const hs of (sceneCfg.hotspots || [])) {
        const p = gridToScreen(hs.gx, hs.gy);
        drawPillTag(p.x, p.y - 44 * cam.zoom + bob, hs.label, 'rgba(30, 22, 36, 0.88)', hs.color || '#f0c874');
      }
    }

    // Helper: Comic-style speech bubble with pointer tail & viewport clamping
    const drawSpeechBubble = (rawX, rawY, text, kind) => {
      if (!text) return;
      const z = cam.zoom;
      const fs = Math.max(10, Math.round(11 * z));
      ctx.save();
      ctx.font = `600 ${fs}px "Be Vietnam Pro", sans-serif`;
      const tw = ctx.measureText(text).width;
      const padX = Math.max(14, 16 * z);
      const pw = Math.min(vw - 16, tw + padX);
      const ph = Math.max(22, 24 * z);
      const bx = Math.max(pw * 0.5 + 8, Math.min(vw - pw * 0.5 - 8, rawX));
      const by = Math.max(ph * 0.5 + 8, rawY);
      const tailX = Math.max(bx - pw * 0.35, Math.min(bx + pw * 0.35, rawX));
      const fill = kind === 'vendor'
        ? 'rgba(255, 249, 232, 0.97)'
        : (kind === 'city_npc' ? 'rgba(255, 245, 250, 0.96)' : 'rgba(255, 251, 245, 0.94)');
      const stroke = kind === 'vendor'
        ? '#df9b38'
        : (kind === 'city_npc' ? '#d47c9b' : '#bda289');
      ctx.fillStyle = fill;
      ctx.strokeStyle = stroke;
      ctx.lineWidth = kind === 'vendor' ? 1.8 : 1.4;
      ctx.beginPath();
      if (typeof ctx.roundRect === 'function') ctx.roundRect(bx - pw * 0.5, by - ph * 0.5, pw, ph, ph * 0.45);
      else ctx.rect(bx - pw * 0.5, by - ph * 0.5, pw, ph);
      ctx.fill();
      ctx.stroke();
      // Pointer tail
      ctx.beginPath();
      ctx.moveTo(tailX - 5, by + ph * 0.5 - 1);
      ctx.lineTo(tailX, by + ph * 0.5 + 6);
      ctx.lineTo(tailX + 5, by + ph * 0.5 - 1);
      ctx.closePath();
      ctx.fillStyle = fill;
      ctx.fill();
      ctx.beginPath();
      ctx.moveTo(tailX - 5, by + ph * 0.5);
      ctx.lineTo(tailX, by + ph * 0.5 + 6);
      ctx.lineTo(tailX + 5, by + ph * 0.5);
      ctx.stroke();
      // Text
      ctx.fillStyle = kind === 'vendor' ? '#4a280e' : '#3a241a';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(text, bx, by + 0.5, pw - 10);
      ctx.restore();
    };

    // 4. Contextual NPC speech bubbles (vendors, scheduled City NPCs & ambient strollers)
    if (!decorMode) {
      const z = cam.zoom;
      const bubbleBob = Math.sin(animTime * 2.4) * 2 * z;
      for (const n of npcs) {
        if (!n.bubbleShowing || !n.bubbleText) continue;
        const np = gridToScreen(n.x, n.y);
        const yOff = (n.kind === 'ambient') ? (128 * z) : (152 * z);
        drawSpeechBubble(np.x, np.y - yOff + bubbleBob, n.bubbleText, n.kind);
      }
    }

    // 5. Immediate floating speech bubble (tapping ambient stroller / petting cat)
    if (floatingBubble) {
      const fx = floatingBubble.actor ? floatingBubble.actor.x : floatingBubble.x;
      const fy = floatingBubble.actor ? floatingBubble.actor.y : floatingBubble.y;
      const bp = gridToScreen(fx, fy);
      drawSpeechBubble(bp.x, bp.y - 130 * cam.zoom, floatingBubble.text, 'vendor');
    }

    drawTimeAmbient(vw, vh);
    ctx.restore();
  }

  let _lastSceneDrawMs = 0;
  function loop(ts) {
    if (!activeLocId) { rafId = 0; return; }
    const _lv = document.getElementById('liveOverlay'), _md = document.getElementById('modal'), _fb = document.getElementById('fullBodyModal'), _hm = document.getElementById('home25dOverlay');
    if (document.hidden || (_lv && !_lv.hidden) || (_md && !_md.hidden) || (_fb && !_fb.hidden) || (_hm && !_hm.hidden)) {
      lastTs = 0;
      setTimeout(() => { if (activeLocId) rafId = requestAnimationFrame(loop); }, 250);
      return;
    }
    const isMob = window.innerWidth <= 768;
    if (isMob && !isDraggingCam && (ts - _lastSceneDrawMs) < 32) {
      rafId = requestAnimationFrame(loop);
      return;
    }
    _lastSceneDrawMs = ts;
    try {
      if (!lastTs) lastTs = ts;
      const dt = Math.min(0.05, (ts - lastTs) / 1000);
      lastTs = ts;
      update(dt);
      render();
    } catch (e) {
      // Prevent loop death on any transient state
    } finally {
      if (activeLocId) rafId = requestAnimationFrame(loop);
    }
  }

  // Trigger action once An Nhiên reaches target
  function executePendingAction(act) {
    const b = getBridge();
    if (!b) return;
    if (act.type === 'vendor') {
      b.triggerAction(act.actionId);
    } else if (act.type === 'city_npc') {
      b.openNpcDialogue(act.npcId);
    } else if (act.type === 'ambient') {
      const lines = sceneCfg.ambientLines || ['Chào An Nhiên!'];
      const msg = lines[Math.floor(Math.random() * lines.length)];
      if (act.actor) { act.actor.bubbleShowing = false; act.actor.bubbleTimer = 4.6; }
      floatingBubble = { x: act.actor.x, y: act.actor.y, actor: act.actor, text: msg, timer: 3.6 };
      if (b.sfx) b.sfx('tap');
    } else if (act.type === 'cat') {
      if (b.petCat) {
        const res = b.petCat();
        floatingBubble = { x: catActor.x, y: catActor.y, text: res.msg, timer: 3.4 };
      }
    } else if (act.type === 'hotspot') {
      b.triggerAction(act.actionId);
    }
  }

  function walkPlayerTo(gx, gy, pendingAction = null) {
    const grid = buildWalkGrid();
    const p = findPath(grid, { x: Math.floor(player.x), y: Math.floor(player.y) }, { x: gx, y: gy });
    if (p.length > 1) {
      player.path = p.slice(1);
      player.pendingAction = pendingAction;
      player.targetTile = { x: p[p.length - 1].x, y: p[p.length - 1].y };
      player.targetTimer = 0.6;
    } else if (pendingAction) {
      executePendingAction(pendingAction);
    }
  }

  function nudgeActorsOutOfObstacles() {
    const grid = buildWalkGrid();
    const rows = grid.length, cols = grid[0].length;
    const nudge = (actor) => {
      if (!actor) return;
      const cx = Math.floor(actor.x), cy = Math.floor(actor.y);
      if (cy >= 0 && cy < rows && cx >= 0 && cx < cols && grid[cy][cx]) return;
      let best = null, bestD = 999;
      for (let r = 0; r < rows; r++) {
        for (let c = 0; c < cols; c++) {
          if (!grid[r][c]) continue;
          const d = Math.abs(c - cx) + Math.abs(r - cy);
          if (d < bestD) { bestD = d; best = { x: c, y: r }; }
        }
      }
      if (best) {
        actor.x = best.x + 0.5;
        actor.y = best.y + 0.5;
        actor.path = [];
      }
    };
    nudge(player);
    nudge(catActor);
  }

  // Hit-testing on Canvas tap/click
  function handleCanvasTap(sx, sy) {
    const b = getBridge();
    const hit = screenToGrid(sx, sy);

    // Home Decor Edit Mode interactions
    if (decorMode && sceneCfg.id === 'home') {
      const hd = getHomeDecorState();
      if (placingType) {
        const owned = (hd.inventory && hd.inventory[placingType]) || 0;
        if (owned <= 0) {
          if (b && b.toast) b.toast('Bạn chưa có món này trong kho, bấm Mua trước nhé!');
          return;
        }
        if (canPlaceHomeDecor(placingType, hit.gx, hit.gy, false)) {
          hd.inventory[placingType] -= 1;
          const uid = 'hd_' + Date.now() + '_' + Math.floor(Math.random() * 999);
          hd.items.push({ uid, type: placingType, gx: hit.gx, gy: hit.gy, flip: false });
          selectedDecorUid = uid;
          if (hd.inventory[placingType] <= 0) placingType = null;
          nudgeActorsOutOfObstacles();
          if (b && b.sfx) b.sfx('buy');
          if (b && b.save) b.save();
          if (b && b.refreshTop) b.refreshTop();
          renderDecorTray();
        } else {
          if (b && b.sfx) b.sfx('error');
          if (b && b.toast) b.toast('Ô này đang vướng vật khác hoặc ra ngoài phòng.');
        }
        return;
      }

      // Find placed Home Decor item at tapped tile (prioritize main layer over floor rugs)
      const hitsAtTile = (hd.items || []).filter(it => {
        const def = getDecorDef(it.type);
        if (!def) return false;
        const { w, h } = itemDims(def, it.flip);
        return hit.gx >= it.gx && hit.gx < it.gx + w && hit.gy >= it.gy && hit.gy < it.gy + h;
      });
      const clickedMain = hitsAtTile.slice().reverse().find(it => (getDecorDef(it.type)?.layer || 'main') !== 'floor');
      const clickedFloor = hitsAtTile.slice().reverse().find(it => (getDecorDef(it.type)?.layer || 'main') === 'floor');
      const clicked = clickedMain || clickedFloor || null;

      // If an item is already selected, support shifting by 1 tile & moving main furniture onto floor rugs!
      if (selectedDecorUid) {
        const sel = (hd.items || []).find(it => it.uid === selectedDecorUid);
        const selDef = sel ? getDecorDef(sel.type) : null;
        if (sel && selDef) {
          const sameLayerOther = hitsAtTile.find(it => it.uid !== sel.uid && (getDecorDef(it.type)?.layer || 'main') === selDef.layer);
          if (sameLayerOther) {
            selectedDecorUid = sameLayerOther.uid;
            if (b && b.sfx) b.sfx('tap');
            renderDecorTray();
            return;
          }
          if ((hit.gx !== sel.gx || hit.gy !== sel.gy) && canPlaceHomeDecor(sel.type, hit.gx, hit.gy, sel.flip, sel.uid)) {
            sel.gx = hit.gx; sel.gy = hit.gy;
            nudgeActorsOutOfObstacles();
            if (b && b.sfx) b.sfx('tap');
            if (b && b.save) b.save();
            renderDecorTray();
            return;
          }
          if (clicked && clicked.uid !== sel.uid) {
            selectedDecorUid = clicked.uid;
            if (b && b.sfx) b.sfx('tap');
            renderDecorTray();
            return;
          }
        }
        selectedDecorUid = null;
        renderDecorTray();
        return;
      }

      if (clicked) {
        selectedDecorUid = clicked.uid;
        if (b && b.sfx) b.sfx('tap');
        renderDecorTray();
        return;
      }
      selectedDecorUid = null;
      renderDecorTray();
      return;
    }

    // Normal exploration mode:
    // 1. Check Vendors, City NPCs & Ambient Strollers in front-to-back depth order
    const npcHitX = Math.max(26, 34 * cam.zoom);
    const npcHitTop = Math.max(76, 128 * cam.zoom);
    const sortedNpcs = npcs.slice().sort((a, b) => (b.x + b.y) - (a.x + a.y));
    for (const n of sortedNpcs) {
      const p = gridToScreen(n.x, n.y);
      if (Math.abs(sx - p.x) < npcHitX && sy <= p.y + 14 && sy >= p.y - npcHitTop) {
        if (b && b.sfx) b.sfx('tap');
        if (n.kind === 'vendor') {
          walkPlayerTo(Math.floor(n.x), Math.floor(n.y), { type: 'vendor', actionId: n.act });
        } else if (n.kind === 'city_npc') {
          walkPlayerTo(Math.floor(n.x), Math.floor(n.y), { type: 'city_npc', npcId: n.id });
        } else {
          walkPlayerTo(Math.floor(n.x), Math.floor(n.y), { type: 'ambient', actor: n });
        }
        return;
      }
    }

    // 2. Check Mèo Mỡ
    if (catActor) {
      const cp = gridToScreen(catActor.x, catActor.y);
      if (Math.hypot(sx - cp.x, sy - (cp.y - 12 * cam.zoom)) < Math.max(28, 30 * cam.zoom)) {
        if (b && b.sfx) b.sfx('tap');
        walkPlayerTo(Math.floor(catActor.x), Math.floor(catActor.y), { type: 'cat' });
        return;
      }
    }

    // 3. Check Interactive Hotspot pills (finger-friendly min hit box)
    const hsHitW = Math.max(66, 90 * cam.zoom);
    const hsHitH = Math.max(22, 24 * cam.zoom);
    for (const hs of (sceneCfg.hotspots || [])) {
      const hp = gridToScreen(hs.gx, hs.gy);
      const pillY = hp.y - 44 * cam.zoom;
      if (Math.abs(sx - hp.x) < hsHitW && Math.abs(sy - pillY) < hsHitH) {
        if (b && b.sfx) b.sfx('tap');
        walkPlayerTo(Math.round(hs.gx), Math.round(hs.gy), { type: 'hotspot', actionId: hs.act });
        return;
      }
    }

    // 4. Otherwise walk freely to tapped floor tile!
    if (hit.gx >= 0 && hit.gy >= 0 && hit.gx < sceneCfg.cols && hit.gy < sceneCfg.rows) {
      if (b && b.sfx) b.sfx('tap');
      walkPlayerTo(hit.gx, hit.gy, null);
    }
  }

  function bindCanvasEvents() {
    if (!canvas) return;
    activePointers.clear();
    pinchStartDist = 0;
    wasPinching = false;

    canvas.addEventListener('pointerdown', e => {
      activePointers.set(e.pointerId, { x: e.clientX, y: e.clientY });
      if (activePointers.size === 2) {
        const pts = Array.from(activePointers.values());
        pinchStartDist = Math.hypot(pts[0].x - pts[1].x, pts[0].y - pts[1].y);
        pinchStartZoom = cam.userZoom || 1;
        wasPinching = true;
        ptrDown = null;
        isDraggingCam = false;
        return;
      }
      if (activePointers.size === 1) {
        ptrDown = { id: e.pointerId, x: e.clientX, y: e.clientY, panX: cam.userPanX, panY: cam.userPanY };
        isDraggingCam = false;
      }
    });

    canvas.addEventListener('pointermove', e => {
      if (activePointers.has(e.pointerId)) {
        activePointers.set(e.pointerId, { x: e.clientX, y: e.clientY });
      }
      if (activePointers.size === 2 && pinchStartDist > 0) {
        const pts = Array.from(activePointers.values());
        const dist = Math.hypot(pts[0].x - pts[1].x, pts[0].y - pts[1].y);
        cam.userZoom = Math.max(0.7, Math.min(1.8, pinchStartZoom * (dist / pinchStartDist)));
        fitCamera();
        return;
      }
      const rect = canvas.getBoundingClientRect();
      const sx = e.clientX - rect.left, sy = e.clientY - rect.top;
      if (decorMode && placingType) {
        hoverTile = screenToGrid(sx, sy);
      }
      if (!ptrDown || ptrDown.id !== e.pointerId) return;
      const dx = e.clientX - ptrDown.x, dy = e.clientY - ptrDown.y;
      if (Math.hypot(dx, dy) > 10) {
        isDraggingCam = true;
        cam.userPanX = Math.max(-220, Math.min(220, ptrDown.panX + dx));
        cam.userPanY = Math.max(-180, Math.min(180, ptrDown.panY + dy));
        fitCamera();
      }
    });

    const endPtr = e => {
      activePointers.delete(e.pointerId);
      if (activePointers.size < 2) pinchStartDist = 0;
      if (wasPinching) {
        if (activePointers.size === 0) wasPinching = false;
        ptrDown = null;
        isDraggingCam = false;
        return;
      }
      if (!ptrDown || ptrDown.id !== e.pointerId) return;
      const wasDrag = isDraggingCam;
      ptrDown = null;
      isDraggingCam = false;
      if (!wasDrag) {
        const rect = canvas.getBoundingClientRect();
        handleCanvasTap(e.clientX - rect.left, e.clientY - rect.top);
      }
    };
    canvas.addEventListener('pointerup', endPtr);
    canvas.addEventListener('pointercancel', e => {
      activePointers.delete(e.pointerId);
      if (activePointers.size === 0) wasPinching = false;
      ptrDown = null;
      isDraggingCam = false;
    });
    canvas.addEventListener('wheel', e => {
      e.preventDefault();
      const delta = e.deltaY > 0 ? -0.09 : 0.09;
      cam.userZoom = Math.max(0.7, Math.min(1.8, (cam.userZoom || 1) + delta));
      fitCamera();
    }, { passive: false });

    if (!resizeBound) {
      resizeBound = true;
      const onViewportChange = () => {
        if (!activeLocId) return;
        cam.userPanX = Math.max(-120, Math.min(120, cam.userPanX * 0.5));
        cam.userPanY = Math.max(-90, Math.min(90, cam.userPanY * 0.5));
        fitCamera();
      };
      window.addEventListener('resize', onViewportChange);
      window.addEventListener('orientationchange', () => setTimeout(onViewportChange, 120));
    }
  }

  // Render Home Decor Tray (Buy & Place)
  function renderDecorTray() {
    const tray = mountEl && mountEl.querySelector('#isoHomeDecorTray');
    if (!tray) return;
    if (!decorMode || sceneCfg.id !== 'home') {
      tray.hidden = true;
      return;
    }
    tray.hidden = false;
    const b = getBridge();
    const hd = getHomeDecorState();
    const bonus = getHomeDecorBonus();
    const cats = [['furniture', 'Nội thất'], ['lighting', 'Thảm & Đèn'], ['decor', 'Cây & Decor']];
    const filtered = HOME_DECOR_CATALOG.filter(x => x.cat === decorCat);
    const selItem = selectedDecorUid ? (hd.items || []).find(it => it.uid === selectedDecorUid) : null;
    const selDef = selItem ? getDecorDef(selItem.type) : null;

    tray.innerHTML =
      '<div class="ihd-head">' +
        '<div class="ihd-title"><b>Trang trí nhà riêng</b><span>Ấm cúng: ' + bonus.cozy + ' điểm (+' + bonus.energy + ' NL & +' + bonus.mood + ' TT mỗi sáng)</span></div>' +
        '<div class="ihd-cats">' + cats.map(([k, lb]) => '<button type="button" class="ihd-cat ' + (decorCat === k ? 'active' : '') + '" data-hdcat="' + k + '">' + lb + '</button>').join('') + '</div>' +
      '</div>' +
      (selDef
        ? '<div class="ihd-sel-bar"><span>Đang chọn: <b>' + selDef.name + '</b> (chạm ô trống để di chuyển)</span><div class="ihd-sel-btns">' +
            '<button type="button" class="soft" id="hdFlipBtn">Xoay hướng</button>' +
            '<button type="button" class="secondary" id="hdStoreBtn">Cất vào kho</button>' +
            '<button type="button" class="primary" id="hdDoneSelBtn">Xong</button>' +
          '</div></div>'
        : (placingType
            ? '<div class="ihd-sel-bar"><span>Đang đặt: <b>' + (getDecorDef(placingType)?.name || '') + '</b> — chạm vào ô sàn bất kỳ trong phòng</span><button type="button" class="secondary" id="hdCancelPlaceBtn">Hủy đặt</button></div>'
            : '')) +
      '<div class="ihd-grid">' +
        filtered.map(item => {
          const own = (hd.inventory && hd.inventory[item.id]) || 0;
          const isPlacing = placingType === item.id;
          return '<div class="ihd-card ' + (isPlacing ? 'active' : '') + '">' +
            '<img src="' + item.img + V + '" alt="' + item.name + '" draggable="false">' +
            '<div class="ihd-info"><b>' + item.name + '</b><small>+' + item.cozy + ' ấm cúng · Kho: ' + own + '</small></div>' +
            '<div class="ihd-acts">' +
              (own > 0 ? '<button type="button" class="primary" data-hdplace="' + item.id + '">' + (isPlacing ? 'Đang đặt...' : 'Đặt') + '</button>' : '') +
              '<button type="button" class="' + (own > 0 ? 'soft' : 'primary') + '" data-hdbuy="' + item.id + '">Mua ' + (b ? b.fmt(item.cost) : item.cost) + '</button>' +
            '</div>' +
          '</div>';
        }).join('') +
      '</div>';

    tray.querySelectorAll('[data-hdcat]').forEach(btn => btn.onclick = () => {
      decorCat = btn.dataset.hdcat;
      if (b && b.sfx) b.sfx('tap');
      renderDecorTray();
    });
    tray.querySelectorAll('[data-hdplace]').forEach(btn => btn.onclick = () => {
      placingType = placingType === btn.dataset.hdplace ? null : btn.dataset.hdplace;
      selectedDecorUid = null;
      if (b && b.sfx) b.sfx('tap');
      renderDecorTray();
    });
    tray.querySelectorAll('[data-hdbuy]').forEach(btn => btn.onclick = () => {
      const def = getDecorDef(btn.dataset.hdbuy);
      if (!def || !b) return;
      if (b.spendCash(def.cost, def.name)) {
        hd.inventory[def.id] = (hd.inventory[def.id] || 0) + 1;
        placingType = def.id;
        selectedDecorUid = null;
        if (b.sfx) b.sfx('buy');
        if (b.save) b.save();
        if (b.toast) b.toast('Đã mua ' + def.name + '! Chạm ô sàn trong phòng để đặt ngay.');
        renderDecorTray();
      }
    });
    if (tray.querySelector('#hdCancelPlaceBtn')) {
      tray.querySelector('#hdCancelPlaceBtn').onclick = () => { placingType = null; renderDecorTray(); };
    }
    if (tray.querySelector('#hdDoneSelBtn')) {
      tray.querySelector('#hdDoneSelBtn').onclick = () => { selectedDecorUid = null; renderDecorTray(); };
    }
    if (tray.querySelector('#hdFlipBtn') && selItem) {
      tray.querySelector('#hdFlipBtn').onclick = () => {
        const nextFlip = !selItem.flip;
        if (canPlaceHomeDecor(selItem.type, selItem.gx, selItem.gy, nextFlip, selItem.uid)) {
          selItem.flip = nextFlip;
          nudgeActorsOutOfObstacles();
          if (b && b.sfx) b.sfx('tap');
          if (b && b.save) b.save();
        } else if (b && b.toast) {
          b.toast('Không đủ chỗ xoay ở vị trí này, hãy chuyển ra chỗ thoáng hơn.');
        }
      };
    }
    if (tray.querySelector('#hdStoreBtn') && selItem) {
      tray.querySelector('#hdStoreBtn').onclick = () => {
        hd.items = (hd.items || []).filter(x => x.uid !== selItem.uid);
        hd.inventory[selItem.type] = (hd.inventory[selItem.type] || 0) + 1;
        selectedDecorUid = null;
        if (b && b.sfx) b.sfx('tap');
        if (b && b.save) b.save();
        if (b && b.refreshTop) b.refreshTop();
        renderDecorTray();
      };
    }

    // Update cozy badge in top bar
    const cozyEl = mountEl && mountEl.querySelector('#isoHomeCozyBadge');
    if (cozyEl) cozyEl.textContent = 'Ấm cúng: ' + bonus.cozy;
  }

  function renderUI(container) {
    mountEl = container;
    const b = getBridge();
    const info = b ? b.getLocationMeta(sceneCfg.id) : { name: sceneCfg.name, districtName: '', clockText: '', periodLabel: '', fitMatched: false };
    const bonus = sceneCfg.id === 'home' ? getHomeDecorBonus() : null;

    const vendorButtons = npcs.filter(n => n.kind === 'vendor').map(n =>
      '<button type="button" class="ics-chip vendor" data-ics-vendor="' + n.id + '"><img src="' + n.portrait + V + '" alt="' + n.name + '">' + n.name + '</button>'
    ).join('');
    const npcButtons = npcs.filter(n => n.kind === 'city_npc').map(n =>
      '<button type="button" class="ics-chip npc" data-ics-npc="' + n.id + '"><img src="' + n.portrait + V + '" alt="' + n.name + '">' + n.name + '</button>'
    ).join('');

    const hsButtons = (sceneCfg.hotspots || []).map(hs =>
      '<button type="button" class="ics-chip act" data-ics-hs="' + hs.id + '">' + hs.label + '</button>'
    ).join('');

    container.innerHTML =
      '<div class="iso-city-wrap ' + (decorMode ? 'is-decor-mode' : '') + '">' +
        '<div class="iso-city-topbar">' +
          '<button type="button" class="soft ics-back-btn" id="icsBackMapBtn">← Quay lại Bản đồ</button>' +
          '<div class="ics-loc-meta"><b>' + sceneCfg.name + '</b><small>' + info.districtName + ' · ' + info.clockText + ' (' + info.periodLabel + ')</small></div>' +
          '<div class="ics-top-right">' +
            (sceneCfg.id === 'home'
              ? '<span class="ics-cozy-badge" id="isoHomeCozyBadge">Ấm cúng: ' + bonus.cozy + '</span><button type="button" class="' + (decorMode ? 'primary' : 'soft') + '" id="icsDecorToggleBtn">' + (decorMode ? 'Xong trang trí' : 'Trang trí nhà') + '</button>'
              : '<span class="ics-fit-pill ' + (info.fitMatched ? 'ok' : '') + '">' + (info.fitMatched ? 'Trang phục hợp cảnh' : 'Đang dạo tự do') + '</span>') +
          '</div>' +
        '</div>' +
        '<div class="iso-city-canvas-box">' +
          '<canvas id="isoCityCanvas"></canvas>' +
          '<div class="ics-zoom-ctrls" aria-label="Phóng to thu nhỏ">' +
            '<button type="button" id="icsZoomIn" title="Phóng to">+</button>' +
            '<button type="button" id="icsZoomOut" title="Thu nhỏ">−</button>' +
            '<button type="button" id="icsZoomReset" title="Căn giữa">↺</button>' +
          '</div>' +
          '<div class="ics-hint-pill">' + (decorMode ? 'Chạm ô sàn để đặt/dời đồ · Chụm 2 ngón để zoom' : 'Chạm sàn đi dạo · Chạm NPC trò chuyện · Chụm 2 ngón zoom') + '</div>' +
        '</div>' +
        '<div class="ics-quickbar">' +
          vendorButtons + hsButtons + npcButtons +
          (sceneCfg.id === 'home' && sceneCfg.hasCat ? '<button type="button" class="ics-chip cat" id="icsPetCatBtn">Vuốt ve Mèo Mỡ</button>' : '') +
        '</div>' +
        '<div class="iso-home-decor-tray" id="isoHomeDecorTray" hidden></div>' +
      '</div>';

    canvas = container.querySelector('#isoCityCanvas');
    ctx = canvas.getContext('2d');
    bindCanvasEvents();
    fitCamera();

    container.querySelector('#icsBackMapBtn').onclick = () => {
      if (b && b.sfx) b.sfx('tap');
      close();
    };
    const zin = container.querySelector('#icsZoomIn');
    const zout = container.querySelector('#icsZoomOut');
    const zrst = container.querySelector('#icsZoomReset');
    if (zin) zin.onclick = () => { cam.userZoom = Math.min(1.8, (cam.userZoom || 1) + 0.18); fitCamera(); };
    if (zout) zout.onclick = () => { cam.userZoom = Math.max(0.7, (cam.userZoom || 1) - 0.18); fitCamera(); };
    if (zrst) zrst.onclick = () => { cam.userZoom = 1; cam.userPanX = 0; cam.userPanY = 0; fitCamera(); };
    const decBtn = container.querySelector('#icsDecorToggleBtn');
    if (decBtn) {
      decBtn.onclick = () => {
        decorMode = !decorMode;
        placingType = null;
        selectedDecorUid = null;
        if (b && b.sfx) b.sfx('tap');
        decBtn.className = decorMode ? 'primary' : 'soft';
        decBtn.textContent = decorMode ? 'Xong trang trí' : 'Trang trí nhà';
        const wrap = container.querySelector('.iso-city-wrap');
        if (wrap) wrap.classList.toggle('is-decor-mode', decorMode);
        const hint = container.querySelector('.ics-hint-pill');
        if (hint) hint.textContent = decorMode ? 'Chạm ô sàn để đặt/dời đồ · Chụm 2 ngón để zoom' : 'Chạm sàn đi dạo · Chạm NPC trò chuyện · Chụm 2 ngón zoom';
        renderDecorTray();
        setTimeout(fitCamera, 40);
      };
    }
    container.querySelectorAll('[data-ics-vendor]').forEach(btn => btn.onclick = () => {
      const targetV = npcs.find(n => n.id === btn.dataset.icsVendor);
      if (!targetV) return;
      if (b && b.sfx) b.sfx('tap');
      walkPlayerTo(Math.floor(targetV.x), Math.floor(targetV.y), { type: 'vendor', actionId: targetV.act });
    });
    container.querySelectorAll('[data-ics-npc]').forEach(btn => btn.onclick = () => {
      const targetNpc = npcs.find(n => n.id === btn.dataset.icsNpc);
      if (!targetNpc) return;
      if (b && b.sfx) b.sfx('tap');
      walkPlayerTo(Math.floor(targetNpc.x), Math.floor(targetNpc.y), { type: 'city_npc', npcId: targetNpc.id });
    });
    container.querySelectorAll('[data-ics-hs]').forEach(btn => btn.onclick = () => {
      const hs = (sceneCfg.hotspots || []).find(h => h.id === btn.dataset.icsHs);
      if (!hs) return;
      if (b && b.sfx) b.sfx('tap');
      walkPlayerTo(Math.round(hs.gx), Math.round(hs.gy), { type: 'hotspot', actionId: hs.act });
    });
    const catBtn = container.querySelector('#icsPetCatBtn');
    if (catBtn && catActor) {
      catBtn.onclick = () => {
        if (b && b.sfx) b.sfx('tap');
        walkPlayerTo(Math.floor(catActor.x), Math.floor(catActor.y), { type: 'cat' });
      };
    }

    renderDecorTray();
  }

  function open(locId, opts = {}) {
    if (!locId || locId === 'boutique') return;
    if (rafId) cancelAnimationFrame(rafId);
    activeLocId = locId;
    decorMode = !!(locId === 'home' && opts.decorate);
    placingType = null;
    selectedDecorUid = null;
    floatingBubble = null;
    cam.userZoom = 1;
    cam.userPanX = 0;
    cam.userPanY = 0;
    sceneCfg = buildSceneConfig(locId);
    clampHomeDecorToRoom();
    spawnSceneActors();

    const panel = document.getElementById('lifePanel');
    if (panel) renderUI(panel);
    lastTs = 0;
    rafId = requestAnimationFrame(loop);
  }

  function close(silent = false) {
    if (rafId) cancelAnimationFrame(rafId);
    rafId = 0;
    activeLocId = null;
    decorMode = false;
    placingType = null;
    selectedDecorUid = null;
    floatingBubble = null;
    player.pendingAction = null;
    player.path = [];
    if (!silent) {
      const b = getBridge();
      if (b && b.onSceneClosed) b.onSceneClosed();
    }
  }

  function syncScheduledNpcsInPlace() {
    const b = getBridge();
    const grid = buildWalkGrid();
    const scheduled = (b && b.getNpcsAtLocation) ? b.getNpcsAtLocation(sceneCfg.id) : [];
    const schedMap = new Map(scheduled.map(n => [n.id, n]));
    const keptVendors = npcs.filter(n => n.kind === 'vendor');
    const keptAmbient = npcs.filter(n => n.kind === 'ambient');
    const keptCity = [];
    const seenIds = new Set();

    for (const n of npcs) {
      if (n.kind !== 'city_npc') continue;
      const fresh = schedMap.get(n.id);
      if (fresh) {
        n.talked = !!fresh.talked;
        keptCity.push(n);
        seenIds.add(n.id);
      }
    }
    const cityLines = CITY_NPC_SCENE_LINES[sceneCfg.id] || sceneCfg.ambientLines || ['Chào An Nhiên!'];
    const occupied = [{ x: player.x, y: player.y }, ...keptVendors, ...keptAmbient, ...keptCity];
    for (const n of scheduled) {
      if (seenIds.has(n.id)) continue;
      const cell = pickWalkableTile(grid, occupied);
      occupied.push(cell);
      keptCity.push({
        kind: 'city_npc',
        id: n.id,
        name: n.name,
        job: n.job,
        portrait: n.portrait,
        talked: !!n.talked,
        x: cell.x + 0.5,
        y: cell.y + 0.5,
        path: [],
        flip: Math.random() < 0.5,
        bob: Math.random() * Math.PI * 2,
        wait: 1.5 + Math.random() * 2.5,
        bubbleLines: cityLines,
        bubbleIdx: keptCity.length % cityLines.length,
        bubbleText: cityLines[keptCity.length % cityLines.length],
        bubbleShowing: false,
        bubbleTimer: 2.5 + Math.random() * 3.0
      });
    }
    npcs = [...keptVendors, ...keptCity, ...keptAmbient];

    // Sync Mèo Mỡ in home without teleporting if already present
    if (sceneCfg.id === 'home' && sceneCfg.hasCat && !catActor) {
      const cCell = pickWalkableTile(grid, occupied);
      catActor = { x: cCell.x + 0.5, y: cCell.y + 0.5, path: [], flip: false, bob: 0, wait: 2.5 };
    } else if (!(sceneCfg.id === 'home' && sceneCfg.hasCat)) {
      catActor = null;
    }
  }

  function refresh() {
    if (!activeLocId) return;
    const panel = document.getElementById('lifePanel');
    if (!panel) return;
    const prevCols = sceneCfg ? sceneCfg.cols : 0;
    const prevRows = sceneCfg ? sceneCfg.rows : 0;
    sceneCfg = buildSceneConfig(activeLocId);
    clampHomeDecorToRoom();
    const grid = buildWalkGrid();

    // If canvas is not mounted or room size changed (e.g. upgraded home), rebuild UI cleanly
    const existingCanvas = panel.querySelector('#isoCityCanvas');
    if (!existingCanvas || existingCanvas !== canvas || prevCols !== sceneCfg.cols || prevRows !== sceneCfg.rows) {
      const prevX = player.x, prevY = player.y;
      spawnSceneActors();
      const px = Math.floor(prevX), py = Math.floor(prevY);
      if (grid[py] && grid[py][px]) { player.x = prevX; player.y = prevY; }
      renderUI(panel);
      return;
    }

    // Smooth in-place update: preserve canvas, camera & NPC positions!
    syncScheduledNpcsInPlace();
    const b = getBridge();
    const info = b ? b.getLocationMeta(sceneCfg.id) : { name: sceneCfg.name, districtName: '', clockText: '', periodLabel: '', fitMatched: false };
    const metaEl = panel.querySelector('.ics-loc-meta');
    if (metaEl) metaEl.innerHTML = '<b>' + sceneCfg.name + '</b><small>' + info.districtName + ' · ' + info.clockText + ' (' + info.periodLabel + ')</small>';
    const fitEl = panel.querySelector('.ics-fit-pill');
    if (fitEl) {
      fitEl.className = 'ics-fit-pill ' + (info.fitMatched ? 'ok' : '');
      fitEl.textContent = info.fitMatched ? 'Trang phục hợp cảnh' : 'Đang dạo tự do';
    }
    const qb = panel.querySelector('.ics-quickbar');
    if (qb) {
      const vendorButtons = npcs.filter(n => n.kind === 'vendor').map(n =>
        '<button type="button" class="ics-chip vendor" data-ics-vendor="' + n.id + '"><img src="' + n.portrait + V + '" alt="' + n.name + '">' + n.name + '</button>'
      ).join('');
      const npcButtons = npcs.filter(n => n.kind === 'city_npc').map(n =>
        '<button type="button" class="ics-chip npc" data-ics-npc="' + n.id + '"><img src="' + n.portrait + V + '" alt="' + n.name + '">' + n.name + '</button>'
      ).join('');
      const hsButtons = (sceneCfg.hotspots || []).map(hs =>
        '<button type="button" class="ics-chip act" data-ics-hs="' + hs.id + '">' + hs.label + '</button>'
      ).join('');
      qb.innerHTML = vendorButtons + hsButtons + npcButtons + (sceneCfg.id === 'home' && sceneCfg.hasCat ? '<button type="button" class="ics-chip cat" id="icsPetCatBtn">Vuốt ve Mèo Mỡ</button>' : '');
      qb.querySelectorAll('[data-ics-vendor]').forEach(btn => btn.onclick = () => {
        const targetV = npcs.find(n => n.id === btn.dataset.icsVendor);
        if (!targetV) return;
        if (b && b.sfx) b.sfx('tap');
        walkPlayerTo(Math.floor(targetV.x), Math.floor(targetV.y), { type: 'vendor', actionId: targetV.act });
      });
      qb.querySelectorAll('[data-ics-npc]').forEach(btn => btn.onclick = () => {
        const targetNpc = npcs.find(n => n.id === btn.dataset.icsNpc);
        if (!targetNpc) return;
        if (b && b.sfx) b.sfx('tap');
        walkPlayerTo(Math.floor(targetNpc.x), Math.floor(targetNpc.y), { type: 'city_npc', npcId: targetNpc.id });
      });
      qb.querySelectorAll('[data-ics-hs]').forEach(btn => btn.onclick = () => {
        const hs = (sceneCfg.hotspots || []).find(h => h.id === btn.dataset.icsHs);
        if (!hs) return;
        if (b && b.sfx) b.sfx('tap');
        walkPlayerTo(Math.round(hs.gx), Math.round(hs.gy), { type: 'hotspot', actionId: hs.act });
      });
      const catBtn = qb.querySelector('#icsPetCatBtn');
      if (catBtn && catActor) {
        catBtn.onclick = () => {
          if (b && b.sfx) b.sfx('tap');
          walkPlayerTo(Math.floor(catActor.x), Math.floor(catActor.y), { type: 'cat' });
        };
      }
    }
    if (decorMode && sceneCfg.id === 'home') renderDecorTray();
  }

  window.IsoCityScene = {
    open,
    close,
    refresh,
    isOpen: () => !!activeLocId,
    getActiveLoc: () => activeLocId,
    getHomeDecorCatalog: () => HOME_DECOR_CATALOG,
    getHomeDecorBonus
  };
})();
