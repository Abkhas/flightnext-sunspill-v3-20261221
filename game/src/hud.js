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

// CHASE HUD v4: five text blocks max. Title/counts, altitude, heading
// tape, and the two priced fork banners riding their flight paths.
// Instruments live on the flown panel edges (coaming corners), not a
// bottom strip: bingo/heat/speed left, hull damage/slip right.
function drawHud(ctx, s, t) {
  const stage = currentStage(s);
  // block 1 — title, stage, combo, real counts (top-left over sky)
  shadowText(ctx, 'SUNSPILL', 26, 46, 42, '#ffe9b0');
  shadowText(ctx, 'LAST LIGHT MAIL · STAGE ' + stage.n + '/5 ' + stage.label + ' ' + stage.pay +
    ' · COMBO ×' + s.combo + ' +' + formatCr(s.comboBonus), 28, 74, 17, '#fdf6e0');
  shadowText(ctx, ISLAND_LIGHTS.length + ' LIGHTS × ' + SKIES.length + ' SKIES × ' +
    AIRFRAMES.length + ' AIRFRAMES × ' + CARGOES.length + ' CARGOES = ' +
    formatCr(SORTIES) + ' SORTIES · ' + REFITS + ' REFITS · ' + FORKS.length + ' FORKS',
    28, 98, 14, '#ffd24a');
  // block 2 — giant altitude over the Grey Wall (top-right)
  shadowText(ctx, formatCr(Math.round(s.alt)), 998, 70, 60, '#ffffff', 'right');
  shadowText(ctx, 'FT · RWY 09 · ' + s.runwayDist.toFixed(1) + ' NM · CLIMB +' +
    Math.round(s.vsi) + ' FPM', 998, 98, 16, '#ffd24a', 'right');
  // block 3 — heading tape, top-centre, flown with the bank
  chip(ctx, 422, 14, 180, 40, 'rgba(18,16,40,.78)');
  text(ctx, 'HDG ' + String(Math.round(s.heading)).padStart(3, '0') + '°', 512, 42, 24, '#ffe9b0', 'center');
  ctx.fillStyle = '#ffd24a';
  ctx.beginPath(); ctx.moveTo(512, 56); ctx.lineTo(504, 65); ctx.lineTo(520, 65);
  ctx.closePath(); ctx.fill();
  // score + clean-turn chain, gold under the heading tape
  shadowText(ctx, 'SCORE ' + formatCr(s.score), 592, 92, 24, '#ffd24a', 'center');
  shadowText(ctx, Math.abs(sideslipDeg(s)) <= 9
    ? 'CLEAN TURN +' + formatCr(s.comboBonus) + ' · BALL CENTRED'
    : 'SKID ' + Math.round(sideslipDeg(s)) + '° — CENTRE THE BALL (Q/E)',
    575, 116, 15, '#ffe9b0', 'center');
  // depth proof flanking the scene: sortie goals left, Wall clock +
  // component damage + fuel range right — the systems behind the fork
  drawSortieGoals(ctx, s);
  drawWallCard(ctx, s);
  // blocks 4+5 — the priced fork, banners on their own flight paths
  drawForkBanners(ctx, s);
  // flown panel edges framing the chase view
  drawPanelEdges(ctx, s);
  if (s.checklistOpen) drawChecklistCard(ctx, s);
  if (s.message) {
    chip(ctx, 292, 118, 440, 46, 'rgba(122,44,26,.92)');
    text(ctx, s.message, 512, 149, 21, '#ffe9b0', 'center');
  }
  shadowText(ctx, 'W/S · A/D BANK · Q/E RUDDER · F FLAPS · G FLOATS · SPACE DROP · 1/2 FORK · V COWL · C CAMERA · M ATLAS · T JETTY',
    500, 634, 11.5, 'rgba(253,246,224,.85)', 'center', 700);
}

