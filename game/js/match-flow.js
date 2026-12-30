// Match flow: 8 ends, 6 stones a side, hammer to the loser of the last end.
// Player aims with the mouse (target + weight), Q/E or click sets spin,
// hold SPACE / mouse to sweep while the stone runs. Rival answers each stone.
'use strict';
const canvas = document.getElementById('rink');
const ctx = canvas.getContext('2d');
let rngState = 1234567;
const rng = () => (rngState = (rngState * 16807) % 2147483647) / 2147483647;

const G = {
  end: 7, hammer: 'you', score: { you: 9, foe: 11 },
  rival: RIVALS[0], stones: [], aim: null, sweepers: null,
  dilemma: '', subline: '', turn: 'you', thrown: { you: 0, foe: 0 },
  sweeping: false, sweepSide: 1, message: '',
};
function resetEnd() {
  G.stones = []; brushTrail = []; G.thrown = { you: 0, foe: 0 };
  G.turn = G.hammer === 'you' ? 'foe' : 'you'; // hammer throws last
}
function dilemmaText() {
  const edge = G.stones.filter(s => s.team === 'foe' && ringValueAt(s.x, s.y) === 3).length;
  if (edge && G.hammer === 'you')
    return `${G.rival.name} holds the EDGE = 3. Draw the rim for 3, or hit her INTO the button: her 3 dies at 0.`;
  return 'Play the rim: EDGE = 3 · 8FT = 2 · 4FT = 1 · BUTTON = 0. Centre is a trap.';
}
function refreshText() {
  G.dilemma = dilemmaText();
  G.subline = `8 ENDS · 6 STONES A SIDE · 3 RIVAL SKIPS · RINGS 3/2/1/0 · HAMMER LAST · ${G.rival.name.toUpperCase()} HITS YOU INTO THE BUTTON`;
}
function throwPlayer(tx, ty) {
  const s = makeStone('you', HACK.x, HACK.y); G.stones.push(s); G.thrown.you++;
  const spin = ty < HOUSE.y ? -1 : 1;
  launchStone(s, tx, ty, weightForDistance(Math.hypot(tx - HACK.x, ty - HACK.y)) * (G.weightBoost || 1), spin);
  G.aim = null; G.turn = 'wait';
}
function throwAI() {
  const shot = aiChooseShot(G.stones, G.rival, rng);
  const s = makeStone('foe', HACK.x, HACK.y); G.stones.push(s); G.thrown.foe++;
  launchStone(s, shot.tx, shot.ty, shot.power, shot.spin);
  G.message = shot.kind === 'hit-in' ? `${G.rival.name} hits IN toward the button!` : `${G.rival.name} draws the rim.`;
  G.turn = 'wait';
}
function endComplete() { return G.thrown.you >= 6 && G.thrown.foe >= 6 && !anyMoving(G.stones); }
function settleEnd() {
  const r = scoreEnd(G.stones);
  if (r.diff > 0) { G.score.you += r.diff; G.hammer = 'foe'; }
  else if (r.diff < 0) { G.score.foe += -r.diff; G.hammer = 'you'; }
  G.message = `End ${G.end}: rim points YOU ${r.you} — ${G.rival.name} ${r.foe}.`;
  if (G.end >= 8) { G.dilemma = G.score.you > G.score.foe ? 'YOU WIN THE RIM.' : `${G.rival.name.toUpperCase()} TAKES THE HOUSE.`; G.turn = 'done'; return; }
  G.end++; resetEnd(); refreshText();
}
let last = performance.now();
function frame(now) {
  const dt = Math.min(0.033, (now - last) / 1000); last = now;
  const active = G.stones.find(s => s.moving);
  for (const s of G.stones) stepStone(s, dt, G.sweeping && s === active, G.sweepSide);
  collideStones(G.stones);
  if (active && active.moving) {
    G.sweepers = [
      { x: active.x - 78, y: active.y - 54, team: active.team },
      { x: active.x - 78, y: active.y + 30, team: active.team },
    ];
    G.sweepLabel = { x: Math.min(active.x - 150, 700), y: Math.max(104, active.y - 78) };
  } else if (!G.preset) G.sweepers = null;
  if (G.turn === 'wait' && !anyMoving(G.stones)) {
    refreshText();
    if (endComplete()) settleEnd();
    else if (G.thrown.foe < 6 && (G.thrown.you > G.thrown.foe || G.hammer === 'foe')) { G.turn = 'foe'; setTimeout(throwAI, 650); }
    else G.turn = 'you';
  }
  drawRink(ctx, G);
  requestAnimationFrame(frame);
}
canvas.addEventListener('mousemove', e => {
  if (G.turn !== 'you') return;
  const r = canvas.getBoundingClientRect();
  const tx = (e.clientX - r.left) * 1280 / r.width, ty = (e.clientY - r.top) * 480 / r.height;
  const v = ringValueAt(tx, ty);
  G.aim = { tx, ty, spin: ty < HOUSE.y ? -1 : 1, weight: Math.min(1, Math.hypot(tx - HACK.x, ty - HACK.y) / 980),
    label: v === 0 && Math.hypot(tx - HOUSE.x, ty - HOUSE.y) <= RINGS[3].r ? 'BUTTON = 0!' : `STOP HERE = ${v}` };
});
canvas.addEventListener('mousedown', e => {
  if (G.turn === 'you' && G.aim) throwPlayer(G.aim.tx, G.aim.ty);
  else G.sweeping = true;
});
addEventListener('mouseup', () => G.sweeping = false);
addEventListener('keydown', e => { if (e.code === 'Space') { G.sweeping = true; e.preventDefault(); } });
addEventListener('keyup', e => { if (e.code === 'Space') G.sweeping = false; });

