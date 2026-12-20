// SUNSPILL — golden-hour seaplane mail over the Emberlight Archipelago.
// Every count in the title is computed from the tables below, never typed twice.

const ISLAND_LIGHTS = [
  'Amber Cay', 'Tern Hollow', 'Saltmarsh', 'Cinder Shoal', 'Vesper Rock',
  'Gullmarket', 'Low Lantern', 'Palm Registry', 'Widow Reef', 'Copper Atoll',
  'Nine Bells', 'Saffron Port', 'Harbour of Moths', 'Last Light',
];
const SKIES = [
  'sun lane', 'storm gate', 'sea fog', 'trade-wind chop', 'ember haze',
  'squall line', 'glass calm', 'crosswind shear', 'first stars',
];
const AIRFRAMES = [
  { name: 'Sunspill Mk.IV', cruise: 94, climb: 620, hull: 100, paint: '#f6e3c2' },
  { name: 'Ternwing', cruise: 88, climb: 540, hull: 92, paint: '#dcefe8' },
  { name: 'Copper Gull', cruise: 101, climb: 580, hull: 96, paint: '#f3c48b' },
  { name: 'Mothlight', cruise: 82, climb: 700, hull: 84, paint: '#e8e2f4' },
  { name: 'Breakwater', cruise: 97, climb: 500, hull: 118, paint: '#cfe4f2' },
  { name: 'Saffron Dart', cruise: 112, climb: 660, hull: 78, paint: '#f7d774' },
];
const CARGOES = [
  'mail sacks', 'lamp oil', 'vaccines', 'wedding cake', 'tide charts',
  'brass gears', 'seed rice', 'radio valves', 'christening bells',
  'storm warnings', 'a very patient cat',
];
const REFIT_PARTS = [
  'storm hull', 'long floats', 'feather prop', 'wide flaps', 'brass compass',
  'oil cooler', 'cargo net', 'night lamps', 'spray rails', 'trim tabs',
  'extra tank', 'canvas patches', 'gyro sight', 'sea anchor', 'warm cabin',
  'signal flares', 'twin rudders', 'gold leaf',
];
// 24 priced forks: each pairs a fast, damaging line with a slow, paying line.
const FORKS = Array.from({ length: 24 }, (_, i) => ({
  fast: { label: 'THREAD THE STORM GATE', saveSec: 26 + (i % 7) * 3, hull: 14 + (i % 5) * 2, landKt: 92 + (i % 4) * 2 },
  slow: { label: 'RIDE SUN LANE', gainFt: 420 + (i % 6) * 60, lateSec: 34 + (i % 5) * 4, payCr: 780 + (i % 8) * 115 },
}));
const SORTIES = ISLAND_LIGHTS.length * SKIES.length * AIRFRAMES.length * CARGOES.length; // 8,316
const REFITS = AIRFRAMES.length * REFIT_PARTS.length; // 108

const MISSIONS = [
  { goal: 'Thread 3 sun rings, then land on the pontoon', pay: 2400 },
  { goal: 'Drop mail inside the harbour circle', pay: 1900 },
  { goal: 'Beat SABLE-9 to Last Light before dark', pay: 3200 },
  { goal: 'Land under 68 KT with hull above 80%', pay: 2100 },
  { goal: 'Ride one thermal to 2,400 FT, engine idle', pay: 1750 },
  { goal: 'Deliver vaccines through the squall line', pay: 3600 },
];

function formatCr(n) { return n.toLocaleString('en-US'); }
function clamp(v, lo, hi) { return Math.max(lo, Math.min(hi, v)); }
function lerp(a, b, t) { return a + (b - a) * t; }
function seeded(i) { const x = Math.sin(i * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); }

// The keepers of the fourteen lights — one voice per harbour, heard on
// the radio when the fork card appears. Original names, original lines.
const KEEPERS = [
  { light: 'Amber Cay', name: 'Mara Vane', line: 'Wall’s coming, Sunspill — pick your poison.' },
  { light: 'Tern Hollow', name: 'Old Bex', line: 'Terns are down. That means weather, love.' },
  { light: 'Saltmarsh', name: 'Piotr Hale', line: 'Pontoon’s lit. Land slow or swim home.' },
  { light: 'Cinder Shoal', name: 'Ana Ruiz', line: 'SABLE-9 just crossed my lamp. Hurry.' },
  { light: 'Vesper Rock', name: 'Tomas Ilo', line: 'Sun lane’s gold tonight. Shame about the fee.' },
  { light: 'Gullmarket', name: 'Sef Adeyemi', line: 'Cake’s aboard? Then fly like it matters.' },
  { light: 'Low Lantern', name: 'Ines Park', line: 'Fog eats rings. Trust the compass, not eyes.' },
  { light: 'Palm Registry', name: 'Jo Hart', line: 'Charts signed. Now beat the dark for me.' },
  { light: 'Widow Reef', name: 'Ruth Calloway', line: 'Reef took two this year. Not you. Not tonight.' },
  { light: 'Copper Atoll', name: 'Dario Fenn', line: 'Gears are heavy. Throttle discipline, pilot.' },
  { light: 'Nine Bells', name: 'Sister Wren', line: 'Bells ring for arrivals. Ring them early.' },
  { light: 'Saffron Port', name: 'Lila Moss', line: 'Port’s paying double before the wall lands.' },
  { light: 'Harbour of Moths', name: 'Emrys Cole', line: 'Moths round my lamp. Your light’s next.' },
  { light: 'Last Light', name: 'Captain Yara', line: 'Last light, last mail. Bring her home, Sunspill.' },
];

function keeperFor(lightName) {
  return KEEPERS.find((k) => k.light === lightName) || KEEPERS[KEEPERS.length - 1];
}

function sortieTitle(airframe, light, cargo) {
  return airframe.name + ' carrying ' + cargo + ' to ' + light;
}

function countsLine() {
  return formatCr(SORTIES) + ' sorties = ' + ISLAND_LIGHTS.length + ' lights × ' +
    SKIES.length + ' skies × ' + AIRFRAMES.length + ' airframes × ' + CARGOES.length +
    ' cargoes · ' + REFITS + ' refits · ' + FORKS.length + ' priced forks';
}
