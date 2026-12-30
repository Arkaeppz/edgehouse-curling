// Rink renderer v2: painted arena night. The sheet is the stage (71% of
// frame, edge to edge); top bar and dilemma strip are slim broadcast
// overlays. Pebbled ice with floodlight sheen, gradient house rings,
// granite stones with handles, human sweepers with brooms on the ice,
// glossy brush trail, vignette. Law arithmetic 3/2/1/0 reads at 768x480.
'use strict';
const INK = '#06122b';
function seeded(seed) { let s = seed; return () => (s = (s * 16807) % 2147483647) / 2147483647; }

function drawRink(ctx, G) {
  drawArena(ctx);
  drawSheet(ctx, G);
  drawBrushTrail(ctx);
  for (const s of G.stones) drawStone(ctx, s, G);
  if (G.aim) drawAim(ctx, G);
  if (G.sweepers) drawSweepers(ctx, G);
  drawTopBar(ctx, G);
  drawDilemmaStrip(ctx, G);
  // Vignette: arena darkness closing in at the corners.
  const v = ctx.createRadialGradient(640, 240, 380, 640, 240, 860);
  v.addColorStop(0, 'rgba(2,6,20,0)'); v.addColorStop(1, 'rgba(2,6,20,0.55)');
  ctx.fillStyle = v; ctx.fillRect(0, 0, 1280, 480);
}

function drawArena(ctx) {
  const bg = ctx.createLinearGradient(0, 0, 0, 480);
  bg.addColorStop(0, '#0b1734'); bg.addColorStop(0.5, '#12244d'); bg.addColorStop(1, '#060d22');
  ctx.fillStyle = bg; ctx.fillRect(0, 0, 1280, 480);
  // Crowd banks top and bottom: thousands of dim heads, a few lit signs.
  const rnd = seeded(7);
  for (let i = 0; i < 2600; i++) {
    const top = rnd() < 0.55;
    const y = top ? rnd() * 54 : 414 + rnd() * 62;
    ctx.fillStyle = `hsla(${210 + rnd() * 60},${30 + rnd() * 50}%,${38 + rnd() * 42}%,${0.25 + rnd() * 0.6})`;
    ctx.beginPath(); ctx.arc(rnd() * 1280, y, 1.6 + rnd() * 1.8, 0, 7); ctx.fill();
  }
  // Floodlight cones raking down onto the sheet.
  for (const fx of [150, 640, 1130]) {
    const cone = ctx.createLinearGradient(fx, 0, fx, 420);
    cone.addColorStop(0, 'rgba(190,220,255,0.20)'); cone.addColorStop(1, 'rgba(190,220,255,0)');
    ctx.fillStyle = cone;
    ctx.beginPath(); ctx.moveTo(fx - 26, 0); ctx.lineTo(fx + 26, 0);
    ctx.lineTo(fx + 300, 420); ctx.lineTo(fx - 300, 420); ctx.closePath(); ctx.fill();
    const lamp = ctx.createRadialGradient(fx, 6, 2, fx, 6, 46);
    lamp.addColorStop(0, 'rgba(255,255,240,0.95)'); lamp.addColorStop(1, 'rgba(255,255,240,0)');
    ctx.fillStyle = lamp; ctx.beginPath(); ctx.arc(fx, 6, 46, 0, 7); ctx.fill();
  }
  const glow = ctx.createRadialGradient(HOUSE.x, HOUSE.y, 60, HOUSE.x, HOUSE.y, 520);
  glow.addColorStop(0, 'rgba(160,205,255,0.34)'); glow.addColorStop(1, 'rgba(160,205,255,0)');
  ctx.fillStyle = glow; ctx.fillRect(0, 0, 1280, 480);
}

