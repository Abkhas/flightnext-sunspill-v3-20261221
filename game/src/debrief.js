// Debrief: the flight recorder tells the sortie back — every fork,
// ring, gust and landing grade, priced. Nothing the cover promised
// is left unaccounted when the floats stop.

function newRecorder() {
  return { events: [], maxHullLoss: 0, minFuel: 100, topSpeed: 0, forks: [], trace: [] };
}

function recordEvent(s, kind, label) {
  if (!s.recorder) return;
  s.recorder.events.push({ t: Math.round(s.t), kind, label });
  if (s.recorder.events.length > 40) s.recorder.events.shift();
}

function sampleRecorder(s) {
  const r = s.recorder;
  if (!r) return;
  r.minFuel = Math.min(r.minFuel, Math.round(s.fuel));
  r.topSpeed = Math.max(r.topSpeed, Math.round(s.speed));
  r.maxHullLoss = Math.max(r.maxHullLoss, 100 - Math.round(s.hull));
  // speed/alt trace for the recorder graph, one sample a second
  if (!r.trace.length || s.t - r.trace[r.trace.length - 1].t >= 1) {
    r.trace.push({ t: s.t, speed: Math.round(s.speed), alt: Math.round(s.alt) });
    if (r.trace.length > 240) r.trace.shift();
  }
}

// The recorder graph: speed and altitude traces of the sortie flown.
function drawRecorderGraph(ctx, s, x, y, w, h) {
  const trace = (s.recorder && s.recorder.trace) || [];
  ctx.fillStyle = 'rgba(10,16,34,.85)'; ctx.fillRect(x, y, w, h);
  ctx.strokeStyle = 'rgba(255,217,138,.55)'; ctx.lineWidth = 1.6; ctx.strokeRect(x, y, w, h);
  const line = (key, max, col) => {
    if (trace.length < 2) return;
    ctx.beginPath();
    trace.forEach((pt, i) => {
      const px = x + 6 + (w - 12) * i / (trace.length - 1);
      const py = y + h - 5 - (h - 12) * clamp(pt[key] / max, 0, 1);
      i === 0 ? ctx.moveTo(px, py) : ctx.lineTo(px, py);
    });
    ctx.strokeStyle = col; ctx.lineWidth = 2.6; ctx.lineJoin = 'round'; ctx.stroke();
  };
  line('alt', 4000, '#7fd4e8');
  line('speed', 140, '#ffd24a');
}

function debriefScore(s, campaign) {
  // Five scored lines, each visible on the debrief sheet.
  const grade = gradeLanding(s.speed, s.hull, s.rings);
  const lines = [
    ['LANDING', grade.points * 12, grade.grade + ' · ' + Math.round(s.speed) + ' KT'],
    ['RINGS', s.rings * 1200, s.rings + ' OF 3 SUN RINGS'],
    ['HULL KEPT', Math.round(s.hull) * 22, Math.round(s.hull) + '% WHOLE'],
    ['FUEL SPARED', Math.round(s.fuel) * 9, Math.round(s.fuel) + '% IN THE TANK'],
    ['RIVAL', s.rival && s.rival.dist < 0 ? 1500 : 400, rivalVerdict(s)],
  ];
  const total = lines.reduce((sum, [, pts]) => sum + pts, 0);
  const stars = total >= 7200 ? 3 : total >= 5400 ? 2 : total >= 3400 ? 1 : 0;
  return { lines, total, stars, grade, campaignNight: campaign ? campaign.night : 9 };
}

function recorderSummary(s) {
  const r = s.recorder || newRecorder();
  return [
    'TOP SPEED ' + r.topSpeed + ' KT',
    'LOWEST FUEL ' + r.minFuel + '%',
    'WORST HULL LOSS −' + r.maxHullLoss + '%',
    r.events.length + ' EVENTS ON THE RECORDER',
  ];
}

function turnaroundFork(s, campaign) {
  // Between sorties the jetty offers its own priced fork: patch cheap
  // and fly at dawn bent, or pay for the storm hull and fly tonight.
  const pressure = seasonPressure(campaign);
  const repair = Math.round((100 - s.hull) * 30);
  return [
    {
      key: '1', label: 'PATCH + REFUEL — DAWN',
      price: Math.max(180, Math.round(repair * 0.55)),
      detail: 'HULL ' + Math.round(s.hull) + '% → 82% · FUEL 100% · −1 NIGHT',
      hullAfter: 82, fuelAfter: 100, nights: 1,
    },
    {
      key: '2', label: 'STORM HULL + PROP — TONIGHT',
      price: 900 + 640,
      detail: 'HULL → 118% · +6 KT CRUISE · WALL ×' + pressure.wallSpeed.toFixed(2),
      hullAfter: 118, fuelAfter: 88, nights: 0,
    },
  ];
}

function applyTurnaround(s, campaign, choice) {
  const option = turnaroundFork(s, campaign)[choice - 1];
  if (!option || campaign.credits < option.price) return null;
  campaign.credits -= option.price;
  campaign.night += option.nights;
  s.hull = option.hullAfter; s.fuel = option.fuelAfter;
  if (choice === 2) applyRefits(s, ['storm hull', 'feather prop']);
  recordEvent(s, 'turnaround', option.label + ' −' + option.price + ' CR');
  return option;
}
