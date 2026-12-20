// Weather: nine skies, each a real force on the plane — thermals lift,
// shear rolls, fog hides rings, the Grey Wall eats hull and pays late fees.

const SKY_FORCES = {
  'sun lane': { lift: 260, roll: 0, drag: -4, hullDrain: 0, ringGlow: 1 },
  'storm gate': { lift: -140, roll: 0.5, drag: 12, hullDrain: 1.1, ringGlow: 0.7 },
  'sea fog': { lift: 0, roll: 0.05, drag: 2, hullDrain: 0, ringGlow: 0.35 },
  'trade-wind chop': { lift: 60, roll: 0.22, drag: 5, hullDrain: 0.1, ringGlow: 0.9 },
  'ember haze': { lift: 120, roll: 0.04, drag: 0, hullDrain: 0, ringGlow: 0.8 },
  'squall line': { lift: -220, roll: 0.65, drag: 16, hullDrain: 1.6, ringGlow: 0.55 },
  'glass calm': { lift: 0, roll: 0, drag: -2, hullDrain: 0, ringGlow: 1 },
  'crosswind shear': { lift: -60, roll: 0.8, drag: 8, hullDrain: 0.3, ringGlow: 0.85 },
  'first stars': { lift: 40, roll: 0.02, drag: 0, hullDrain: 0, ringGlow: 0.95 },
};

function skyForce(sky, t) {
  const base = SKY_FORCES[sky] || SKY_FORCES['glass calm'];
  // gusts breathe: roll and lift oscillate, never a flat constant
  return {
    lift: base.lift + Math.sin(t * 0.9) * 55,
    roll: base.roll * Math.sin(t * 1.7 + 1.3),
    drag: base.drag,
    hullDrain: base.hullDrain,
    ringGlow: base.ringGlow,
  };
}

function applyWeather(s, dt) {
  const sky = s.forkChoice === 1 ? 'storm gate' : s.forkChoice === 2 ? 'sun lane' : 'trade-wind chop';
  const f = skyForce(sky, s.t);
  s.vsi = clamp(s.vsi + f.lift * dt * 0.6, -1900, 1700);
  s.bank = clamp(s.bank + f.roll * dt * 0.35, -0.85, 0.85);
  s.speed = clamp(s.speed - f.drag * dt * 0.22, 36, 142);
  if (f.hullDrain > 0) s.hull = clamp(s.hull - f.hullDrain * dt * 0.55, 0, 100);
  s.ringGlow = f.ringGlow;
  return sky;
}

function thermalAt(x, alt) {
  // Sun thermals stand over warm shallows; centre them for free altitude.
  const columns = [0.22, 0.47, 0.71];
  let best = 0;
  for (const c of columns) {
    const d = Math.abs(x - c);
    if (d < 0.09) best = Math.max(best, (1 - d / 0.09) * 520 * clamp(1 - alt / 3600, 0.15, 1));
  }
  return Math.round(best);
}

function stormArrival(forkIndex, t) {
  // The Grey Wall closes on a clock the fork card is priced against.
  const closesIn = Math.max(0, 190 - t - (forkIndex % 5) * 9);
  return {
    closesInSec: Math.round(closesIn),
    label: closesIn > 90 ? 'THE GREY WALL IS CLOSING'
      : closesIn > 35 ? 'THE WALL IS AT THE LIGHTHOUSE' : 'THE WALL IS HERE — CHOOSE',
  };
}
