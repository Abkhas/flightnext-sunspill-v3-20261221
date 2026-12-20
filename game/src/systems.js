// In-flight systems: bingo fuel, engine heat, G-load, stall margin,
// five staged sortie goals, a decaying clean-flight combo, sideslip and
// turn-rate instruments, gate ladder and the pre-landing checklist.
// Every readout is computed from the live flight state — nothing painted on.

const BINGO_RESERVE_MIN = 30;   // minutes of fuel that must remain at the pontoon
const HEAT_REDLINE = 92;        // % cylinder-head heat: overtemp above this
const G_LIMIT = 2.6;            // airframe limit; stress accrues past it

function initSystems(s) {
  s.heat = 71;                  // % — warm from the climb-out
  s.cowl = false;               // cowl flaps: open = cool + drag (V)
  s.bingoCalled = false;
  s.overtemp = false;
  s.gPeak = 1.0;
  s.checklistOpen = false;      // L toggles the checklist card in chase cam
  s.gatesCleared = 0;
  s.rudder = 0;                 // Q/E rudder trim, -1..1: centres the slip ball
  s.slip = -4;                  // degrees of sideslip, flown not drawn
  s.combo = 0;                  // clean-flight chain: ring/mail/fork/landing
  s.comboTimer = 0;           // seconds before the chain fades to zero
  s.comboBest = 0;
  s.comboBonus = 0;           // bonus banked by the chain so far
  return s;
}

// Fuel burn per minute at the current throttle (square law, as flown).
function burnPerMin(s) { return 0.55 + s.throttle * s.throttle * 1.35; }
function bingoMinutes(s) { return s.fuel / burnPerMin(s); }
function bingoState(s) {
  const min = bingoMinutes(s);
  if (min <= BINGO_RESERVE_MIN * 0.55) return 'BINGO — LAND NOW';
  if (min <= BINGO_RESERVE_MIN) return 'BINGO — RESERVE';
  if (min <= BINGO_RESERVE_MIN * 1.5) return 'BINGO SOON';
  return 'FUEL OK';
}

// Stall speed rises with bank (load factor) and falls with flaps down.
function stallKt(s) {
  const load = 1 / Math.max(0.35, Math.cos(s.bank));
  return Math.round((s.flaps ? 47 : 56) * Math.sqrt(load));
}
function stallMarginKt(s) { return Math.round(s.speed) - stallKt(s); }

// G-load from bank + pitch pull; peak is remembered for the debrief.
function gLoad(s) {
  const bankG = 1 / Math.max(0.35, Math.cos(s.bank));
  return bankG + Math.max(0, s.pitch) * 0.55;
}

function stepSystems(s, dt) {
  // Engine heat: throttle squared heats, airspeed and open cowl cool.
  const heating = s.throttle * s.throttle * 7.5;
  const cooling = 1.6 + s.speed / 55 + (s.cowl ? 3.4 : 0) + s.alt / 2600;
  s.heat = clamp(s.heat + (heating - cooling) * dt, 18, 108);
  const wasOver = s.overtemp;
  s.overtemp = s.heat >= HEAT_REDLINE;
  if (s.overtemp) {
    s.hull = clamp(s.hull - dt * 0.55, 0, 100);
    if (!wasOver) say(s, 'OVERTEMP — COWL OPEN (V), THROTTLE BACK');
  }
  // Bingo: one callout when the reserve line is crossed.
  if (!s.bingoCalled && bingoMinutes(s) <= BINGO_RESERVE_MIN) {
    s.bingoCalled = true;
    say(s, 'BINGO FUEL — ' + Math.round(bingoMinutes(s)) + ' MIN, HEAD FOR THE PONTOON');
  }
  if (bingoMinutes(s) > BINGO_RESERVE_MIN * 1.2) s.bingoCalled = false;
  // G stress past the limit bends the airframe.
  const g = gLoad(s);
  s.gPeak = Math.max(s.gPeak, g);
  if (g > G_LIMIT) {
    s.hull = clamp(s.hull - dt * (g - G_LIMIT) * 6, 0, 100);
    breakCombo(s, 'OVER-G');
    if (!s.message) say(s, 'OVER-G ' + g.toFixed(1) + ' — EASE THE BANK');
  }
  // Sideslip: bank without rudder skids the nose out; Q/E trim centres
  // the ball. Slip past 9 degrees drags speed off and breaks the chain.
  const slipTarget = clamp(s.bank * 14 - s.rudder * 9 + Math.sin(s.t * 0.7) * 1.2, -14, 14);
  s.slip = lerp(s.slip, slipTarget, dt * 2.4);
  if (Math.abs(s.slip) > 9) {
    s.speed = clamp(s.speed - dt * 3.2, 38, 138);
    breakCombo(s, 'SKID');
  }
  // Combo decay: the chain pays only while you keep flying clean.
  if (s.combo > 0) {
    s.comboTimer -= dt;
    if (s.comboTimer <= 0) { s.combo = 0; s.comboTimer = 0; say(s, 'COMBO FADED — FLY CLEAN TO REBUILD'); }
  }
}