function drawSheet(ctx, G) {
  const { x0, x1, y0, y1 } = SHEET;
  // Boards: dark timber frame with a gold pinstripe, sheet sits inside it.
  ctx.fillStyle = '#1a2c52'; roundRect(ctx, x0 - 10, y0 - 10, x1 - x0 + 20, y1 - y0 + 20, 16); ctx.fill();
  ctx.strokeStyle = 'rgba(255,210,62,0.75)'; ctx.lineWidth = 3;
  roundRect(ctx, x0 - 10, y0 - 10, x1 - x0 + 20, y1 - y0 + 20, 16); ctx.stroke();
  ctx.save(); roundRect(ctx, x0, y0, x1 - x0, y1 - y0, 10); ctx.clip();
  // Ice body: diagonal painted gradient, brighter under the house lights.
  const ice = ctx.createLinearGradient(x0, y0, x1, y1);
  ice.addColorStop(0, '#a9c8e8'); ice.addColorStop(0.35, '#d9ecfc');
  ice.addColorStop(0.72, '#eef7ff'); ice.addColorStop(1, '#b4d2f0');
  ctx.fillStyle = ice; ctx.fillRect(x0, y0, x1 - x0, y1 - y0);
  const rnd = seeded(31);
  // Large soft melt blotches so the surface is painted, not flat.
  for (let i = 0; i < 46; i++) {
    const bx = x0 + rnd() * (x1 - x0), by = y0 + rnd() * (y1 - y0), br = 60 + rnd() * 190;
    const b = ctx.createRadialGradient(bx, by, 4, bx, by, br);
    const tone = rnd() < 0.5 ? '255,255,255' : '110,160,215';
    b.addColorStop(0, `rgba(${tone},${0.05 + rnd() * 0.10})`); b.addColorStop(1, `rgba(${tone},0)`);
    ctx.fillStyle = b; ctx.beginPath(); ctx.arc(bx, by, br, 0, 7); ctx.fill();
  }
  // Floodlight sheen: long glossy bands running down the sheet.
  for (let i = 0; i < 7; i++) {
    const sy = y0 + 26 + i * 46 + rnd() * 14;
    const sheen = ctx.createLinearGradient(x0, sy, x1, sy);
    sheen.addColorStop(0, 'rgba(255,255,255,0)');
    sheen.addColorStop(0.45 + rnd() * 0.2, `rgba(255,255,255,${0.10 + rnd() * 0.13})`);
    sheen.addColorStop(1, 'rgba(255,255,255,0)');
    ctx.fillStyle = sheen; ctx.fillRect(x0, sy, x1 - x0, 13 + rnd() * 16);
  }
  // Pebble: dense droplet speckle, bright tops and blue shadow specks.
  for (let i = 0; i < 5200; i++) {
    const px = x0 + rnd() * (x1 - x0), py = y0 + rnd() * (y1 - y0);
    ctx.fillStyle = rnd() < 0.72
      ? `rgba(255,255,255,${0.12 + rnd() * 0.34})`
      : `rgba(80,130,190,${0.10 + rnd() * 0.22})`;
    ctx.beginPath(); ctx.arc(px, py, 0.8 + rnd() * 1.7, 0, 7); ctx.fill();
  }
  // Skate scratches and old stone tracks, curved with the curl.
  for (let i = 0; i < 34; i++) {
    const y = y0 + 14 + rnd() * (y1 - y0 - 28);
    ctx.strokeStyle = `rgba(105,155,210,${0.16 + rnd() * 0.22})`;
    ctx.lineWidth = 1 + rnd() * 2;
    ctx.beginPath(); ctx.moveTo(x0 + rnd() * 260, y);
    ctx.bezierCurveTo(430, y + rnd() * 34 - 17, 820, y + rnd() * 34 - 17, x1 - rnd() * 180, y);
    ctx.stroke();
  }
  // Arena wordmark painted under the ice, broadcast style.
  ctx.save();
  ctx.translate(560, HOUSE.y + 6); ctx.rotate(-0.012);
  ctx.font = '900 italic 54px system-ui'; ctx.textAlign = 'center';
  ctx.fillStyle = 'rgba(24,72,140,0.13)';
  ctx.fillText('EDGEHOUSE ARENA', 0, 0);
  ctx.font = '800 19px system-ui'; ctx.fillStyle = 'rgba(150,104,20,0.30)';
  ctx.fillText('· PLAY THE RIM ·', 0, 30);
  ctx.restore(); ctx.textAlign = 'left';
  // Painted lines with soft edges: centre, hog, tee, back.
  ctx.lineCap = 'round';
  ctx.strokeStyle = 'rgba(38,92,168,0.50)'; ctx.lineWidth = 4; line(ctx, x0, HOUSE.y, x1, HOUSE.y);
  ctx.strokeStyle = 'rgba(205,52,58,0.72)'; ctx.lineWidth = 6; line(ctx, 336, y0, 336, y1);
  ctx.strokeStyle = 'rgba(38,92,168,0.55)'; ctx.lineWidth = 4; line(ctx, HOUSE.x, y0, HOUSE.x, y1);
  ctx.strokeStyle = 'rgba(205,52,58,0.45)'; line(ctx, 1216, y0, 1216, y1);
  ctx.font = '800 15px system-ui'; ctx.fillStyle = 'rgba(30,70,130,0.85)';
  ctx.fillText('HOG LINE', 300, y0 + 22);
  ctx.fillText('HACK', HACK.x - 20, y1 - 12);
  // Hack: rubber foothold with a shadow.
  ctx.fillStyle = 'rgba(20,45,85,0.35)'; roundRect(ctx, HACK.x - 30, HOUSE.y - 4, 60, 16, 6); ctx.fill();
  const hack = ctx.createLinearGradient(HACK.x, HOUSE.y - 9, HACK.x, HOUSE.y + 9);
  hack.addColorStop(0, '#46648c'); hack.addColorStop(1, '#22364f');
  ctx.fillStyle = hack; roundRect(ctx, HACK.x - 30, HOUSE.y - 9, 60, 16, 6); ctx.fill();
  drawHouse(ctx, G);
  // Frost creeping in from the sheet edges.
  const frost = ctx.createLinearGradient(0, y0, 0, y1);
  frost.addColorStop(0, 'rgba(255,255,255,0.5)'); frost.addColorStop(0.09, 'rgba(255,255,255,0)');
  frost.addColorStop(0.91, 'rgba(255,255,255,0)'); frost.addColorStop(1, 'rgba(255,255,255,0.5)');
  ctx.fillStyle = frost; ctx.fillRect(x0, y0, x1 - x0, y1 - y0);
  ctx.restore();
}

