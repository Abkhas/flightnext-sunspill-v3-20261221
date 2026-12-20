// SUNSPILL entry: chase camera over the archipelago, cockpit on C,
// atlas on M, debrief when the floats kiss the pontoon.

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
const state = newSortie();
const keys = new Set();
const shot = new URLSearchParams(location.search).get('shot');

function poseForShot(n) {
  // Deterministic live moments at 30–50% of a sortie, never a cold menu.
  state.t = 7.3; state.checklistOpen = false; state.bank = -0.24; state.rings = 2;
  state.combo = 3; state.comboBest = 3; state.comboTimer = 8.4; state.comboBonus = 600;
  state.slip = -4; state.rudder = 0.3;
  // cover stakes: bingo fuel, hot engine, bent hull — decisions, not chrome
  state.fuel = 24; state.hull = 76; state.heat = 89; state.gPeak = 2.4;
  state.recorder.trace = Array.from({ length: 42 }, (_, i) => ({
    t: i, speed: Math.round(58 + 36 * Math.sin(i / 6.5) + i * 0.5),
    alt: Math.round(420 + 1500 * (1 - Math.cos(i / 8)) / 2 + i * 9),
  }));
  state.recorder.topSpeed = 112; state.recorder.minFuel = 24;
  if (n === '2') { state.combo = 4; state.comboTimer = 6.2; state.comboBonus = 1_050; state.slip = 6; state.camera = 'cockpit'; state.speed = 64; state.alt = 311; state.vsi = -411; state.runwayDist = 0.4; state.gear = true; state.throttle = 0.38; state.flaps = true; state.pitch = -0.12; state.heat = 88; state.cowl = true; state.fuel = 41; state.mailDropped = true; }
  if (n === '3') { state.screen = 'turnaround'; state.hull = 64; state.fuel = 31; state.rings = 3; state.heat = 91; state.gPeak = 2.9; }
  if (n === '4') { state.comboBest = 5; state.comboBonus = 1_875; state.screen = 'atlas'; state.speed = 63; state.hull = 86; state.fuel = 44; state.rings = 3; state.landed = true; state.rival.dist = -0.29; }
}

function drawChase(s) {
  // CHASE VIEW: camera behind/above the aircraft over real terrain —
  // ring and pontoon runway ahead, sun lane left, Grey Wall right.
  drawChaseWorld(ctx, s.t, s);
  // rival threading the storm gate ahead-right
  const rx = 806 + Math.sin(s.t * 0.9) * 8, ry = 262 + Math.sin(s.t * 1.9) * 5;
  drawRivalPlane(ctx, rx, ry, 0.52, -0.22, s.t);
  // hero large in frame, banked toward the sun lane, prop wash + spray
  const low = s.alt < 300;
  const hx = 478, hy = low ? 462 : 430, hs = low ? 0.94 : 0.9;
  // prop-wash arcs streaming past the tail toward camera
  ctx.strokeStyle = 'rgba(240,252,252,.4)'; ctx.lineCap = 'round';
  for (let i = 0; i < 4; i++) {
    const p = ((s.t * 0.8 + i / 4) % 1);
    ctx.lineWidth = 3 - p * 1.6;
    ctx.beginPath();
    ctx.ellipse(hx, hy - 96 + p * 210, 60 + p * 190, 12 + p * 30, 0, Math.PI * 0.12, Math.PI * 0.88);
    ctx.stroke();
  }
  drawHeroPlane(ctx, hx, hy, hs, s.bank, s.t, { spray: true });
  drawSlipRibbons(ctx, s.t, s, hx, hy, hs);
  if (s.storm >= 1.6) drawRainOverlay(ctx, s.t);
  drawHud(ctx, s, s.t);
}

function draw() {
  if (state.screen === 'turnaround') drawTurnaround(ctx, state.t, state);
  else if (state.screen === 'atlas') drawAtlas(ctx, state.t, state);
  else if (state.screen === 'debrief') drawDebrief(ctx, state.t, state);
  else if (state.camera === 'cockpit') drawCockpit(ctx, state.t, state);
  else drawChase(state);
}

bindInput(state, keys, canvas);

if (shot) { poseForShot(shot); draw(); }
else {
  let last = performance.now();
  const frame = (now) => {
    const dt = Math.min(0.05, (now - last) / 1000); last = now;
    stepFlight(state, keys, dt);
    updateAudio(state);
    draw();
    requestAnimationFrame(frame);
  };
  requestAnimationFrame(frame);
}
