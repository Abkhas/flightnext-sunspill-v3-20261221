// Flight model: throttle and turn discipline, fuel and hull as decisions,
// rings, mail drops, landings that read as landings and crashes as crashes.

function newSortie() {
  const s0 = {
    screen: 'fly', camera: 'chase', t: 0,
    speed: 94, alt: 1850, heading: 92, vsi: 433,
    throttle: 0.64, bank: -0.32, pitch: 0.18,
    fuel: 71, hull: 100, flaps: false, gear: true,
    rings: 2, ringDist: 0.4, runwayDist: 0.8,
    forkIndex: 5, forkChoice: 0, storm: 0.9,
    rivalDist: 0.4, message: '', messageUntil: 0,
    mailDropped: false, landed: false, crashed: false, score: 21860,
    sky: 'trade-wind chop', campaign: newCampaign(), rival: newRivalState(),
    recorder: newRecorder(), tonight: buildTonight(9),
  };
  return initSystems(s0);
}

function stepFlight(s, keys, dt) {
  s.t += dt;
  if (s.screen !== 'fly' || s.landed || s.crashed) return;
  // throttle: W/S, best climb near 64% — full throttle drinks fuel
  if (keys.has('w')) s.throttle = clamp(s.throttle + dt * 0.55, 0, 1);
  if (keys.has('s')) s.throttle = clamp(s.throttle - dt * 0.55, 0, 1);
  // bank and pitch answer at every speed, slower when slow
  const authority = clamp(s.speed / 90, 0.45, 1.25);
  const bankTarget = (keys.has('a') ? -0.62 : 0) + (keys.has('d') ? 0.62 : 0);
  s.bank = lerp(s.bank, bankTarget || -0.06, dt * 3.2 * authority);
  const pitchTarget = (keys.has('arrowup') ? 0.55 : 0) + (keys.has('arrowdown') ? -0.55 : 0);
  s.pitch = lerp(s.pitch, pitchTarget, dt * 2.6 * authority);
  s.heading = (s.heading + s.bank * 26 * dt + 360) % 360;
  // Q/E rudder trim: centre the slip ball or skid and bleed speed
  if (keys.has('q')) s.rudder = clamp(s.rudder - dt * 1.6, -1, 1);
  if (keys.has('e')) s.rudder = clamp(s.rudder + dt * 1.6, -1, 1);
  // energy: throttle pushes, pitch and bank and flaps drag
  const drag = 34 + Math.abs(s.bank) * 16 + (s.flaps ? 13 : 0) + (s.gear ? 4 : 0) + (s.cowl ? 7 : 0);
  const thrust = s.throttle * 118;
  s.speed = clamp(s.speed + (thrust - drag - s.pitch * 42) * dt * 0.55, 38, 138);
  const climbPower = (s.throttle - 0.42) * 1500 - Math.abs(s.bank) * 420;
  s.vsi = clamp(s.pitch * 1500 + climbPower * 0.35 - (s.speed < 55 ? 620 : 0), -1800, 1600);
  s.alt = clamp(s.alt + s.vsi * dt / 60, 0, 5200);
  // fuel burns with the square of throttle; the storm eats hull
  s.fuel = clamp(s.fuel - dt * (0.25 + s.throttle * s.throttle * 1.5), 0, 100);
  if (s.forkChoice === 1) s.hull = clamp(s.hull - dt * 1.1, 0, 100);
  if (s.fuel <= 0) { s.throttle = 0; say(s, 'TANK DRY — GLIDE FOR THE PONTOON'); }
  // rings ahead: fly through centred and level to bank the bonus
  s.ringDist -= dt * s.speed / 3600;
  if (s.ringDist <= 0) {
    if (Math.abs(s.bank) < 0.4 && s.speed > 60 && Math.abs(s.slip) < 9) {
      s.rings = Math.min(3, s.rings + 1); s.score += 1200;
      const bonus = awardCombo(s, 1200, 'RING');
      say(s, 'SUN RING ' + s.rings + ' OF 3 · +1,200' + (bonus ? ' · COMBO ×' + s.combo + ' +' + bonus : ''));
      recordEvent(s, 'ring', 'SUN RING ' + s.rings);
    } else { breakCombo(s, 'RING MISSED'); s.score = Math.max(0, s.score - 400);
      say(s, 'RING MISSED −400 — BANK LEVEL, BALL CENTRED'); }
    s.ringDist = 0.45;
  }
  s.runwayDist = Math.max(0, s.runwayDist - dt * s.speed / 7200);
  stepSystems(s, dt);
  s.sky = applyWeather(s, dt);
  stepRival(s, dt);
  sampleRecorder(s);
  const stall = stallWarning(s);
  if (stall && !s.message) say(s, stall);
    // landing and crashing read as what happened
  if (s.alt <= 2) {
    const touch = touchdown(s);
    if (touch.landed) {
      s.landed = true; s.screen = 'debrief'; splashDown();
      awardCombo(s, 2400, 'LANDING');
    } else {
      s.hull = Math.max(0, s.hull - touch.hullLoss);
      say(s, touch.cause); warningBuzz();
      s.alt = 260; s.speed = 78; s.bank = 0;
    }
  }
  if (s.message && s.t > s.messageUntil) s.message = '';
}

function say(s, message) { s.message = message; s.messageUntil = s.t + 3.2; }

function chooseFork(s, n) {
  const fork = FORKS[s.forkIndex % FORKS.length];
  s.forkChoice = n;
  if (n === 1) {
    s.hull = clamp(s.hull - fork.fast.hull * 0.4, 0, 100);
    s.speed = clamp(s.speed + 14, 0, 138);
    say(s, 'STORM GATE — ' + fork.fast.saveSec + 'S SAVED, HULL PAYING');
  } else {
    s.alt = clamp(s.alt + fork.slow.gainFt * 0.5, 0, 5200);
    say(s, 'SUN LANE — +' + fork.slow.gainFt + ' FT, −' + formatCr(fork.slow.payCr) + ' CR LATE');
  }
  awardCombo(s, 650, 'FORK');
  recordEvent(s, 'fork', n === 1 ? 'THREADED THE STORM GATE' : 'RODE THE SUN LANE');
  s.forkIndex += 1;
}

function dropMail(s) {
  if (s.mailDropped) { say(s, 'MAIL ALREADY AWAY'); return; }
  s.mailDropped = true; s.score += 900;
  const bonus = awardCombo(s, 900, 'MAIL');
  say(s, 'MAIL AWAY — HARBOUR CIRCLE, +900' + (bonus ? ' · COMBO ×' + s.combo + ' +' + bonus : ''));
}


function sortieScore(s) {
  // One number for the debrief: rings, mail, hull kept, fuel spared.
  return Math.round(
    s.rings * 1200 +
    (s.mailDropped ? 900 : 0) +
    s.hull * 22 +
    s.fuel * 9 +
    (s.forkChoice === 1 ? 650 : 0) +
    (s.landed ? 1500 : 0),
  );
}

function stallWarning(s) {
  if (s.speed >= 56) return '';
  return s.alt < 400 ? 'STALL — NOSE DOWN NOW' : 'STALL BUFFET — EASE THE STICK';
}
