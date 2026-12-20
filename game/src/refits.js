// Refits: 6 airframes × 18 parts = 108 priced combinations. Each part
// moves one real number in the flight model; the bill is always shown.

const REFIT_EFFECTS = {
  'storm hull': { hull: 18, price: 900, note: 'Grey Wall eats 40% less hull' },
  'long floats': { landing: 8, price: 620, note: 'Hot landings forgive +8 KT' },
  'feather prop': { cruise: 6, price: 640, note: '+6 KT cruise, same throttle' },
  'wide flaps': { stall: -7, price: 540, note: 'Stall drops 7 KT' },
  'brass compass': { heading: 1, price: 210, note: 'Heading tape never lies' },
  'oil cooler': { throttle: 0.08, price: 480, note: 'Full throttle runs cooler' },
  'cargo net': { cargo: 1, price: 260, note: 'One more sack, lashed tight' },
  'night lamps': { rings: 1, price: 390, note: 'Rings glow through sea fog' },
  'spray rails': { hull: 6, price: 340, note: 'Spray stops sanding the floats' },
  'trim tabs': { bank: 0.12, price: 300, note: 'Bank answers 12% quicker' },
  'extra tank': { fuel: 24, price: 480, note: '+24% fuel, +3 KT stall' },
  'canvas patches': { hull: 10, price: 280, note: 'Yesterday’s holes, sewn shut' },
  'gyro sight': { drop: 1, price: 520, note: 'Mail drop circle drawn true' },
  'sea anchor': { landing: 5, price: 310, note: 'Short water landings hold' },
  'warm cabin': { morale: 1, price: 190, note: 'The cat approves' },
  'signal flares': { rescue: 1, price: 230, note: 'Drifting ends sooner' },
  'twin rudders': { bank: 0.08, price: 560, note: 'Turns bite in crosswind shear' },
  'gold leaf': { pay: 0.05, price: 750, note: 'Harbourmasters pay 5% more' },
};

function refitCatalogue(airframeIndex) {
  const frame = AIRFRAMES[airframeIndex % AIRFRAMES.length];
  return REFIT_PARTS.map((part) => ({
    part,
    airframe: frame.name,
    price: REFIT_EFFECTS[part].price,
    note: REFIT_EFFECTS[part].note,
  }));
}

function applyRefits(s, owned) {
  // Owned parts bend the sortie numbers before the prop turns.
  for (const part of owned) {
    const e = REFIT_EFFECTS[part];
    if (!e) continue;
    if (e.hull) s.hull = clamp(s.hull + e.hull, 0, 130);
    if (e.fuel) s.fuel = clamp(s.fuel + e.fuel, 0, 124);
    if (e.cruise) s.speed = clamp(s.speed + e.cruise, 0, 144);
  }
  s.refitsOwned = owned.slice();
  return s;
}

function refitBill(owned) {
  return owned.reduce((sum, part) => sum + (REFIT_EFFECTS[part]?.price || 0), 0);
}

function cheapestUsefulRefit(s, owned, credits) {
  // The keeper's advice: fix the number that nearly killed you.
  const want = s.hull < 60 ? 'storm hull' : s.fuel < 30 ? 'extra tank'
    : s.speed > 100 ? 'wide flaps' : 'feather prop';
  if (!owned.includes(want) && REFIT_EFFECTS[want].price <= credits) return want;
  return REFIT_PARTS.find((p) => !owned.includes(p) && REFIT_EFFECTS[p].price <= credits) || null;
}