// Deterministic scene presets for screenshots (real game state, real renderer).
function presetStones(list) { G.stones = list.map(([t, x, y]) => { const s = makeStone(t, x, y); return s; }); }
G.preset = true;
const scene = new URLSearchParams(location.search).get('scene') || 'cover';
if (scene === 'cover') {
  G.end = 7; G.hammer = 'you'; G.score = { you: 9, foe: 11 };
  presetStones([
    ['foe', 951, 141],            // Maren on the edge = 3
    ['foe', HOUSE.x, HOUSE.y],    // her stone dead in the button = 0 trap
    ['you', 1141, 331],           // your rim stone = 3
    ['you', 975, 300],            // your 2
    ['foe', 1115, 165],           // her 2
    ['you', 700, 196],            // guard on the line
  ]);
  G.aim = { tx: 951, ty: 141, spin: -1, weight: 0.82, label: 'HIT HER IN: 3 → 0' };
  brushTrail = [];
  for (let i = 0; i < 46; i++) brushTrail.push({ x: 540 + i * 7.4, y: 216 - Math.sin(i / 9) * 16, a: -0.06 });
  G.sweepers = [{ x: 610, y: 146, team: 'you' }, { x: 610, y: 230, team: 'you' }];
  G.sweepLabel = { x: 330, y: 100 };
} else if (scene === 'sweep') {
  G.end = 4; G.hammer = 'foe'; G.score = { you: 6, foe: 5 };
  presetStones([['foe', 940, 330], ['you', 1120, 168], ['foe', HOUSE.x - 8, HOUSE.y + 6], ['you', 760, 262]]);
  const s = makeStone('you', 618, 206); s.moving = true; G.stones.push(s);
  brushTrail = [];
  for (let i = 0; i < 60; i++) brushTrail.push({ x: 300 + i * 5.6, y: 238 - Math.sin(i / 11) * 30, a: -0.12 });
  G.sweepers = [{ x: 540, y: 152, team: 'you' }, { x: 540, y: 236, team: 'you' }];
  G.sweepLabel = { x: 380, y: 104 };
  G.dilemma = 'Sweeping bends the line toward the rim — and keeps the weight alive.';
} else if (scene === 'house') {
  G.end = 6; G.hammer = 'you'; G.score = { you: 9, foe: 8 };
  presetStones([
    ['you', 912, 236], ['foe', 1180, 236], ['you', 1000, 118], ['foe', 1060, 250],
    ['you', 968, 330], ['foe', 1130, 150], ['you', 1046, 372], ['foe', 950, 150],
    ['you', 540, 318], ['foe', 452, 168],
  ]);
  brushTrail = [];
  for (let i = 0; i < 40; i++) brushTrail.push({ x: 500 + i * 8, y: 302 - i * 1.1, a: -0.14 });
  G.sweepers = [{ x: 740, y: 196, team: 'foe' }, { x: 740, y: 280, team: 'foe' }];
  G.sweepLabel = { x: 560, y: 140 };
  G.dilemma = 'Count the rim, not the centre: three edge stones beat a button full of traps.';
} else if (scene === 'final') {
  G.end = 8; G.hammer = 'you'; G.score = { you: 12, foe: 13 };
  presetStones([
    ['foe', 920, 150], ['foe', 1162, 330], ['you', 1130, 150], ['you', HOUSE.x, HOUSE.y],
    ['foe', 975, 315], ['you', 720, 236],
  ]);
  G.aim = { tx: 1162, ty: 330, spin: 1, weight: 0.94, label: 'HAMMER: RIM = 3, WIN 15–13' };
  brushTrail = [];
  for (let i = 0; i < 44; i++) brushTrail.push({ x: 460 + i * 7.6, y: 264 + Math.sin(i / 8) * 14, a: 0.05 });
  G.sweepers = [{ x: 560, y: 196, team: 'you' }, { x: 560, y: 280, team: 'you' }];
  G.sweepLabel = { x: 380, y: 150 };
  G.dilemma = 'Last stone, hammer yours: the rim wins it 15–13. The button loses it.';
}
const presetDilemma = G.dilemma;
refreshText();
if (presetDilemma) G.dilemma = presetDilemma;
drawRink(ctx, G);
// Screenshot presets render one deterministic frame; live play animates.
if (!new URLSearchParams(location.search).has('scene')) requestAnimationFrame(frame);