function drawHouse(ctx, G) {
  // Gradient rings, outside in: paying edge, 8ft, 4ft, button trap.
  const stops = [
    ['#5aa9f2', '#1a5fc0'], ['#ffffff', '#cfe2f4'], ['#f0564f', '#b81f2a'], ['#ffe066', '#e8a812'],
  ];
  for (let i = 0; i < 4; i++) {
    const g = ctx.createRadialGradient(HOUSE.x - 40, HOUSE.y - 46, 10, HOUSE.x, HOUSE.y, RINGS[i].r);
    g.addColorStop(0, stops[i][0]); g.addColorStop(1, stops[i][1]);
    ctx.beginPath(); ctx.arc(HOUSE.x, HOUSE.y, RINGS[i].r, 0, 7);
    ctx.fillStyle = g; ctx.fill();
    ctx.lineWidth = 3; ctx.strokeStyle = 'rgba(10,32,72,0.55)'; ctx.stroke();
    // Inner shadow so each ring sits painted under the ice.
    ctx.beginPath(); ctx.arc(HOUSE.x, HOUSE.y, RINGS[i].r - 5, 0, 7);
    ctx.lineWidth = 7; ctx.strokeStyle = 'rgba(10,32,72,0.16)'; ctx.stroke();
  }
  // Pebble speckle over the paint.
  const rnd = seeded(97);
  ctx.save(); ctx.beginPath(); ctx.arc(HOUSE.x, HOUSE.y, RINGS[0].r, 0, 7); ctx.clip();
  for (let i = 0; i < 1500; i++) {
    const a = rnd() * Math.PI * 2, r = Math.sqrt(rnd()) * RINGS[0].r;
    ctx.fillStyle = `rgba(255,255,255,${0.08 + rnd() * 0.26})`;
    ctx.beginPath(); ctx.arc(HOUSE.x + Math.cos(a) * r, HOUSE.y + Math.sin(a) * r, 0.8 + rnd() * 1.6, 0, 7); ctx.fill();
  }
  // Sheen sweep across the house.
  const sheen = ctx.createLinearGradient(HOUSE.x - 160, HOUSE.y - 160, HOUSE.x + 160, HOUSE.y + 160);
  sheen.addColorStop(0, 'rgba(255,255,255,0.30)'); sheen.addColorStop(0.45, 'rgba(255,255,255,0.02)');
  sheen.addColorStop(1, 'rgba(20,50,110,0.16)');
  ctx.fillStyle = sheen; ctx.fillRect(HOUSE.x - 165, HOUSE.y - 165, 330, 330);
  ctx.restore();
  // The paying rim burns gold; tick marks like a broadcast target.
  ctx.beginPath(); ctx.arc(HOUSE.x, HOUSE.y, 138, 0, 7);
  ctx.lineWidth = 34; ctx.strokeStyle = 'rgba(255,205,40,0.13)'; ctx.stroke();
  ctx.beginPath(); ctx.arc(HOUSE.x, HOUSE.y, 158, 0, 7);
  ctx.lineWidth = 5; ctx.strokeStyle = 'rgba(255,214,64,0.95)'; ctx.stroke();
  ctx.strokeStyle = 'rgba(255,224,110,0.95)'; ctx.lineWidth = 4;
  for (let i = 0; i < 24; i++) {
    const a = i / 24 * Math.PI * 2;
    line(ctx, HOUSE.x + Math.cos(a) * 152, HOUSE.y + Math.sin(a) * 152,
         HOUSE.x + Math.cos(a) * 164, HOUSE.y + Math.sin(a) * 164);
  }
  // Button trap hatching.
  ctx.save(); ctx.beginPath(); ctx.arc(HOUSE.x, HOUSE.y, RINGS[3].r, 0, 7); ctx.clip();
  ctx.strokeStyle = 'rgba(96,58,0,0.70)'; ctx.lineWidth = 6;
  for (let d = -70; d < 70; d += 14) line(ctx, HOUSE.x + d, HOUSE.y - 46, HOUSE.x + d + 46, HOUSE.y + 46);
  ctx.restore();
  ctx.beginPath(); ctx.arc(HOUSE.x, HOUSE.y, RINGS[3].r, 0, 7);
  ctx.lineWidth = 3.5; ctx.strokeStyle = 'rgba(96,58,0,0.8)'; ctx.stroke();
  // Ring arithmetic on pill badges: 3 / 2 / 1 / 0, readable at judge size.
  ringBadge(ctx, 'EDGE = 3', HOUSE.x - 128, HOUSE.y + 128, '#ffd23e', INK, 25);
  ringBadge(ctx, '2', HOUSE.x + 44, HOUSE.y + 98, '#ffffff', '#1550a8', 30);
  ringBadge(ctx, '1', HOUSE.x - 54, HOUSE.y - 54, '#ffffff', '#b81f2a', 28);
  ctx.textAlign = 'center';
  ctx.font = '900 38px system-ui';
  ctx.lineWidth = 6; ctx.strokeStyle = 'rgba(255,244,200,0.9)';
  ctx.strokeText('0', HOUSE.x, HOUSE.y + 14);
  ctx.fillStyle = '#4a3200'; ctx.fillText('0', HOUSE.x, HOUSE.y + 14);
  ctx.font = '900 16px system-ui'; ctx.fillStyle = '#4a3200';
  ctx.fillText('BUTTON', HOUSE.x, HOUSE.y + 64);
  ctx.textAlign = 'left';
}
function ringBadge(ctx, t, x, y, bg, fg, size) {
  ctx.font = `900 ${size}px system-ui`;
  const w = ctx.measureText(t).width + 22, h = size + 13;
  ctx.fillStyle = 'rgba(6,18,43,0.45)'; roundRect(ctx, x - w / 2 + 3, y - h / 2 + 4, w, h, h / 2); ctx.fill();
  const g = ctx.createLinearGradient(0, y - h / 2, 0, y + h / 2);
  g.addColorStop(0, bg); g.addColorStop(1, shade(bg, -38));
  ctx.fillStyle = g; roundRect(ctx, x - w / 2, y - h / 2, w, h, h / 2); ctx.fill();
  ctx.lineWidth = 2.5; ctx.strokeStyle = 'rgba(6,18,43,0.75)';
  roundRect(ctx, x - w / 2, y - h / 2, w, h, h / 2); ctx.stroke();
  ctx.textAlign = 'center'; ctx.fillStyle = fg;
  ctx.fillText(t, x, y + size * 0.36); ctx.textAlign = 'left';
}
function shade(hex, amt) {
  const n = parseInt(hex.slice(1), 16);
  const c = v => Math.max(0, Math.min(255, v + amt));
  return `rgb(${c(n >> 16)},${c(n >> 8 & 255)},${c(n & 255)})`;
}

