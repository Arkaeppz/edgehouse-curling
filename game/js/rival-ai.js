// Rival skips. They play the EDGEHOUSE law: draw to the rim, and defend by
// hitting your rim stone INTO the button (your 3 becomes 0) instead of out.
'use strict';
const RIVALS = [
  { name: 'Maren Voss', title: 'Rim Captain', skill: 0.86, color: '#e5484d' },
  { name: 'Ilya Brandt', title: 'Button-Trap Setter', skill: 0.78, color: '#e5484d' },
  { name: 'Sanna Holt', title: 'Edge Reader', skill: 0.92, color: '#e5484d' },
];
const HACK = { x: 128, y: 236 };
function aiChooseShot(stones, rival, rng) {
  // Defence first: your stone on the edge (3) gets hit toward the button.
  const threat = stones.filter(s => s.team === 'you' && ringValueAt(s.x, s.y) === 3)
    .sort((a, b) => Math.hypot(a.x - HOUSE.x, a.y - HOUSE.y) - Math.hypot(b.x - HOUSE.x, b.y - HOUSE.y))[0];
  const err = (1 - rival.skill) * 26;
  const jx = (rng() - 0.5) * 2 * err, jy = (rng() - 0.5) * 2 * err;
  if (threat && rng() < 0.75) {
    // Hit it inward: aim through the threat toward the button centre.
    const tx = threat.x + (HOUSE.x - threat.x) * 0.4 + jx;
    const ty = threat.y + (HOUSE.y - threat.y) * 0.4 + jy;
    return { kind: 'hit-in', tx, ty, power: weightForDistance(Math.hypot(tx - HACK.x, ty - HACK.y)) * 1.16, spin: threat.y < HOUSE.y ? 1 : -1 };
  }
  // Otherwise draw to an open rim point, preferring the far side guards.
  const angles = [-2.6, -2.0, -1.2, 1.2, 2.0, 2.6, 3.14];
  let best = null, bestScore = -1;
  for (const a of angles) {
    const p = bestRimPoint(a);
    const clear = Math.min(...stones.map(s => Math.hypot(s.x - p.x, s.y - p.y)), 200);
    if (clear > bestScore) { bestScore = clear; best = p; }
  }
  const tx = best.x + jx, ty = best.y + jy;
  return { kind: 'rim-draw', tx, ty, power: weightForDistance(Math.hypot(tx - HACK.x, ty - HACK.y)), spin: ty < HOUSE.y ? -1 : 1 };
}
function launchStone(stone, tx, ty, power, spin) {
  const dx = tx - stone.x, dy = ty - stone.y, d = Math.hypot(dx, dy) || 1;
  stone.vx = dx / d * power; stone.vy = dy / d * power;
  stone.spin = spin; stone.moving = true; stone.out = false;
}
