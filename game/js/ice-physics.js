// Ice physics: slide, curl, friction, stone collisions, sweeping.
// Sweeping in front of a moving stone cuts friction AND bends the line
// toward the sweep side, leaving a visible brush trail on the sheet.
'use strict';
const STONE_R = 18;
const SHEET = { x0: 14, x1: 1266, y0: 62, y1: 410 };
let brushTrail = [];   // {x,y,a} glossy swept patches, drawn by the renderer

function makeStone(team, x, y) {
  return { team, x, y, vx: 0, vy: 0, spin: 1, moving: false, swept: 0, id: Math.random() };
}
function stepStone(s, dt, sweeping, sweepSide) {
  if (!s.moving) return;
  const speed = Math.hypot(s.vx, s.vy);
  if (speed < 4) { s.vx = s.vy = 0; s.moving = false; return; }
  const ux = s.vx / speed, uy = s.vy / speed;
  // Curl: lateral acceleration grows as the stone slows (real curling feel).
  const curl = s.spin * (26 / (1 + speed / 90));
  s.vx += -uy * curl * dt;
  s.vy += ux * curl * dt;
  // Sweeping bends the line toward the brush side and keeps weight alive.
  let friction = 62;
  if (sweeping) {
    friction = 30;
    s.vx += -uy * sweepSide * 34 * dt;
    s.vy += ux * sweepSide * 34 * dt;
    s.swept += dt;
    brushTrail.push({ x: s.x + ux * 34, y: s.y + uy * 34, a: Math.atan2(uy, ux) });
    if (brushTrail.length > 420) brushTrail.shift();
  }
  const ns = Math.max(0, speed - friction * dt);
  const k = speed > 0 ? ns / speed : 0;
  s.vx *= k; s.vy *= k;
  s.x += s.vx * dt; s.y += s.vy * dt;
  if (s.y < SHEET.y0 + STONE_R || s.y > SHEET.y1 - STONE_R || s.x > SHEET.x1 - STONE_R) {
    s.moving = false; s.vx = s.vy = 0; s.out = true;
  }
}
function collideStones(stones) {
  for (let i = 0; i < stones.length; i++) for (let j = i + 1; j < stones.length; j++) {
    const a = stones[i], b = stones[j];
    const dx = b.x - a.x, dy = b.y - a.y, d = Math.hypot(dx, dy);
    if (d > 0 && d < STONE_R * 2) {
      const nx = dx / d, ny = dy / d, overlap = STONE_R * 2 - d;
      a.x -= nx * overlap / 2; a.y -= ny * overlap / 2;
      b.x += nx * overlap / 2; b.y += ny * overlap / 2;
      const p = (a.vx - b.vx) * nx + (a.vy - b.vy) * ny;
      if (p > 0) { // elastic exchange along the normal: take-outs transfer weight
        a.vx -= p * nx; a.vy -= p * ny;
        b.vx += p * nx; b.vy += p * ny;
        b.moving = true; a.moving = Math.hypot(a.vx, a.vy) > 4;
        b.spin = a.spin;
      }
    }
  }
}
function anyMoving(stones) { return stones.some(s => s.moving); }
// Weight needed to stop near a target distance (used by AI + aim preview).
function weightForDistance(dist) { return Math.sqrt(2 * 62 * dist) * 1.02; }