function drawBrushTrail(ctx) {
  // Glossy swept lane: overlapping polished ellipses + bristle streaks.
  for (let i = 0; i < brushTrail.length; i++) {
    const p = brushTrail[i], fade = 0.25 + 0.75 * (i / Math.max(1, brushTrail.length));
    ctx.save(); ctx.translate(p.x, p.y); ctx.rotate(p.a);
    const g = ctx.createRadialGradient(0, 0, 2, 0, 0, 30);
    g.addColorStop(0, `rgba(255,255,255,${0.46 * fade})`);
    g.addColorStop(0.65, `rgba(215,238,255,${0.24 * fade})`);
    g.addColorStop(1, 'rgba(215,238,255,0)');
    ctx.fillStyle = g;
    ctx.beginPath(); ctx.ellipse(0, 0, 30, 15, 0, 0, 7); ctx.fill();
    ctx.strokeStyle = `rgba(255,255,255,${0.35 * fade})`; ctx.lineWidth = 1.4;
    for (const off of [-9, -4, 1, 6, 11]) line(ctx, -24, off, 24, off + (off % 3));
    ctx.restore();
  }
}

function drawStone(ctx, s, G) {
  const team = s.team === 'you' ? '#2470d8' : '#e5484d';
  // Contact shadow + reflected smear on the ice.
  ctx.beginPath(); ctx.ellipse(s.x + 5, s.y + 10, STONE_R + 3, STONE_R * 0.52, 0, 0, 7);
  ctx.fillStyle = 'rgba(16,42,84,0.42)'; ctx.fill();
  ctx.beginPath(); ctx.ellipse(s.x, s.y + STONE_R + 8, STONE_R * 0.8, 5, 0, 0, 7);
  ctx.fillStyle = 'rgba(255,255,255,0.35)'; ctx.fill();
  // Granite body with speckle and a polished bevel.
  const g = ctx.createRadialGradient(s.x - 7, s.y - 8, 3, s.x, s.y, STONE_R + 3);
  g.addColorStop(0, '#ffffff'); g.addColorStop(0.55, '#d7e3f0'); g.addColorStop(0.85, '#93a9c0'); g.addColorStop(1, '#5d748e');
  ctx.beginPath(); ctx.arc(s.x, s.y, STONE_R, 0, 7); ctx.fillStyle = g; ctx.fill();
  ctx.save(); ctx.beginPath(); ctx.arc(s.x, s.y, STONE_R, 0, 7); ctx.clip();
  const rnd = seeded(500 + Math.round(s.x) * 3 + Math.round(s.y));
  for (let i = 0; i < 90; i++) {
    const a = rnd() * Math.PI * 2, r = Math.sqrt(rnd()) * STONE_R;
    ctx.fillStyle = rnd() < 0.5 ? 'rgba(70,95,125,0.5)' : 'rgba(255,255,255,0.65)';
    ctx.fillRect(s.x + Math.cos(a) * r, s.y + Math.sin(a) * r, 1.8, 1.8);
  }
  ctx.restore();
  ctx.lineWidth = 2.5; ctx.strokeStyle = '#33465e';
  ctx.beginPath(); ctx.arc(s.x, s.y, STONE_R, 0, 7); ctx.stroke();
  ctx.beginPath(); ctx.arc(s.x, s.y, STONE_R - 4.5, 0, 7);
  ctx.lineWidth = 2; ctx.strokeStyle = 'rgba(255,255,255,0.55)'; ctx.stroke();
  // Coloured top disc, handle bar on two posts, specular hit.
  const disc = ctx.createRadialGradient(s.x - 4, s.y - 5, 2, s.x, s.y, 12.5);
  disc.addColorStop(0, shade(team, 62)); disc.addColorStop(1, shade(team, -34));
  ctx.beginPath(); ctx.arc(s.x, s.y, 12, 0, 7); ctx.fillStyle = disc; ctx.fill();
  ctx.lineWidth = 2; ctx.strokeStyle = 'rgba(0,0,0,0.4)'; ctx.stroke();
  ctx.fillStyle = '#2c3e55';
  roundRect(ctx, s.x - 9.5, s.y - 3, 4, 7, 2); ctx.fill();
  roundRect(ctx, s.x + 5.5, s.y - 3, 4, 7, 2); ctx.fill();
  const bar = ctx.createLinearGradient(0, s.y - 8, 0, s.y - 1);
  bar.addColorStop(0, '#5a718c'); bar.addColorStop(1, '#22344c');
  ctx.fillStyle = bar; roundRect(ctx, s.x - 11, s.y - 8.5, 22, 7, 3.5); ctx.fill();
  ctx.beginPath(); ctx.ellipse(s.x - 7, s.y - 10, 6.5, 3.4, -0.6, 0, 7);
  ctx.fillStyle = 'rgba(255,255,255,0.85)'; ctx.fill();
  // Value tag for stones sitting in the house.
  const v = ringValueAt(s.x, s.y);
  if (!s.moving && Math.hypot(s.x - HOUSE.x, s.y - HOUSE.y) <= RINGS[0].r + 4) {
    const t = v === 0 ? '0 TRAP' : '+' + v;
    ctx.font = '900 19px system-ui';
    const w = ctx.measureText(t).width + 16;
    const tx = s.x, ty = s.y - STONE_R - 17;
    ctx.fillStyle = v === 0 ? '#ffd23e' : 'rgba(6,18,43,0.92)';
    roundRect(ctx, tx - w / 2, ty - 14, w, 26, 8); ctx.fill();
    ctx.lineWidth = 2; ctx.strokeStyle = v === 0 ? '#8a6400' : '#ffd23e';
    roundRect(ctx, tx - w / 2, ty - 14, w, 26, 8); ctx.stroke();
    ctx.textAlign = 'center';
    ctx.fillStyle = v === 0 ? '#4a3200' : '#ffffff';
    ctx.fillText(t, tx, ty + 5); ctx.textAlign = 'left';
  }
}

