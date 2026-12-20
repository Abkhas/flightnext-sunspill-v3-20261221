// HUD: giant speed / altitude / heading, one priced fork card, small
// instrument row. Five text blocks maximum — the scene does the talking.

function text(ctx, str, x, y, size, color, align = 'left', weight = 800) {
  ctx.fillStyle = color;
  ctx.font = `${weight} ${size}px system-ui, 'Segoe UI', sans-serif`;
  ctx.textAlign = align; ctx.textBaseline = 'alphabetic';
  ctx.fillText(str, x, y);
}
function shadowText(ctx, str, x, y, size, color, align = 'left', weight = 800) {
  ctx.save();
  ctx.shadowColor = 'rgba(20,14,40,.75)'; ctx.shadowBlur = 7; ctx.shadowOffsetY = 2;
  text(ctx, str, x, y, size, color, align, weight);
  ctx.restore();
}
function chip(ctx, x, y, w, h, fill = 'rgba(20,17,38,.82)') {
  ctx.beginPath(); ctx.roundRect(x, y, w, h, 12);
  ctx.fillStyle = fill; ctx.fill();
  ctx.strokeStyle = 'rgba(255,217,138,.65)'; ctx.lineWidth = 1.8; ctx.stroke();
}

function drawHud(ctx, s, t) {
  // title + mission, top-left, one block
  shadowText(ctx, 'SUNSPILL', 26, 44, 34, '#ffe9b0');
  shadowText(ctx, 'LAST LIGHT MAIL · RING ' + s.rings + '/3 · PAY 2,400 CR · LIGHT ' +
    s.campaign.lightsLit + '/' + ISLAND_LIGHTS.length, 28, 70, 16, '#fdf6e0');
  // depth ribbon, inside the title block: the whole campaign in one line
  shadowText(ctx, ISLAND_LIGHTS.length + ' LIGHTS × ' + SKIES.length + ' SKIES × ' +
    AIRFRAMES.length + ' AIRFRAMES · ' + REFITS + ' REFITS · ' + FORKS.length +
    ' FORKS · ' + formatCr(SORTIES) + ' SORTIES', 28, 522, 16, '#ffd24a');
  // giant speed, left
  shadowText(ctx, String(Math.round(s.speed)), 24, 150, 76, '#ffffff');
  shadowText(ctx, 'KT', 150, 150, 30, '#ffd24a');
  shadowText(ctx, (s.vsi >= 0 ? 'CLIMB +' : 'SINK ') + Math.round(s.vsi) + ' FPM', 28, 178, 17, '#cfeef5');
  // live systems strip, inside the speed block: bingo / heat / stall margin
  chip(ctx, 24, 190, 384, 36, systemsAlarm(s) ? 'rgba(122,44,26,.92)' : 'rgba(18,16,40,.85)');
  text(ctx, systemsStrip(s), 216, 214, 15.5, systemsAlarm(s) ? '#ffd9d0' : '#ffe9b0', 'center');
  // giant altitude, right — clear of the storm card below it
  shadowText(ctx, formatCr(Math.round(s.alt)), 998, 84, 58, '#ffffff', 'right');
  shadowText(ctx, 'FT · RWY 09 · ' + s.runwayDist.toFixed(1) + ' NM', 998, 112, 17, '#ffd24a', 'right');
  gateLadder(s).forEach((gate, i) => {
    shadowText(ctx, (i === 0 ? 'NEXT ' : 'THEN ') + gate.label + ' · ' +
      gate.dist.toFixed(1) + ' NM · ' + gate.pay, 998, 136 + i * 23, 15.5,
      i === 0 ? '#9fe8b0' : '#cfeef5', 'right');
  });
  // heading tape, top-centre
  chip(ctx, 402, 16, 220, 44);
  const hdg = Math.round(s.heading);
  text(ctx, 'HDG ' + String(hdg).padStart(3, '0') + '°', 512, 47, 25, '#ffe9b0', 'center');
  ctx.fillStyle = '#ffd24a';
  ctx.beginPath(); ctx.moveTo(512, 62); ctx.lineTo(503, 72); ctx.lineTo(521, 72); ctx.closePath(); ctx.fill();
  drawForkCard(ctx, s);
  if (s.checklistOpen) drawChecklistCard(ctx, s);
  drawInstrumentRow(ctx, s);
  shadowText(ctx, 'W/S THROTTLE · A/D BANK · ↑↓ PITCH · F FLAPS · G FLOATS · SPACE DROP · 1/2 FORK · V COWL · L CHECKLIST · C CAMERA · M ATLAS',
    512, 548, 13, 'rgba(253,246,224,.92)', 'center', 700);
  if (s.message) {
    chip(ctx, 292, 196, 440, 46, 'rgba(122,44,26,.9)');
    text(ctx, s.message, 512, 227, 21, '#ffe9b0', 'center');
  }
}

