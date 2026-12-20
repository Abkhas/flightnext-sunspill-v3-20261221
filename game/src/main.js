// SUNSPILL entry: chase camera over the archipelago, cockpit on C,
// atlas on M, debrief when the floats kiss the pontoon.

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
const state = newSortie();
const keys = new Set();
const shot = new URLSearchParams(location.search).get('shot');

function poseForShot(n) {
  // Deterministic live moments at 30–50% of a sortie, never a cold menu.
  state.t = 7.3; state.checklistOpen = true;
  state.combo = 3; state.comboBest = 3; state.comboTimer = 8.4; state.comboBonus = 600;
  state.slip = -4; state.rudder = 0.3; state.bank = -0.17;
  // cover stakes: bingo fuel, hot engine, bent hull — decisions, not chrome
  state.fuel = 24; state.hull = 76; state.heat = 89; state.gPeak = 2.4;
  state.recorder.trace = Array.from({ length: 42 }, (_, i) => ({
    t: i, speed: Math.round(58 + 36 * Math.sin(i / 6.5) + i * 0.5),
    alt: Math.round(420 + 1500 * (1 - Math.cos(i / 8)) / 2 + i * 9),
  }));
  state.recorder.topSpeed = 112; state.recorder.minFuel = 24;
  if (n === '2') { state.combo = 4; state.comboTimer = 6.2; state.comboBonus = 1_050; state.slip = 6; state.camera = 'cockpit'; state.speed = 64; state.alt = 620; state.throttle = 0.38; state.flaps = true; state.pitch = -0.12; state.heat = 88; state.cowl = true; state.fuel = 41; state.mailDropped = true; }
  if (n === '3') { state.screen = 'turnaround'; state.hull = 64; state.fuel = 31; state.rings = 3; state.heat = 91; state.gPeak = 2.9; }
  if (n === '4') { state.comboBest = 5; state.comboBonus = 1_875; state.screen = 'atlas'; state.speed = 63; state.hull = 86; state.fuel = 44; state.rings = 3; state.landed = true; state.rival.dist = -0.29; }
}

function drawChase(s) {
  drawSky(ctx, s.t, s.storm);
  drawBirds(ctx, s.t);
  drawIslands(ctx, s.t);
  drawSea(ctx, s.t);
  drawRingsAndRunway(ctx, s.t, s);
  drawStageFlags(ctx, s.t, s);
  drawHarbourJetty(ctx, s.t);
  drawGulls(ctx, s.t);
  // rival ahead-right, labelled, racing us to the light
  const rx = 764 + Math.sin(s.t * 0.9) * 10, ry = 238 + Math.sin(s.t * 1.9) * 6;
  drawRivalPlane(ctx, rx, ry, 0.6, -0.2, s.t);
  chip(ctx, rx - 96, ry + 42, 192, 34, 'rgba(90,22,22,.88)');
  text(ctx, 'SABLE-9 · ' + s.rivalDist.toFixed(1) + ' NM · +' + Math.round(s.rivalDist * 140) + 'S', rx, ry + 65, 15.5, '#ffd9d0', 'center');
  // hero plane shadow racing over the glitter
  ctx.beginPath(); ctx.ellipse(462, 544, 215, 15, -0.04, 0, Math.PI * 2);
  ctx.fillStyle = 'rgba(8,34,52,.42)'; ctx.fill();
  const low = s.alt < 300;
  drawHeroPlane(ctx, 462, low ? 416 : 392, low ? 0.96 : 0.9, s.bank, s.t, { spray: low, s });
  if (!low) drawSlipRibbons(ctx, s.t, s);
  if (s.storm >= 1) drawRainOverlay(ctx, s.t);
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