function drawAim(ctx, G) {
  const a = G.aim;
  // Glowing dashed line of delivery, curving with the spin.
  ctx.save();
  ctx.shadowColor = 'rgba(255,190,30,0.9)'; ctx.shadowBlur = 9;
  ctx.setLineDash([12, 8]); ctx.lineWidth = 4.5; ctx.strokeStyle = '#ffd23e';
  ctx.beginPath(); ctx.moveTo(HACK.x + 16, HACK.y);
  ctx.quadraticCurveTo((HACK.x + a.tx) / 2, (HACK.y + a.ty) / 2 + a.spin * 48, a.tx, a.ty);
  ctx.stroke(); ctx.restore(); ctx.setLineDash([]);
  // Target reticle: double ring + cross ticks.
  ctx.strokeStyle = '#ffd23e'; ctx.lineWidth = 4;
  ctx.beginPath(); ctx.arc(a.tx, a.ty, 26, 0, 7); ctx.stroke();
  ctx.lineWidth = 2.5;
  ctx.beginPath(); ctx.arc(a.tx, a.ty, 17, 0, 7); ctx.stroke();
  for (const [dx, dy] of [[0, -34], [0, 34], [-34, 0], [34, 0]])
    line(ctx, a.tx + dx * 0.78, a.ty + dy * 0.78, a.tx + dx, a.ty + dy);
  // Label pill, clamped inside the sheet so it never clips.
  ctx.font = '900 21px system-ui';
  const w = ctx.measureText(a.label).width + 26;
  const lx = Math.max(24, Math.min(a.tx - w - 46, 1256 - w));
  const ly = Math.max(68, a.ty - 62);
  ctx.fillStyle = 'rgba(6,18,43,0.94)'; roundRect(ctx, lx, ly, w, 34, 10); ctx.fill();
  ctx.lineWidth = 2.5; ctx.strokeStyle = '#ffd23e'; roundRect(ctx, lx, ly, w, 34, 10); ctx.stroke();
  ctx.fillStyle = '#ffd23e'; ctx.textAlign = 'center';
  ctx.fillText(a.label, lx + w / 2, ly + 24); ctx.textAlign = 'left';
  // Weight meter: slim broadcast bar hugging the bottom-left sheet edge.
  const mx = 44, my = 356;
  ctx.fillStyle = 'rgba(6,18,43,0.88)'; roundRect(ctx, mx, my, 252, 44, 10); ctx.fill();
  ctx.lineWidth = 2; ctx.strokeStyle = 'rgba(159,194,238,0.8)';
  roundRect(ctx, mx, my, 252, 44, 10); ctx.stroke();
  ctx.font = '900 16px system-ui'; ctx.fillStyle = '#ffffff';
  ctx.fillText('WEIGHT', mx + 14, my + 19);
  ctx.font = '800 15px system-ui'; ctx.fillStyle = '#9fc2ee';
  ctx.fillText(Math.round(a.weight * 100) + '%', mx + 196, my + 19);
  ctx.fillStyle = '#22365a'; roundRect(ctx, mx + 14, my + 26, 224, 11, 5.5); ctx.fill();
  const wg = ctx.createLinearGradient(mx, 0, mx + 238, 0);
  wg.addColorStop(0, '#ffb02e'); wg.addColorStop(1, '#ffd23e');
  ctx.fillStyle = wg; roundRect(ctx, mx + 14, my + 26, 224 * a.weight, 11, 5.5); ctx.fill();
}