function drawForkBanners(ctx, s) {
  const fork = FORKS[s.forkIndex % FORKS.length];
  // 2 — sun lane banner over the golden ribbon, left
  const banner = (x, y, w, tilt, fill, edge) => {
    ctx.save(); ctx.translate(x + w / 2, y + 44); ctx.rotate(tilt);
    ctx.beginPath(); ctx.roundRect(-w / 2, -44, w, 88, 14);
    ctx.fillStyle = fill; ctx.fill();
    ctx.strokeStyle = edge; ctx.lineWidth = 2.6; ctx.stroke();
    ctx.restore();
    ctx.save(); ctx.translate(x + w / 2, y + 44); ctx.rotate(tilt); ctx.translate(-w / 2, -44);
  };
  banner(22, 292, 344, -0.028, 'rgba(74,44,8,.9)', '#ffd24a');
  ctx.beginPath(); ctx.arc(34, 30, 17, 0, Math.PI * 2);
  ctx.fillStyle = '#ffd24a'; ctx.fill();
  text(ctx, '2', 34, 39, 22, '#241c2e', 'center');
  text(ctx, 'RIDE SUN LANE', 60, 32, 24, '#ffe9b0');
  text(ctx, '−' + formatCr(fork.slow.payCr) + ' CR', 60, 66, 29, '#ffd24a');
  text(ctx, '+' + fork.slow.gainFt + ' FT FREE', 330, 52, 15.5, '#fdf6e0', 'right', 700);
  text(ctx, fork.slow.lateSec + 'S LATE', 330, 72, 15.5, '#fdf6e0', 'right', 700);
  ctx.restore();
  // 1 — storm gate banner under the gate gap, right
  banner(656, 292, 346, 0.024, 'rgba(24,20,44,.92)', '#ff8a5c');
  ctx.beginPath(); ctx.arc(34, 30, 17, 0, Math.PI * 2);
  ctx.fillStyle = '#ff8a5c'; ctx.fill();
  text(ctx, '1', 34, 39, 22, '#241c2e', 'center');
  text(ctx, 'THREAD STORM GATE', 60, 30, 23, '#ffffff');
  text(ctx, fork.fast.saveSec + 'S SAVED · HULL −' + fork.fast.hull + '% · ' +
    fork.fast.landKt + ' KT HOT', 60, 58, 16.5, '#ffe2c4', 'left', 700);
  text(ctx, 'SABLE-9 · ' + s.rivalDist.toFixed(1) + ' NM · +' +
    Math.round(s.rivalDist * 140) + 'S AHEAD', 60, 80, 14.5, '#ffb37a', 'left', 700);
  ctx.restore();
}

// Panel edges: dark coaming corners with brass trim and lit gauges —
// the instruments are part of the aircraft the camera rides behind.
function panelGauge(ctx, x, y, r, frac, label, value, color) {
  ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2);
  ctx.fillStyle = '#101830'; ctx.fill();
  ctx.strokeStyle = '#c8a165'; ctx.lineWidth = 3; ctx.stroke();
  ctx.beginPath();
  ctx.arc(x, y, r - 6, Math.PI * 0.75, Math.PI * 0.75 + clamp(frac, 0, 1) * Math.PI * 1.5);
  ctx.strokeStyle = color; ctx.lineWidth = 6; ctx.stroke();
  const a = Math.PI * 0.75 + clamp(frac, 0, 1) * Math.PI * 1.5;
  ctx.strokeStyle = '#fdf6e0'; ctx.lineWidth = 3.4; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(x, y);
  ctx.lineTo(x + Math.cos(a) * (r - 12), y + Math.sin(a) * (r - 12)); ctx.stroke();
  ctx.beginPath(); ctx.arc(x, y, 4.4, 0, Math.PI * 2);
  ctx.fillStyle = '#c8a165'; ctx.fill();
  ctx.fillStyle = 'rgba(16,24,48,.88)';
  ctx.fillRect(x - label.length * 4.4 - 5, y - r + 11, label.length * 8.8 + 10, 15);
  text(ctx, label, x, y - r + 23, 12, '#cfe0ee', 'center', 800);
  text(ctx, value, x, y + r - 13, 19, '#ffffff', 'center');
}

