// In-flight systems: bingo fuel, engine heat, G-load, stall margin,
// gate ladder and the pre-landing checklist. Every readout is computed
// from the live flight state — nothing here is painted on.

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
    if (!s.message) say(s, 'OVER-G ' + g.toFixed(1) + ' — EASE THE BANK');
  }
}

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
