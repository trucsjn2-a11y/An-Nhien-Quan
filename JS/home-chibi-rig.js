/* ============================================================================
 *  JS/home-chibi-rig.js — An Nhiên Boutique (v6.3.7)
 *  100% Full-Body Cel-Shaded Chibi Articulated Rig + Live Outfit Color & Form Sync
 *  - Consistent warm-brown ink cel-shaded chibi art style matching chibi_owner
 *    and all shop/city chibi customers 1:1 (zero realistic photo cutouts!)
 *  - Automatic silhouette & color sync from window.HomeBridge.getState().outfit:
 *    long dress / kimono / ao dai / short dress / skirt / pants / shorts / bikini,
 *    plus open cardigan/blazer/trench outer layer, choker/necklace, shoes, and bag
 *  - 7-joint articulated animations: walk, run + heel dust, idle + blinking,
 *    sit, lie + Zzz, mirror + sparkles, talk, interact (100% file:// safe)
 * ============================================================================ */
(function () {
  'use strict';

  var HEAD_CROP_W = 216;
  var HEAD_CROP_H = 199;
  var HEAD_PIVOT_X = 116;
  var HEAD_PIVOT_Y = 194;

  // Exact eye & cheek coordinates on an_nhien_25d.webp / chibi_owner.webp (247x588)
  var EYE_L = { x: 104, y: 128, rx: 21, ry: 16 };
  var EYE_R = { x: 168, y: 125, rx: 16, ry: 16 };
  var CHEEK_L = { x: 90, y: 148 };
  var CHEEK_R = { x: 172, y: 145 };

  var INK = '#4a2f22';
  var SKIN = '#f8d4b1';
  var SKIN_SHADE = '#e6b790';

  // Exact item color palette table (matches JS/data.js items)
  var EXACT_COLORS = {
    // Tops
    tee: '#f4ead8', tee_mint: '#a7d9c4', pink: '#eab2bc', pink_sky: '#9bc7eb',
    linen: '#efe7db', linen_ivory: '#f7f2e7', polo: '#2b3d5c', polo_forest: '#2e5240',
    blouse: '#faf6ef', blouse_dots: '#dce9f5', stripe: '#e8edf2', stripe_marine: '#d9e6f2',
    knit: '#7d5a47', knit_charcoal: '#4b4d52', croptop: '#8a2334', crop_black: '#2a282c',
    vest: '#ede2cd', vest_navy: '#2c3d59', hoodie: '#3e4249', hoodie_cream: '#f3ebdc',
    offshoulder_cream: '#f2e8d8', offshoulder_berry: '#7d2038', sk_somi_theu: '#f7f1e6',
    // Outers
    denim: '#5d7ea6', denim_black: '#34363b', cardigan: '#e7dac4', cardigan_pink: '#f0c6ce',
    blazer: '#7c5c46', blazer_navy: '#293a54', bomber: '#5a664b', bomber_black: '#2b2c30',
    tweed: '#f3ede3', tweed_pink: '#ebc2cb', trench: '#d7be9c', trench_camel: '#b88b5a',
    sk_blazer_kem: '#eadcc7', sk_aokhoac_gam: '#c99c4a', furcoat_winter: '#f4efe8',
    // Bottoms
    jeans: '#5c7ea6', jeans_black: '#2e3036', widejeans_dark: '#384e70',
    trousers: '#d4b89c', trousers_black: '#2c2c32', cargo: '#9c9278', cargo_olive: '#5c694c',
    cargopants: '#7c7662', cargopants_black: '#323438',
    skirt: '#b89f87', skirt_plaidred: '#9a2f39', denimskirt: '#5d7ea6', denimskirt_black: '#313338',
    midiskirt: '#efe3cf', midiskirt_lilac: '#c7b5dc', plaidskirt: '#8c6950', plaidskirt_brown: '#876348',
    satinskirt_champagne: '#e8d4a8', satinskirt_sage: '#9db59c',
    // Dresses & Sets
    satin: '#6b2247', satin_champagne: '#e5d0a2', blackdress: '#28262b', blackdress_wine: '#751f33',
    floral: '#e9c8c5', floral_blue: '#a9cce3', denimdress: '#5b7ba1', denimdress_black: '#32343a',
    yellowdress: '#f0df9c', yellowdress_mint: '#a7d9c2', redress: '#a82232', redress_emerald: '#206b52',
    nat_kimono_sakura: '#f2c5cb', nat_chut_thai: '#c69a50', nat_hanbok_peach: '#f2c1b6',
    nat_nhat_binh: '#4da394', nat_sari_ruby: '#9e2135',
    viet_aodai_white: '#f8f5ee', viet_aodai_crimson: '#a31f2e', viet_aodai_jade: '#5ba898',
    wedding_ballgown: '#fbf8f4', wedding_mermaid: '#f5f2ec', wedding_satin_minimal: '#f7f3ea',
    wedding_aodai_red: '#b81d2a', wedding_aodai_white: '#f9f6f0',
    viet_baba_emerald: '#3d7d5e', viet_yem_lotus: '#e89ba8', viet_nguthan_indigo: '#344c6e',
    aodai_sen: '#f0b8c4', sk_aodai_sen: '#eeb4c2', sk_dam_nhung: '#28705e', sk_dam_xoe_kem: '#f4ebd9',
    offshoulder_rose: '#ebb4c0', princess_tulle: '#f5dbe2', overalls_denim: '#5c7da3',
    jumpsuit_ivory: '#f3ece0', boho_tiered: '#e6cfba', trench_set_camel: '#c29666',
    qipao_jade: '#358272', velvet_gown_emerald: '#1e634c',
    fest_tet: '#a81e2c', fest_noel: '#9e1c2b', fest_halloween: '#362642',
    fest_trungthu: '#e8a258', fest_valentine: '#c4334c', fest_summerfest: '#7cc4de',
    fest_newyear_gala: '#2c3252', fest_dirndl: '#9c3648', fest_spring_garden: '#cce3c0',
    swim_bikini_wine: '#7a1f32', swim_bikini_black: '#26262a', swim_bikini_butter: '#f2e3a4', swim_bikini_sky: '#8ecbf0',
    swim_onepiece_coral: '#e87868', swim_onepiece_navy: '#273a59', swim_sarong_ivory: '#f4ecd8',
    swim_sarong_rose: '#ebb8c4', swim_dress_mint: '#9fd6c2', swim_dress_black: '#28282c',
    sleep_pajama_long_ivory: '#f4ece0', sleep_pajama_long_sky: '#b5d6ed',
    sleep_pajama_short_rose: '#f0c0cb', sleep_pajama_short_navy: '#2d3f5e',
    sleep_robe_cream: '#f5eee2', sleep_robe_wine: '#7a2034',
    sport_tennis_white: '#f6f4ef', sport_tennis_navy: '#2a3d5e',
    sport_yoga_sage: '#8ea88e', sport_yoga_mauve: '#b58492',
    sport_track_cream: '#efe5d2', sport_track_black: '#2b2c30',
    office_suit_beige: '#d8c3a8', office_suit_charcoal: '#45484f',
    office_tweed_ivory: '#f3ece0', office_tweed_blush: '#ecc0ca',
    office_dress_navy: '#2a3b58', office_dress_mocha: '#7c5d49',
    set_spring_sakura: '#f2c4ce', set_spring_mint: '#a7d9c4', set_spring_butter: '#f2e2a2',
    set_summer_beach: '#f5efe2', set_summer_sky: '#8fc5e8', set_summer_coral: '#eb8371',
    set_autumn_camel: '#bf9264', set_autumn_plaid: '#8f694e', set_autumn_olive: '#627051',
    set_winter_velvet: '#961f30', set_winter_knit: '#efe4d0', set_winter_navy: '#2a3a56',
    // Shoes
    sneakers: '#f5f2ec', sneakers_black: '#2c2d32', loafers: '#2b282c', loafers_brown: '#8a593b',
    boots: '#7c5036', boots_black: '#26262a', heels: '#8f2436', heels_black: '#28262b',
    maryjane_ivory: '#f2e8d8', maryjane_mocha: '#7d5a46',
    // Bags
    tote: '#efe5d3', tote_black: '#2c2d32', crossbody: '#2a282d', crossbody_cream: '#efe8dc',
    strawbag: '#d8b982', strawbag_cream: '#e8d7b4', minibag: '#e8a8b8', minibag_black: '#2a282e',
    // Neck
    choker_velvet: '#222024', choker_ruby: '#871b2e', pearl: '#f8f4ec', pearl_gold: '#ebd7a7',
    pendant_moon: '#e8c468', pendant_star: '#d6dce6', scarf_silk: '#efe2c8', scarf_rose: '#d99aa6'
  };

  function shadeHex(hex, factor) {
    var m = /^#?([0-9a-f]{6})$/i.exec(hex || '');
    if (!m) return '#c8b098';
    var n = parseInt(m[1], 16);
    var r = Math.max(0, Math.min(255, Math.round(((n >> 16) & 255) * factor)));
    var g = Math.max(0, Math.min(255, Math.round(((n >> 8) & 255) * factor)));
    var b = Math.max(0, Math.min(255, Math.round((n & 255) * factor)));
    return '#' + ((1 << 24) + (r << 16) + (g << 8) + b).toString(16).slice(1);
  }

  function colorForId(id, fallback) {
    if (!id) return fallback;
    var k = String(id).toLowerCase();
    if (EXACT_COLORS[k]) return EXACT_COLORS[k];
    if (/black|charcoal|dark|jet/.test(k)) return '#2d2d33';
    if (/white|ivory|cream|milk|snow/.test(k)) return '#f4ece0';
    if (/wine|ruby|crimson|red|berry|tet|noel/.test(k)) return '#8a2034';
    if (/pink|rose|sakura|blush|peach|lotus/.test(k)) return '#ebb5c2';
    if (/sky|blue|cyan|denim|indigo/.test(k)) return '#7aa8d6';
    if (/navy/.test(k)) return '#2c3d5c';
    if (/mint|sage|jade|emerald|olive|forest/.test(k)) return '#6ca68d';
    if (/butter|yellow|gold|champagne|thai/.test(k)) return '#e8d08e';
    if (/coral|orange/.test(k)) return '#e68470';
    if (/lilac|purple|satin/.test(k)) return '#7a3b64';
    if (/camel|mocha|brown|beige|khaki|plaid/.test(k)) return '#b89270';
    return fallback;
  }

  function resolveOutfitVisual(outfit) {
    var o = outfit || {};
    var dress = o.dress ? String(o.dress) : '';
    var top = o.top ? String(o.top) : '';
    var bottom = o.bottom ? String(o.bottom) : '';
    var outer = o.outer ? String(o.outer) : '';
    var shoes = o.shoes ? String(o.shoes) : '';
    var bag = o.bag ? String(o.bag) : '';
    var neck = (o.accessory || o.neck) ? String(o.accessory || o.neck) : '';
    var hairId = o.hair ? String(o.hair) : '';

    var mode = 'pants'; // 'long_dress' | 'short_dress' | 'skirt' | 'pants' | 'shorts' | 'bikini' | 'onepiece'
    var topCol = '#f5e8d6';
    var botCol = '#d5b79c';
    var accentCol = null;
    var sleeveLen = 'long'; // 'long' | 'short' | 'none'

    if (dress) {
      topCol = colorForId(dress, '#e8c4c8');
      botCol = topCol;
      if (/swim_bikini/i.test(dress)) {
        mode = 'bikini';
        sleeveLen = 'none';
      } else if (/swim_onepiece/i.test(dress)) {
        mode = 'onepiece';
        sleeveLen = 'none';
      } else if (/swim_dress|swim_sarong|sport_tennis|yellowdress|blackdress|denimdress|office_dress|fest_dirndl|sk_dam_xoe/i.test(dress)) {
        mode = 'short_dress';
        sleeveLen = /swim|blackdress|denimdress/i.test(dress) ? 'short' : 'short';
      } else if (/sport_yoga|sport_track|sleep_pajama_long|office_suit|overalls|jumpsuit|viet_baba|set_autumn_camel|set_autumn_olive|set_winter_knit|set_winter_navy|set_spring_mint/i.test(dress)) {
        mode = 'pants';
        sleeveLen = /yoga/i.test(dress) ? 'none' : 'long';
      } else if (/sleep_pajama_short|set_summer_beach|set_summer_sky|fest_summerfest/i.test(dress)) {
        mode = 'shorts';
        sleeveLen = 'short';
      } else {
        mode = 'long_dress';
        sleeveLen = /satin|offshoulder|princess|velvet_gown|fest_newyear|nat_chut_thai/i.test(dress) ? 'none' : 'long';
      }

      // Special iconic accents
      if (/kimono/i.test(dress)) accentCol = '#a6382b';
      else if (/chut_thai/i.test(dress)) accentCol = '#ebd6aa';
      else if (/aodai_crimson|fest_tet/i.test(dress)) accentCol = '#e6c268';
      else if (/sari/i.test(dress)) accentCol = '#e8c46a';
      else if (/hanbok/i.test(dress)) accentCol = '#f7ede2';
      else if (/satin/i.test(dress)) accentCol = shadeHex(topCol, 1.18);
    } else {
      topCol = colorForId(top, '#f5e8d6');
      botCol = colorForId(bottom, '#d5b79c');
      sleeveLen = /tee|pink|polo|croptop|crop_black|vest|offshoulder|stripe/i.test(top) ? 'short' : 'long';
      if (/midiskirt|satinskirt/i.test(bottom)) {
        mode = 'long_dress'; // midi/long skirt silhouette with distinct top color!
      } else if (/skirt/i.test(bottom)) {
        mode = 'skirt';
      } else if (/cargo($|_olive)/i.test(bottom)) {
        mode = 'shorts';
      } else {
        mode = 'pants';
      }
    }

    var hasBuiltInOuter = !!(dress && window.Fitting && window.Fitting.builtInOuterDresses && window.Fitting.builtInOuterDresses.has(dress));
    var outerCol = (outer && !hasBuiltInOuter) ? colorForId(outer, '#e4d5be') : null;
    if (outerCol) sleeveLen = 'long';

    var shoeCol = shoes ? colorForId(shoes, '#efe1ce') : '#efe1ce';
    var shoeType = /boot/i.test(shoes) ? 'boot' : (/sneaker/i.test(shoes) ? 'sneaker' : 'flat');

    var bagCol = bag ? colorForId(bag, '#e8dfd0') : null;
    var bagType = /crossbody/i.test(bag) ? 'crossbody' : (/tote|straw/i.test(bag) ? 'tote' : 'mini');

    var neckCol = neck ? colorForId(neck, '#242024') : null;
    var neckType = /choker/i.test(neck) ? 'choker' : (/scarf/i.test(neck) ? 'scarf' : 'necklace');

    return {
      mode: mode,
      top: topCol,
      topShade: shadeHex(topCol, 0.87),
      bottom: botCol,
      bottomShade: shadeHex(botCol, 0.86),
      accent: accentCol,
      sleeveLen: sleeveLen,
      outer: outerCol,
      outerShade: outerCol ? shadeHex(outerCol, 0.87) : null,
      shoe: shoeCol,
      shoeSole: shadeHex(shoeCol, 0.55),
      shoeType: shoeType,
      bag: bagCol,
      bagShade: bagCol ? shadeHex(bagCol, 0.84) : null,
      bagType: bagType,
      neck: neckCol,
      neckType: neckType,
      specialMode: (dress && /aodai|qipao|fest_tet|nat_nhat_binh/i.test(dress)) ? 'aodai'
        : (dress && /princess|sk_dam_xoe|velvet_gown|sk_dam_nhung|fest_newyear/i.test(dress)) ? 'princess'
        : (dress && /kimono|hanbok|sleep_robe/i.test(dress)) ? 'kimono'
        : null,
      hairId: hairId,
      hairColor: (function (hid) {
        var HCOL = {
          longwave: '#6d4430', ponytail: '#2e2522', twintails: '#8d6242', ashbob: '#828188',
          longwave_honey: '#b27a44', ponytail_chestnut: '#754630', twintails_peach: '#b87664',
          longwave_burgundy: '#7a2538', ashbob_milktea: '#a38972', ponytail_jet: '#252124',
          twintails_mist: '#6a7986', hair_hime: '#2e2320', hair_wolf: '#6e4532',
          hair_bun_high: '#654434', hair_twinbuns: '#593b2c', hair_halfup: '#9c663b',
          hair_pixie: '#4d352a', hair_sidebraid: '#b07a45', hair_curls_short: '#8e5135',
          hair_lowbun: '#4a3228', hair_straight_long: '#5e3d2d'
        };
        return hid ? (HCOL[hid] || '#6b4430') : null;
      })(hairId),
      hairBack: (function (hid) {
        if (!hid) return null;
        if (/longwave|hair_hime|hair_straight_long|hair_halfup|hair_wolf/i.test(hid)) return 'hair_long_back';
        if (/ponytail|hair_sidebraid/i.test(hid)) return 'hair_ponytail_back';
        if (/twintails/i.test(hid)) return 'hair_twintails_back';
        return null;
      })(hairId),
      hairTop: (hairId && /bun/i.test(hairId)) ? 'hair_bun_top' : null,
      isSeparateTopBottom: !dress
    };
  }

  // =========================================================================
  // v6.1.0 Hand-Painted Modular Chibi Parts Engine (100% file:// safe)
  // Uses offscreen Canvas2D multiply + destination-in (zero getImageData!)
  // =========================================================================
  var PART_NAMES = [
    'torso_base', 'arm_upper', 'arm_lower', 'hand_open',
    'leg_thigh', 'leg_shin', 'sleeve_upper', 'sleeve_lower',
    'pant_thigh', 'pant_shin', 'shoe_flat', 'shoe_sneaker', 'shoe_boot',
    'top_blouse', 'outer_cardigan', 'skirt_short', 'skirt_long',
    'pants_pelvis', 'shorts_pelvis', 'bag_crossbody', 'bag_tote',
    'hair_long_back', 'hair_ponytail_back', 'hair_twintails_back', 'hair_bun_top',
    'head_face', 'head_hair_front',
    'aodai_tunic', 'princess_gown', 'bikini_top', 'bikini_bottom', 'kimono_wrap'
  ];
  var partImgs = {};
  var partLoadedCount = 0;
  var partsInitiated = false;
  var tintCache = new Map();

  function initChibiParts() {
    if (partsInitiated) return;
    partsInitiated = true;
    var ver = (typeof window !== 'undefined' && window.APP_VERSION) ? window.APP_VERSION : '6.1.0';
    for (var i = 0; i < PART_NAMES.length; i++) {
      (function (name) {
        var img = new Image();
        img.decoding = 'async';
        img.onload = function () {
          partImgs[name] = img;
          partLoadedCount++;
        };
        img.src = 'Assets/Home/ChibiParts/' + name + '.webp?v=' + ver;
      })(PART_NAMES[i]);
    }
  }
  initChibiParts();

  function getPartImg(name) {
    var im = partImgs[name];
    return (im && im.complete && im.naturalWidth > 0) ? im : null;
  }

  function getTintedPart(name, hexColor) {
    var base = getPartImg(name);
    if (!base) return null;
    if (!hexColor) return base;
    var key = name + '|' + hexColor;
    if (tintCache.has(key)) return tintCache.get(key);
    try {
      var c = document.createElement('canvas');
      c.width = base.naturalWidth;
      c.height = base.naturalHeight;
      var g = c.getContext('2d');
      g.drawImage(base, 0, 0);
      g.globalCompositeOperation = 'multiply';
      g.fillStyle = hexColor;
      g.fillRect(0, 0, c.width, c.height);
      g.globalCompositeOperation = 'screen';
      g.globalAlpha = 0.08;
      g.fillStyle = hexColor;
      g.fillRect(0, 0, c.width, c.height);
      g.globalAlpha = 1;
      g.globalCompositeOperation = 'destination-in';
      g.drawImage(base, 0, 0);
      g.globalCompositeOperation = 'source-over';
      if (tintCache.size > 260) tintCache.clear();
      tintCache.set(key, c);
      return c;
    } catch (_) {
      return base;
    }
  }

  function partsReady() {
    return partLoadedCount >= 14 && !!getPartImg('torso_base') && !!getPartImg('top_blouse');
  }

  // =========================================================================
  // v6.3.0 Multi-Actor NPC Head Crop Specs & Outfit Presets (All 21 NPCs)
  // =========================================================================
  var NPC_HEAD_SPECS = {
    cust1:           { cropW: 223, cropH: 198, pivotX: 110, pivotY: 194, flipX: true },
    npc_minh_anh:    { cropW: 223, cropH: 198, pivotX: 110, pivotY: 194, flipX: true },
    cust2:           { cropW: 252, cropH: 200, pivotX: 132, pivotY: 196, flipX: true },
    npc_khanh_vy:    { cropW: 252, cropH: 200, pivotX: 132, pivotY: 196, flipX: true },
    cust3:           { cropW: 251, cropH: 198, pivotX: 148, pivotY: 194 },
    npc_bao_ngoc:    { cropW: 251, cropH: 198, pivotX: 148, pivotY: 194 },
    cust4:           { cropW: 255, cropH: 200, pivotX: 116, pivotY: 196 },
    npc_thanh_phong:  { cropW: 235, cropH: 174, pivotX: 118, pivotY: 171 },
    male_thanh_phong: { cropW: 235, cropH: 174, pivotX: 118, pivotY: 171 },
    cust5:            { cropW: 188, cropH: 200, pivotX: 94,  pivotY: 196, flipX: true },
    npc_hoang_nam:    { cropW: 238, cropH: 180, pivotX: 119, pivotY: 177 },
    male_hoang_nam:   { cropW: 238, cropH: 180, pivotX: 119, pivotY: 177 },
    npc_gia_huy:      { cropW: 237, cropH: 174, pivotX: 118, pivotY: 171 },
    male_gia_huy:     { cropW: 237, cropH: 174, pivotX: 118, pivotY: 171 },
    npc_minh_khoi:    { cropW: 239, cropH: 173, pivotX: 119, pivotY: 170 },
    male_minh_khoi:   { cropW: 239, cropH: 173, pivotX: 119, pivotY: 170 },
    cust6:           { cropW: 265, cropH: 200, pivotX: 136, pivotY: 196, flipX: true },
    npc_tu_linh:     { cropW: 265, cropH: 200, pivotX: 136, pivotY: 196, flipX: true },
    cust7:           { cropW: 259, cropH: 200, pivotX: 128, pivotY: 196 },
    cust8:           { cropW: 265, cropH: 200, pivotX: 126, pivotY: 196, flipX: true },
    cust9:           { cropW: 215, cropH: 194, pivotX: 104, pivotY: 190, flipX: true },
    cust10:          { cropW: 245, cropH: 200, pivotX: 126, pivotY: 196, flipX: true },
    staff:           { cropW: 328, cropH: 200, pivotX: 166, pivotY: 196 },
    vendor_blindbox: { cropW: 238, cropH: 198, pivotX: 104, pivotY: 194 },
    vendor_fortune:  { cropW: 231, cropH: 198, pivotX: 112, pivotY: 194 },
    vendor_lottery:  { cropW: 215, cropH: 192, pivotX: 108, pivotY: 188 },
    vendor_thrift:   { cropW: 225, cropH: 192, pivotX: 152, pivotY: 188 }
  };

  var NPC_PROFILES = {
    cust1:           { mode: 'long_dress',  top: '#f0bca9', bottom: '#e8b09c', sleeveLen: 'short', shoe: '#f2e4d4', shoeType: 'flat', hairBack: 'hair_long_back', hairColor: '#3d2c24' },
    cust2:           { mode: 'long_dress',  top: '#f5ede0', bottom: '#423932', outer: '#cca173', sleeveLen: 'long', shoe: '#4a3830', shoeType: 'flat', bag: '#3a302c', bagType: 'tote' },
    cust3:           { mode: 'pants',       top: '#f7f1e4', bottom: '#efe4cf', outer: '#b7c79c', sleeveLen: 'long', shoe: '#f0e6d6', shoeType: 'sneaker' },
    cust4:           { mode: 'pants',       top: '#e8edf2', bottom: '#485c71', outer: '#6f8ea8', sleeveLen: 'long', shoe: '#f4f0e8', shoeType: 'sneaker', bag: '#b57a52', bagType: 'crossbody' },
    cust5:           { mode: 'pants',       top: '#f2e4cf', bottom: '#7f7e5b', sleeveLen: 'long', shoe: '#52463a', shoeType: 'flat' },
    cust6:           { mode: 'short_dress', top: '#f7df9c', bottom: '#f5dc96', sleeveLen: 'short', shoe: '#f4e8d4', shoeType: 'flat' },
    cust7:           { mode: 'skirt',       top: '#f5ede0', bottom: '#4c3a38', outer: '#e8dcc8', sleeveLen: 'long', shoe: '#3d302e', shoeType: 'flat' },
    cust8:           { mode: 'long_dress',  top: '#d6bed8', bottom: '#d0b5d4', sleeveLen: 'short', shoe: '#efe4ea', shoeType: 'flat', hairBack: 'hair_long_back', hairColor: '#7c4d3b' },
    cust9:           { mode: 'pants',       top: '#384056', bottom: '#3a3c48', sleeveLen: 'long', shoe: '#2d2d34', shoeType: 'flat', hairBack: 'hair_long_back', hairColor: '#46362e' },
    cust10:          { mode: 'skirt',       top: '#e59a92', bottom: '#6f8da8', sleeveLen: 'short', shoe: '#f4eee4', shoeType: 'sneaker', bag: '#f0d8d4', bagType: 'crossbody', hairBack: 'hair_long_back', hairColor: '#8c6246' },
    staff:           { mode: 'skirt',       top: '#4a423b', bottom: '#393532', sleeveLen: 'long', shoe: '#2d2928', shoeType: 'flat', neck: '#f6f0e4', neckType: 'necklace' },
    vendor_blindbox: { mode: 'short_dress', top: '#f5ece0', bottom: '#d6c0d8', sleeveLen: 'long', shoe: '#ebd8dc', shoeType: 'flat' },
    vendor_fortune:  { mode: 'long_dress',  specialMode: 'aodai', top: '#963432', bottom: '#7d282a', sleeveLen: 'long', shoe: '#382a26', shoeType: 'flat' },
    vendor_lottery:  { mode: 'pants',       top: '#c4cca8', bottom: '#76523d', sleeveLen: 'long', shoe: '#523b2e', shoeType: 'flat', bag: '#8c6848', bagType: 'crossbody' },
    vendor_thrift:    { mode: 'skirt',       top: '#efe6d6', bottom: '#b88c60', outer: '#6e8ba6', sleeveLen: 'short', shoe: '#6e4c36', shoeType: 'boot' },
    male_thanh_phong: { mode: 'pants',       top: '#f5f2eb', bottom: '#43443c', outer: '#6d7752', sleeveLen: 'long', shoe: '#f2f0ec', shoeType: 'sneaker', bag: '#3d332d', bagType: 'crossbody' },
    male_hoang_nam:   { mode: 'pants',       top: '#f5f4f0', bottom: '#323a4a', outer: '#323a4a', sleeveLen: 'long', shoe: '#593b28', shoeType: 'flat' },
    male_gia_huy:     { mode: 'pants',       top: '#e8dcc7', bottom: '#b5a28c', outer: '#b89468', sleeveLen: 'long', shoe: '#6e4930', shoeType: 'flat' },
    male_minh_khoi:   { mode: 'pants',       top: '#f2eadb', bottom: '#473c33', sleeveLen: 'long', shoe: '#593e2e', shoeType: 'flat' }
  };
  NPC_PROFILES.npc_minh_anh    = NPC_PROFILES.cust1;
  NPC_PROFILES.npc_khanh_vy    = NPC_PROFILES.cust2;
  NPC_PROFILES.npc_bao_ngoc    = NPC_PROFILES.cust3;
  NPC_PROFILES.npc_thanh_phong = NPC_PROFILES.male_thanh_phong;
  NPC_PROFILES.npc_hoang_nam   = NPC_PROFILES.male_hoang_nam;
  NPC_PROFILES.npc_tu_linh     = NPC_PROFILES.cust6;
  NPC_PROFILES.npc_gia_huy     = NPC_PROFILES.male_gia_huy;
  NPC_PROFILES.npc_minh_khoi   = NPC_PROFILES.male_minh_khoi;

  function normalizeNpcKey(raw) {
    if (!raw) return '';
    var s = String(raw).split('?')[0].split('/').pop().replace(/\.(webp|png|jpg|jpeg)$/i, '').toLowerCase();
    if (s.indexOf('chibi_') === 0) s = s.slice(6);
    return s;
  }

  function resolveNpcVisual(npcKey) {
    var aliasKey = NPC_HEAD_ALIAS[npcKey] || npcKey;
    var p = NPC_PROFILES[npcKey] || NPC_PROFILES[aliasKey] || NPC_PROFILES.cust1;
    var topCol = p.top || '#f5e8d6';
    var botCol = p.bottom || '#d5b79c';
    var outerCol = p.outer || null;
    var shoeCol = p.shoe || '#efe1ce';
    var bagCol = p.bag || null;
    var neckCol = p.neck || null;
    return {
      mode: p.mode || 'pants',
      top: topCol,
      topShade: shadeHex(topCol, 0.87),
      bottom: botCol,
      bottomShade: shadeHex(botCol, 0.86),
      accent: null,
      sleeveLen: p.sleeveLen || 'long',
      outer: outerCol,
      outerShade: outerCol ? shadeHex(outerCol, 0.87) : null,
      shoe: shoeCol,
      shoeSole: shadeHex(shoeCol, 0.55),
      shoeType: p.shoeType || 'flat',
      bag: bagCol,
      bagShade: bagCol ? shadeHex(bagCol, 0.84) : null,
      bagType: p.bagType || 'crossbody',
      neck: neckCol,
      neckType: p.neckType || 'necklace',
      specialMode: p.specialMode || null,
      hairId: '',
      hairColor: p.hairColor || null,
      hairBack: p.hairBack || null,
      hairTop: null,
      isSeparateTopBottom: true
    };
  }

  // v6.3.4 Isolated Crisp NPC Head Assets (Assets/Home/ChibiHeads/*.webp)
  var NPC_HEAD_ALIAS = {
    npc_minh_anh: 'cust1', minh_anh: 'cust1',
    npc_khanh_vy: 'cust2', khanh_vy: 'cust2',
    npc_bao_ngoc: 'cust3', bao_ngoc: 'cust3',
    npc_thanh_phong: 'male_thanh_phong', thanh_phong: 'male_thanh_phong',
    npc_hoang_nam: 'male_hoang_nam', hoang_nam: 'male_hoang_nam',
    npc_tu_linh: 'cust6', tu_linh: 'cust6',
    npc_gia_huy: 'male_gia_huy', gia_huy: 'male_gia_huy',
    npc_minh_khoi: 'male_minh_khoi', minh_khoi: 'male_minh_khoi',
    thao_my: 'cust4', mai_chi: 'cust5', ngoc_han: 'cust7', linh_chi: 'cust8'
  };
  var NPC_ISOLATED_HEADS = {
    cust1:           { w: 221, h: 240, pivotX: 111, pivotY: 192, natH: 583 },
    cust2:           { w: 222, h: 223, pivotX: 117, pivotY: 196, natH: 590 },
    cust3:           { w: 244, h: 232, pivotX: 148, pivotY: 203, natH: 588 },
    cust4:           { w: 226, h: 203, pivotX: 116, pivotY: 196, natH: 588 },
    cust5:           { w: 188, h: 199, pivotX: 94,  pivotY: 197, natH: 588 },
    cust6:           { w: 212, h: 206, pivotX: 103, pivotY: 200, natH: 588 },
    cust7:           { w: 223, h: 222, pivotX: 113, pivotY: 196, natH: 588 },
    cust8:           { w: 242, h: 242, pivotX: 116, pivotY: 195, natH: 588 },
    cust9:           { w: 206, h: 234, pivotX: 102, pivotY: 195, natH: 588 },
    cust10:          { w: 231, h: 234, pivotX: 117, pivotY: 196, natH: 588 },
    staff:           { w: 200, h: 206, pivotX: 113, pivotY: 204, natH: 596 },
    vendor_blindbox: { w: 194, h: 191, pivotX: 104, pivotY: 187, natH: 590 },
    vendor_fortune:  { w: 189, h: 207, pivotX: 112, pivotY: 201, natH: 590 },
    vendor_lottery:  { w: 200, h: 210, pivotX: 108, pivotY: 195, natH: 590 },
    vendor_thrift:    { w: 218, h: 208, pivotX: 152, pivotY: 190, natH: 590 },
    male_thanh_phong: { w: 179, h: 174, pivotX: 89,  pivotY: 171, natH: 512 },
    male_hoang_nam:   { w: 174, h: 180, pivotX: 85,  pivotY: 177, natH: 512 },
    male_gia_huy:     { w: 175, h: 174, pivotX: 89,  pivotY: 171, natH: 512 },
    male_minh_khoi:   { w: 177, h: 173, pivotX: 90,  pivotY: 170, natH: 512 }
  };
  var npcHeadImgs = {};
  function getIsolatedNpcHead(npcKey) {
    var base = NPC_HEAD_ALIAS[npcKey] || npcKey;
    var info = NPC_ISOLATED_HEADS[base];
    if (!info) return null;
    var im = npcHeadImgs[base];
    if (!im) {
      im = new Image();
      im.decoding = 'async';
      var ver = (typeof window !== 'undefined' && window.APP_VERSION) ? window.APP_VERSION : '6.3.4';
      im.src = 'Assets/Home/ChibiHeads/' + base + '.webp?v=' + ver;
      npcHeadImgs[base] = im;
    }
    if (im.complete && im.naturalWidth > 0) {
      return {
        canvas: im,
        cropW: info.w,
        cropH: info.h,
        pivotX: info.pivotX,
        pivotY: info.pivotY,
        natH: info.natH
      };
    }
    return null;
  }

  // Multi-sprite cached cropped chibi heads (keyed by img src + npcKey)
  var headCacheMap = new Map();

  function getCroppedHead(img, npcKey) {
    if (npcKey) {
      var isoHead = getIsolatedNpcHead(npcKey);
      if (isoHead) return isoHead;
    }
    if (!img || !img.complete || !img.naturalWidth) return null;
    var src = img.currentSrc || img.src || 'loaded';
    var cacheKey = (npcKey || 'owner') + '|' + src;
    if (headCacheMap.has(cacheKey)) return headCacheMap.get(cacheKey);
    try {
      var spec = npcKey ? NPC_HEAD_SPECS[npcKey] : null;
      var nw = img.naturalWidth;
      var nh = img.naturalHeight;
      var cw = spec ? Math.min(nw, spec.cropW) : (npcKey ? nw : Math.min(nw, HEAD_CROP_W));
      var ch = spec ? Math.min(nh, spec.cropH) : (npcKey ? Math.min(nh, Math.round(nh * 0.34)) : Math.min(nh, HEAD_CROP_H));
      var px = spec ? spec.pivotX : (npcKey ? nw * 0.5 : HEAD_PIVOT_X);
      var py = spec ? spec.pivotY : (npcKey ? ch - 4 : HEAD_PIVOT_Y);

      var c = document.createElement('canvas');
      c.width = cw;
      c.height = ch;
      var g = c.getContext('2d');
      if (spec && spec.flipX) {
        g.save();
        g.translate(cw, 0);
        g.scale(-1, 1);
        g.drawImage(img, 0, 0, cw, ch, 0, 0, cw, ch);
        g.restore();
        px = cw - px;
      } else {
        g.drawImage(img, 0, 0, cw, ch, 0, 0, cw, ch);
      }
      if (npcKey) {
        g.save();
        g.globalCompositeOperation = 'destination-out';
        var fadeH = 10;
        var fg = g.createLinearGradient(0, ch - fadeH, 0, ch);
        fg.addColorStop(0, 'rgba(0,0,0,0)');
        fg.addColorStop(1, 'rgba(0,0,0,1)');
        g.fillStyle = fg;
        g.fillRect(0, ch - fadeH, cw, fadeH);
        g.restore();
      }

      var entry = {
        canvas: c,
        cropW: cw,
        cropH: ch,
        pivotX: px,
        pivotY: py,
        natH: nh
      };
      if (headCacheMap.size > 48) headCacheMap.clear();
      headCacheMap.set(cacheKey, entry);
      return entry;
    } catch (e) {
      return null;
    }
  }

  // Per-actor animation state map so multiple NPCs walk, breathe & blink independently
  var rigAnims = {};

  function hashActorSeed(str) {
    var s = String(str || 'owner');
    var h = 2166136261;
    for (var i = 0; i < s.length; i++) {
      h ^= s.charCodeAt(i);
      h = Math.imul(h, 16777619);
    }
    return ((h >>> 0) % 1000) / 1000;
  }

  function getRigAnim(actorId) {
    var key = actorId ? String(actorId) : 'owner';
    if (rigAnims[key]) return rigAnims[key];
    var keys = Object.keys(rigAnims);
    if (keys.length > 72) {
      keys.sort(function (a, b) { return (rigAnims[a].lastMs || 0) - (rigAnims[b].lastMs || 0); });
      for (var ri = 0; ri < 20; ri++) {
        if (keys[ri] !== 'owner') delete rigAnims[keys[ri]];
      }
    }
    var seed = key === 'owner' ? 0 : hashActorSeed(key);
    rigAnims[key] = {
      lastMs: 0,
      walkPhase: seed * Math.PI * 2,
      phaseOffset: seed * 12.0,
      blinkTimer: 1.6 + seed * 2.8,
      blinkProgress: 0,
      blinking: false,
      doubleBlinkPending: false,
      turnScaleX: 1,
      prevMoving: false,
      bounceT: 0,
      idleTimer: 0,
      idleAction: 'none',
      idleActionT: 0,
      inertiaSway: 0,
      exprOverride: null,
      exprTimer: 0,
      joints: {
        hipY: 0,
        torsoRot: 0,
        headRot: 0,
        headY: 0,
        lHip: 0, lKnee: 0,
        rHip: 0, rKnee: 0,
        lSh: -0.22, lElb: 0.08,
        rSh: 0.12, rElb: -0.16,
        bodyLie: 0,
        blush: 0,
        skirtSway: 0,
        hairSway: 0
      },
      dust: []
    };
    return rigAnims[key];
  }

  function lerp(a, b, t) {
    return a + (b - a) * t;
  }

  function resolveActivityPose(item, action, isGuest) {
    if (isGuest) return { state: 'talk', prop: null };
    var aid = (action && action.id) ? String(action.id).toLowerCase() : '';
    var iid = (item && item.itemId) ? String(item.itemId).toLowerCase() : '';

    if (aid.indexOf('read') >= 0) return { state: 'sit', prop: 'book' };
    if (aid.indexOf('nap') >= 0 || aid.indexOf('sleep') >= 0 || iid.indexOf('bed') >= 0) {
      return { state: 'lie', prop: null };
    }
    if (aid.indexOf('sofa') >= 0 || aid.indexOf('watch') >= 0 || aid.indexOf('relax') >= 0 ||
        iid.indexOf('sofa') >= 0 || iid.indexOf('chair') >= 0 || iid.indexOf('dining') >= 0 || iid.indexOf('desk') >= 0) {
      return { state: 'sit', prop: aid.indexOf('watch') >= 0 ? 'phone' : (aid.indexOf('relax') >= 0 ? 'cup' : null) };
    }
    if (aid.indexOf('skincare') >= 0 || aid.indexOf('beauty') >= 0 || iid.indexOf('vanity') >= 0) {
      return { state: 'mirror', prop: 'brush' };
    }
    if (aid.indexOf('wardrobe') >= 0 || aid.indexOf('freshen') >= 0 || aid.indexOf('curate') >= 0 ||
        iid.indexOf('wardrobe') >= 0 || iid.indexOf('mirror') >= 0) {
      return { state: 'mirror', prop: null };
    }
    if (aid.indexOf('coffee') >= 0 || aid.indexOf('tea') >= 0) {
      return { state: 'interact', prop: 'cup' };
    }
    if (aid.indexOf('live') >= 0 || aid.indexOf('phone') >= 0 || aid.indexOf('post') >= 0) {
      return { state: 'phone', prop: 'phone' };
    }
    return { state: 'interact', prop: null };
  }

  function updateBlink(anim, dtSec, forceClosed) {
    if (forceClosed) {
      anim.blinkProgress = lerp(anim.blinkProgress, 1, Math.min(1, dtSec * 12));
      return;
    }
    if (anim.blinking) {
      anim.blinkProgress += dtSec * 11.5;
      if (anim.blinkProgress >= 2) {
        anim.blinkProgress = 0;
        anim.blinking = false;
        if (anim.doubleBlinkPending) {
          anim.doubleBlinkPending = false;
          anim.blinkTimer = 0.14;
        } else {
          anim.blinkTimer = 2.4 + Math.random() * 2.8;
        }
      }
    } else {
      anim.blinkProgress = lerp(anim.blinkProgress, 0, Math.min(1, dtSec * 14));
      anim.blinkTimer -= dtSec;
      if (anim.blinkTimer <= 0) {
        anim.blinking = true;
        anim.blinkProgress = 0;
        anim.doubleBlinkPending = Math.random() < 0.22;
      }
    }
  }

  function getClosedFactor(anim) {
    var p = anim.blinkProgress;
    if (p <= 0) return 0;
    if (p <= 1) return Math.sin(p * Math.PI * 0.5);
    if (p <= 2) return Math.sin((2 - p) * Math.PI * 0.5);
    return 0;
  }

  function stepRig(anim, dtSec, state, nowMs) {
    var t = nowMs * 0.001 + (anim.phaseOffset || 0);
    var activeState = state || 'idle';
    var isMovingNow = (activeState === 'walk' || activeState === 'run');
    if (isMovingNow !== anim.prevMoving) {
      anim.prevMoving = isMovingNow;
      anim.bounceT = Math.max(anim.bounceT || 0, 0.24);
      anim.inertiaSway = isMovingNow ? -0.14 : 0.16;
    }
    if (anim.bounceT > 0) anim.bounceT = Math.max(0, anim.bounceT - dtSec);
    if (anim.exprTimer > 0) {
      anim.exprTimer = Math.max(0, anim.exprTimer - dtSec);
      if (anim.exprTimer === 0) anim.exprOverride = null;
    }
    anim.inertiaSway = lerp(anim.inertiaSway || 0, 0, Math.min(1, dtSec * 6.5));

    if (activeState === 'idle') {
      anim.idleTimer = (anim.idleTimer || 0) + dtSec;
      if (anim.idleActionT > 0) {
        anim.idleActionT = Math.max(0, anim.idleActionT - dtSec);
        if (anim.idleActionT === 0) anim.idleAction = 'none';
      } else if (anim.idleTimer > 4.6 + (anim.phaseOffset % 3.2)) {
        anim.idleTimer = 0;
        var roll = Math.floor((t * 1.7 + (anim.phaseOffset || 0)) % 3);
        anim.idleAction = roll === 0 ? 'look' : (roll === 1 ? 'wave_hi' : 'stretch');
        anim.idleActionT = 1.65;
      }
    } else {
      anim.idleTimer = 0;
      anim.idleAction = 'none';
      anim.idleActionT = 0;
    }

    if (activeState === 'walk') {
      anim.walkPhase += dtSec * 10.2;
    } else if (activeState === 'run') {
      anim.walkPhase += dtSec * 14.8;
      if (Math.random() < dtSec * 11) {
        anim.dust.push({
          ox: -6 - Math.random() * 6,
          oy: -2 - Math.random() * 3,
          vx: -14 - Math.random() * 12,
          vy: -6 - Math.random() * 6,
          r: 2.2 + Math.random() * 2.2,
          age: 0,
          ttl: 0.42
        });
      }
    }

    if (anim.dust.length > 0) {
      for (var di = 0; di < anim.dust.length; di++) {
        var dp = anim.dust[di];
        dp.age += dtSec;
        dp.ox += dp.vx * dtSec;
        dp.oy += dp.vy * dtSec;
      }
      anim.dust = anim.dust.filter(function (d) { return d.age < d.ttl; });
    }

    updateBlink(anim, dtSec, activeState === 'lie');

    var tgt = {
      hipY: 0, torsoRot: 0, headRot: 0, headY: 0,
      lHip: 0, lKnee: 0, rHip: 0, rKnee: 0,
      lSh: -0.22, lElb: 0.08, rSh: 0.12, rElb: -0.16,
      bodyLie: 0, blush: 0, skirtSway: 0, hairSway: 0
    };

    var p = anim.walkPhase;
    if (activeState === 'walk') {
      var s = Math.sin(p);
      var c = Math.cos(p);
      tgt.hipY = -Math.abs(s) * 2.4;
      tgt.torsoRot = 0.04 + Math.sin(p * 2) * 0.016;
      tgt.headRot = -0.025 + c * 0.028;
      tgt.headY = -Math.abs(s) * 0.65;
      tgt.lHip = s * 0.26;
      tgt.lKnee = Math.max(0, -c) * 0.22;
      tgt.rHip = -s * 0.26;
      tgt.rKnee = Math.max(0, c) * 0.22;
      tgt.lSh = -s * 0.26;
      tgt.lElb = -0.08 - Math.max(0, -s) * 0.12;
      tgt.rSh = s * 0.26;
      tgt.rElb = -0.08 - Math.max(0, s) * 0.12;
      tgt.skirtSway = s * 0.06;
    } else if (activeState === 'run') {
      var sr = Math.sin(p);
      var cr = Math.cos(p);
      tgt.hipY = -Math.abs(sr) * 4.2 - 0.8;
      tgt.torsoRot = 0.12 + Math.sin(p * 2) * 0.028;
      tgt.headRot = -0.06 + cr * 0.032;
      tgt.headY = -Math.abs(sr) * 1.0;
      tgt.lHip = sr * 0.44;
      tgt.lKnee = Math.max(0, -cr) * 0.48 + 0.08;
      tgt.rHip = -sr * 0.44;
      tgt.rKnee = Math.max(0, cr) * 0.48 + 0.08;
      tgt.lSh = -sr * 0.48;
      tgt.lElb = -0.46 - Math.max(0, -sr) * 0.22;
      tgt.rSh = sr * 0.48;
      tgt.rElb = -0.46 - Math.max(0, sr) * 0.22;
      tgt.skirtSway = sr * 0.10;
    } else if (activeState === 'sit') {
      var sb = Math.sin(t * 2.2);
      tgt.hipY = 10.5 + sb * 0.4;
      tgt.torsoRot = -0.04 + sb * 0.015;
      tgt.headRot = Math.sin(t * 1.1) * 0.045;
      tgt.lHip = -1.24;
      tgt.lKnee = 1.20 + Math.sin(t * 2.4) * 0.08;
      tgt.rHip = -1.16;
      tgt.rKnee = 1.12 - Math.sin(t * 2.4) * 0.08;
      tgt.lSh = -0.34;
      tgt.lElb = -0.52;
      tgt.rSh = -0.40;
      tgt.rElb = -0.58;
      tgt.skirtSway = -0.20;
    } else if (activeState === 'lie') {
      var sl = Math.sin(t * 1.4);
      tgt.bodyLie = 1;
      tgt.hipY = 14;
      tgt.torsoRot = sl * 0.02;
      tgt.headRot = -0.14 + sl * 0.025;
      tgt.lHip = -0.10;
      tgt.lKnee = 0.18;
      tgt.rHip = 0.06;
      tgt.rKnee = 0.12;
      tgt.lSh = -0.22;
      tgt.lElb = -0.42;
      tgt.rSh = 0.16;
      tgt.rElb = -0.34;
    } else if (activeState === 'phone') {
      var sp = Math.sin(t * 2.3);
      tgt.hipY = sp * 0.5;
      tgt.torsoRot = 0.03;
      tgt.headRot = 0.15 + Math.sin(t * 1.5) * 0.03;
      tgt.headY = 0.7;
      tgt.lSh = -0.22;
      tgt.lElb = -0.45;
      tgt.rSh = -0.68 + Math.sin(t * 4.5) * 0.03;
      tgt.rElb = -0.85;
      tgt.lHip = -0.04;
      tgt.rHip = 0.04;
    } else if (activeState === 'mirror') {
      var sm = Math.sin(t * 2.1);
      tgt.hipY = sm * 0.8;
      tgt.torsoRot = sm * 0.06;
      tgt.headRot = -sm * 0.08;
      tgt.lSh = 0.34;
      tgt.lElb = -0.78;
      tgt.rSh = -0.78 + Math.sin(t * 3.2) * 0.08;
      tgt.rElb = -0.88;
      tgt.lHip = -0.07;
      tgt.rHip = 0.09;
      tgt.rKnee = 0.10;
      tgt.blush = 0.7;
      tgt.skirtSway = sm * 0.06;
    } else if (activeState === 'talk') {
      var st = Math.sin(t * 3.2);
      tgt.hipY = Math.sin(t * 2.4) * 0.55;
      tgt.torsoRot = Math.sin(t * 1.8) * 0.025;
      tgt.headRot = Math.sin(t * 2.8) * 0.065;
      tgt.lSh = -0.20 + st * 0.07;
      tgt.lElb = -0.14 - Math.abs(st) * 0.08;
      tgt.rSh = 0.10 - st * 0.08;
      tgt.rElb = -0.18 - Math.abs(st) * 0.09;
      tgt.blush = 0.45;
    } else if (activeState === 'interact') {
      var si = Math.sin(t * 5.2);
      tgt.hipY = Math.abs(si) * -0.9;
      tgt.torsoRot = 0.08 + si * 0.025;
      tgt.headRot = 0.06 + Math.sin(t * 2.6) * 0.04;
      tgt.lSh = -0.64 + si * 0.18;
      tgt.lElb = -0.58 - si * 0.15;
      tgt.rSh = -0.70 - si * 0.20;
      tgt.rElb = -0.60 + si * 0.15;
    } else {
      var bi = Math.sin(t * 2.4);
      tgt.hipY = bi * 0.65;
      tgt.torsoRot = Math.sin(t * 1.05) * 0.022;
      tgt.headRot = Math.sin(t * 0.85) * 0.055;
      tgt.headY = bi * 0.35;
      tgt.lSh = -0.24 + Math.sin(t * 1.8) * 0.03;
      tgt.lElb = 0.10;
      tgt.rSh = 0.14 - Math.sin(t * 1.8) * 0.03;
      tgt.rElb = -0.14;
      tgt.lHip = -0.03;
      tgt.rHip = 0.03;
    }

    if (activeState === 'idle' && anim.idleAction && anim.idleAction !== 'none' && anim.idleActionT > 0) {
      var ip = Math.sin((anim.idleActionT / 1.65) * Math.PI);
      if (anim.idleAction === 'look') {
        tgt.headRot += Math.sin(t * 2.2) * 0.11 * ip;
        tgt.torsoRot += Math.sin(t * 2.2) * 0.025 * ip;
      } else if (anim.idleAction === 'wave_hi') {
        tgt.rSh = lerp(tgt.rSh, -1.05 + Math.sin(t * 10.5) * 0.16, ip);
        tgt.rElb = lerp(tgt.rElb, -0.45, ip);
        tgt.headRot += 0.06 * ip;
      } else if (anim.idleAction === 'stretch') {
        tgt.hipY -= 1.4 * ip;
        tgt.lSh -= 0.18 * ip;
        tgt.rSh += 0.18 * ip;
        tgt.headY -= 0.6 * ip;
      }
    }
    tgt.skirtSway += (anim.inertiaSway || 0);
    var walkSway = (activeState === 'walk' || activeState === 'run') ? (Math.sin(p - 0.65) * (activeState === 'run' ? 0.14 : 0.08)) : (Math.sin(t * 1.45) * 0.025);
    tgt.hairSway = walkSway + (anim.inertiaSway || 0) * 1.35;

    var smooth = 1 - Math.exp(-13.5 * dtSec);
    var j = anim.joints;
    for (var k in tgt) {
      if (Object.prototype.hasOwnProperty.call(tgt, k)) {
        j[k] = lerp(j[k], tgt[k], smooth);
      }
    }

    return activeState;
  }

  var SOFT_INK = 'rgba(84, 54, 40, 0.82)';

  function makeVertGrad(ctx, y1, y2, cTop, cBot) {
    var g = ctx.createLinearGradient(0, y1, 0, y2);
    g.addColorStop(0, cTop);
    g.addColorStop(1, cBot);
    return g;
  }

  function makeHorizGrad(ctx, x1, x2, cL, cMid, cR) {
    var g = ctx.createLinearGradient(x1, 0, x2, 0);
    g.addColorStop(0, cL);
    g.addColorStop(0.45, cMid);
    g.addColorStop(1, cR);
    return g;
  }

  function drawCapsule(ctx, x1, y1, x2, y2, r1, r2, fill, stroke, lineW) {
    var dx = x2 - x1;
    var dy = y2 - y1;
    var ang = Math.atan2(dy, dx);
    var nx = -Math.sin(ang);
    var ny = Math.cos(ang);

    ctx.beginPath();
    ctx.moveTo(x1 + nx * r1, y1 + ny * r1);
    ctx.lineTo(x2 + nx * r2, y2 + ny * r2);
    ctx.arc(x2, y2, r2, ang + Math.PI * 0.5, ang - Math.PI * 0.5, true);
    ctx.lineTo(x1 - nx * r1, y1 - ny * r1);
    ctx.arc(x1, y1, r1, ang - Math.PI * 0.5, ang + Math.PI * 0.5, true);
    ctx.closePath();
    ctx.fillStyle = fill;
    ctx.fill();
    if (stroke && lineW > 0) {
      ctx.strokeStyle = stroke;
      ctx.lineWidth = lineW;
      ctx.lineJoin = 'round';
      ctx.lineCap = 'round';
      ctx.stroke();
    }
  }

  function drawPropInHand(ctx, prop, lineW, nowMs) {
    if (!prop) return;
    ctx.save();
    if (prop === 'phone') {
      ctx.translate(2.0, -1.0);
      ctx.rotate(-0.28);
      ctx.fillStyle = '#3d3036';
      ctx.strokeStyle = SOFT_INK;
      ctx.lineWidth = lineW;
      ctx.beginPath();
      ctx.roundRect(-2.1, -4.0, 4.2, 7.2, 1.1);
      ctx.fill();
      ctx.stroke();
      var pulse = 0.80 + Math.sin(nowMs * 0.008) * 0.14;
      ctx.fillStyle = 'rgba(210, 238, 255, ' + pulse.toFixed(2) + ')';
      ctx.fillRect(-1.4, -3.0, 2.8, 5.2);
    } else if (prop === 'book') {
      ctx.translate(3.6, -0.4);
      ctx.rotate(-0.18);
      ctx.fillStyle = '#bd755e';
      ctx.strokeStyle = SOFT_INK;
      ctx.lineWidth = lineW;
      ctx.beginPath();
      ctx.roundRect(-4.4, -3.2, 8.8, 6.4, 1.1);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#fcf6e8';
      ctx.fillRect(-3.4, -2.3, 6.8, 4.6);
    } else if (prop === 'cup') {
      ctx.translate(2.4, 0.2);
      ctx.fillStyle = '#fff8ee';
      ctx.strokeStyle = SOFT_INK;
      ctx.lineWidth = lineW;
      ctx.beginPath();
      ctx.roundRect(-2.5, -2.6, 5.0, 5.0, 1.3);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#8b5736';
      ctx.fillRect(-1.8, -1.8, 3.6, 1.2);
    } else if (prop === 'brush') {
      ctx.translate(2.0, -1.8);
      ctx.rotate(-0.50);
      ctx.fillStyle = '#dc9d86';
      ctx.strokeStyle = SOFT_INK;
      ctx.lineWidth = lineW;
      ctx.beginPath();
      ctx.roundRect(-0.85, -4.8, 1.7, 6.6, 0.8);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#f5ccc0';
      ctx.beginPath();
      ctx.ellipse(0, -5.5, 2.0, 1.5, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
    } else if (prop === 'bag') {
      ctx.translate(1.8, 3.8);
      ctx.strokeStyle = '#c89b54';
      ctx.lineWidth = lineW * 1.1;
      ctx.beginPath();
      ctx.arc(0, -3.2, 2.1, Math.PI, 0);
      ctx.stroke();
      ctx.fillStyle = '#f8ead4';
      ctx.strokeStyle = SOFT_INK;
      ctx.lineWidth = lineW;
      ctx.beginPath();
      ctx.roundRect(-3.6, -2.8, 7.2, 7.6, 1.0);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#d4a259';
      ctx.fillRect(-3.2, -0.4, 6.4, 1.4);
    } else if (prop === 'lantern') {
      ctx.translate(2.4, 2.0);
      var glow = 0.26 + Math.sin(nowMs * 0.006) * 0.08;
      var rg = ctx.createRadialGradient(0, 1.8, 0.5, 0, 1.8, 8.5);
      rg.addColorStop(0, 'rgba(255, 214, 120, ' + glow.toFixed(2) + ')');
      rg.addColorStop(1, 'rgba(255, 180, 80, 0)');
      ctx.fillStyle = rg;
      ctx.beginPath();
      ctx.arc(0, 1.8, 8.5, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = '#7a4a24';
      ctx.lineWidth = lineW;
      ctx.beginPath();
      ctx.moveTo(0, -2.6);
      ctx.lineTo(0, -0.8);
      ctx.stroke();
      ctx.fillStyle = '#e8683a';
      ctx.strokeStyle = SOFT_INK;
      ctx.beginPath();
      ctx.ellipse(0, 2.0, 3.6, 4.1, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#ffd57a';
      ctx.fillRect(-1.5, -1.8, 3.0, 1.0);
      ctx.fillRect(-1.5, 5.4, 3.0, 1.0);
    } else if (prop === 'drink') {
      ctx.translate(2.4, -0.6);
      ctx.strokeStyle = '#f28b7d';
      ctx.lineWidth = lineW * 1.1;
      ctx.beginPath();
      ctx.moveTo(0.8, -2.5);
      ctx.lineTo(2.4, -5.6);
      ctx.stroke();
      ctx.fillStyle = 'rgba(255, 212, 138, 0.92)';
      ctx.strokeStyle = SOFT_INK;
      ctx.lineWidth = lineW;
      ctx.beginPath();
      ctx.roundRect(-2.4, -2.8, 4.8, 5.6, 1.2);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#ff9d6c';
      ctx.fillRect(-1.9, -0.6, 3.8, 2.8);
    } else if (prop === 'flower') {
      ctx.translate(2.2, -1.6);
      ctx.rotate(-0.22);
      ctx.strokeStyle = '#4f8a58';
      ctx.lineWidth = lineW * 1.2;
      ctx.beginPath();
      ctx.moveTo(0, 2.4);
      ctx.lineTo(0, -3.2);
      ctx.stroke();
      ctx.fillStyle = '#f7a6b8';
      ctx.strokeStyle = SOFT_INK;
      ctx.lineWidth = lineW * 0.85;
      ctx.beginPath();
      ctx.arc(0, -4.0, 2.3, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#ffe27a';
      ctx.beginPath();
      ctx.arc(0, -4.0, 0.9, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
  }

  // Seamless 2-segment continuous limb renderer (ZERO marionette/puppet seams at knees & elbows!)
  function drawTaperQuad(ctx, x1, y1, x2, y2, r1, r2) {
    var dx = x2 - x1;
    var dy = y2 - y1;
    var len = Math.hypot(dx, dy);
    if (len < 0.01) return;
    var nx = -dy / len;
    var ny = dx / len;
    ctx.beginPath();
    ctx.moveTo(x1 + nx * r1, y1 + ny * r1);
    ctx.lineTo(x2 + nx * r2, y2 + ny * r2);
    ctx.lineTo(x2 - nx * r2, y2 - ny * r2);
    ctx.lineTo(x1 - nx * r1, y1 - ny * r1);
    ctx.closePath();
    ctx.fill();
  }

  function drawSmoothLimb2Seg(ctx, len1, len2, ang2, r0, r1, r2, fillStyle, strokeStyle, lineW, openTop, flatEnd) {
    var x0 = 0, y0 = 0;
    var x1 = 0, y1 = len1;
    var dx2 = -Math.sin(ang2);
    var dy2 = Math.cos(ang2);
    var x2 = dx2 * len2;
    var y2 = len1 + dy2 * len2;

    // Pass 1: Continuous outer outline ONLY around the true outer contour (no joint circles inside!)
    if (strokeStyle && lineW > 0) {
      var lw = lineW;
      ctx.fillStyle = strokeStyle;
      if (!openTop) {
        ctx.beginPath();
        ctx.arc(x0, y0, r0 + lw, 0, Math.PI * 2);
        ctx.fill();
      }
      drawTaperQuad(ctx, x0, y0, x1, y1, r0 + lw, r1 + lw);
      ctx.beginPath();
      ctx.arc(x1, y1, r1 + lw, 0, Math.PI * 2);
      ctx.fill();
      if (flatEnd) {
        // Extend slightly along limb axis for crisp flat bottom border
        drawTaperQuad(ctx, x1, y1, x2 + dx2 * lw, y2 + dy2 * lw, r1 + lw, r2 + lw);
      } else {
        drawTaperQuad(ctx, x1, y1, x2, y2, r1 + lw, r2 + lw);
        ctx.beginPath();
        ctx.arc(x2, y2, r2 + lw, 0, Math.PI * 2);
        ctx.fill();
      }
    }

    // Pass 2: Seamless inner gradient fill across both segments
    ctx.fillStyle = fillStyle;
    ctx.beginPath();
    ctx.arc(x0, y0, r0, 0, Math.PI * 2);
    ctx.fill();
    drawTaperQuad(ctx, x0, y0, x1, y1, r0, r1);
    ctx.beginPath();
    ctx.arc(x1, y1, r1, 0, Math.PI * 2);
    ctx.fill();
    drawTaperQuad(ctx, x1, y1, x2, y2, r1, r2);
    if (!flatEnd) {
      ctx.beginPath();
      ctx.arc(x2, y2, r2, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  function drawChibiLeg(ctx, hipX, hipY, hipAng, kneeAng, vis, isBack, lineW) {
    var thighLen = 15.6;
    var shinLen = 16.0;
    var isPants = vis.mode === 'pants';
    var skinBase = isBack ? '#ecc09c' : SKIN;
    var pantBase = isBack ? vis.bottomShade : vis.bottom;
    var shoeKey = 'shoe_' + (vis.shoeType || 'flat');

    if (partsReady()) {
      ctx.save();
      ctx.translate(hipX, hipY);
      ctx.rotate(hipAng);
      if (isBack) ctx.filter = 'brightness(0.93)';

      var shoeImg = getTintedPart(shoeKey, vis.shoe);
      function drawPaintedShoe() {
        if (!shoeImg) return;
        ctx.save();
        ctx.translate(0, thighLen);
        ctx.rotate(kneeAng);
        ctx.translate(0, shinLen - 1.2);
        ctx.rotate(-(hipAng + kneeAng) * 0.72);
        var sw = vis.shoeType === 'boot' ? 11.2 : 12.0;
        var sh = vis.shoeType === 'boot' ? 13.8 : 9.8;
        var sy = vis.shoeType === 'boot' ? -7.4 : -3.5;
        ctx.filter = (isBack ? 'brightness(0.93) ' : '') + 'contrast(1.10) drop-shadow(0 0 0.55px rgba(52,30,20,0.72))';
        ctx.drawImage(shoeImg, -sw * 0.38, sy, sw, sh);
        ctx.restore();
      }

      if (isPants) {
        drawPaintedShoe();
        var ptImg = getTintedPart('pant_thigh', pantBase);
        var psImg = getTintedPart('pant_shin', pantBase);
        if (ptImg) ctx.drawImage(ptImg, -4.6, -2.2, 9.2, thighLen + 4.8);
        ctx.save();
        ctx.translate(0, thighLen);
        ctx.rotate(kneeAng);
        if (psImg) ctx.drawImage(psImg, -4.3, -2.6, 8.6, shinLen + 2.4);
        ctx.restore();
      } else {
        var ltImg = getPartImg('leg_thigh');
        var lsImg = getPartImg('leg_shin');
        if (ltImg) ctx.drawImage(ltImg, -3.7, -2.0, 7.4, thighLen + 4.2);
        ctx.save();
        ctx.translate(0, thighLen);
        ctx.rotate(kneeAng);
        if (lsImg) ctx.drawImage(lsImg, -3.2, -2.2, 6.4, shinLen + 2.2);
        ctx.restore();
        drawPaintedShoe();
      }

      ctx.filter = 'none';
      ctx.restore();
      return;
    }

    var skinGrad = makeHorizGrad(ctx, -3, 3, shadeHex(skinBase, 0.94), skinBase, shadeHex(skinBase, 0.90));
    var pantGrad = makeHorizGrad(ctx, -4.5, 4.5, shadeHex(pantBase, 1.07), pantBase, shadeHex(pantBase, 0.85));
    ctx.save();
    ctx.translate(hipX, hipY);
    ctx.rotate(hipAng);
    if (isPants) {
      drawSmoothLimb2Seg(ctx, thighLen, shinLen - 1.6, kneeAng, 3.85, 3.35, 3.10, pantGrad, SOFT_INK, lineW, true, true);
    } else {
      drawSmoothLimb2Seg(ctx, thighLen, shinLen - 0.6, kneeAng, 2.85, 2.30, 1.52, skinGrad, SOFT_INK, lineW, true);
    }
    ctx.restore();
  }

  function drawChibiArm(ctx, shX, shY, shAng, elbAng, vis, isBack, lineW, prop, nowMs, drawBag) {
    var upperLen = 9.4;
    var lowerLen = 8.8;
    var skinCol = isBack ? '#ecc09c' : SKIN;
    var sleeveBase = vis.outer ? (isBack ? vis.outerShade : vis.outer) : (isBack ? vis.topShade : vis.top);
    var sl = vis.sleeveLen;

    if (partsReady()) {
      ctx.save();
      ctx.translate(shX, shY);
      ctx.rotate(shAng);
      if (isBack) ctx.filter = 'brightness(0.93)';

      function drawHandheldExtra() {
        ctx.save();
        ctx.translate(0, upperLen);
        ctx.rotate(elbAng);
        if (drawBag && vis.bag && vis.bagType !== 'crossbody') {
          var bagImg = getTintedPart('bag_tote', vis.bag);
          if (bagImg) {
            ctx.save();
            ctx.translate(0.5, lowerLen + 1.0);
            ctx.rotate(-shAng - elbAng);
            var bw = vis.bagType === 'tote' ? 11.4 : 9.2;
            var bh = vis.bagType === 'tote' ? 13.0 : 10.5;
            ctx.drawImage(bagImg, -bw * 0.5, -1.2, bw, bh);
            ctx.restore();
          }
        }
        if (prop) {
          ctx.translate(0, lowerLen);
          drawPropInHand(ctx, prop, lineW, nowMs);
        }
        ctx.restore();
      }

      if (sl === 'long') {
        var handImg = getPartImg('hand_open');
        if (handImg) {
          ctx.save();
          ctx.translate(0, upperLen);
          ctx.rotate(elbAng);
          if (isBack) ctx.scale(-1, 1);
          ctx.filter = (isBack ? 'brightness(0.93) ' : '') + 'contrast(1.10) drop-shadow(0 0 0.55px rgba(52,30,20,0.70))';
          ctx.drawImage(handImg, -2.8, lowerLen - 2.2, 5.6, 5.9);
          ctx.restore();
        }
        var suImg = getTintedPart('sleeve_upper', sleeveBase);
        var slImg = getTintedPart('sleeve_lower', sleeveBase);
        if (suImg) {
          ctx.save();
          if (isBack) ctx.scale(-1, 1);
          ctx.drawImage(suImg, -3.3, -1.2, 6.6, upperLen + 2.8);
          ctx.restore();
        }
        ctx.save();
        ctx.translate(0, upperLen);
        ctx.rotate(elbAng);
        if (slImg) {
          ctx.save();
          if (isBack) ctx.scale(-1, 1);
          ctx.drawImage(slImg, -3.3, -2.0, 6.6, lowerLen + 1.8);
          ctx.restore();
        }
        ctx.restore();
        drawHandheldExtra();
      } else {
        var auImg = getPartImg('arm_upper');
        var alImg = getPartImg('arm_lower');
        if (auImg) {
          ctx.save();
          if (isBack) ctx.scale(-1, 1);
          ctx.drawImage(auImg, -2.7, -1.8, 5.4, upperLen + 3.0);
          ctx.restore();
        }
        ctx.save();
        ctx.translate(0, upperLen);
        ctx.rotate(elbAng);
        if (alImg) {
          ctx.save();
          if (isBack) ctx.scale(-1, 1);
          ctx.filter = (isBack ? 'brightness(0.93) ' : '') + 'contrast(1.08) drop-shadow(0 0 0.45px rgba(52,30,20,0.60))';
          ctx.drawImage(alImg, -3.3, -1.8, 6.6, lowerLen + 5.6);
          ctx.restore();
        }
        ctx.restore();
        if (sl === 'short') {
          var capImg = getTintedPart('sleeve_upper', sleeveBase);
          if (capImg) {
            ctx.save();
            if (isBack) ctx.scale(-1, 1);
            ctx.drawImage(capImg, -3.5, -2.0, 7.0, 7.6);
            ctx.restore();
          }
        }
        drawHandheldExtra();
      }

      ctx.filter = 'none';
      ctx.restore();
      return;
    }

    var skinGrad = makeHorizGrad(ctx, -2.5, 2.5, shadeHex(skinCol, 1.03), skinCol, shadeHex(skinCol, 0.90));
    var sleeveGrad = makeHorizGrad(ctx, -3, 3, shadeHex(sleeveBase, 1.08), sleeveBase, shadeHex(sleeveBase, 0.87));
    ctx.save();
    ctx.translate(shX, shY);
    ctx.rotate(shAng);
    if (sl === 'long') {
      drawSmoothLimb2Seg(ctx, upperLen, lowerLen - 1.5, elbAng, 2.45, 2.12, 1.92, sleeveGrad, SOFT_INK, lineW, false);
    } else {
      drawSmoothLimb2Seg(ctx, upperLen, lowerLen - 1.1, elbAng, 1.95, 1.72, 1.50, skinGrad, SOFT_INK, lineW, false);
    }
    ctx.restore();
  }

  function drawChibiTorso(ctx, vis, lineW, breatheScale, skirtSway) {
    ctx.save();
    ctx.scale(1, breatheScale);

    if (partsReady()) {
      // ONLY draw bare torso_base for swimwear; for all clothed outfits draw ONLY a clean neck bridge
      // so undergarments/hips NEVER peek out from behind dresses, Ao Dai, or cinched tops!
      if (vis.mode === 'bikini' || vis.mode === 'onepiece') {
        var torsoBase = getPartImg('torso_base');
        if (torsoBase) {
          ctx.drawImage(torsoBase, -8.2, -24.2, 16.4, 26.8);
        }
      } else {
        ctx.fillStyle = SKIN;
        ctx.strokeStyle = SOFT_INK;
        ctx.lineWidth = lineW * 0.75;
        ctx.beginPath();
        ctx.roundRect(-2.0, -24.2, 4.0, 5.0, 1.2);
        ctx.fill();
        ctx.stroke();
      }

      if (vis.mode === 'bikini') {
        var bkTop = getTintedPart('bikini_top', vis.top);
        var bkBot = getTintedPart('bikini_bottom', vis.bottom);
        if (bkTop) ctx.drawImage(bkTop, -8.6, -19.2, 17.2, 10.6);
        if (bkBot) ctx.drawImage(bkBot, -8.8, -6.8, 17.6, 11.8);
      } else if (vis.specialMode === 'aodai') {
        var aoImg = getTintedPart('aodai_tunic', vis.top);
        if (aoImg) {
          ctx.save();
          ctx.translate(0, -22.2);
          ctx.rotate(skirtSway * 0.45);
          ctx.drawImage(aoImg, -10.8, -0.2, 21.6, 50.8);
          ctx.restore();
        }
      } else if (vis.specialMode === 'kimono') {
        var kSkirt = getTintedPart('skirt_long', vis.bottom);
        var kWrap = getTintedPart('kimono_wrap', vis.top);
        if (kSkirt) {
          ctx.save();
          ctx.translate(0, -6.4);
          ctx.rotate(skirtSway);
          ctx.drawImage(kSkirt, -12.4, -0.6, 24.8, 35.5);
          ctx.restore();
        }
        if (kWrap) ctx.drawImage(kWrap, -12.4, -22.0, 24.8, 25.0);
      } else if (vis.mode === 'onepiece') {
        var opGrad = makeHorizGrad(ctx, -7, 7, shadeHex(vis.top, 1.10), vis.top, shadeHex(vis.top, 0.84));
        ctx.fillStyle = opGrad;
        ctx.strokeStyle = SOFT_INK;
        ctx.lineWidth = lineW * 0.9;
        ctx.beginPath();
        ctx.moveTo(-6.2, -20.2);
        ctx.quadraticCurveTo(0, -18.4, 6.2, -20.2);
        ctx.quadraticCurveTo(5.8, -11.5, 7.4, 0.6);
        ctx.quadraticCurveTo(0, 4.0, -7.4, 0.6);
        ctx.quadraticCurveTo(-5.8, -11.5, -6.2, -20.2);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
      } else {
        var topImg = getTintedPart('top_blouse', vis.top);
        if (topImg) {
          ctx.drawImage(topImg, -8.4, -21.8, 16.8, 22.8);
        }
      }

      if (vis.specialMode === 'aodai' || vis.specialMode === 'kimono') {
        // Iconic full silhouette already rendered above
      } else if (vis.specialMode === 'princess') {
        var prImg = getTintedPart('princess_gown', vis.bottom);
        if (prImg) {
          ctx.save();
          ctx.translate(0, -6.8);
          ctx.rotate(skirtSway);
          ctx.drawImage(prImg, -15.6, -0.6, 31.2, 31.0);
          ctx.restore();
        }
      } else if (vis.mode === 'pants') {
        var pelvisImg = getTintedPart('pants_pelvis', vis.bottom);
        if (pelvisImg) {
          ctx.drawImage(pelvisImg, -8.4, -6.6, 16.8, 13.8);
        }
      } else if (vis.mode === 'shorts') {
        var shortsImg = getTintedPart('shorts_pelvis', vis.bottom);
        if (shortsImg) {
          ctx.drawImage(shortsImg, -9.2, -6.6, 18.4, 15.6);
        }
      } else if (vis.mode === 'short_dress' || vis.mode === 'skirt') {
        var miniImg = getTintedPart('skirt_short', vis.bottom);
        if (miniImg) {
          ctx.save();
          ctx.translate(0, -6.4);
          ctx.rotate(skirtSway);
          ctx.drawImage(miniImg, -12.6, -0.6, 25.2, 21.0);
          ctx.restore();
        }
      } else if (vis.mode === 'long_dress') {
        var longImg = getTintedPart('skirt_long', vis.bottom);
        if (longImg) {
          ctx.save();
          ctx.translate(0, -6.4);
          ctx.rotate(skirtSway);
          ctx.drawImage(longImg, -11.8, -0.6, 23.6, 35.0);
          ctx.restore();
        }
      }

      if (vis.outer) {
        var outerImg = getTintedPart('outer_cardigan', vis.outer);
        if (outerImg) {
          ctx.drawImage(outerImg, -9.0, -22.0, 18.0, 25.8);
        }
      }

      if (vis.neck) {
        ctx.save();
        if (vis.neckType === 'choker') {
          ctx.strokeStyle = vis.neck;
          ctx.lineWidth = 1.6;
          ctx.beginPath();
          ctx.moveTo(-2.6, -21.8);
          ctx.quadraticCurveTo(0, -21.0, 2.6, -21.8);
          ctx.stroke();
          ctx.fillStyle = '#f8f2e4';
          ctx.beginPath();
          ctx.arc(0, -20.8, 0.85, 0, Math.PI * 2);
          ctx.fill();
        } else if (vis.neckType === 'scarf') {
          ctx.fillStyle = vis.neck;
          ctx.strokeStyle = SOFT_INK;
          ctx.lineWidth = lineW * 0.85;
          ctx.beginPath();
          ctx.roundRect(-3.6, -22.2, 7.2, 2.8, 1.2);
          ctx.fill();
          ctx.stroke();
          ctx.beginPath();
          ctx.moveTo(0.8, -19.8);
          ctx.lineTo(3.2, -14.8);
          ctx.lineTo(0.4, -14.4);
          ctx.closePath();
          ctx.fill();
          ctx.stroke();
        } else {
          ctx.strokeStyle = vis.neck;
          ctx.lineWidth = 1.1;
          ctx.beginPath();
          ctx.moveTo(-3.0, -21.4);
          ctx.quadraticCurveTo(0, -18.2, 3.0, -21.4);
          ctx.stroke();
          ctx.fillStyle = vis.neck;
          ctx.beginPath();
          ctx.arc(0, -18.8, 1.0, 0, Math.PI * 2);
          ctx.fill();
        }
        ctx.restore();
      }

      if (vis.bag && vis.bagType === 'crossbody') {
        ctx.save();
        ctx.strokeStyle = shadeHex(vis.bag, 0.72);
        ctx.lineWidth = 1.1;
        ctx.beginPath();
        ctx.moveTo(-4.8, -21.2);
        ctx.quadraticCurveTo(1.2, -12.0, 6.2, -2.5);
        ctx.stroke();
        var cbImg = getTintedPart('bag_crossbody', vis.bag);
        if (cbImg) {
          ctx.drawImage(cbImg, 1.8, -4.6, 10.6, 8.8);
        }
        ctx.restore();
      }

      ctx.restore();
      return;
    }

    var topGrad = makeHorizGrad(ctx, -8, 8, shadeHex(vis.top, 1.09), vis.top, shadeHex(vis.top, 0.84));
    ctx.fillStyle = topGrad;
    ctx.strokeStyle = SOFT_INK;
    ctx.lineWidth = lineW;
    ctx.beginPath();
    ctx.roundRect(-6.8, -21.2, 13.6, 16.0, 3.0);
    ctx.fill();
    ctx.stroke();
    ctx.restore();
  }

  function drawChibiHead(ctx, headImg, closedFactor, blushAmt, headRot, headY, vis, npcKey, expr) {
    ctx.save();
    ctx.translate(0, (npcKey ? -19.7 : -19.9) + headY);
    ctx.rotate(headRot);

    var headInfo = getCroppedHead(headImg, npcKey);
    if (headInfo && headInfo.canvas) {
      var HEAD_TARGET_H = 30.0;
      var hsc = npcKey ? ((HEAD_TARGET_H / HEAD_CROP_H) * (588 / (headInfo.natH || 588))) : (HEAD_TARGET_H / HEAD_CROP_H);
      var ox = -headInfo.pivotX * hsc;
      var oy = -headInfo.pivotY * hsc;
      var hw = headInfo.cropW * hsc;
      var hh = headInfo.cropH * hsc;
      if (!npcKey && vis && vis.hairColor && getPartImg('head_face') && getPartImg('head_hair_front')) {
        ctx.drawImage(getPartImg('head_face'), ox, oy, hw, hh);
        var dyedFront = getTintedPart('head_hair_front', vis.hairColor);
        if (dyedFront) ctx.drawImage(dyedFront, ox, oy, hw, hh);
        if (vis.hairTop) {
          var bunImg = getTintedPart(vis.hairTop, vis.hairColor);
          if (bunImg) ctx.drawImage(bunImg, -7.8, oy - 6.3, 15.6, 12.6);
        }
      } else {
        ctx.drawImage(headInfo.canvas, ox, oy, hw, hh);
      }

      var effBlush = Math.max(blushAmt || 0, (expr === 'blush' || expr === 'love' ? 0.95 : (expr === 'happy' || expr === 'sparkle' ? 0.65 : 0)));
      if (!npcKey && effBlush > 0.04) {
        ctx.save();
        ctx.fillStyle = 'rgba(242, 128, 126, ' + (0.30 * effBlush).toFixed(2) + ')';
        ctx.beginPath();
        ctx.ellipse(ox + CHEEK_L.x * hsc, oy + CHEEK_L.y * hsc, 3.0, 1.7, 0, 0, Math.PI * 2);
        ctx.ellipse(ox + CHEEK_R.x * hsc, oy + CHEEK_R.y * hsc, 2.5, 1.5, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }

      var effClosed = (expr === 'tired') ? Math.max(closedFactor, 0.42) : ((expr === 'happy' || expr === 'sparkle' || expr === 'love') ? Math.max(closedFactor, 0.88) : closedFactor);
      if (!npcKey && effClosed > 0.06) {
        var isHappyArc = (expr === 'happy' || expr === 'sparkle' || expr === 'love') && closedFactor < 0.5;
        var eyes = [EYE_L, EYE_R];
        for (var ei = 0; ei < eyes.length; ei++) {
          var e = eyes[ei];
          var ex = ox + e.x * hsc;
          var ey = oy + e.y * hsc;
          var erx = e.rx * hsc;
          var ery = e.ry * hsc;

          ctx.save();
          ctx.beginPath();
          ctx.ellipse(ex, ey, erx * 1.06, ery * 1.08, 0, 0, Math.PI * 2);
          ctx.clip();

          var lidH = ery * 2.2 * effClosed;
          ctx.fillStyle = SKIN;
          ctx.fillRect(ex - erx * 1.2, ey - ery * 1.15, erx * 2.4, lidH);

          var rimY = ey - ery * 1.05 + lidH;
          ctx.strokeStyle = INK;
          ctx.lineWidth = 1.25;
          ctx.lineCap = 'round';
          ctx.beginPath();
          if (isHappyArc) {
            ctx.moveTo(ex - erx * 0.9, ey + ery * 0.25);
            ctx.quadraticCurveTo(ex, ey - ery * 0.85, ex + erx * 0.9, ey + ery * 0.25);
          } else {
            ctx.moveTo(ex - erx * 0.95, rimY - 0.5);
            ctx.quadraticCurveTo(ex, rimY + (effClosed > 0.7 ? 1.4 : 0.4), ex + erx * 0.95, rimY - 0.5);
          }
          ctx.stroke();
          ctx.restore();
        }
      }
    } else {
      ctx.beginPath();
      ctx.arc(0, -12, 11.4, 0, Math.PI * 2);
      ctx.fillStyle = SKIN;
      ctx.fill();
      ctx.strokeStyle = INK;
      ctx.lineWidth = 1.4;
      ctx.stroke();
    }

    ctx.restore();
  }

  function drawPoseFx(ctx, state, nowMs, z, expr) {
    var t = nowMs * 0.001;
    if (state === 'lie') {
      ctx.save();
      ctx.font = '700 ' + Math.round(10 * z) + 'px "Be Vietnam Pro", sans-serif';
      ctx.textAlign = 'center';
      for (var zi = 0; zi < 3; zi++) {
        var ph = (t * 0.55 + zi * 0.33) % 1;
        var alpha = Math.sin(ph * Math.PI) * 0.85;
        ctx.fillStyle = 'rgba(246, 232, 198, ' + alpha.toFixed(2) + ')';
        var zx = (14 + zi * 5 + Math.sin(t * 2 + zi) * 2.5) * z;
        var zy = (-26 - ph * 22) * z;
        ctx.fillText(zi === 2 ? 'Z' : 'z', zx, zy);
      }
      ctx.restore();
    } else if (state === 'mirror' || state === 'interact') {
      ctx.save();
      for (var si = 0; si < 2; si++) {
        var sph = (t * 0.9 + si * 0.5) % 1;
        var sa = Math.sin(sph * Math.PI) * 0.85;
        var sx = ((si === 0 ? -18 : 19) + Math.sin(t * 2 + si) * 2) * z;
        var sy = (-54 - sph * 14 + si * 8) * z;
        var sr = (2.8 + Math.sin(sph * Math.PI) * 2.0) * z;
        ctx.fillStyle = 'rgba(255, 224, 148, ' + sa.toFixed(2) + ')';
        ctx.beginPath();
        ctx.moveTo(sx, sy - sr);
        ctx.quadraticCurveTo(sx, sy, sx + sr, sy);
        ctx.quadraticCurveTo(sx, sy, sx, sy + sr);
        ctx.quadraticCurveTo(sx, sy, sx - sr, sy);
        ctx.quadraticCurveTo(sx, sy, sx, sy - sr);
        ctx.fill();
      }
      ctx.restore();
    }
    if (expr === 'love') {
      ctx.save();
      for (var hi = 0; hi < 2; hi++) {
        var hph = (t * 0.85 + hi * 0.5) % 1;
        var ha = Math.sin(hph * Math.PI) * 0.92;
        var hx = ((hi === 0 ? -15 : 16) + Math.sin(t * 2.6 + hi) * 2.5) * z;
        var hy = (-62 - hph * 18 + hi * 5) * z;
        var hs = (3.4 + Math.sin(hph * Math.PI) * 1.4) * z;
        ctx.fillStyle = 'rgba(244, 114, 146, ' + ha.toFixed(2) + ')';
        ctx.beginPath();
        ctx.moveTo(hx, hy + hs * 0.65);
        ctx.bezierCurveTo(hx - hs * 1.1, hy - hs * 0.1, hx - hs * 0.6, hy - hs * 1.05, hx, hy - hs * 0.35);
        ctx.bezierCurveTo(hx + hs * 0.6, hy - hs * 1.05, hx + hs * 1.1, hy - hs * 0.1, hx, hy + hs * 0.65);
        ctx.fill();
      }
      ctx.restore();
    } else if (expr === 'happy' || expr === 'sparkle') {
      ctx.save();
      for (var spi = 0; spi < 2; spi++) {
        var spph = (t * 1.0 + spi * 0.5) % 1;
        var spa = Math.sin(spph * Math.PI) * 0.88;
        var spx = ((spi === 0 ? -17 : 18) + Math.sin(t * 2.2 + spi) * 2) * z;
        var spy = (-60 - spph * 14 + spi * 6) * z;
        var spr = (2.6 + Math.sin(spph * Math.PI) * 1.8) * z;
        ctx.fillStyle = 'rgba(255, 224, 142, ' + spa.toFixed(2) + ')';
        ctx.beginPath();
        ctx.moveTo(spx, spy - spr);
        ctx.quadraticCurveTo(spx, spy, spx + spr, spy);
        ctx.quadraticCurveTo(spx, spy, spx, spy + spr);
        ctx.quadraticCurveTo(spx, spy, spx - spr, spy);
        ctx.quadraticCurveTo(spx, spy, spx, spy - spr);
        ctx.fill();
      }
      ctx.restore();
    } else if (expr === 'think') {
      ctx.save();
      for (var ti = 0; ti < 3; ti++) {
        var tp = 0.45 + 0.55 * Math.max(0, Math.sin(t * 3.8 - ti * 0.9));
        ctx.fillStyle = 'rgba(248, 240, 222, ' + (tp * 0.85).toFixed(2) + ')';
        ctx.beginPath();
        ctx.arc((14 + ti * 4.5) * z, (-62 - ti * 2.2) * z, (1.5 + ti * 0.35) * z, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();
    } else if (expr === 'tired') {
      ctx.save();
      var drp = (t * 0.9) % 1;
      var da = Math.sin(drp * Math.PI) * 0.78;
      var dx = 14 * z, dy = (-56 + drp * 8) * z, dr = 2.4 * z;
      ctx.fillStyle = 'rgba(154, 210, 244, ' + da.toFixed(2) + ')';
      ctx.beginPath();
      ctx.moveTo(dx, dy - dr * 1.4);
      ctx.quadraticCurveTo(dx + dr, dy, dx, dy + dr);
      ctx.quadraticCurveTo(dx - dr, dy, dx, dy - dr * 1.4);
      ctx.fill();
      ctx.restore();
    }
  }

  function draw(ctx, opts) {
    var npcKey = opts.npcSprite ? normalizeNpcKey(opts.npcSprite) : '';
    var actorId = opts.actorId || (npcKey ? ('npc_' + npcKey) : 'owner');
    var anim = getRigAnim(actorId);
    var nowMs = opts.nowMs || performance.now();
    var dtSec = anim.lastMs ? Math.min(0.05, Math.max(0.001, (nowMs - anim.lastMs) / 1000)) : 0.016;
    anim.lastMs = nowMs;

    var activeState = stepRig(anim, dtSec, opts.state || 'idle', nowMs);
    var prop = opts.prop || null;
    var vis;
    if (npcKey) {
      vis = resolveNpcVisual(npcKey);
    } else {
      var effOutfit = opts.outfit || ((window.HomeBridge && typeof window.HomeBridge.getState === 'function' && window.HomeBridge.getState()) ? window.HomeBridge.getState().outfit : null);
      vis = resolveOutfitVisual(effOutfit);
    }
    var z = opts.zoom || 1;
    var scale = 1.12 * z;
    var lineW = 0.92;
    var j = anim.joints;

    ctx.save();
    ctx.translate(opts.x, opts.y);

    // 1. Dynamic directional ground shadow (shifts gently with time of day)
    var shadowShiftX = 0;
    if (typeof opts.shadowSkew === 'number') {
      shadowShiftX = opts.shadowSkew * z;
    } else if (window.HomeBridge && typeof window.HomeBridge.getShopClock === 'function') {
      var clk = window.HomeBridge.getShopClock();
      var hr = clk && Number.isFinite(clk.hour) ? clk.hour : 12;
      shadowShiftX = Math.max(-5, Math.min(5, (hr - 12.5) * 0.65)) * z;
    }
    var shadowRx = lerp(16.0, 24.5, j.bodyLie) * z;
    var shadowRy = lerp(7.4, 9.0, j.bodyLie) * z;
    var shadowLift = Math.max(0, -j.hipY) * 0.03;
    ctx.fillStyle = opts.shadowColor || ('rgba(20, 12, 8, ' + (0.32 - shadowLift * 0.24).toFixed(2) + ')');
    ctx.beginPath();
    ctx.ellipse(shadowShiftX, 2 * z, shadowRx * (1 - shadowLift * 0.35), shadowRy * (1 - shadowLift * 0.35), 0, 0, Math.PI * 2);
    ctx.fill();

    // 2. Character assembly (smooth turnScaleX + elastic squash/bounce)
    var targetTurn = opts.facingLeft ? -1 : 1;
    if (typeof anim.turnScaleX !== 'number') anim.turnScaleX = targetTurn;
    anim.turnScaleX = lerp(anim.turnScaleX, targetTurn, Math.min(1, dtSec * 18.0));
    var effTurnX = Math.abs(anim.turnScaleX) < 0.22 ? (anim.turnScaleX < 0 ? -0.22 : 0.22) : anim.turnScaleX;
    var sq = (anim.bounceT > 0) ? Math.sin((anim.bounceT / 0.24) * Math.PI) : 0;
    var sx = effTurnX * (1 + sq * 0.08);
    var sy = 1 - sq * 0.08;

    ctx.save();
    ctx.scale(sx, sy);

    if (anim.dust.length > 0) {
      for (var di = 0; di < anim.dust.length; di++) {
        var dp = anim.dust[di];
        var da = (1 - dp.age / dp.ttl) * 0.55;
        ctx.fillStyle = 'rgba(248, 236, 214, ' + da.toFixed(2) + ')';
        ctx.beginPath();
        ctx.arc(dp.ox * scale, dp.oy * scale, dp.r * scale * (0.6 + dp.age), 0, Math.PI * 2);
        ctx.fill();
      }
    }

    ctx.scale(scale, scale);
    ctx.translate(0, -31.6 + j.hipY);
    // Crisp warm-ink micro-outline so character stays sharp & readable even when zoomed out
    ctx.shadowColor = 'rgba(48, 28, 18, 0.52)';
    ctx.shadowBlur = 1.05;
    ctx.shadowOffsetX = 0;
    ctx.shadowOffsetY = 0.35;

    if (j.bodyLie > 0.01) {
      ctx.rotate(-j.bodyLie * 1.38);
      ctx.translate(-j.bodyLie * 6, j.bodyLie * 4);
    }

    var breatheScale = 1 + Math.sin(nowMs * 0.0026 + (anim.phaseOffset || 0)) * 0.016;
    var closedFactor = npcKey ? 0 : getClosedFactor(anim);

    // Depth-sorted 100% pure cel-shaded Chibi assembly:
    // (a0) Flowing Back Hair behind body (longwave / ponytail / twintails)
    if (vis.hairBack && vis.hairColor && partsReady()) {
      var hbImg = getTintedPart(vis.hairBack, vis.hairColor);
      if (hbImg) {
        ctx.save();
        var hSway = j.hairSway || 0;
        ctx.rotate(j.torsoRot + j.headRot * 0.65 + hSway);
        ctx.translate(0, (npcKey ? -19.7 : -19.9) + j.headY - Math.abs(hSway) * 1.9);
        var hbw = vis.hairBack === 'hair_ponytail_back' ? 29.4 : 34.4;
        var hbh = 39.6;
        ctx.drawImage(hbImg, -hbw * 0.5, -22.5, hbw, hbh);
        ctx.restore();
      }
    }

    // (a) Back arm
    ctx.save();
    ctx.rotate(j.torsoRot);
    drawChibiArm(ctx, 5.5, -18.8, j.lSh, j.lElb, vis, true, lineW, null, nowMs, false);
    ctx.restore();

    // (b) Back leg
    drawChibiLeg(ctx, 3.2, 0.5, j.lHip, j.lKnee, vis, true, lineW);

    // (c) Front leg (behind long dress / skirt, or in front of pants back leg)
    drawChibiLeg(ctx, -3.0, 0.7, j.rHip, j.rKnee, vis, false, lineW);

    // (d) Torso + Dress/Skirt + Outer Jacket + Crossbody Bag + Choker
    ctx.save();
    ctx.rotate(j.torsoRot);
    drawChibiTorso(ctx, vis, lineW, breatheScale, j.skirtSway);
    ctx.restore();

    // (e) True Chibi Head (an_nhien_25d / chibi_owner) + blinking eyelids & blush
    ctx.save();
    ctx.rotate(j.torsoRot);
    var effExpr = opts.expr || anim.exprOverride || null;
    if (!effExpr && !npcKey && window.HomeBridge && typeof window.HomeBridge.getLife === 'function') {
      var lf = window.HomeBridge.getLife();
      if (lf && typeof lf.energy === 'number' && lf.energy < 25) effExpr = 'tired';
    }
    drawChibiHead(ctx, opts.headImg, closedFactor, j.blush, j.headRot, j.headY, vis, npcKey, effExpr);
    ctx.restore();

    // (f) Front arm + Handheld Bag or Activity Prop
    ctx.save();
    ctx.rotate(j.torsoRot);
    drawChibiArm(ctx, -5.7, -18.8, j.rSh, j.rElb, vis, false, lineW, prop, nowMs, true);
    ctx.restore();

    ctx.restore(); // end flip/scale

    // 2b. Subtle scene ambient lighting tint
    if (opts.ambientTint === 'warm' || opts.ambientTint === 'cool') {
      ctx.save();
      var ag = ctx.createRadialGradient(0, -34 * z, 4 * z, 0, -34 * z, 34 * z);
      if (opts.ambientTint === 'warm') {
        ag.addColorStop(0, 'rgba(255, 206, 132, 0.11)');
        ag.addColorStop(1, 'rgba(255, 190, 110, 0)');
      } else {
        ag.addColorStop(0, 'rgba(176, 228, 255, 0.10)');
        ag.addColorStop(1, 'rgba(160, 215, 250, 0)');
      }
      ctx.fillStyle = ag;
      ctx.beginPath();
      ctx.ellipse(0, -34 * z, 28 * z, 42 * z, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }

    // 3. Ambient pose FX (Zzz / sparkles / hearts / thought dots / fatigue drop)
    drawPoseFx(ctx, activeState, nowMs, z, effExpr);

    ctx.restore();
  }

  function triggerBounce(actorId, expr, durationSec) {
    var anim = getRigAnim(actorId);
    anim.bounceT = 0.24;
    if (expr) {
      anim.exprOverride = expr;
      anim.exprTimer = durationSec || 1.6;
    }
  }

  window.HomeChibiRig = {
    draw: draw,
    resolveActivityPose: resolveActivityPose,
    triggerBounce: triggerBounce,
    invalidateOutfit: function () {}
  };
})();