function drawPanelEdges(ctx, s) {
  const coaming = (mirror) => {
    ctx.save(); if (mirror) { ctx.translate(1024, 0); ctx.scale(-1, 1); }
    ctx.beginPath();
    ctx.moveTo(0, 640); ctx.lineTo(0, 516);
    ctx.quadraticCurveTo(120, 486, 252, 522);
    ctx.quadraticCurveTo(330, 544, 352, 640); ctx.closePath();
    const pg = ctx.createLinearGradient(0, 490, 0, 640);
    pg.addColorStop(0, '#3a2c22'); pg.addColorStop(0.22, '#221a30'); pg.addColorStop(1, '#120e24');
    ctx.fillStyle = pg; ctx.fill();
    ctx.strokeStyle = '#c8a165'; ctx.lineWidth = 3.4;
    ctx.beginPath(); ctx.moveTo(0, 516);
    ctx.quadraticCurveTo(120, 486, 252, 522);
    ctx.quadraticCurveTo(330, 544, 352, 640); ctx.stroke();
    // rivets along the brass trim
    ctx.fillStyle = '#e8c98a';
    for (let i = 0; i < 7; i++) {
      const p = i / 6;
      ctx.beginPath();
      ctx.arc(lerp(14, 322, p), 518 + Math.sin(p * Math.PI * 0.72) * 26 + p * p * 74, 3, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
  };
  coaming(false); coaming(true);
  // left edge: speed giant, bingo minutes, cylinder heat
  shadowText(ctx, String(Math.round(s.speed)), 30, 580, 58, '#ffffff');
  shadowText(ctx, 'KT', 128, 580, 24, '#ffd24a');
  shadowText(ctx, 'STALL +' + stallMarginKt(s) + 'KT', 32, 606, 15, '#cfeef5');
  panelGauge(ctx, 216, 566, 45, bingoMinutes(s) / 60, 'BINGO',
    Math.round(bingoMinutes(s)) + ' MIN', bingoMinutes(s) <= BINGO_RESERVE_MIN ? '#ff6a4a' : '#9fe8b0');
  panelGauge(ctx, 308, 584, 37, s.heat / 110, 'HEAT',
    Math.round(s.heat) + '%', s.heat >= HEAT_REDLINE - 4 ? '#ff6a4a' : '#ffb37a');
  // right edge: hull damage, slip ball + turn, throttle
  panelGauge(ctx, 806, 566, 45, s.hull / 100, 'HULL',
    Math.round(s.hull) + '%', s.hull < 80 ? '#ff8a5c' : '#7fd4e8');
  panelGauge(ctx, 918, 560, 43, (sideslipDeg(s) + 14) / 28, 'SLIP',
    (sideslipDeg(s) >= 0 ? '+' : '') + Math.round(sideslipDeg(s)) + '°',
    Math.abs(sideslipDeg(s)) > 9 ? '#ff6a4a' : '#7fd4e8');
  shadowText(ctx, 'TURN ' + Math.round(turnRateDegS(s)) + '°/S · THR ' +
    Math.round(s.throttle * 100) + '%', 1002, 628, 14.5, '#9fe8b0', 'right');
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
    ['SLIP °', (sideslipDeg(s) + 14) / 28,
      (sideslipDeg(s) >= 0 ? '+' : '') + Math.round(sideslipDeg(s)) + '°',
      Math.abs(sideslipDeg(s)) > 9 ? '#ff6a4a' : '#7fd4e8'],
    ['TURN °/S', (turnRateDegS(s) + 16) / 32,
      (turnRateDegS(s) >= 0 ? '+' : '') + Math.round(turnRateDegS(s)),
      '#9fe8b0'],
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

function drawSlipTurn(ctx, s) {
  // Slip ball in its curved tube + turn needle, flown with Q/E rudder.
  chip(ctx, 402, 76, 220, 40, 'rgba(18,16,40,.85)');
  const slip = sideslipDeg(s), turn = turnRateDegS(s);
  ctx.strokeStyle = '#9fb6c9'; ctx.lineWidth = 2.4;
  ctx.beginPath(); ctx.arc(512, 74, 62, Math.PI * 0.32, Math.PI * 0.68); ctx.stroke();
  for (const dx of [-14, 14]) { // centre marks: ball between them = coordinated
    ctx.beginPath(); ctx.moveTo(512 + dx, 100); ctx.lineTo(512 + dx, 112); ctx.stroke();
  }
  const bx = 512 + clamp(slip, -14, 14) * 3.4;
  ctx.beginPath(); ctx.arc(bx, 106 - Math.abs(slip) * 0.32, 8, 0, Math.PI * 2);
  ctx.fillStyle = Math.abs(slip) > 9 ? '#ff6a4a' : '#ffd24a'; ctx.fill();
  ctx.strokeStyle = '#241c2e'; ctx.lineWidth = 1.6; ctx.stroke();
  // turn needle sweeping with the bank actually flown
  ctx.strokeStyle = '#9fe8b0'; ctx.lineWidth = 3; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(512, 92);
  ctx.lineTo(512 + clamp(turn, -16, 16) * 4.6, 84); ctx.stroke();
  text(ctx, 'SLIP ' + (slip >= 0 ? '+' : '') + Math.round(slip) + '°', 416, 104, 13.5,
    Math.abs(slip) > 9 ? '#ff9a7a' : '#cfeef5', 'left', 800);
  text(ctx, 'TURN ' + (turn >= 0 ? '+' : '') + Math.round(turn) + '°/S', 608, 104, 13.5,
    '#9fe8b0', 'right', 800);
}

function drawComboChip(ctx, s) {
  // The clean-flight chain: gold links, banked bonus, fading timer bar.
  const x = 24, y = 330, w = 384, h = 46;
  chip(ctx, x, y, w, h, s.combo >= 2 ? 'rgba(92,58,10,.92)' : 'rgba(18,16,40,.85)');
  if (s.combo >= 1) {
    for (let i = 0; i < Math.min(6, s.combo); i++) {
      ctx.beginPath(); ctx.ellipse(x + 26 + i * 22, y + 19, 10, 7, i % 2 ? 0.6 : -0.6, 0, Math.PI * 2);
      ctx.strokeStyle = '#ffd24a'; ctx.lineWidth = 3.4; ctx.stroke();
    }
    text(ctx, 'COMBO ×' + s.combo + ' · +' + formatCr(s.comboBonus) + ' BANKED · FADES ' +
      Math.ceil(s.comboTimer) + 'S', x + w - 14, y + 25, 15.5, '#ffe9b0', 'right');
    ctx.fillStyle = 'rgba(255,255,255,.18)'; ctx.fillRect(x + 14, y + h - 9, w - 28, 5);
    ctx.fillStyle = '#ffd24a';
    ctx.fillRect(x + 14, y + h - 9, (w - 28) * clamp(s.comboTimer / COMBO_WINDOW_SEC, 0, 1), 5);
  } else {
    text(ctx, 'COMBO ×0 — RING · MAIL · FORK · LAND CLEAN TO CHAIN +25%/LINK',
      x + w / 2, y + 29, 13.5, '#cfeef5', 'center', 700);
  }
}

// Sortie goals card: five staged goals with pay and loss, ticked live
// from stageList — distinct mission goals, not one ring-run.
function drawSortieGoals(ctx, s) {
  const stages = stageList(s);
  const done = stages.filter((g) => g.done).length;
  const x = 22, y = 112, w = 308, h = 172;
  chip(ctx, x, y, w, h, 'rgba(18,16,40,.88)');
  text(ctx, 'SORTIE GOALS ' + done + '/5', x + 16, y + 28, 19, '#ffe9b0');
  text(ctx, '3 TONIGHT', x + w - 16, y + 28, 13.5, '#9fe8b0', 'right', 700);
  stages.forEach((g, i) => {
    const gy = y + 58 + i * 23;
    const mark = g.done ? '✓' : g.state === 'current' ? '▸' : '○';
    const col = g.done ? '#9fe8b0' : g.state === 'current' ? '#ffd24a' : '#cfe0ee';
    text(ctx, mark + ' ' + g.label, x + 16, gy, 16.5, col, 'left', 800);
    text(ctx, g.pay + ' · ' + g.loss, x + w - 16, gy, 14.5,
      g.state === 'current' ? '#ffe9b0' : '#9fb6c9', 'right', 700);
  });
}

// Grey Wall card: landfall countdown on the storm clock, per-component
// damage bars, and fuel quantity/range — weather and airframe as decisions.
function drawWallCard(ctx, s) {
  const wall = stormArrival(s.forkIndex, s.t);
  const mm = Math.floor(wall.closesInSec / 60);
  const ss = String(wall.closesInSec % 60).padStart(2, '0');
  const dmg = componentDamage(s);
  const x = 700, y = 112, w = 302, h = 172;
  chip(ctx, x, y, w, h, 'rgba(24,20,44,.88)');
  text(ctx, 'GREY WALL IN', x + 16, y + 28, 16, '#ffb37a');
  text(ctx, mm + ':' + ss, x + w - 16, y + 50, 40, '#ffffff', 'right');
  text(ctx, 'LAND BEFORE IT', x + 16, y + 52, 13.5, '#ffe2c4', 'left', 700);
  const bars = [['ENGINE', dmg.engine], ['FLOATS', dmg.floats], ['WING', dmg.wing]];
  bars.forEach(([label, pct], i) => {
    const by = y + 76 + i * 24;
    text(ctx, label, x + 16, by + 5, 13.5, '#cfe0ee', 'left', 800);
    ctx.fillStyle = 'rgba(255,255,255,.16)'; ctx.fillRect(x + 96, by - 8, 132, 12);
    ctx.fillStyle = pct >= 40 ? '#ff6a4a' : pct >= 22 ? '#ffb37a' : '#9fe8b0';
    ctx.fillRect(x + 96, by - 8, 132 * clamp((100 - pct) / 100, 0, 1), 12);
    text(ctx, (100 - pct) + '%', x + w - 16, by + 5, 14.5, '#ffffff', 'right', 800);
  });
  text(ctx, 'FUEL ' + Math.round(s.fuel) + '% · ' + fuelRangeNm(s) +
    ' NM RANGE · BINGO ' + Math.round(bingoMinutes(s)) + ' MIN', x + 16, y + h - 14,
    14.5, bingoMinutes(s) <= BINGO_RESERVE_MIN ? '#ff9a7a' : '#9fe8b0', 'left', 800);
}
