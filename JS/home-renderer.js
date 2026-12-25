/* === An Nhiên Boutique v4.6.6 — Home 2.5D Isometric Canvas Renderer (Semi-Realistic Sprites) === */
(function () {
  'use strict';

  const TILE_W = 86;
  const TILE_H = 44;
  const WALL_H = 124;

  const spriteCache = new Map();

  function getSprite(src) {
    if (!src) return null;
    if (spriteCache.has(src)) return spriteCache.get(src);
    const img = new Image();
    img.decoding = 'async';
    img.src = src;
    const entry = { img, loaded: false, failed: false };
    img.onload = () => { entry.loaded = true; };
    img.onerror = () => { entry.failed = true; };
    spriteCache.set(src, entry);
    return entry;
  }

  function preloadAssets(items) {
    if (window.HomeFurniture && window.HomeFurniture.CHARACTER_SPRITE) {
      getSprite(window.HomeFurniture.CHARACTER_SPRITE);
    }
    for (const item of items || []) {
      const def = window.HomeFurniture && window.HomeFurniture.getDef(item.type);
      if (def && def.sprite) getSprite(def.sprite);
    }
  }

  function getLightingProfile(minutes) {
    const m = Number.isFinite(minutes) ? minutes : 540;
    if (m >= 420 && m < 720) {
      return {
        period: 'Sáng',
        dotColor: '#f6d17a',
        ambient: 'rgba(255, 240, 206, 0.06)',
        wallLeft: '#e4d5c0',
        wallRight: '#d8c5ab',
        floorA: '#d7be9e',
        floorB: '#cfb492',
        windowSky: '#b7dcf2',
        lampGlow: 0.14
      };
    }
    if (m >= 720 && m < 1020) {
      return {
        period: 'Chiều',
        dotColor: '#f2b163',
        ambient: 'rgba(255, 208, 146, 0.08)',
        wallLeft: '#decab1',
        wallRight: '#d0b99b',
        floorA: '#d1b592',
        floorB: '#c8aa86',
        windowSky: '#f1c794',
        lampGlow: 0.25
      };
    }
    if (m >= 1020 && m < 1260) {
      return {
        period: 'Tối',
        dotColor: '#e89b5a',
        ambient: 'rgba(42, 26, 22, 0.20)',
        wallLeft: '#c5af96',
        wallRight: '#b49b80',
        floorA: '#bc9f7e',
        floorB: '#b29472',
        windowSky: '#586787',
        lampGlow: 0.62
      };
    }
    return {
      period: 'Đêm',
      dotColor: '#9eb6df',
      ambient: 'rgba(20, 18, 30, 0.34)',
      wallLeft: '#ab9884',
      wallRight: '#9b8672',
      floorA: '#a4896c',
      floorB: '#997e61',
      windowSky: '#242e47',
      lampGlow: 0.85
    };
  }

  function createRenderer(canvas) {
    const ctx = canvas.getContext('2d');
    const cam = {
      zoom: 1,
      targetZoom: 1,
      panX: 0,
      panY: 0,
      minZoom: 0.42,
      maxZoom: 1.85
    };
    let width = 800;
    let height = 600;
    let dpr = 1;
    let gridSize = 8;

    function resize() {
      const rect = canvas.parentElement ? canvas.parentElement.getBoundingClientRect() : canvas.getBoundingClientRect();
      width = Math.max(320, Math.round(rect.width || 800));
      height = Math.max(260, Math.round(rect.height || 600));
      dpr = Math.min(2, window.devicePixelRatio || 1);
      canvas.width = Math.round(width * dpr);
      canvas.height = Math.round(height * dpr);
      canvas.style.width = width + 'px';
      canvas.style.height = height + 'px';
    }

    function autoFit(size) {
      gridSize = size || 8;
      const roomPixelW = gridSize * TILE_W + 90;
      const roomPixelH = gridSize * TILE_H + WALL_H + 110;
      const fit = Math.min((width - 28) / roomPixelW, (height - 32) / roomPixelH);
      cam.zoom = Math.max(cam.minZoom, Math.min(1.28, fit));
      cam.targetZoom = cam.zoom;
      cam.panX = 0;
      cam.panY = 12;
    }

    function getOrigin() {
      const totalH = gridSize * TILE_H;
      return {
        ox: width * 0.5 + cam.panX,
        oy: height * 0.5 - (totalH * 0.5 - WALL_H * 0.28) * cam.zoom + cam.panY
      };
    }

    function gridToScreen(gx, gy) {
      const { ox, oy } = getOrigin();
      return {
        x: ox + (gx - gy) * (TILE_W * 0.5) * cam.zoom,
        y: oy + (gx + gy) * (TILE_H * 0.5) * cam.zoom
      };
    }

    function screenToGrid(sx, sy) {
      const { ox, oy } = getOrigin();
      const dx = (sx - ox) / (TILE_W * 0.5 * cam.zoom);
      const dy = (sy - oy) / (TILE_H * 0.5 * cam.zoom);
      return {
        gx: (dx + dy) * 0.5,
        gy: (dy - dx) * 0.5
      };
    }

    function drawPoly(pts, fill, stroke, lineWidth) {
      ctx.beginPath();
      ctx.moveTo(pts[0].x, pts[0].y);
      for (let i = 1; i < pts.length; i++) ctx.lineTo(pts[i].x, pts[i].y);
      ctx.closePath();
      if (fill) {
        ctx.fillStyle = fill;
        ctx.fill();
      }
      if (stroke) {
        ctx.strokeStyle = stroke;
        ctx.lineWidth = lineWidth || 1;
        ctx.stroke();
      }
    }

    function shadeHex(hex, factor) {
      const clean = String(hex || '#bfa383').replace('#', '');
      if (clean.length !== 6) return hex;
      const r = Math.min(255, Math.max(0, Math.round(parseInt(clean.slice(0, 2), 16) * factor)));
      const g = Math.min(255, Math.max(0, Math.round(parseInt(clean.slice(2, 4), 16) * factor)));
      const b = Math.min(255, Math.max(0, Math.round(parseInt(clean.slice(4, 6), 16) * factor)));
      return 'rgb(' + r + ',' + g + ',' + b + ')';
    }

    function drawIsoBox(gx, gy, w, h, zPx, topCol, leftCol, rightCol, strokeCol) {
      const hz = zPx * cam.zoom;
      const p0 = gridToScreen(gx, gy);
      const p1 = gridToScreen(gx + w, gy);
      const p2 = gridToScreen(gx + w, gy + h);
      const p3 = gridToScreen(gx, gy + h);

      const t0 = { x: p0.x, y: p0.y - hz };
      const t1 = { x: p1.x, y: p1.y - hz };
      const t2 = { x: p2.x, y: p2.y - hz };
      const t3 = { x: p3.x, y: p3.y - hz };

      drawPoly([t3, t2, p2, p3], leftCol, strokeCol, 1);
      drawPoly([t1, t2, p2, p1], rightCol, strokeCol, 1);
      drawPoly([t0, t1, t2, t3], topCol, strokeCol, 1);
      return { p0, p1, p2, p3, t0, t1, t2, t3 };
    }

    function drawRoomShell(size, light, tier, nowMs) {
      const t = tier || {};
      const s = size;
      const top = gridToScreen(0, 0);
      const right = gridToScreen(s, 0);
      const bottom = gridToScreen(s, s);
      const left = gridToScreen(0, s);
      const slabH = 16 * cam.zoom;
      const wh = WALL_H * cam.zoom;

      // Ground drop shadow
      ctx.save();
      ctx.fillStyle = 'rgba(0, 0, 0, 0.36)';
      ctx.beginPath();
      ctx.moveTo(top.x, top.y + slabH + 14 * cam.zoom);
      ctx.lineTo(right.x + 12 * cam.zoom, right.y + slabH + 10 * cam.zoom);
      ctx.lineTo(bottom.x, bottom.y + slabH + 18 * cam.zoom);
      ctx.lineTo(left.x - 12 * cam.zoom, left.y + slabH + 10 * cam.zoom);
      ctx.closePath();
      ctx.fill();
      ctx.restore();

      // Cutaway floor base slab
      drawPoly(
        [left, bottom, { x: bottom.x, y: bottom.y + slabH }, { x: left.x, y: left.y + slabH }],
        '#6e543d',
        'rgba(34,23,16,0.55)',
        1
      );
      drawPoly(
        [right, bottom, { x: bottom.x, y: bottom.y + slabH }, { x: right.x, y: right.y + slabH }],
        '#57402e',
        'rgba(34,23,16,0.55)',
        1
      );

      // Back-left wall (x = 0)
      drawPoly(
        [{ x: top.x, y: top.y - wh }, top, left, { x: left.x, y: left.y - wh }],
        t.wallLeft || light.wallLeft,
        'rgba(78, 56, 38, 0.35)',
        1.2
      );

      // Back-right wall (y = 0)
      drawPoly(
        [{ x: top.x, y: top.y - wh }, { x: right.x, y: right.y - wh }, right, top],
        t.wallRight || light.wallRight,
        'rgba(78, 56, 38, 0.35)',
        1.2
      );

      // Wall top cap
      const wallThick = 7 * cam.zoom;
      drawPoly(
        [
          { x: top.x, y: top.y - wh },
          { x: left.x, y: left.y - wh },
          { x: left.x - wallThick, y: left.y - wh - wallThick * 0.5 },
          { x: top.x, y: top.y - wh - wallThick }
        ],
        '#f2e5d2',
        'rgba(78, 56, 38, 0.35)',
        1
      );
      drawPoly(
        [
          { x: top.x, y: top.y - wh },
          { x: right.x, y: right.y - wh },
          { x: right.x + wallThick, y: right.y - wh - wallThick * 0.5 },
          { x: top.x, y: top.y - wh - wallThick }
        ],
        '#e8d8c1',
        'rgba(78, 56, 38, 0.35)',
        1
      );

      // Windows on back-left wall (tier-specific count & width)
      const wins = t.windows || [{ y0: 1.5, y1: 3.7 }];
      const wTop = 96 * cam.zoom;
      const wBot = 36 * cam.zoom;
      for (const win of wins) {
        const wA = gridToScreen(0, win.y0);
        const wB = gridToScreen(0, win.y1);
        drawPoly(
          [
            { x: wA.x, y: wA.y - wTop },
            { x: wB.x, y: wB.y - wTop },
            { x: wB.x, y: wB.y - wBot },
            { x: wA.x, y: wA.y - wBot }
          ],
          light.windowSky,
          t.brassTrim ? '#c79c52' : '#7d5f44',
          2.2 * cam.zoom
        );
        const wMidX = (wA.x + wB.x) * 0.5;
        const wMidY = (wA.y + wB.y) * 0.5;
        ctx.strokeStyle = t.brassTrim ? '#c79c52' : '#7d5f44';
        ctx.lineWidth = 1.6 * cam.zoom;
        ctx.beginPath();
        ctx.moveTo(wMidX, wMidY - wTop);
        ctx.lineTo(wMidX, wMidY - wBot);
        ctx.stroke();
      }

      // Floor tiles (tier-aware: interior wood/marble, bathroom tile, balcony deck, villa garden & animated pool)
      const inBox = (box, x, y) => box && x >= box.x0 && x <= box.x1 && y >= box.y0 && y <= box.y1;
      const floorA = t.floorA || light.floorA;
      const floorB = t.floorB || light.floorB;
      for (let gx = 0; gx < s; gx++) {
        for (let gy = 0; gy < s; gy++) {
          const p0 = gridToScreen(gx, gy);
          const p1 = gridToScreen(gx + 1, gy);
          const p2 = gridToScreen(gx + 1, gy + 1);
          const p3 = gridToScreen(gx, gy + 1);
          const alt = (gx + gy) % 2 === 0;
          let base = alt ? floorA : floorB;
          let stroke = 'rgba(92, 68, 46, 0.14)';

          if (inBox(t.poolZone, gx, gy)) {
            const wave = Math.sin((nowMs || 0) * 0.003 + gx * 0.9 + gy * 0.7) * 0.5 + 0.5;
            base = wave > 0.5 ? '#5cb8cf' : '#4faac2';
            stroke = 'rgba(220, 248, 255, 0.25)';
          } else if (inBox(t.gardenZone, gx, gy)) {
            base = alt ? '#769e66' : '#6b945c';
            stroke = 'rgba(48, 76, 40, 0.18)';
          } else if (inBox(t.balconyZone, gx, gy)) {
            base = alt ? '#bfa07e' : '#b49573';
            stroke = 'rgba(72, 52, 34, 0.20)';
          } else if (inBox(t.bathZone, gx, gy)) {
            base = alt ? '#d5e0e1' : '#c8d6d8';
          }
          drawPoly([p0, p1, p2, p3], base, stroke, 0.85);
        }
      }

      // Soft sunlight shaft from window in morning/afternoon
      if (light.period === 'Sáng' || light.period === 'Chiều') {
        ctx.save();
        const s1 = gridToScreen(0, 1.5);
        const s2 = gridToScreen(0, 3.7);
        const s3 = gridToScreen(2.7, 4.1);
        const s4 = gridToScreen(2.5, 1.9);
        drawPoly([s1, s2, s3, s4], 'rgba(255, 244, 212, 0.14)', null, 0);
        ctx.restore();
      }
    }

    function drawFurniturePiece(item, def, fp, isHovered, isSelected, light) {
      const gx = item.x;
      const gy = item.y;
      const w = fp.w;
      const h = fp.h;

      // Highlight tile footprint when hovered or selected
      if (!def.walkable && (isHovered || isSelected)) {
        const hp0 = gridToScreen(gx, gy);
        const hp1 = gridToScreen(gx + w, gy);
        const hp2 = gridToScreen(gx + w, gy + h);
        const hp3 = gridToScreen(gx, gy + h);
        drawPoly(
          [hp0, hp1, hp2, hp3],
          isSelected ? 'rgba(238, 194, 112, 0.28)' : 'rgba(238, 194, 112, 0.15)',
          isSelected ? '#f6cf7c' : 'rgba(246, 207, 124, 0.65)',
          1.6
        );
      }

      // v4.6.6 Semi-realistic WebP sprite rendering
      if (def.sprite) {
        const sp = getSprite(def.sprite);
        if (sp && sp.loaded && sp.img.naturalWidth > 0) {
          const frontBot = gridToScreen(gx + w, gy + h);
          const center = gridToScreen(gx + w * 0.5, gy + h * 0.5);
          const scale = def.spriteScale || 1.0;

          if (def.walkable) {
            // Flat floor rug stretched naturally across its isometric footprint
            const rugW = (w + h) * TILE_W * 0.44 * scale * cam.zoom;
            const rugH = rugW * (sp.img.naturalHeight / sp.img.naturalWidth);
            ctx.save();
            ctx.globalAlpha = 0.94;
            ctx.drawImage(sp.img, center.x - rugW * 0.5, center.y - rugH * 0.5 + (def.spriteOffsetY || 0) * cam.zoom, rugW, rugH);
            ctx.restore();
            return;
          }

          // Soft ambient contact shadow under furniture
          ctx.save();
          ctx.fillStyle = 'rgba(28, 18, 12, 0.20)';
          ctx.beginPath();
          ctx.ellipse(
            center.x,
            center.y + 4 * cam.zoom,
            (w + h) * 19 * cam.zoom,
            (w + h) * 9.5 * cam.zoom,
            0,
            0,
            Math.PI * 2
          );
          ctx.fill();
          ctx.restore();

          // Warm evening lamp glow pool for lighting items
          if ((def.emitsWarmLight || item.type === 'livestream_corner') && light.lampGlow > 0.15) {
            ctx.save();
            const gRad = 52 * cam.zoom;
            const grad = ctx.createRadialGradient(center.x, center.y - 36 * cam.zoom, 4, center.x, center.y - 36 * cam.zoom, gRad);
            grad.addColorStop(0, 'rgba(255, 222, 146, ' + (0.28 + light.lampGlow * 0.30).toFixed(2) + ')');
            grad.addColorStop(1, 'rgba(255, 222, 146, 0)');
            ctx.fillStyle = grad;
            ctx.beginPath();
            ctx.arc(center.x, center.y - 36 * cam.zoom, gRad, 0, Math.PI * 2);
            ctx.fill();
            ctx.restore();
          }

          const targetW = (w + h) * TILE_W * 0.48 * scale * cam.zoom;
          const targetH = targetW * (sp.img.naturalHeight / sp.img.naturalWidth);
          const drawX = center.x - targetW * 0.5;
          const drawY = frontBot.y - targetH + (def.spriteOffsetY || 10) * cam.zoom;

          ctx.save();
          if (isSelected) {
            ctx.shadowColor = 'rgba(246, 206, 120, 0.55)';
            ctx.shadowBlur = 12 * cam.zoom;
          }
          const toneObj = window.HomeFurniture && window.HomeFurniture.TONES && window.HomeFurniture.TONES[item.tone || 0];
          if (toneObj && toneObj.filter && toneObj.filter !== 'none') {
            ctx.filter = toneObj.filter;
          }
          const flip = Boolean(def.flipX) !== (((item.rot || 0) % 2) === 1);
          if (flip) {
            ctx.translate(center.x, 0);
            ctx.scale(-1, 1);
            ctx.drawImage(sp.img, -targetW * 0.5, drawY, targetW, targetH);
          } else {
            ctx.drawImage(sp.img, drawX, drawY, targetW, targetH);
          }
          ctx.restore();
          return;
        }
      }

      // Fallback architectural vector block while sprite loads
      if (def.walkable) {
        const p0 = gridToScreen(gx + 0.08, gy + 0.08);
        const p1 = gridToScreen(gx + w - 0.08, gy + 0.08);
        const p2 = gridToScreen(gx + w - 0.08, gy + h - 0.08);
        const p3 = gridToScreen(gx + 0.08, gy + h - 0.08);
        drawPoly([p0, p1, p2, p3], def.color, def.accent, 1.4 * cam.zoom);
        return;
      }

      const stroke = isSelected ? '#f6d186' : 'rgba(56, 39, 27, 0.48)';
      drawIsoBox(
        gx + 0.12,
        gy + 0.12,
        w - 0.24,
        h - 0.24,
        (def.heightPx || 28) * 0.65,
        shadeHex(def.color, 1.05),
        shadeHex(def.color, 0.88),
        shadeHex(def.color, 0.76),
        stroke
      );
    }

    function drawPlayer(player, nowMs, outfit) {
      const c = gridToScreen(player.x + 0.5, player.y + 0.5);
      const z = cam.zoom;
      const charSrc = window.HomeFurniture && window.HomeFurniture.CHARACTER_SPRITE;
      const sp = getSprite(charSrc);
      const activePose = player.moving
        ? (player.running ? 'run' : 'walk')
        : (player.pose || 'idle');

      ctx.save();
      let pillOffsetY = 96 * z;

      if (window.HomeChibiRig && typeof window.HomeChibiRig.draw === 'function') {
        window.HomeChibiRig.draw(ctx, {
          x: c.x,
          y: c.y,
          zoom: z,
          facingLeft: Boolean(player.facingLeft),
          state: activePose,
          prop: player.prop || null,
          nowMs: nowMs,
          headImg: (sp && sp.loaded && sp.img.naturalWidth > 0) ? sp.img : null,
          outfit: outfit || null
        });
        pillOffsetY = (activePose === 'lie' ? 56 : (activePose === 'sit' ? 88 : 104)) * z;
      } else {
        const bob = player.moving ? Math.abs(Math.sin(nowMs * 0.015)) * 5.5 * z : Math.sin(nowMs * 0.0032) * 1.1 * z;
        ctx.fillStyle = 'rgba(20, 12, 8, 0.34)';
        ctx.beginPath();
        ctx.ellipse(c.x, c.y + 2 * z, 15 * z, 7.5 * z, 0, 0, Math.PI * 2);
        ctx.fill();
        const baseY = c.y - bob;
        if (sp && sp.loaded && sp.img.naturalWidth > 0) {
          const targetH = 86 * z;
          const targetW = targetH * (sp.img.naturalWidth / sp.img.naturalHeight);
          ctx.save();
          if (player.facingLeft) {
            ctx.translate(c.x, 0);
            ctx.scale(-1, 1);
            ctx.drawImage(sp.img, -targetW * 0.5, baseY - targetH + 6 * z, targetW, targetH);
          } else {
            ctx.drawImage(sp.img, c.x - targetW * 0.5, baseY - targetH + 6 * z, targetW, targetH);
          }
          ctx.restore();
        }
        pillOffsetY = 96 * z + bob;
      }

      // Name pill above An Nhiên
      ctx.font = '600 ' + Math.max(10, Math.round(11 * z)) + 'px "Be Vietnam Pro", sans-serif';
      const label = 'An Nhiên';
      const tw = ctx.measureText(label).width;
      const px = c.x - tw * 0.5 - 7;
      const py = c.y - pillOffsetY;
      ctx.fillStyle = 'rgba(30, 21, 16, 0.86)';
      ctx.beginPath();
      ctx.roundRect(px, py, tw + 14, 18, 9);
      ctx.fill();
      ctx.strokeStyle = 'rgba(232, 192, 120, 0.65)';
      ctx.lineWidth = 1;
      ctx.stroke();
      ctx.fillStyle = '#fae8c8';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(label, c.x, py + 9.5);
      ctx.restore();
    }

    function drawPath(path) {
      if (!path || path.length < 2) return;
      ctx.save();
      ctx.strokeStyle = 'rgba(116, 194, 138, 0.88)';
      ctx.lineWidth = 3 * cam.zoom;
      ctx.setLineDash([6 * cam.zoom, 5 * cam.zoom]);
      ctx.beginPath();
      path.forEach((step, idx) => {
        const pt = gridToScreen(step.x + 0.5, step.y + 0.5);
        if (idx === 0) ctx.moveTo(pt.x, pt.y);
        else ctx.lineTo(pt.x, pt.y);
      });
      ctx.stroke();
      const dest = path[path.length - 1];
      const dp = gridToScreen(dest.x + 0.5, dest.y + 0.5);
      ctx.setLineDash([]);
      ctx.fillStyle = '#7cd196';
      ctx.beginPath();
      ctx.arc(dp.x, dp.y, 4.5 * cam.zoom, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }

    function drawItemLabel(item, def, fp, isSelected) {
      const topCenter = gridToScreen(item.x + fp.w * 0.5, item.y + fp.h * 0.5);
      const yOff = (def.heightPx || 44) * cam.zoom + 16;
      const text = def.name;
      ctx.save();
      ctx.font = '600 ' + Math.max(10, Math.round(11 * Math.min(1.15, cam.zoom))) + 'px "Be Vietnam Pro", sans-serif';
      const tw = ctx.measureText(text).width;
      const bw = tw + 14;
      const bh = 20;
      const bx = topCenter.x - bw * 0.5;
      const by = topCenter.y - yOff - bh * 0.5;
      ctx.fillStyle = isSelected ? 'rgba(218, 171, 93, 0.96)' : 'rgba(30, 21, 16, 0.82)';
      ctx.beginPath();
      ctx.roundRect(bx, by, bw, bh, 10);
      ctx.fill();
      ctx.strokeStyle = isSelected ? '#fff2d0' : 'rgba(216, 174, 104, 0.45)';
      ctx.lineWidth = 1;
      ctx.stroke();
      ctx.fillStyle = isSelected ? '#23160f' : '#f4e5cb';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(text, topCenter.x, by + bh * 0.5 + 0.5);
      ctx.restore();
    }

    function render(scene, nowMs) {
      gridSize = scene.gridSize || 8;
      cam.zoom += (cam.targetZoom - cam.zoom) * 0.22;

      ctx.save();
      ctx.scale(dpr, dpr);
      ctx.clearRect(0, 0, width, height);

      const light = getLightingProfile(scene.minutes);
      drawRoomShell(gridSize, light, scene.tier, nowMs);

      // Build Mode crisp grid overlay
      if (scene.buildMode) {
        for (let gx = 0; gx < gridSize; gx++) {
          for (let gy = 0; gy < gridSize; gy++) {
            const p0 = gridToScreen(gx, gy);
            const p1 = gridToScreen(gx + 1, gy);
            const p2 = gridToScreen(gx + 1, gy + 1);
            const p3 = gridToScreen(gx, gy + 1);
            drawPoly([p0, p1, p2, p3], null, 'rgba(244, 210, 144, 0.24)', 1);
          }
        }
      }

      // Hovered floor tile highlight
      if (scene.hoverTile) {
        const { x, y } = scene.hoverTile;
        const p0 = gridToScreen(x, y);
        const p1 = gridToScreen(x + 1, y);
        const p2 = gridToScreen(x + 1, y + 1);
        const p3 = gridToScreen(x, y + 1);
        drawPoly([p0, p1, p2, p3], 'rgba(244, 210, 144, 0.16)', 'rgba(244, 210, 144, 0.55)', 1.2);
      }

      // Walkable floor decor first (rugs)
      const items = scene.items || [];
      for (const item of items) {
        const def = window.HomeFurniture.getDef(item.type);
        if (!def || !def.walkable) continue;
        drawFurniturePiece(item, def, window.HomeFurniture.getFootprint(item), false, false, light);
      }

      // Walking path preview
      drawPath(scene.path);

      // Depth-sorted solid furniture + player
      const renderables = [];
      for (const item of items) {
        const def = window.HomeFurniture.getDef(item.type);
        if (!def || def.walkable) continue;
        const fp = window.HomeFurniture.getFootprint(item);
        renderables.push({
          kind: 'furniture',
          depth: item.x + fp.w + item.y + fp.h,
          item,
          def,
          fp
        });
      }
      renderables.push({
        kind: 'player',
        depth: scene.player.x + scene.player.y + 1.15
      });
      if (scene.guest && scene.guest.pos && window.HomeNpc && typeof window.HomeNpc.drawVisitor === 'function') {
        renderables.push({
          kind: 'visitor',
          depth: scene.guest.pos.x + scene.guest.pos.y + 1.15,
          guest: scene.guest
        });
      }

      renderables.sort((a, b) => a.depth - b.depth);

      for (const r of renderables) {
        if (r.kind === 'player') {
          drawPlayer(scene.player, nowMs, scene.outfit);
        } else if (r.kind === 'visitor') {
          window.HomeNpc.drawVisitor(ctx, gridToScreen, cam.zoom, r.guest, nowMs, Boolean(scene.hoverGuest));
        } else {
          const isHov = scene.hoverUid === r.item.uid;
          const isSel = scene.selectedUid === r.item.uid;
          drawFurniturePiece(r.item, r.def, r.fp, isHov, isSel, light);
        }
      }

      // Build Mode placement ghost preview (green = valid, red = blocked)
      if (scene.buildMode && scene.ghost) {
        const gh = scene.ghost;
        const gDef = window.HomeFurniture.getDef(gh.type);
        if (gDef) {
          const gFp = window.HomeFurniture.getFootprint(gh);
          const p0 = gridToScreen(gh.x, gh.y);
          const p1 = gridToScreen(gh.x + gFp.w, gh.y);
          const p2 = gridToScreen(gh.x + gFp.w, gh.y + gFp.h);
          const p3 = gridToScreen(gh.x, gh.y + gFp.h);
          drawPoly(
            [p0, p1, p2, p3],
            gh.valid ? 'rgba(92, 198, 128, 0.34)' : 'rgba(224, 86, 86, 0.40)',
            gh.valid ? '#8ef0ab' : '#ff9494',
            2
          );
          ctx.save();
          ctx.globalAlpha = gh.valid ? 0.78 : 0.45;
          drawFurniturePiece(gh, gDef, gFp, false, false, light);
          ctx.restore();
        }
      }

      // Ambient time-of-day wash
      ctx.fillStyle = light.ambient;
      ctx.fillRect(0, 0, width, height);

      // v4.6.6 In-room activity progress bubble above An Nhiên
      if (scene.activity) {
        const act = scene.activity;
        const pc = gridToScreen(scene.player.x + 0.5, scene.player.y + 0.5);
        const bx = pc.x;
        const by = pc.y - 120 * cam.zoom;
        const label = act.verb || 'Đang thực hiện...';
        ctx.save();
        ctx.font = '600 11.5px "Be Vietnam Pro", sans-serif';
        const tw = Math.max(108, ctx.measureText(label).width + 24);
        const bh = 34;
        ctx.fillStyle = 'rgba(28, 20, 15, 0.94)';
        ctx.beginPath();
        ctx.roundRect(bx - tw * 0.5, by - bh * 0.5, tw, bh, 12);
        ctx.fill();
        ctx.strokeStyle = 'rgba(236, 194, 118, 0.72)';
        ctx.lineWidth = 1.2;
        ctx.stroke();
        ctx.fillStyle = '#fae8c8';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'top';
        ctx.fillText(label, bx, by - bh * 0.5 + 6);
        const barW = tw - 22;
        const barX = bx - barW * 0.5;
        const barY = by + 5;
        ctx.fillStyle = 'rgba(255, 245, 230, 0.14)';
        ctx.beginPath();
        ctx.roundRect(barX, barY, barW, 5, 3);
        ctx.fill();
        const prog = Math.max(0.04, Math.min(1, act.progress || 0));
        ctx.fillStyle = '#e8ba6c';
        ctx.beginPath();
        ctx.roundRect(barX, barY, barW * prog, 5, 3);
        ctx.fill();
        ctx.restore();
      }

      // v4.6.6 Floating +stat popups
      if (scene.floaters && scene.floaters.length > 0) {
        for (const fl of scene.floaters) {
          const fc = gridToScreen(fl.gx + 0.5, fl.gy + 0.5);
          const alpha = Math.max(0, Math.min(1, 1 - fl.age / fl.ttl));
          const lift = fl.age * 36 + (fl.idx || 0) * 20;
          ctx.save();
          ctx.globalAlpha = alpha;
          ctx.font = '700 12px "Be Vietnam Pro", sans-serif';
          const tw = ctx.measureText(fl.text).width + 16;
          const fx = fc.x - tw * 0.5;
          const fy = fc.y - 116 * cam.zoom - lift;
          ctx.fillStyle = 'rgba(26, 18, 14, 0.90)';
          ctx.beginPath();
          ctx.roundRect(fx, fy, tw, 22, 11);
          ctx.fill();
          ctx.strokeStyle = fl.color || '#f4cd82';
          ctx.lineWidth = 1;
          ctx.stroke();
          ctx.fillStyle = fl.color || '#f4cd82';
          ctx.textAlign = 'center';
          ctx.textBaseline = 'middle';
          ctx.fillText(fl.text, fc.x, fy + 11.5);
          ctx.restore();
        }
      }

      // Labels on top
      for (const item of items) {
        const def = window.HomeFurniture.getDef(item.type);
        if (!def || def.walkable) continue;
        const isSel = scene.selectedUid === item.uid;
        const isHov = scene.hoverUid === item.uid;
        if (scene.showLabels || isSel || isHov) {
          drawItemLabel(item, def, window.HomeFurniture.getFootprint(item), isSel);
        }
      }

      ctx.restore();
      return light;
    }

    function setZoom(delta) {
      cam.targetZoom = Math.max(cam.minZoom, Math.min(cam.maxZoom, cam.targetZoom + delta));
    }

    function panBy(dx, dy) {
      const limX = Math.max(280, gridSize * 38);
      const limY = Math.max(220, gridSize * 26);
      cam.panX = Math.max(-limX, Math.min(limX, cam.panX + dx));
      cam.panY = Math.max(-limY, Math.min(limY, cam.panY + dy));
    }

    return {
      resize,
      autoFit,
      render,
      preloadAssets,
      gridToScreen,
      screenToGrid,
      setZoom,
      panBy,
      getLightingProfile,
      getCamera: () => cam
    };
  }

  window.HomeRenderer = {
    createRenderer,
    getLightingProfile,
    preloadAssets
  };
})();
