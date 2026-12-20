// Missions: six goal types across 14 island lights, each with its own
// win check, pay table and failure line. The atlas picks tonight's three.

const MISSION_TYPES = [
  { id: 'rings', verb: 'Thread the sun rings', basePay: 2400 },
  { id: 'drop', verb: 'Drop cargo in the harbour circle', basePay: 1900 },
  { id: 'race', verb: 'Beat SABLE-9 to the light', basePay: 3200 },
  { id: 'gentle', verb: 'Land slow with the hull whole', basePay: 2100 },
  { id: 'thermal', verb: 'Ride one thermal, engine idle', basePay: 1750 },
  { id: 'storm', verb: 'Deliver through the squall line', basePay: 3600 },
];

function buildTonight(seed) {
  // Deterministic tonight: three missions, three lights, three cargoes.
  return [0, 1, 2].map((i) => {
    const type = MISSION_TYPES[Math.floor(seeded(seed + i * 11) * MISSION_TYPES.length)];
    const light = ISLAND_LIGHTS[Math.floor(seeded(seed + i * 17 + 3) * ISLAND_LIGHTS.length)];
    const cargo = CARGOES[Math.floor(seeded(seed + i * 23 + 5) * CARGOES.length)];
    const sky = SKIES[Math.floor(seeded(seed + i * 29 + 7) * SKIES.length)];
    return {
      type, light, cargo, sky,
      pay: type.basePay + Math.floor(seeded(seed + i * 31) * 600),
      brief: type.verb + ' — ' + cargo + ' for ' + light + ', sky: ' + sky,
    };
  });
}

function missionProgress(s, mission) {
  switch (mission.type.id) {
    case 'rings': return s.rings / 3;
    case 'drop': return s.mailDropped ? 1 : 0;
    case 'race': return clamp(1 - s.rivalDist, 0, 1);
    case 'gentle': return s.landed && s.speed < 68 && s.hull > 80 ? 1 : 0;
    case 'thermal': return clamp(s.alt / 2400, 0, 1);
    case 'storm': return clamp(1 - s.runwayDist / 0.8, 0, 1);
    default: return 0;
  }
}

function missionVerdict(s, mission) {
  const p = missionProgress(s, mission);
  if (p >= 1) return { done: true, pay: mission.pay, line: 'DELIVERED — ' + mission.light + ' LIT' };
  if (s.hull <= 0) return { done: true, pay: 0, line: 'HULL GONE — THE SEA KEEPS THE MAIL' };
  if (s.fuel <= 0 && s.alt <= 2) return { done: true, pay: 0, line: 'DRIFTING — A FISHING BOAT WILL FIND YOU' };
  return { done: false, pay: Math.round(mission.pay * p), line: 'EN ROUTE TO ' + mission.light.toUpperCase() };
}

function gradeLanding(speedKt, hullPct, rings) {
  // Landings read as what happened: speed, hull and rings set the grade.
  let points = 100 - Math.max(0, speedKt - 58) * 1.6 - (100 - hullPct) * 0.45 + rings * 4;
  points = clamp(Math.round(points), 0, 100);
  const grade = points >= 92 ? 'A+' : points >= 84 ? 'A−' : points >= 74 ? 'B'
    : points >= 62 ? 'C' : points >= 48 ? 'D' : 'E';
  const line = speedKt >= 88 ? 'LANDED HOT — SKIPPED TWICE, HELD ON'
    : hullPct < 55 ? 'ARRIVED BENT — THE REPAIR BILL FOLLOWS'
    : speedKt < 66 ? 'KISSED THE PONTOON — BARELY A RIPPLE'
    : 'DOWN SAFE BEFORE DARK';
  return { points, grade, line };
}

function payLedger(s, mission) {
  const verdict = missionVerdict(s, mission);
  const lateFee = s.forkChoice === 2 ? FORKS[s.forkIndex % FORKS.length].slow.payCr : 0;
  const repair = Math.round((100 - s.hull) * 30);
  const ringBonus = s.rings * 400;
  return {
    rows: [
      ['MAIL PAY', verdict.pay],
      ['RING BONUS', ringBonus],
      ['LATE FEE', -lateFee],
      ['HULL REPAIR', -repair],
    ],
    net: verdict.pay + ringBonus - lateFee - repair,
  };
}
