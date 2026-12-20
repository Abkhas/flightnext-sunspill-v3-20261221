// Campaign: fourteen lights lit one dusk at a time. Each light kept
// unlocks a sky, a keeper's trust and a medal; the Grey Wall season
// clock tightens every night, so later lights pay more and forgive less.

const MEDALS = [
  { id: 'first-light', name: 'FIRST LIGHT', test: (c) => c.lightsLit >= 1 },
  { id: 'ring-runner', name: 'RING RUNNER', test: (c) => c.ringsTotal >= 12 },
  { id: 'storm-keeper', name: 'STORM KEEPER', test: (c) => c.stormGates >= 5 },
  { id: 'sun-rider', name: 'SUN RIDER', test: (c) => c.sunLanes >= 5 },
  { id: 'gentle-hands', name: 'GENTLE HANDS', test: (c) => c.softLandings >= 6 },
  { id: 'cat-aboard', name: 'CAT ABOARD', test: (c) => c.catsDelivered >= 1 },
  { id: 'nine-bells', name: 'NINE BELLS', test: (c) => c.lightsLit >= 9 },
  { id: 'last-light', name: 'LAST LIGHT', test: (c) => c.lightsLit >= 14 },
  { id: 'sable-beater', name: 'SABLE-BEATER', test: (c) => c.rivalWins >= 4 },
  { id: 'whole-hull', name: 'WHOLE HULL', test: (c) => c.hullKept >= 90 },
];

function newCampaign() {
  return {
    night: 9, lightsLit: 9, credits: 6420, reputation: 37,
    ringsTotal: 17, stormGates: 4, sunLanes: 3, softLandings: 5,
    catsDelivered: 1, rivalWins: 3, hullKept: 86,
    lit: ISLAND_LIGHTS.slice(0, 9),
    skiesFlown: SKIES.slice(0, 6),
    medals: ['FIRST LIGHT', 'RING RUNNER', 'CAT ABOARD'],
    keeperTrust: Object.fromEntries(KEEPERS.map((k, i) => [k.light, i < 9 ? 2 : 0])),
  };
}

function campaignProgress(c) {
  return {
    lights: c.lightsLit + '/' + ISLAND_LIGHTS.length,
    skies: c.skiesFlown.length + '/' + SKIES.length,
    medals: c.medals.length + '/' + MEDALS.length,
    nextLight: ISLAND_LIGHTS[c.lightsLit] || 'LAST LIGHT',
    season: c.night <= 5 ? 'early season — the Wall is lazy'
      : c.night <= 10 ? 'mid season — the Wall keeps appointments'
        : 'late season — the Wall arrives before dark',
  };
}

function seasonPressure(c) {
  // The Wall closes faster each night; fork prices follow it up.
  return {
    wallSpeed: 1 + c.night * 0.045,
    payMultiplier: 1 + c.night * 0.06,
    lateFeePerSec: 24 + c.night * 3,
    hullDrain: 0.8 + c.night * 0.07,
  };
}

function recordSortie(c, s, ledger) {
  // Fold one landed sortie into the campaign: light lit, medals checked,
  // keeper trust earned, credits banked. Returns what changed, for debrief.
  const changes = [];
  const light = ISLAND_LIGHTS[c.lightsLit];
  if (s.landed && light) {
    c.lightsLit += 1; c.lit.push(light);
    c.keeperTrust[light] = (c.keeperTrust[light] || 0) + 1;
    changes.push(light.toUpperCase() + ' LIT — ' + c.lightsLit + ' OF ' + ISLAND_LIGHTS.length);
  }
  c.ringsTotal += s.rings;
  if (s.forkChoice === 1) c.stormGates += 1;
  if (s.forkChoice === 2) c.sunLanes += 1;
  if (s.landed && s.speed < 68) c.softLandings += 1;
  if (s.rivalDist > 0.3) c.rivalWins += 1;
  c.hullKept = Math.max(c.hullKept, Math.round(s.hull));
  c.credits = Math.max(0, c.credits + ledger.net);
  c.reputation += s.landed ? 3 : -2;
  c.night += 1;
  for (const medal of MEDALS) {
    if (!c.medals.includes(medal.name) && medal.test(c)) {
      c.medals.push(medal.name);
      changes.push('MEDAL — ' + medal.name);
    }
  }
  const sky = SKIES[(c.night * 3) % SKIES.length];
  if (!c.skiesFlown.includes(sky)) {
    c.skiesFlown.push(sky);
    changes.push('NEW SKY CHARTED — ' + sky.toUpperCase());
  }
  return changes;
}

function keeperOffer(c, lightName) {
  // Trusted keepers lend fuel, warn earlier, and pay the storm bonus.
  const trust = c.keeperTrust[lightName] || 0;
  return {
    trust,
    fuelGift: trust >= 2 ? 18 : trust === 1 ? 8 : 0,
    warnSec: 30 + trust * 25,
    stormBonus: trust >= 2 ? 500 : 0,
    line: keeperFor(lightName).line,
  };
}

function campaignBrief(c) {
  const p = campaignProgress(c);
  const pressure = seasonPressure(c);
  return 'NIGHT ' + c.night + ' · LIGHTS ' + p.lights + ' · SKIES ' + p.skies +
    ' · MEDALS ' + p.medals + ' · NEXT: ' + p.nextLight.toUpperCase() +
    ' · PAY ×' + pressure.payMultiplier.toFixed(2);
}
