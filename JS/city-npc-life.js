/* ============================================================================
 * JS/city-npc-life.js  (v7.7.0)
 * Autonomous NPC daily schedules, purposeful seat/spot routines, BFS walking,
 * and non-overlapping contextual speech bubbles for all 7 City 2.5D venues.
 * ============================================================================ */
(function () {
  'use strict';

  // Verified unblocked activity & seat spots on each 12x12 venue grid
  const VENUE_SPOTS = {
    cafe: [
      { id: 'counter_host', x: 3.3, y: 3.2, role: 'host', pose: 'interact', prop: 'cup', expr: 'happy', facingLeft: false,
        lines: ['Chào mừng tới Quán Bảo Ngọc!', 'Hôm nay hạt rang mới thơm lắm.'] },
      { id: 'counter_order', x: 3.6, y: 2.6, role: 'guest', pose: 'interact', prop: 'cup', expr: 'happy', facingLeft: true,
        lines: ['Cho mình 1 ly cà phê sữa đá nhé!', 'Cho 1 Matcha kem mặn ít đường ạ.'] },
      { id: 'shelf_browse', x: 6.5, y: 1.8, role: 'any', pose: 'idle', prop: 'book', expr: 'think', facingLeft: false,
        lines: ['Tạp chí thời trang số mới hay quá.', 'Hạt rang đợt này thơm thật.'] },
      { id: 'table1_seat', x: 3.4, y: 6.8, role: 'guest', pose: 'interact', prop: 'cup', expr: 'happy', facingLeft: true,
        lines: ['Góc cửa sổ sáng nay yên tĩnh quá.', 'Ngồi nhâm nhi cà phê thật dễ chịu.'] },
      { id: 'table2_seat', x: 7.4, y: 5.8, role: 'guest', pose: 'interact', prop: 'cup', expr: 'happy', facingLeft: true,
        lines: ['Matcha kem mặn ở đây ngon thật.', 'Bàn trung tâm ngồi thoáng ghê.'] },
      { id: 'table3_seat', x: 7.5, y: 8.6, role: 'guest', pose: 'idle', prop: 'book', expr: 'idle', facingLeft: false,
        lines: ['Đọc chút sách rồi quay lại làm việc.', 'Trà hoa cúc mật ong rất thanh.'] },
      { id: 'host_serve1', x: 4.5, y: 6.6, role: 'host', pose: 'interact', prop: 'cup', expr: 'happy', facingLeft: false,
        lines: ['Cà phê mới pha xong, bạn dùng ngon miệng!', 'Cần thêm trà ấm cứ gọi mình nhé.'] },
      { id: 'host_serve2', x: 7.5, y: 7.3, role: 'host', pose: 'interact', prop: 'cup', expr: 'happy', facingLeft: true,
        lines: ['Bánh croissant vừa ra lò nóng hổi nè!'] }
    ],
    park: [
      { id: 'bench1_seat', x: 2.5, y: 5.8, role: 'any', pose: 'idle', prop: 'flower', expr: 'happy', facingLeft: false,
        lines: ['Gió ven hồ thổi mát rượi.', 'Ngồi ghế đá nghỉ chân chút thôi.'] },
      { id: 'bench2_seat', x: 8.4, y: 6.8, role: 'any', pose: 'idle', prop: 'book', expr: 'happy', facingLeft: true,
        lines: ['Dưới tán hoa ngồi đọc sách thật yên bình.', 'Không khí công viên trong lành quá.'] },
      { id: 'fountain_walk', x: 4.3, y: 6.5, role: 'any', pose: 'idle', prop: 'flower', expr: 'happy', facingLeft: false,
        lines: ['Đài phun nước buổi này đẹp thật.', 'Đi dạo quanh công viên thư giãn ghê.'] },
      { id: 'blossom_photo', x: 7.5, y: 2.6, role: 'any', pose: 'interact', prop: 'phone', expr: 'sparkle', facingLeft: false,
        lines: ['Chụp vài tấm dưới tán hoa anh đào nào!', 'Ánh nắng xuyên kẽ lá đẹp quá.'] },
      { id: 'kiosk_visit', x: 3.5, y: 2.6, role: 'any', pose: 'idle', prop: null, expr: 'think', facingLeft: true,
        lines: ['Ghé xin quẻ đầu ngày xem vận may sao.', 'Không biết hôm nay quẻ có đẹp không.'] },
      { id: 'south_stroll', x: 5.5, y: 9.5, role: 'any', pose: 'idle', prop: 'flower', expr: 'happy', facingLeft: false,
        lines: ['Tản bộ một vòng thấy khỏe khoắn hẳn.'] }
    ],
    restaurant: [
      { id: 'chef_kitchen', x: 3.4, y: 3.3, role: 'host', pose: 'interact', prop: 'drink', expr: 'happy', facingLeft: false,
        lines: ['Hôm nay bếp có món đặc biệt mới!', 'Chuẩn bị xong bữa tối thượng hạng rồi.'] },
      { id: 'chef_greet', x: 4.5, y: 5.6, role: 'host', pose: 'interact', prop: 'drink', expr: 'happy', facingLeft: false,
        lines: ['Quý khách dùng bữa có vừa miệng không ạ?', 'Để mình gợi ý rượu vang đi kèm nhé.'] },
      { id: 'wine_check', x: 6.5, y: 1.8, role: 'any', pose: 'idle', prop: 'drink', expr: 'think', facingLeft: false,
        lines: ['Rượu vang năm nay hương dịu thật.', 'Chọn chai vang trắng dùng với hải sản.'] },
      { id: 'piano_listen', x: 8.4, y: 2.6, role: 'guest', pose: 'idle', prop: 'drink', expr: 'happy', facingLeft: false,
        lines: ['Tiếng dương cầm nghe thật du dương.', 'Không gian nhà hàng ấm cúng quá.'] },
      { id: 'dtable1_seat', x: 3.5, y: 6.6, role: 'guest', pose: 'interact', prop: 'drink', expr: 'happy', facingLeft: true,
        lines: ['Bàn nến bên cửa sổ lãng mạn ghê.', 'Món áp chảo mềm và thơm quá.'] },
      { id: 'dtable2_seat', x: 7.4, y: 5.8, role: 'guest', pose: 'interact', prop: 'drink', expr: 'love', facingLeft: true,
        lines: ['Nâng ly chúc một buổi tối tuyệt vời!', 'Hương vị nhà hàng Minh Khôi đỉnh thật.'] },
      { id: 'dtable3_seat', x: 7.5, y: 8.6, role: 'guest', pose: 'interact', prop: 'drink', expr: 'happy', facingLeft: false,
        lines: ['Ngồi góc này trò chuyện thật thoải mái.'] }
    ],
    mall: [
      { id: 'boutique_browse', x: 2.6, y: 2.6, role: 'any', pose: 'idle', prop: 'bag', expr: 'think', facingLeft: false,
        lines: ['Mẫu thiết kế mùa mới sang quá!', 'Phom dáng áo khoác này rất chuẩn.'] },
      { id: 'blindbox_play', x: 7.5, y: 2.6, role: 'any', pose: 'interact', prop: 'bag', expr: 'sparkle', facingLeft: false,
        lines: ['Thử vận may mở hộp mù xem trúng mẫu hiếm không!', 'Hộp mù đợt này dễ thương quá.'] },
      { id: 'perfume_try', x: 3.5, y: 7.8, role: 'any', pose: 'interact', prop: 'bag', expr: 'happy', facingLeft: true,
        lines: ['Mùi nước hoa hoa nhài thanh lịch thật.', 'Trang sức ở quầy này sáng quá.'] },
      { id: 'lounge_rest1', x: 7.4, y: 7.6, role: 'any', pose: 'idle', prop: 'bag', expr: 'happy', facingLeft: false,
        lines: ['Đi mua sắm một vòng nghỉ chân chút thôi.', 'Sảnh điều hòa mát dễ chịu quá.'] },
      { id: 'lounge_rest2', x: 7.4, y: 8.8, role: 'any', pose: 'interact', prop: 'phone', expr: 'idle', facingLeft: false,
        lines: ['Xem lại danh sách đồ cần mua hôm nay.'] },
      { id: 'atrium_walk', x: 5.5, y: 5.2, role: 'any', pose: 'idle', prop: 'bag', expr: 'happy', facingLeft: false,
        lines: ['TTTM hôm nay đông vui ghê!'] }
    ],
    salon: [
      { id: 'stylist_work', x: 3.8, y: 2.6, role: 'host', pose: 'interact', prop: 'brush', expr: 'happy', facingLeft: true,
        lines: ['Để mình tạo kiểu nhẹ nhàng cho bạn nhé!', 'Tóc suôn mượt và vào nếp đẹp lắm.'] },
      { id: 'styling_guest', x: 2.5, y: 2.6, role: 'guest', pose: 'idle', prop: null, expr: 'happy', facingLeft: false,
        lines: ['Kiểu tóc mới trông tươi tắn hẳn!', 'Màu nhuộm lên rất tự nhiên.'] },
      { id: 'shampoo_relax', x: 7.5, y: 1.8, role: 'guest', pose: 'idle', prop: null, expr: 'happy', facingLeft: false,
        lines: ['Gội đầu dưỡng sinh thảo mộc thư giãn quá.', 'Nhẹ cả đầu, đỡ mỏi hẳn luôn.'] },
      { id: 'skincare_pick', x: 3.5, y: 7.6, role: 'any', pose: 'interact', prop: 'brush', expr: 'think', facingLeft: true,
        lines: ['Dòng dưỡng ẩm này rất hợp da nhạy cảm.', 'Thử tinh chất dưỡng da mới xem sao.'] },
      { id: 'lounge_cat1', x: 7.4, y: 7.6, role: 'guest', pose: 'idle', prop: 'book', expr: 'think', facingLeft: false,
        lines: ['Xem catalogue chọn kiểu tóc cho tuần này.', 'Tóc uốn sóng lơi đang rất thịnh hành.'] },
      { id: 'lounge_cat2', x: 7.4, y: 8.8, role: 'any', pose: 'interact', prop: 'phone', expr: 'happy', facingLeft: false,
        lines: ['Chụp lại kiểu tóc ưng ý để nhờ stylist làm.'] }
    ],
    resort: [
      { id: 'reception_check', x: 3.4, y: 2.2, role: 'any', pose: 'interact', prop: 'phone', expr: 'happy', facingLeft: true,
        lines: ['Phòng nghỉ dưỡng ven sông view đẹp quá!', 'Dịch vụ lễ tân ở đây chu đáo thật.'] },
      { id: 'pool_swim', x: 7.4, y: 2.2, role: 'any', pose: 'interact', prop: 'drink', expr: 'happy', facingLeft: false,
        lines: ['Nước hồ bơi vô cực mát lạnh thích thật!', 'Bơi một vòng thấy tan hết mệt mỏi.'] },
      { id: 'pool_sunbathe', x: 8.8, y: 2.8, role: 'any', pose: 'interact', prop: 'drink', expr: 'happy', facingLeft: true,
        lines: ['Tắm nắng ven sông uống mocktail thật chill.', 'Ánh nắng buổi này dịu nhẹ quá.'] },
      { id: 'gazebo_photo', x: 3.5, y: 7.8, role: 'any', pose: 'interact', prop: 'phone', expr: 'sparkle', facingLeft: true,
        lines: ['Góc vọng lâu ven sông chụp ảnh cực kỳ ăn ảnh!', 'Giữ dáng một tấm check-in kỷ niệm nào.'] },
      { id: 'cabana_drink', x: 7.4, y: 7.8, role: 'any', pose: 'interact', prop: 'drink', expr: 'happy', facingLeft: false,
        lines: ['Cho mình 1 ly mocktail dứa bạc hà mát lạnh!', 'Đồ uống nhiệt đới ở quầy này ngon quá.'] },
      { id: 'deck_stroll', x: 5.5, y: 5.2, role: 'any', pose: 'idle', prop: 'drink', expr: 'happy', facingLeft: false,
        lines: ['Gió sông thổi mát rượi, thật đáng đi nghỉ dưỡng.'] }
    ],
    nightmarket: [
      { id: 'fabric_haggle', x: 3.4, y: 2.3, role: 'any', pose: 'interact', prop: 'lantern', expr: 'think', facingLeft: true,
        lines: ['Vải lụa thổ cẩm mềm tay quá, bớt chút được không?', 'Hoa văn dệt tay sắc nét thật.'] },
      { id: 'craft_browse', x: 7.4, y: 2.3, role: 'any', pose: 'interact', prop: 'lantern', expr: 'happy', facingLeft: false,
        lines: ['Món đồ thủ công này làm tỉ mỉ ghê.', 'Mua một món làm quà tặng bạn bè thôi.'] },
      { id: 'food_order', x: 3.4, y: 7.8, role: 'any', pose: 'interact', prop: 'drink', expr: 'happy', facingLeft: true,
        lines: ['Mùi đồ ăn đường phố thơm phức!', 'Cho mình một phần ăn vặt nóng hổi nhé.'] },
      { id: 'lantern_stroll1', x: 7.4, y: 7.8, role: 'any', pose: 'idle', prop: 'lantern', expr: 'sparkle', facingLeft: false,
        lines: ['Cổng đèn lồng phố cổ lung linh quá!', 'Tối nay chợ đêm nhộn nhịp thật.'] },
      { id: 'lantern_stroll2', x: 5.4, y: 5.2, role: 'any', pose: 'idle', prop: 'lantern', expr: 'happy', facingLeft: false,
        lines: ['Cầm đèn hoa đăng dạo phố cổ thật thơ mộng.'] },
      { id: 'market_center', x: 5.6, y: 8.6, role: 'any', pose: 'idle', prop: 'lantern', expr: 'happy', facingLeft: true,
        lines: ['Không khí chợ đêm vui và ấm áp quá.'] }
    ]
  };

  // Daily schedule affinity by time period (morning <11, afternoon 11..16, evening >=17)
  // Hosts are always kept; visitors are prioritized according to time of day.
  const SCHEDULE_PRIORITY = {
    morning: {
      cafe: ['bao_ngoc', 'khanh_vy', 'gia_huy', 'hoang_nam'],
      park: ['thanh_phong', 'minh_anh', 'tu_linh', 'bao_ngoc'],
      restaurant: ['minh_khoi', 'hoang_nam', 'gia_huy'],
      mall: ['khanh_vy', 'minh_anh', 'tu_linh'],
      salon: ['tu_linh', 'minh_anh', 'khanh_vy'],
      resort: ['minh_anh', 'bao_ngoc', 'khanh_vy'],
      nightmarket: ['bao_ngoc', 'tu_linh', 'minh_anh']
    },
    afternoon: {
      cafe: ['bao_ngoc', 'gia_huy', 'tu_linh', 'minh_anh'],
      park: ['bao_ngoc', 'tu_linh', 'thanh_phong'],
      restaurant: ['minh_khoi', 'hoang_nam', 'khanh_vy', 'gia_huy'],
      mall: ['minh_anh', 'khanh_vy', 'tu_linh', 'gia_huy'],
      salon: ['minh_anh', 'khanh_vy', 'tu_linh', 'bao_ngoc'],
      resort: ['minh_anh', 'khanh_vy', 'bao_ngoc', 'thanh_phong'],
      nightmarket: ['tu_linh', 'minh_anh', 'khanh_vy']
    },
    evening: {
      cafe: ['bao_ngoc', 'gia_huy', 'thanh_phong'],
      park: ['thanh_phong', 'khanh_vy', 'tu_linh'],
      restaurant: ['minh_khoi', 'minh_anh', 'hoang_nam', 'khanh_vy'],
      mall: ['tu_linh', 'gia_huy', 'khanh_vy'],
      salon: ['khanh_vy', 'tu_linh', 'minh_anh'],
      resort: ['minh_anh', 'hoang_nam', 'bao_ngoc'],
      nightmarket: ['minh_anh', 'bao_ngoc', 'tu_linh', 'khanh_vy']
    }
  };

  function getPeriod(hour) {
    const h = Number.isFinite(hour) ? hour : 9;
    if (h < 11) return 'morning';
    if (h < 17) return 'afternoon';
    return 'evening';
  }

  function getPeriodLabel(hour) {
    const p = getPeriod(hour);
    return p === 'morning' ? 'Buổi sáng' : (p === 'afternoon' ? 'Buổi chiều' : 'Buổi tối');
  }

  const VENUE_NAMES = {
    cafe: 'Quán cà phê Bảo Ngọc',
    park: 'Công viên Thành phố',
    restaurant: 'Nhà hàng Minh Khôi',
    mall: 'TTTM Thời trang',
    salon: 'Salon & Spa',
    resort: 'Khu nghỉ dưỡng Ven sông',
    nightmarket: 'Chợ đêm Phố cổ'
  };

  const PAIR_CHATS = {
    cafe: [
      ['Cà phê sáng nay pha đậm vị ghê!', 'Đúng rồi, thêm bánh croissant nữa là chuẩn.'],
      ['Bạn thấy mẫu váy mới bên tiệm An Nhiên chưa?', 'Thấy rồi, phom dáng đẹp lắm luôn!']
    ],
    park: [
      ['Gió công viên hôm nay mát quá.', 'Đi bộ một vòng thấy tinh thần sảng khoái hẳn.'],
      ['Hoa anh đào nở rộ đẹp thật đấy!', 'Lát nữa chụp chung một tấm kỷ niệm nhé.']
    ],
    restaurant: [
      ['Món chính hôm nay nêm nếm rất vừa.', 'Bếp trưởng Minh Khôi lúc nào cũng chỉn chu.'],
      ['Không gian ánh nến ở đây ấm cúng quá.', 'Nghe thêm tiếng dương cầm nữa thật thư thái.']
    ],
    mall: [
      ['Màu be mùa này đang rất thịnh hành đó.', 'Mình cũng đang định tìm thêm phụ kiện phối cùng.'],
      ['Bạn có thử quầy hộp mù bên kia chưa?', 'Rồi, mở trúng mẫu phiên bản giới hạn luôn!']
    ],
    salon: [
      ['Kiểu tóc uốn nhẹ này hợp mặt bạn lắm!', 'Cảm ơn nhé, gội đầu xong thấy nhẹ đầu hẳn.'],
      ['Mỹ phẩm dưỡng ẩm đợt này mùi dễ chịu ghê.', 'Mình vừa xem catalogue xong cũng ưng lắm.']
    ],
    resort: [
      ['Nước hồ bơi vô cực nhìn ra sông đẹp quá!', 'Tắm nắng thêm chút rồi qua quầy cocktail nhé.'],
      ['Đi nghỉ dưỡng cuối tuần đúng là đáng tiền.', 'Gió sông thổi mát rượi, không muốn về luôn.']
    ],
    nightmarket: [
      ['Đèn lồng phố cổ tối nay sáng rực rỡ ghê!', 'Mùi đồ ăn đường phố thơm không cưỡng nổi.'],
      ['Sạp vải lụa kia hoa văn dệt tay đẹp lắm.', 'Thử mặc cả khéo chút là được giá hời ngay.']
    ]
  };

  const GREETINGS_BY_PERIOD = {
    morning: [
      'Chào buổi sáng An Nhiên!',
      'Sáng nay An Nhiên trông tươi tắn quá!',
      'Chúc An Nhiên hôm nay bán đắt hàng nhé!'
    ],
    afternoon: [
      'Chào An Nhiên, chiều nay cũng ghé đây à?',
      'Gặp An Nhiên ở đây vui quá!',
      'Chiều nay nghỉ tay chút cho đỡ mệt nhé An Nhiên.'
    ],
    evening: [
      'Chào buổi tối An Nhiên!',
      'Tối nay không khí dễ chịu quá An Nhiên nhỉ!',
      'Hôm nay tiệm An Nhiên đông khách chứ?'
    ]
  };

  function getNpcCurrentLocation(npcId, hour) {
    if (!npcId) return null;
    const period = getPeriod(hour);
    const map = SCHEDULE_PRIORITY[period] || SCHEDULE_PRIORITY.morning;
    let bestVenue = null;
    let bestRank = 99;
    for (const vid of Object.keys(map)) {
      const rank = map[vid].indexOf(npcId);
      if (rank !== -1 && rank < bestRank) {
        bestRank = rank;
        bestVenue = vid;
      }
    }
    if (!bestVenue) return null;
    const pShort = period === 'morning' ? 'Sáng' : (period === 'afternoon' ? 'Chiều' : 'Tối');
    return {
      venueId: bestVenue,
      venueName: VENUE_NAMES[bestVenue] || bestVenue,
      periodLabel: pShort,
      display: (VENUE_NAMES[bestVenue] || bestVenue) + ' (' + pShort + ')'
    };
  }

  function prioritizeBySchedule(venueId, npcList, hour, maxCount) {
    if (!Array.isArray(npcList) || !npcList.length) return [];
    const period = getPeriod(hour);
    const prefs = (SCHEDULE_PRIORITY[period] && SCHEDULE_PRIORITY[period][venueId]) || [];
    const ranked = npcList.slice().sort((a, b) => {
      const ia = prefs.indexOf(a.id);
      const ib = prefs.indexOf(b.id);
      const sa = ia === -1 ? 99 : ia;
      const sb = ib === -1 ? 99 : ib;
      return sa - sb;
    });
    return maxCount ? ranked.slice(0, maxCount) : ranked;
  }

  function getEntryId(e) {
    return (e && e.npc && e.npc.id) ? e.npc.id : (e && e.id ? e.id : 'npc');
  }
  function getEntryPos(e) {
    return (e && e.pos) ? e.pos : e;
  }
  function isHostEntry(venueId, e, idx) {
    const id = getEntryId(e);
    if (venueId === 'cafe') return Boolean(e.isOwner || id === 'bao_ngoc');
    if (venueId === 'restaurant') return id === 'minh_khoi';
    if (venueId === 'salon') return idx === 0;
    return false;
  }

  function createController(venueId, isBlocked, gridSize) {
    const spots = (VENUE_SPOTS[venueId] || []).filter(sp => !isBlocked(Math.floor(sp.x), Math.floor(sp.y)));
    const aiMap = new Map();
    const occupied = new Map(); // spotId -> npcId
    const GRID = gridSize || 12;

    function getAi(id) {
      let st = aiMap.get(id);
      if (!st) {
        st = {
          path: [],
          spot: null,
          pose: 'idle',
          prop: null,
          expr: null,
          facingLeft: false,
          waitTimer: 1.2 + Math.random() * 2.8,
          pauseUntil: 0,
          bubble: '',
          bubbleUntil: 0,
          lastBubbleAt: 0,
          lastGreetAt: 0,
          lastPairChatAt: 0,
          pendingBubble: '',
          pendingBubbleAt: 0
        };
        aiMap.set(id, st);
      }
      return st;
    }

    function releaseSpot(npcId, st) {
      if (st.spot && occupied.get(st.spot.id) === npcId) {
        occupied.delete(st.spot.id);
      }
    }

    function pickSpot(npcId, isHost, currentSpotId) {
      const pool = spots.filter(sp => {
        if (sp.id === currentSpotId) return false;
        const occ = occupied.get(sp.id);
        if (occ && occ !== npcId) return false;
        if (isHost) return sp.role === 'host' || sp.role === 'any';
        return sp.role !== 'host';
      });
      if (!pool.length) {
        const fallback = spots.filter(sp => !occupied.get(sp.id) || occupied.get(sp.id) === npcId);
        if (!fallback.length) return null;
        return fallback[Math.floor(Math.random() * fallback.length)];
      }
      return pool[Math.floor(Math.random() * pool.length)];
    }

    function countActiveBubbles(nowMs) {
      let c = 0;
      aiMap.forEach(st => { if (st.bubble && nowMs < st.bubbleUntil) c++; });
      return c;
    }

    function sync(entries) {
      if (!Array.isArray(entries)) return;
      const aliveIds = new Set(entries.map(getEntryId));
      // Release spots for NPCs no longer in scene
      for (const [spId, ownerId] of Array.from(occupied.entries())) {
        if (!aliveIds.has(ownerId)) occupied.delete(spId);
      }
      entries.forEach((e, idx) => {
        const id = getEntryId(e);
        const st = getAi(id);
        if (!st.spot && spots.length) {
          const isHost = isHostEntry(venueId, e, idx);
          const sp = pickSpot(id, isHost, null);
          if (sp) {
            st.spot = sp;
            occupied.set(sp.id, id);
            st.pose = sp.pose || 'idle';
            st.prop = sp.prop || null;
            st.expr = sp.expr || null;
            st.facingLeft = !!sp.facingLeft;
            st.waitTimer = 2.0 + idx * 1.4 + Math.random() * 2.5;
            const pos = getEntryPos(e);
            if (pos && isBlocked(Math.floor(pos.x), Math.floor(pos.y))) {
              pos.x = sp.x;
              pos.y = sp.y;
            }
          }
        }
      });
    }

    function step(entries, dt, nowMs, playerPos, hour) {
      if (!Array.isArray(entries) || !entries.length || !spots.length) return;
      const safeDt = Math.min(0.08, Math.max(0.001, dt || 0.016));
      const now = nowMs || performance.now();

      entries.forEach((e, idx) => {
        const id = getEntryId(e);
        const pos = getEntryPos(e);
        if (!pos) return;
        const st = getAi(id);
        const isHost = isHostEntry(venueId, e, idx);

        if (st.bubble && now >= st.bubbleUntil) {
          st.bubble = '';
        }
        if (st.pendingBubble && now >= st.pendingBubbleAt) {
          if (countActiveBubbles(now) < 2) {
            st.bubble = st.pendingBubble;
            st.bubbleUntil = now + 3200;
            st.lastBubbleAt = now;
          }
          st.pendingBubble = '';
          st.pendingBubbleAt = 0;
        }

        // Player proximity wave & greeting (natural 28s cooldown)
        if (playerPos && Number.isFinite(playerPos.x) && Number.isFinite(playerPos.y) && st.path.length === 0 && (now - st.lastGreetAt > 28000)) {
          const distP = Math.hypot(playerPos.x - pos.x, playerPos.y - pos.y);
          const npcRel = (e.npc && typeof e.npc.rel === 'number') ? e.npc.rel : (typeof e.rel === 'number' ? e.rel : 0);
          if (distP <= 2.35 && (isHost || npcRel >= 35 || st.lastGreetAt === 0)) {
            st.lastGreetAt = now;
            const dxP = playerPos.x - pos.x;
            const dyP = playerPos.y - pos.y;
            if (Math.abs(dxP - dyP) > 0.05) st.facingLeft = (dxP - dyP) < 0;
            st.expr = npcRel >= 50 ? 'love' : 'happy';
            if (window.HomeChibiRig && typeof window.HomeChibiRig.triggerBounce === 'function') {
              const rigPrefix = venueId === 'restaurant' ? 'rest' : (venueId === 'nightmarket' ? 'nm' : venueId);
              window.HomeChibiRig.triggerBounce(rigPrefix + '_npc_' + id, st.expr, 2.0);
              if (window.Sound && typeof window.Sound.play === 'function') window.Sound.play('greet');
            }
            if (countActiveBubbles(now) < 2) {
              const pKey = getPeriod(hour);
              const gList = GREETINGS_BY_PERIOD[pKey] || GREETINGS_BY_PERIOD.morning;
              st.bubble = gList[Math.floor(Math.random() * gList.length)];
              st.bubbleUntil = now + 3200;
              st.lastBubbleAt = now;
            }
          }
        }

        if (now < st.pauseUntil) {
          st.path = [];
          st.pose = 'idle';
          return;
        }

        if (st.path.length > 0) {
          const nxt = st.path[0];
          const dx = nxt.x - pos.x;
          const dy = nxt.y - pos.y;
          if (Math.abs(dx - dy) > 0.02) st.facingLeft = (dx - dy) < 0;
          const dist = Math.hypot(dx, dy);
          const spd = 1.65 * safeDt;
          st.pose = 'walk';
          if (dist <= spd) {
            pos.x = nxt.x;
            pos.y = nxt.y;
            st.path.shift();
            if (st.path.length === 0 && st.spot) {
              st.pose = st.spot.pose || 'idle';
              st.prop = st.spot.prop || null;
              st.expr = st.spot.expr || null;
              st.facingLeft = !!st.spot.facingLeft;
              st.waitTimer = 7.5 + Math.random() * 6.5;
              if (st.spot.lines && st.spot.lines.length && countActiveBubbles(now) < 2 && (now - st.lastBubbleAt > 11000)) {
                st.bubble = st.spot.lines[Math.floor(Math.random() * st.spot.lines.length)];
                st.bubbleUntil = now + 3400;
                st.lastBubbleAt = now;
              }
            }
          } else {
            pos.x += (dx / dist) * spd;
            pos.y += (dy / dist) * spd;
          }
        } else {
          st.waitTimer -= safeDt;
          if (st.waitTimer <= 0) {
            const curId = st.spot ? st.spot.id : null;
            const nextSpot = pickSpot(id, isHost, curId);
            if (nextSpot && window.LocationSafety && typeof window.LocationSafety.path === 'function') {
              const p = window.LocationSafety.path(pos.x, pos.y, nextSpot.x, nextSpot.y, isBlocked, GRID);
              if (p && p.length > 0) {
                releaseSpot(id, st);
                st.spot = nextSpot;
                occupied.set(nextSpot.id, id);
                st.path = p;
                st.pose = 'walk';
                st.expr = null;
                return;
              }
            }
            st.waitTimer = 5.0 + Math.random() * 4.0;
          }
        }
      });

      // Ambient NPC-to-NPC pair conversation when 2 idle NPCs are close by
      if (entries.length >= 2 && countActiveBubbles(now) === 0) {
        const chats = PAIR_CHATS[venueId] || PAIR_CHATS.cafe;
        for (let i = 0; i < entries.length; i++) {
          const e1 = entries[i], id1 = getEntryId(e1), p1 = getEntryPos(e1), s1 = getAi(id1);
          if (!p1 || s1.path.length > 0 || now < s1.pauseUntil || (now - s1.lastPairChatAt < 24000)) continue;
          for (let j = i + 1; j < entries.length; j++) {
            const e2 = entries[j], id2 = getEntryId(e2), p2 = getEntryPos(e2), s2 = getAi(id2);
            if (!p2 || s2.path.length > 0 || now < s2.pauseUntil || (now - s2.lastPairChatAt < 24000)) continue;
            if (Math.hypot(p1.x - p2.x, p1.y - p2.y) <= 3.6) {
              const pair = chats[Math.floor(Math.random() * chats.length)];
              const dx = p2.x - p1.x, dy = p2.y - p1.y;
              if (Math.abs(dx - dy) > 0.05) {
                s1.facingLeft = (dx - dy) < 0;
                s2.facingLeft = !s1.facingLeft;
              }
              s1.expr = 'happy'; s2.expr = 'happy';
              s1.lastPairChatAt = now; s2.lastPairChatAt = now;
              s1.bubble = pair[0]; s1.bubbleUntil = now + 3000; s1.lastBubbleAt = now;
              s2.pendingBubble = pair[1]; s2.pendingBubbleAt = now + 1650;
              return;
            }
          }
        }
      }
    }

    function getVisual(entry) {
      const id = getEntryId(entry);
      const st = getAi(id);
      return {
        state: st.pose || 'idle',
        prop: st.prop || null,
        expr: st.expr || null,
        facingLeft: !!st.facingLeft,
        moving: st.path.length > 0
      };
    }

    function pauseNpc(npcId, durationSec, faceTowardLeft) {
      const st = getAi(npcId);
      st.path = [];
      st.pose = 'idle';
      st.pauseUntil = performance.now() + (durationSec || 8) * 1000;
      if (typeof faceTowardLeft === 'boolean') st.facingLeft = faceTowardLeft;
    }

    function drawBubbles(ctx, entries, toScreenFn, zoom, nowMs) {
      if (!Array.isArray(entries)) return;
      const now = nowMs || performance.now();
      const z = zoom || 1;
      const placed = [];

      entries.forEach(e => {
        const id = getEntryId(e);
        const pos = getEntryPos(e);
        if (!pos) return;
        const st = aiMap.get(id);
        if (!st || !st.bubble || now >= st.bubbleUntil) return;

        const pt = toScreenFn(pos.x, pos.y);
        const rem = (st.bubbleUntil - now) / 1000;
        const alpha = rem < 0.25 ? Math.max(0, rem / 0.25) : 1;

        ctx.save();
        ctx.globalAlpha = alpha;
        const fontSize = Math.max(10.5, Math.round(11.5 * z));
        ctx.font = '700 ' + fontSize + 'px "Be Vietnam Pro", sans-serif';
        const padX = 10 * z;
        const bw = Math.min(220 * z, ctx.measureText(st.bubble).width + padX * 2);
        const bh = 25 * z;
        let bx = pt.x - bw * 0.5;
        let by = pt.y - 144 * z;

        // Avoid overlap with another active bubble
        for (const prev of placed) {
          if (Math.abs(bx - prev.x) < (bw + prev.w) * 0.50 && Math.abs(by - prev.y) < bh + 5) {
            by = prev.y - bh - 7 * z;
          }
        }
        placed.push({ x: bx, y: by, w: bw });

        ctx.shadowColor = 'rgba(18, 10, 6, 0.28)';
        ctx.shadowBlur = 7 * z;
        ctx.shadowOffsetY = 2 * z;
        ctx.fillStyle = 'rgba(255, 250, 238, 0.97)';
        ctx.strokeStyle = 'rgba(154, 108, 48, 0.92)';
        ctx.lineWidth = 1.4;
        ctx.beginPath();
        ctx.roundRect(bx, by, bw, bh, 11 * z);
        ctx.fill();
        ctx.shadowColor = 'transparent';
        ctx.stroke();

        // Tiny pointer tail
        ctx.beginPath();
        ctx.moveTo(pt.x - 4.5 * z, by + bh - 0.6);
        ctx.lineTo(pt.x + 4.5 * z, by + bh - 0.6);
        ctx.lineTo(pt.x, by + bh + 5.5 * z);
        ctx.closePath();
        ctx.fill();

        ctx.fillStyle = '#2a1a12';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(st.bubble, pt.x, by + bh * 0.52, bw - padX * 1.4);
        ctx.restore();
      });
    }

    return { sync, step, getVisual, pauseNpc, drawBubbles };
  }

  window.CityNpcLife = {
    VENUE_SPOTS,
    VENUE_NAMES,
    getPeriod,
    getPeriodLabel,
    getNpcCurrentLocation,
    prioritizeBySchedule,
    createController
  };
})();
