// SUNSPILL entry: chase camera over the archipelago, cockpit on C,
// atlas on M, debrief when the floats kiss the pontoon.

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
const state = newSortie();
const keys = new Set();
const shot = new URLSearchParams(location.search).get('shot');

function poseForShot(n) {
  // Deterministic live moments at 30–50% of a sortie, never a cold menu.
  state.t = 7.3;
  if (n === '2') { state.camera = 'cockpit'; state.speed = 64; state.alt = 620; state.throttle = 0.38; state.flaps = true; state.pitch = -0.12; }
  if (n === '3') { state.speed = 63; state.alt = 180; state.throttle = 0.3; state.flaps = true; state.bank = 0.1; state.pitch = 0.22; state.vsi = -240; state.rings = 3; state.storm = 0.35; state.message = 'FLARE — 63 KT · GRADE A− · PAY +2,400 CR'; state.messageUntil = 99; }
  if (n === '4') { state.speed = 112; state.alt = 940; state.throttle = 0.96; state.hull = 57; state.fuel = 23; state.bank = -0.42; state.pitch = -0.3; state.vsi = -980; state.storm = 1; state.forkChoice = 1; state.message = 'HULL 57% — STORM GATE IS EATING THE WING'; state.messageUntil = 99; }
}

function drawChase(s) {
  drawSky(ctx, s.t, s.storm);
  drawBirds(ctx, s.t);
  drawIslands(ctx, s.t);
  drawSea(ctx, s.t);
  drawRingsAndRunway(ctx, s.t, s);
  drawHarbourJetty(ctx, s.t);
  drawGulls(ctx, s.t);
  // rival ahead-right, labelled, racing us to the light
  const rx = 726 + Math.sin(s.t * 0.9) * 10, ry = 262 + Math.sin(s.t * 1.9) * 6;
  drawRivalPlane(ctx, rx, ry, 0.6, -0.2, s.t);
  chip(ctx, rx - 86, ry - 86, 172, 34, 'rgba(90,22,22,.88)');
  text(ctx, 'SABLE-9 · ' + s.rivalDist.toFixed(1) + ' NM', rx, ry - 63, 16.5, '#ffd9d0', 'center');
  // hero plane shadow racing over the glitter
  ctx.beginPath(); ctx.ellipse(462, 560, 150, 15, -0.04, 0, Math.PI * 2);
  ctx.fillStyle = 'rgba(8,34,52,.42)'; ctx.fill();
  const low = s.alt < 300;
  drawHeroPlane(ctx, low ? 452 : 452, low ? 448 : 420, low ? 0.8 : 0.68, s.bank, s.t, { spray: low });
  if (s.storm >= 1) drawRainOverlay(ctx, s.t);
  drawHud(ctx, s, s.t);
}

function draw() {
  if (state.screen === 'atlas') drawAtlas(ctx, state.t, state);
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
