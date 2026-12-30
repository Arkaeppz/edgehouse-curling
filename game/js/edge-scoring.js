// EDGEHOUSE scoring law: the button scores NOTHING.
// Ring values invert curling: outer edge 3, 8ft ring 2, 4ft ring 1, button 0.
// A stone outside the house also scores 0. End points = sum of ring values.
'use strict';
const HOUSE = { x: 1046, y: 236 };
const RINGS = [
  { r: 158, pts: 3, name: '12FT EDGE' },
  { r: 118, pts: 2, name: '8FT' },
  { r: 79,  pts: 1, name: '4FT' },
  { r: 40,  pts: 0, name: 'BUTTON' },
];
function ringValueAt(x, y) {
  const d = Math.hypot(x - HOUSE.x, y - HOUSE.y);
  if (d <= RINGS[3].r) return 0;          // button trap
  if (d <= RINGS[2].r) return 1;
  if (d <= RINGS[1].r) return 2;
  if (d <= RINGS[0].r) return 3;          // the rim pays
  return 0;                                // outside the house
}
function ringNameAt(x, y) {
  const d = Math.hypot(x - HOUSE.x, y - HOUSE.y);
  if (d <= RINGS[3].r) return 'BUTTON-TRAP';
  if (d <= RINGS[2].r) return '4FT';
  if (d <= RINGS[1].r) return '8FT';
  if (d <= RINGS[0].r) return 'EDGE';
  return 'OUT';
}
// Score one end: sum ring values per team; higher total takes the difference,
// a tie blanks the end and the hammer changes hands.
function scoreEnd(stones) {
  let you = 0, foe = 0;
  for (const s of stones) {
    const v = ringValueAt(s.x, s.y);
    if (s.team === 'you') you += v; else foe += v;
  }
  return { you, foe, diff: you - foe };
}
function bestRimPoint(angle) {
  // Aim point on the paying rim (between 8ft ring and outer edge).
  const r = 133;
  return { x: HOUSE.x + Math.cos(angle) * r, y: HOUSE.y + Math.sin(angle) * r };
}