function drawForkCard(ctx, s) {
  // THE decision: fast and bent, or slow and paid. Loss is giant.
  const fork = FORKS[s.forkIndex % FORKS.length];
  const x = 664, y = 356, w = 338, h = 188;
  chip(ctx, x, y, w, h, 'rgba(18,16,40,.9)');
  text(ctx, 'THE GREY WALL IS CLOSING', x + 18, y + 32, 19, '#ffb37a');
  // option 1 — storm gate
  const sel1 = s.forkChoice === 1;
  ctx.beginPath(); ctx.roundRect(x + 14, y + 44, w - 28, 62, 10);
  ctx.fillStyle = sel1 ? 'rgba(228,87,46,.92)' : 'rgba(255,255,255,.1)'; ctx.fill();
  ctx.beginPath(); ctx.arc(x + 40, y + 75, 15, 0, Math.PI * 2);
  ctx.fillStyle = '#ffd24a'; ctx.fill();
  text(ctx, '1', x + 40, y + 83, 20, '#241c2e', 'center');
  text(ctx, fork.fast.label, x + 66, y + 70, 19, '#ffffff');
  text(ctx, fork.fast.saveSec + 'S SAVED · HULL −' + fork.fast.hull + '% · ' + fork.fast.landKt + ' KT HOT',
    x + 66, y + 94, 15.5, '#ffe2c4', 'left', 700);
  // option 2 — sun lane
  const sel2 = s.forkChoice === 2;
  ctx.beginPath(); ctx.roundRect(x + 14, y + 114, w - 28, 68, 10);
  ctx.fillStyle = sel2 ? 'rgba(23,112,140,.95)' : 'rgba(255,255,255,.1)'; ctx.fill();
  ctx.beginPath(); ctx.arc(x + 40, y + 148, 15, 0, Math.PI * 2);
  ctx.fillStyle = '#ffd24a'; ctx.fill();
  text(ctx, '2', x + 40, y + 156, 20, '#241c2e', 'center');
  text(ctx, fork.slow.label, x + 66, y + 140, 18, '#ffffff');
  text(ctx, '+' + fork.slow.gainFt + ' FT · ' + fork.slow.lateSec + 'S LATE', x + 66, y + 163, 15.5, '#cfeef5', 'left', 700);
  text(ctx, '−' + formatCr(fork.slow.payCr) + ' CR', x + w - 20, y + 140, 23, '#ffd24a', 'right');
}

function drawInstrumentRow(ctx, s) {
  // Bottom 6-pack: lit dials with needles, flown not drawn.
  const y = 556;
  ctx.fillStyle = 'rgba(18,16,40,.92)'; ctx.fillRect(0, y, 1024, 84);
  ctx.strokeStyle = '#c8a165'; ctx.lineWidth = 2.4;
  ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(1024, y); ctx.stroke();
  const dials = [
    ['KNOTS', s.speed / 140, String(Math.round(s.speed)), '#ffd24a'],
    ['ALT FT', s.alt / 4000, formatCr(Math.round(s.alt)), '#ffd24a'],
    ['HEADING', s.heading / 360, String(Math.round(s.heading)).padStart(3, '0') + '°', '#9fe8b0'],
    ['THROTTLE', s.throttle, Math.round(s.throttle * 100) + '%', '#ffb37a'],
    ['FUEL', s.fuel / 100, Math.round(s.fuel) + '%', s.fuel < 25 ? '#ff6a4a' : '#9fe8b0'],
    ['HULL', s.hull / 100, Math.round(s.hull) + '%', s.hull < 50 ? '#ff6a4a' : '#7fd4e8'],
  ];
  dials.forEach(([label, frac, value, color], i) => {
    gauge(ctx, 118 + i * 158, y + 42, 36, frac, label, value, color);
  });
  // warning lamps at the strip ends
  const lamp = (x, on, label, col) => {
    ctx.beginPath(); ctx.arc(x, y + 30, 9, 0, Math.PI * 2);
    ctx.fillStyle = on ? col : '#3a4460'; ctx.fill();
    text(ctx, label, x, y + 58, 11, '#cfe0ee', 'center', 700);
  };
  lamp(38, s.flaps, 'FLAPS', '#ffd24a');
  lamp(986, s.gear, 'FLOATS', '#9fe8b0');
  // systems warning lamps riding the dial gaps: bingo / heat / stall / G
  const warn = (x, on, label, col) => {
    ctx.beginPath(); ctx.arc(x, y + 20, 7.5, 0, Math.PI * 2);
    ctx.fillStyle = on ? col : '#3a4460'; ctx.fill();
    text(ctx, label, x, y + 42, 10.5, on ? col : '#8fa5ba', 'center', 800);
  };
  warn(197, bingoMinutes(s) <= BINGO_RESERVE_MIN, 'BINGO', '#ff6a4a');
  warn(355, s.overtemp, 'HEAT', '#ff6a4a');
  warn(513, stallMarginKt(s) < 12, 'STALL', '#ffd24a');
  warn(671, gLoad(s) > G_LIMIT, 'G-LIM', '#ff6a4a');
  warn(829, s.cowl, 'COWL', '#9fe8b0');
}

function drawChecklistCard(ctx, s) {
  // Pre-landing checklist (L): six live states, ticked as you configure.
  // Compact two-row card under the systems strip — proof without a panel wall.
  const items = checklist(s);
  const short = ['FLOATS', 'FLAPS', '56–72 KT', 'HEAT<92%', 'BINGO', 'MAIL'];
  const x = 24, y = 234, w = 384, h = 84;
  chip(ctx, x, y, w, h, 'rgba(18,16,40,.9)');
  text(ctx, 'PRE-LANDING CHECKLIST · ' + checklistDone(s) + '/' + items.length +
    (checklistDone(s) === items.length ? ' · CLEARED' : ' · NOT YET'),
    x + 16, y + 24, 15.5, '#ffe9b0');
  items.forEach(([, ok], i) => {
    const ix = x + 16 + (i % 3) * 126, iy = y + 48 + Math.floor(i / 3) * 24;
    text(ctx, (ok ? '✓ ' : '○ ') + short[i], ix, iy, 14.5,
      ok ? '#9fe8b0' : '#ffb37a', 'left', 800);
  });
}
