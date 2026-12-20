// SABLE-9: the rival is a pilot, not a timer. She reads the same sky,
// picks her own fork, taunts on the radio, and remembers losing.

const SABLE = {
  name: 'SABLE-9', pilot: 'Vera Sable', airframe: 'Saffron Dart',
  home: 'Cinder Shoal', wins: 11, losses: 3,
};

const SABLE_TAUNTS = [
  'SABLE-9: “Lovely sunset. Shame you’re behind it.”',
  'SABLE-9: “Thread the gate, Sunspill. I dare you.”',
  'SABLE-9: “My floats are dry. Yours?”',
  'SABLE-9: “Last Light pays the first hull home.”',
  'SABLE-9: “You fly like the mail matters. Cute.”',
];

function newRivalState() {
  return {
    dist: 0.4, speed: 97, fork: 0, hull: 88, fuel: 64,
    mood: 'proud', tauntIndex: 0, passed: false, landed: false,
  };
}

function rivalChooseFork(r, sky, wallSec) {
  // Vera threads the gate when her hull is whole and the Wall is close;
  // bent or low on fuel, she rides the sun lane and pays like everyone.
  if (r.hull > 70 && wallSec < 80) return 1;
  if (sky === 'sea fog' || r.fuel < 30) return 2;
  return r.mood === 'stung' ? 1 : 2;
}

function stepRival(s, dt) {
  const r = s.rival;
  const wall = stormArrival(s.forkIndex, s.t);
  if (!r.fork && wall.closesInSec < 120) {
    r.fork = rivalChooseFork(r, s.sky || 'trade-wind chop', wall.closesInSec);
    if (r.fork === 1) say(s, 'SABLE-9 THREADS THE GATE — HULL BE DAMNED');
  }
  const target = r.fork === 1 ? 106 : r.fork === 2 ? 90 : 97;
  r.speed = lerp(r.speed, target + Math.sin(s.t * 0.7) * 3, dt * 0.8);
  if (r.fork === 1) r.hull = clamp(r.hull - dt * 0.9, 0, 100);
  r.fuel = clamp(r.fuel - dt * (0.3 + (r.speed / 110) ** 2), 0, 100);
  // the gap is honest arithmetic: her speed against ours, in miles
  r.dist = clamp(r.dist + (r.speed - s.speed) * dt / 3600 * 6, -0.6, 2.4);
  s.rivalDist = Math.abs(r.dist);
  if (r.dist <= 0 && !r.passed) {
    r.passed = true; r.mood = 'stung';
    say(s, 'YOU PASS SABLE-9 — SHE WAVES. RUDE.');
  }
  if (r.dist > 0.55 && r.passed) { r.passed = false; r.mood = 'proud'; }
  if (s.t > 20 && Math.floor(s.t) % 37 === 0 && !s.message) {
    say(s, SABLE_TAUNTS[r.tauntIndex % SABLE_TAUNTS.length]);
    r.tauntIndex += 1;
  }
  return r;
}

function rivalVerdict(s) {
  const r = s.rival;
  if (r.dist < 0) return 'BEAT SABLE-9 HOME BY ' + Math.round(-r.dist * 140) + 'S';
  if (r.dist < 0.15) return 'SABLE-9 BY A WINGTIP — ' + Math.round(r.dist * 140) + 'S';
  return 'SABLE-9 HOME FIRST BY ' + Math.round(r.dist * 140) + 'S';
}

function rivalPace(s, dt) { return stepRival(s, dt).speed; }