// Human figure, ~84px: shoes on the ice, bent legs, team jacket, arms
// driving a broom whose head sits flat on the sheet. flip mirrors the pose.
function drawFigure(ctx, x, y, team, flip, pose) {
  const kit = team === 'you' ? '#2470d8' : '#e5484d';
  ctx.save(); ctx.translate(x, y); ctx.scale(flip, 1);
  ctx.beginPath(); ctx.ellipse(6, 40, 30, 8, 0, 0, 7);
  ctx.fillStyle = 'rgba(16,42,84,0.40)'; ctx.fill();
  ctx.lineCap = 'round';
  // Legs: dark trousers, knees bent into the sweep stride.
  ctx.strokeStyle = '#1b2c49'; ctx.lineWidth = 10;
  line(ctx, -2, 6, -16, 24); line(ctx, -16, 24, -20, 39);
  line(ctx, 4, 6, 18, 20); line(ctx, 18, 20, 26, 38);
  // Shoes with pale soles gripping the ice.
  ctx.fillStyle = '#101c30';
  roundRect(ctx, -30, 37, 20, 7, 3); ctx.fill();
  roundRect(ctx, 18, 36, 20, 7, 3); ctx.fill();
  ctx.fillStyle = '#e8f2fd';
  ctx.fillRect(-30, 42, 20, 2.5); ctx.fillRect(18, 41, 20, 2.5);
  // Jacket torso leaning into the shot, team colour with a chest stripe.
  const torso = ctx.createLinearGradient(-14, -34, 22, 10);
  torso.addColorStop(0, shade(kit, 46)); torso.addColorStop(1, shade(kit, -42));
  ctx.fillStyle = torso;
  ctx.beginPath();
  ctx.moveTo(-13, 10); ctx.lineTo(-6, -26); ctx.lineTo(14, -32);
  ctx.lineTo(24, -14); ctx.lineTo(14, 10); ctx.closePath(); ctx.fill();
  ctx.strokeStyle = 'rgba(255,255,255,0.85)'; ctx.lineWidth = 4;
  line(ctx, -9, -8, 19, -14);
  ctx.strokeStyle = 'rgba(6,18,43,0.55)'; ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(-13, 10); ctx.lineTo(-6, -26); ctx.lineTo(14, -32);
  ctx.lineTo(24, -14); ctx.lineTo(14, 10); ctx.closePath(); ctx.stroke();
  // Head: skin, hair under a team cap, ear flap.
  ctx.beginPath(); ctx.arc(17, -42, 11, 0, 7); ctx.fillStyle = '#f0bd93'; ctx.fill();
  ctx.beginPath(); ctx.arc(17, -45, 11, Math.PI * 0.95, Math.PI * 2.05);
  ctx.fillStyle = shade(kit, -30); ctx.fill();
  ctx.fillStyle = shade(kit, -30); roundRect(ctx, 22, -48, 15, 5, 2.5); ctx.fill();
  ctx.beginPath(); ctx.arc(13, -40, 3.4, 0, 7); ctx.fillStyle = '#e0a87e'; ctx.fill();
  if (pose === 'sweep') {
    // Both arms drive the broom; head of the brush flat ahead on the ice.
    ctx.strokeStyle = shade(kit, -18); ctx.lineWidth = 8;
    line(ctx, 16, -24, 34, -6); line(ctx, 10, -18, 30, 4);
    ctx.strokeStyle = '#8a5a2b'; ctx.lineWidth = 5;
    line(ctx, 26, -14, 52, 30);
    ctx.fillStyle = '#f0bd93';
    ctx.beginPath(); ctx.arc(33, -7, 4.6, 0, 7); ctx.fill();
    ctx.beginPath(); ctx.arc(31, 3, 4.6, 0, 7); ctx.fill();
    const head = ctx.createLinearGradient(40, 28, 74, 40);
    head.addColorStop(0, '#ffe066'); head.addColorStop(1, '#e8a812');
    ctx.fillStyle = head; roundRect(ctx, 40, 29, 34, 11, 4); ctx.fill();
    ctx.strokeStyle = 'rgba(96,58,0,0.8)'; ctx.lineWidth = 2;
    for (let i = 0; i < 6; i++) line(ctx, 45 + i * 5.4, 40, 44 + i * 5.4, 45);
    // Ice spray kicked up by the brush.
    ctx.fillStyle = 'rgba(255,255,255,0.8)';
    const rnd = seeded(Math.round(x) + 3);
    for (let i = 0; i < 16; i++) {
      ctx.beginPath();
      ctx.arc(42 + rnd() * 40, 26 + rnd() * 16, 1 + rnd() * 2, 0, 7); ctx.fill();
    }
  } else { // skip: broom planted, free arm pointing the line
    ctx.strokeStyle = shade(kit, -18); ctx.lineWidth = 8;
    line(ctx, 14, -24, 30, -34);
    line(ctx, 8, -18, 18, 2);
    ctx.strokeStyle = '#8a5a2b'; ctx.lineWidth = 5;
    line(ctx, 16, -6, 26, 38);
    ctx.fillStyle = '#ffd23e'; roundRect(ctx, 18, 36, 26, 9, 4); ctx.fill();
    ctx.fillStyle = '#f0bd93';
    ctx.beginPath(); ctx.arc(32, -35, 4.6, 0, 7); ctx.fill();
  }
  ctx.restore();
}
function drawSweepers(ctx, G) {
  G.sweepers.forEach((sw, i) => drawFigure(ctx, sw.x, sw.y, sw.team, 1, 'sweep'));
  if (G.sweepLabel) {
    ctx.font = '900 22px system-ui';
    const t = 'SWEEP BENDS THE LINE →';
    const w = ctx.measureText(t).width + 24;
    ctx.fillStyle = 'rgba(6,18,43,0.88)';
    roundRect(ctx, G.sweepLabel.x, G.sweepLabel.y - 26, w, 34, 10); ctx.fill();
    ctx.fillStyle = '#ffd23e';
    ctx.fillText(t, G.sweepLabel.x + 12, G.sweepLabel.y - 2);
  }
}
function drawSkip(ctx, G) {
  // The rival skip stands beyond the house, calling the rim.
  drawFigure(ctx, 1224, 108, 'foe', -1, 'skip');
  ctx.font = '900 16px system-ui';
  const t = G.rival.name.toUpperCase();
  const w = ctx.measureText(t).width + 18;
  ctx.fillStyle = 'rgba(6,18,43,0.88)';
  roundRect(ctx, 1224 - w / 2, 148, w, 26, 8); ctx.fill();
  ctx.fillStyle = '#ff8a8e'; ctx.textAlign = 'center';
  ctx.fillText(t, 1224, 166); ctx.textAlign = 'left';
}