// Turn rate in degrees per second, from the bank actually flown.
function turnRateDegS(s) { return s.bank * 26; }
function sideslipDeg(s) { return s.slip; }

// Clean-flight combo: each clean feat extends the chain and pays a
// growing bonus (25% per link); a miss, skid or over-G breaks it.
const COMBO_WINDOW_SEC = 12;
function awardCombo(s, basePay, label) {
  s.combo = Math.min(9, s.combo + 1);
  s.comboBest = Math.max(s.comboBest, s.combo);
  s.comboTimer = COMBO_WINDOW_SEC;
  const bonus = Math.round(basePay * 0.25 * (s.combo - 1));
  s.comboBonus += bonus;
  s.score += bonus;
  return bonus;
}
function breakCombo(s, why) {
  if (s.combo >= 2) say(s, 'COMBO ×' + s.combo + ' BROKEN — ' + why);
  s.combo = 0; s.comboTimer = 0;
}

// Five staged sortie goals, each a physical gate in the scene with its
// reward and its loss. State is read off the live flight, in order.
function stageList(s) {
  const fork = FORKS[s.forkIndex % FORKS.length];
  const raw = [
    ['CLIMB OUT', '+600', '−300', s.alt > 1200 || s.rings >= 1 || s.mailDropped],
    ['RING ' + Math.min(3, s.rings + 1) + '/3', '+1,200', 'MISS −400', s.rings >= 3],
    ['MAIL DROP', '+900', '−600', s.mailDropped],
    ['FORK', 'SAVE ' + fork.fast.saveSec + 'S', '−' + formatCr(fork.slow.payCr) + ' CR', s.forkChoice !== 0],
    ['LAND RWY 09', '+2,400', 'HULL', s.landed],
  ];
  let current = raw.findIndex((r) => !r[3]);
  if (current < 0) current = raw.length - 1;
  return raw.map(([label, pay, loss, done], i) => ({
    n: i + 1, label, pay, loss, done,
    state: done ? 'done' : (i === current ? 'current' : 'locked'),
  }));
}
function currentStage(s) { return stageList(s).find((g) => g.state === 'current') || stageList(s)[4]; }

// The gate ladder: next three gates with distance and pay, from live
// ring/runway distances and the priced fork ahead.
function gateLadder(s) {
  const fork = FORKS[s.forkIndex % FORKS.length];
  return [
    { label: 'SUN RING ' + Math.min(3, s.rings + 1) + '/3', dist: Math.max(0.1, s.ringDist), pay: '+1,200' },
    { label: 'GREY WALL GATE', dist: Math.max(0.2, s.ringDist + 0.35), pay: fork.fast.saveSec + 'S / HULL −' + fork.fast.hull + '%' },
    { label: 'RWY 09 PONTOON', dist: Math.max(0.1, s.runwayDist), pay: 'PAY 2,400' },
  ];
}

// Pre-landing checklist: each item is a live state, not a label.
function checklist(s) {
  const ap = approachState(s);
  return [
    ['FLOATS DOWN (G)', s.gear],
    ['FLAPS SET (F)', s.flaps],
    ['SPEED 56–72 KT', ap.onSpeed],
    ['HEAT < ' + HEAT_REDLINE + '%', !s.overtemp],
    ['BINGO RESERVE', bingoMinutes(s) > BINGO_RESERVE_MIN * 0.55],
    ['MAIL AWAY', s.mailDropped],
  ];
}
function checklistDone(s) { return checklist(s).filter(([, ok]) => ok).length; }

// Fuel range at current speed/burn, and per-component damage split
// from hull, heat soak and G history — priced at the jetty.
function fuelRangeNm(s) { return Math.round(bingoMinutes(s) * s.speed / 60); }
function componentDamage(s) {
  const worn = 100 - s.hull;
  return {
    engine: Math.round(clamp((s.heat - 55) * 0.5 + worn * 0.2, 0, 96)),
    floats: Math.round(clamp(worn * 0.62, 0, 96)),
    wing: Math.round(clamp((s.gPeak - 1) * 16 + worn * 0.3, 0, 96)),
  };
}
function repairPriceCr(s) {
  const d = componentDamage(s);
  return Math.round((d.engine + d.floats + d.wing) * 9.5);
}

// One compact strip for the cover: the numbers that can kill you.
function systemsStrip(s) {
  return 'BINGO ' + Math.round(bingoMinutes(s)) + ' MIN · ' + fuelRangeNm(s) +
    ' NM · HEAT ' + Math.round(s.heat) + '% · STALL +' + stallMarginKt(s) + 'KT';
}
function systemsAlarm(s) {
  return s.overtemp || bingoMinutes(s) <= BINGO_RESERVE_MIN || stallMarginKt(s) < 10;
}
