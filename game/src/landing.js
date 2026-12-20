// Landing: the pontoon approach, flare window, touchdown grading and
// the crash that reads as a crash — spray, skip, torn hull, second chance.

function approachState(s) {
  const onSpeed = s.speed >= 56 && s.speed <= 72;
  const onPath = s.alt <= 700 && s.vsi > -650;
  const configured = s.gear && s.flaps;
  return {
    onSpeed, onPath, configured,
    ready: onSpeed && onPath && configured,
    callout: !s.gear ? 'FLOATS UP — G BEFORE THE WATER'
      : !s.flaps ? 'FLAPS — F TO SLOW THE ARRIVAL'
      : s.speed > 72 ? 'TOO HOT — ' + Math.round(s.speed) + ' KT, THROTTLE BACK'
      : s.speed < 56 ? 'TOO SLOW — NOSE DOWN, POWER IN'
      : 'ON THE NUMBERS — FLARE AT THE LIGHTS',
  };
}

function touchdown(s) {
  const grade = gradeLanding(s.speed, s.hull, s.rings);
  if (s.gear && s.speed < 76 && Math.abs(s.bank) < 0.32 && s.vsi > -900) {
    return { landed: true, grade, splash: s.speed > 68 ? 'heavy' : 'gentle' };
  }
  const cause = !s.gear ? 'FLOATS UP — HULL TORN ON THE PONTOON'
    : s.speed >= 76 ? 'TOO HOT — SKIPPED OFF THE FAR END'
    : Math.abs(s.bank) >= 0.32 ? 'WINGTIP IN THE WATER — GROUND-LOOPED'
    : 'DROPPED IN — FLOATS BUCKLED';
  return { landed: false, grade, cause, hullLoss: 34 + Math.round(s.speed / 4) };
}

function flareWindow(altFt, speedKt) {
  // The last fifty feet: pitch up, throttle to idle, let her settle.
  if (altFt > 90) return 'HOLD THE APPROACH';
  if (altFt > 40) return speedKt > 70 ? 'BLEED SPEED NOW' : 'BEGIN THE FLARE';
  return 'FLARE — EYES ON THE FAR LIGHTS';
}

function waterRun(speedKt, hullPct) {
  // Seconds of spray before the floats stop planing.
  return {
    seconds: Math.round(clamp(speedKt / 9, 4, 14)),
    spray: speedKt > 70 ? 'rooster tail over the tail' : 'white bow wave, settling',
    stopsAt: hullPct < 50 ? 'the repair dock' : 'the mail jetty',
  };
}