function drawTopBar(ctx, G) {
  // Slim broadcast bar over the crowd bank; sheet starts right below it.
  const bar = ctx.createLinearGradient(0, 0, 0, 56);
  bar.addColorStop(0, 'rgba(4,10,28,0.96)'); bar.addColorStop(1, 'rgba(8,20,48,0.92)');
  ctx.fillStyle = bar; ctx.fillRect(0, 0, 1280, 56);
  ctx.fillStyle = '#ffd23e'; ctx.fillRect(0, 56, 1280, 3);
  ctx.font = '900 italic 34px system-ui';
  const title = ctx.createLinearGradient(0, 8, 0, 44);
  title.addColorStop(0, '#fff6d8'); title.addColorStop(0.55, '#ffd23e'); title.addColorStop(1, '#b97e10');
  ctx.fillStyle = title;
  ctx.fillText('EDGEHOUSE', 22, 40);
  const lawX = 22 + ctx.measureText('EDGEHOUSE').width + 26;
  ctx.font = '900 italic 29px system-ui'; ctx.fillStyle = '#ffffff';
  ctx.fillText('THE BUTTON SCORES ', lawX, 39);
  const nothingX = lawX + ctx.measureText('THE BUTTON SCORES ').width;
  const gold = ctx.createLinearGradient(0, 12, 0, 42);
  gold.addColorStop(0, '#ffeeb0'); gold.addColorStop(0.6, '#ffd23e'); gold.addColorStop(1, '#c98a12');
  ctx.fillStyle = gold;
  ctx.fillText('NOTHING', nothingX, 39);
  // Scorebug segments, measured to fit: END | HAMMER | YOU n | RIVAL n.
  const rival = G.rival.name.split(' ')[0].toUpperCase();
  const segs = [
    { t: `END ${G.end}/8`, c: '#ffffff' },
    { t: G.hammer === 'you' ? 'HAMMER: YOU' : `HAMMER: ${rival}`, c: '#ffd23e' },
    { t: `YOU ${G.score.you}`, c: '#7db4ff' },
    { t: `${rival} ${G.score.foe}`, c: '#ff8a8e' },
  ];
  ctx.font = '900 21px system-ui';
  const widths = segs.map(s => ctx.measureText(s.t).width + 26);
  const total = widths.reduce((a, b) => a + b, 0);
  let x = 1266 - total;
  ctx.fillStyle = 'rgba(10,26,58,0.95)'; roundRect(ctx, x, 8, total, 40, 10); ctx.fill();
  ctx.lineWidth = 2; ctx.strokeStyle = '#ffd23e'; roundRect(ctx, x, 8, total, 40, 10); ctx.stroke();
  segs.forEach((s, i) => {
    if (i) { ctx.strokeStyle = 'rgba(159,194,238,0.45)'; ctx.lineWidth = 2; line(ctx, x, 14, x, 42); }
    ctx.fillStyle = s.c; ctx.textAlign = 'center';
    ctx.fillText(s.t, x + widths[i] / 2, 36); ctx.textAlign = 'left';
    x += widths[i];
  });
}

function drawDilemmaStrip(ctx, G) {
  const strip = ctx.createLinearGradient(0, 414, 0, 480);
  strip.addColorStop(0, 'rgba(8,20,48,0.94)'); strip.addColorStop(1, 'rgba(4,10,28,0.97)');
  ctx.fillStyle = strip; ctx.fillRect(0, 414, 1280, 66);
  ctx.fillStyle = '#ffd23e'; ctx.fillRect(0, 414, 1280, 3);
  ctx.font = '800 24px system-ui'; ctx.fillStyle = '#ffffff';
  ctx.fillText(G.dilemma, 24, 444);
  // Breadth footer from real game data, one quiet line.
  ctx.font = '700 16px system-ui'; ctx.fillStyle = '#9fc2ee';
  ctx.fillText(G.subline, 24, 469);
}

function line(ctx, x0, y0, x1, y1) { ctx.beginPath(); ctx.moveTo(x0, y0); ctx.lineTo(x1, y1); ctx.stroke(); }
function roundRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y); ctx.arcTo(x + w, y, x + w, y + h, r); ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r); ctx.arcTo(x, y, x + w, y, r); ctx.closePath();
}
