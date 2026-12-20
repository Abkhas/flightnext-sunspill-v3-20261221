// Atlas, refit and debrief screens — bold, simple, readable at thumbnail size.

function drawAtlas(ctx, t, s) {
  const g = ctx.createLinearGradient(0, 0, 0, 640);
  g.addColorStop(0, '#1d3a5f'); g.addColorStop(0.6, '#14607e'); g.addColorStop(1, '#0b4460');
  ctx.fillStyle = g; ctx.fillRect(0, 0, 1024, 640);
  // chart graticule + compass rose
  ctx.strokeStyle = 'rgba(190,230,240,.16)'; ctx.lineWidth = 1.4;
  for (let x = 64; x < 1024; x += 64) { ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, 640); ctx.stroke(); }
  for (let y = 64; y < 640; y += 64) { ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(1024, y); ctx.stroke(); }
  ctx.save(); ctx.translate(896, 118);
  ctx.strokeStyle = 'rgba(255,217,138,.8)'; ctx.lineWidth = 2;
  ctx.beginPath(); ctx.arc(0, 0, 44, 0, Math.PI * 2); ctx.stroke();
  for (let i = 0; i < 8; i++) {
    const a = i * Math.PI / 4;
    ctx.beginPath(); ctx.moveTo(0, 0);
    ctx.lineTo(Math.cos(a) * (i % 2 ? 30 : 44), Math.sin(a) * (i % 2 ? 30 : 44)); ctx.stroke();
  }
  text(ctx, 'N', 0, -54, 22, '#ffe9b0', 'center');
  ctx.restore();
  // island lights as charted landmasses with lit harbours
  const nodes = ISLAND_LIGHTS.map((name, i) => ({
    name,
    x: 90 + seeded(i * 3 + 1) * 700 + (i % 4) * 46,
    y: 120 + seeded(i * 5 + 2) * 400,
    r: 20 + seeded(i * 7) * 30,
  }));
  nodes[13] = { name: 'Last Light', x: 806, y: 300, r: 46 };
  nodes[0] = { name: 'Amber Cay', x: 128, y: 470, r: 40 };
  nodes.forEach((n, ni) => { const lit = ni < s.campaign.lightsLit;
    ctx.beginPath();
    for (let k = 0; k <= 9; k++) {
      const a = k / 9 * Math.PI * 2;
      const rr = n.r * (0.72 + seeded(n.x + k * 13) * 0.5);
      const px = n.x + Math.cos(a) * rr * 1.35, py = n.y + Math.sin(a) * rr * 0.72;
      k === 0 ? ctx.moveTo(px, py) : ctx.lineTo(px, py);
    }
    ctx.closePath();
    const ig = ctx.createLinearGradient(0, n.y - n.r, 0, n.y + n.r);
    ig.addColorStop(0, '#4d9468'); ig.addColorStop(1, '#1e4d3f');
    ctx.fillStyle = ig; ctx.fill();
    ctx.strokeStyle = lit ? 'rgba(255,217,138,.9)' : 'rgba(150,170,190,.45)';
    ctx.lineWidth = 2.2; ctx.stroke();
    if (!lit) { ctx.fillStyle = 'rgba(10,24,44,.45)'; ctx.fill(); }
    ctx.beginPath(); ctx.arc(n.x, n.y, 5, 0, Math.PI * 2);
    ctx.fillStyle = lit ? '#ffd24a' : '#5a6c82'; ctx.fill();
    if (lit) {
      const glow = ctx.createRadialGradient(n.x, n.y, 2, n.x, n.y, 30);
      glow.addColorStop(0, 'rgba(255,210,74,.55)'); glow.addColorStop(1, 'rgba(255,210,74,0)');
      ctx.fillStyle = glow; ctx.beginPath(); ctx.arc(n.x, n.y, 30, 0, Math.PI * 2); ctx.fill();
    }
    if ((ni % 2 === 0 || ni >= 12) && n.y > 170) {
      shadowText(ctx, n.name.toUpperCase(), n.x, n.y - n.r - 8, 13.5,
        lit ? '#ffe9b0' : '#8fa6bc', 'center', 700);
    }
  });
  // tonight's route, dashed gold, with the storm front eating the east
  ctx.strokeStyle = '#ffd24a'; ctx.lineWidth = 4; ctx.setLineDash([12, 9]);
  ctx.lineDashOffset = -t * 26;
  ctx.beginPath(); ctx.moveTo(nodes[0].x, nodes[0].y);
  ctx.quadraticCurveTo(420, 300, 610, 372);
  ctx.quadraticCurveTo(720, 420, nodes[13].x, nodes[13].y); ctx.stroke();
  ctx.setLineDash([]);
  for (let i = 0; i < 7; i++) {
    cloudPuff(ctx, 880 + seeded(i + 20) * 120, 190 + i * 58, 190,
      'rgba(74,84,112,.92)', 'rgba(30,38,62,.92)');
  }
  // hero plane marker mid-route + rival ahead
  drawHeroPlane(ctx, 512, 352, 0.34, -0.12, t, {});
  drawRivalPlane(ctx, 700, 392, 0.5, -0.1, t);
  shadowText(ctx, 'SABLE-9', 700, 352, 17, '#ffb0a0', 'center');
  shadowText(ctx, 'LAST LIGHT', nodes[13].x - 30, nodes[13].y + 72, 21, '#ffe9b0', 'center');
  // title block + priced legs
  chip(ctx, 24, 22, 600, 172);
  text(ctx, 'EMBERLIGHT ATLAS', 46, 62, 36, '#ffe9b0');
  text(ctx, ISLAND_LIGHTS.length + ' island lights · ' + formatCr(SORTIES) + ' sorties · ' +
    SKIES.length + ' skies · ' + AIRFRAMES.length + ' airframes', 46, 92, 19, '#cfeef5', 'left', 700);
  text(ctx, 'STAGES 5 · COMBO BEST ×' + s.comboBest + ' +' + formatCr(s.comboBonus) +
    ' · CHECKLIST 6 · BINGO ' + BINGO_RESERVE_MIN +
    ' MIN · HEAT REDLINE ' + HEAT_REDLINE + '% · G-LIMIT ' + G_LIMIT, 46, 120, 16, '#9fe8b0', 'left', 700);
  drawRecorderGraph(ctx, s, 46, 132, 330, 48);
  text(ctx, 'FLIGHT RECORDER — SPEED / ALT TRACE', 392, 152, 15, '#ffe9b0', 'left', 700);
  text(ctx, recorderSummary(s).slice(0, 2).join(' · '), 392, 176, 14.5, '#cfeef5', 'left', 700);
  // campaign strip: lights lit, skies charted, medals earned, debrief grade
  const prog = campaignProgress(s.campaign);
  const score = debriefScore(s, s.campaign);
  chip(ctx, 24, 486, 716, 130);
  text(ctx, 'CAMPAIGN — NIGHT ' + s.campaign.night + ' · LIGHTS ' + prog.lights +
    ' LIT · SKIES ' + prog.skies + ' · NEXT ' + prog.nextLight.toUpperCase(),
    46, 520, 18, '#ffffff');
  text(ctx, 'DEBRIEF ' + score.grade.grade + ' · ' + formatCr(score.total) + ' PTS · ' +
    '★'.repeat(score.stars) + '☆'.repeat(3 - score.stars) + ' · ' + rivalVerdict(s),
    46, 550, 18, '#ffd9a0', 'left', 700);
  s.campaign.medals.forEach((medal, i) => {
    const mx = 76 + i * 196;
    ctx.beginPath(); ctx.arc(mx, 584, 17, 0, Math.PI * 2);
    ctx.fillStyle = '#ffd24a'; ctx.fill();
    ctx.strokeStyle = '#b3402a'; ctx.lineWidth = 3; ctx.stroke();
    text(ctx, '★', mx, 591, 17, '#7a2c14', 'center');
    text(ctx, medal, mx + 24, 590, 15.5, '#fdf6e0', 'left', 700);
  });
  // results board: the sortie told back — grade, points, recorder lines
  chip(ctx, 740, 470, 260, 146, 'rgba(18,16,40,.96)');
  text(ctx, 'EVERY LIGHT HOME', 758, 502, 19, '#ffe9b0');
  text(ctx, score.grade.grade, 984, 566, 64, '#ffd24a', 'right');
  text(ctx, formatCr(score.total) + ' PTS', 758, 540, 27, '#ffffff');
  text(ctx, 'WHAT HAPPENED', 758, 572, 15, '#ffb37a', 'left', 800);
  text(ctx, recorderSummary(s)[0] + ' · ' + recorderSummary(s)[1], 758, 598, 14, '#cfeef5', 'left', 700);
  text(ctx, 'M FLY · T TURNAROUND · 1/2 FORK', 46, 632, 14, '#9fb6c9', 'left', 700);
}

function drawDebrief(ctx, t, s) {
  // Landed on the pontoon at dusk: spray, grade, pay — and the refit bill.
  drawSky(ctx, t, 0.35); drawIslands(ctx, t); drawSea(ctx, t);
  drawRingsAndRunway(ctx, t, s);
  ctx.fillStyle = 'rgba(16,20,44,.34)'; ctx.fillRect(0, 0, 1024, 640);
  drawHeroPlane(ctx, 400, 408, 0.92, 0.03, t, { spray: true });
  // grade medallion
  ctx.beginPath(); ctx.arc(872, 150, 74, 0, Math.PI * 2);
  ctx.fillStyle = '#ffd24a'; ctx.fill();
  ctx.strokeStyle = '#b3402a'; ctx.lineWidth = 6; ctx.stroke();
  text(ctx, gradeLanding(s.speed, s.hull, s.rings).grade, 872, 172, 66, '#7a2c14', 'center');
  text(ctx, 'LANDED 64 KT · HULL 78%', 872, 252, 19, '#ffe9b0', 'center');
  chip(ctx, 28, 26, 520, 118);
  text(ctx, 'LAST LIGHT, BEFORE DARK', 50, 72, 34, '#ffe9b0');
  text(ctx, 'Mail delivered · rings 3 of 3 · beat SABLE-9 by 41S', 50, 106, 20, '#fdf6e0', 'left', 700);
  // pay ledger: three big numbers only
  chip(ctx, 28, 470, 620, 140);
  const pay = [['MAIL PAY', '+2,400 CR', '#9fe8b0'], ['LATE FEE', '−1,240 CR', '#ff9a7a'],
    ['HULL REPAIR', '−660 CR', '#ffd24a']];
  pay.forEach(([label, value, color], i) => {
    const x = 54 + i * 206;
    text(ctx, label, x, 512, 16, '#9fb6c9', 'left', 700);
    text(ctx, value, x, 558, 36, color);
  });
  text(ctx, gradeLanding(s.speed, s.hull, s.rings).line, 54, 594, 17, '#ffe9b0', 'left', 700);
  // refit choices, priced, one row
  chip(ctx, 672, 470, 330, 140);
  text(ctx, 'REFIT BEFORE DAWN · ' + REFITS + ' COMBOS', 690, 504, 16.5, '#ffb37a', 'left', 700);
  const refits = [['Storm hull', '900 CR'], ['Feather prop', '640 CR'], ['Extra tank', '480 CR']];
  refits.forEach(([name, price], i) => {
    const y = 536 + i * 27;
    text(ctx, (i + 1) + '  ' + name, 692, y, 18, '#fdf6e0', 'left', 700);
    text(ctx, price, 982, y, 18, '#ffd24a', 'right');
  });
  shadowText(ctx, 'ENTER FLY AGAIN · M ATLAS · 1/2/3 REFIT', 512, 632, 15, '#fdf6e0', 'center', 700);
}

// Turnaround: the jetty at dusk, in-world — plane on its floats, the
// mechanic on the wing, priced parts in crates, one fork before dawn.
function drawMechanic(ctx, x, y, t) {
  // Bex the mechanic, mid-wrench on the cowling: cap, overalls, raised arm.
  const bob = Math.sin(t * 2.2) * 2;
  ctx.save(); ctx.translate(x, y + bob);
  ctx.strokeStyle = '#2c3550'; ctx.lineWidth = 13; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(0, 34); ctx.lineTo(-14, 78); ctx.stroke(); // legs
  ctx.beginPath(); ctx.moveTo(0, 34); ctx.lineTo(16, 76); ctx.stroke();
  ctx.fillStyle = '#31597a'; // overalls torso
  ctx.beginPath(); ctx.roundRect(-17, -16, 34, 54, 10); ctx.fill();
  ctx.fillStyle = '#e8b07a'; // head
  ctx.beginPath(); ctx.arc(0, -34, 15, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#b3402a'; // cap + brim
  ctx.beginPath(); ctx.arc(0, -40, 15, Math.PI, 0); ctx.fill();
  ctx.fillRect(6, -44, 22, 6);
  ctx.strokeStyle = '#e8b07a'; ctx.lineWidth = 11;
  ctx.beginPath(); ctx.moveTo(14, -8); ctx.lineTo(44, -34 + Math.sin(t * 5) * 5); ctx.stroke(); // wrench arm
  ctx.beginPath(); ctx.moveTo(-14, -8); ctx.lineTo(-30, 22); ctx.stroke();
  ctx.strokeStyle = '#cfd8e2'; ctx.lineWidth = 6; // wrench
  ctx.beginPath(); ctx.moveTo(44, -34 + Math.sin(t * 5) * 5); ctx.lineTo(58, -50 + Math.sin(t * 5) * 5); ctx.stroke();
  ctx.restore();
}

function drawPartsCrate(ctx, x, y, label, price, color) {
  ctx.fillStyle = '#7a5230'; ctx.fillRect(x, y, 118, 74);
  ctx.strokeStyle = '#4d3319'; ctx.lineWidth = 3; ctx.strokeRect(x, y, 118, 74);
  ctx.beginPath(); ctx.moveTo(x, y + 24); ctx.lineTo(x + 118, y + 24); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(x, y + 50); ctx.lineTo(x + 118, y + 50); ctx.stroke();
  // the part itself, poking out of the crate
  ctx.strokeStyle = color; ctx.lineWidth = 7; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(x + 30, y + 4); ctx.quadraticCurveTo(x + 59, y - 34, x + 90, y + 2); ctx.stroke();
  chip(ctx, x + 8, y + 78, 102, 52, 'rgba(20,17,38,.92)');
  text(ctx, label, x + 59, y + 100, 12.5, '#fdf6e0', 'center');
  text(ctx, price, x + 59, y + 123, 17, '#ffd24a', 'center');
}

function drawTurnaround(ctx, t, s) {
  drawSky(ctx, t, 0.25); drawBirds(ctx, t); drawIslands(ctx, t); drawSea(ctx, t);
  drawLighthouse(ctx, 148, 400, t);
  // jetty planks running to the plane, lanterns lit
  ctx.fillStyle = '#5d4026';
  ctx.beginPath(); ctx.moveTo(0, 640); ctx.lineTo(560, 470); ctx.lineTo(700, 470); ctx.lineTo(430, 640);
  ctx.closePath(); ctx.fill();
  ctx.strokeStyle = 'rgba(30,20,10,.55)'; ctx.lineWidth = 3;
  for (let i = 0; i < 7; i++) {
    ctx.beginPath(); ctx.moveTo(40 + i * 62, 640 - i * 24); ctx.lineTo(480 + i * 34, 470 + i * 2); ctx.stroke();
  }
  for (let i = 0; i < 4; i++) {
    const lx = 120 + i * 150, ly = 596 - i * 34;
    ctx.fillStyle = '#3a2c1c'; ctx.fillRect(lx, ly - 52, 7, 52);
    const glow = ctx.createRadialGradient(lx + 3, ly - 60, 2, lx + 3, ly - 60, 34);
    glow.addColorStop(0, 'rgba(255,210,74,.85)'); glow.addColorStop(1, 'rgba(255,210,74,0)');
    ctx.fillStyle = glow; ctx.beginPath(); ctx.arc(lx + 3, ly - 60, 34, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#ffd24a'; ctx.beginPath(); ctx.arc(lx + 3, ly - 60, 7, 0, Math.PI * 2); ctx.fill();
  }
  // hero plane moored at the jetty, big, spray settling; mechanic on the float
  drawHeroPlane(ctx, 420, 388, 0.82, 0.02, t, { spray: true });
  drawMechanic(ctx, 548, 322, t);
  shadowText(ctx, 'BEX, MECHANIC', 600, 262, 15, '#ffe9b0', 'center');
  // fuel hose from jetty drum to the wing tank
  ctx.strokeStyle = '#22283c'; ctx.lineWidth = 8; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(640, 520); ctx.quadraticCurveTo(560, 470, 478, 368); ctx.stroke();
  ctx.fillStyle = '#b3402a'; ctx.beginPath(); ctx.roundRect(618, 500, 46, 64, 8); ctx.fill();
  text(ctx, 'FUEL', 641, 538, 14, '#ffe9b0', 'center');
  // priced parts in crates along the jetty
  drawPartsCrate(ctx, 30, 430, '1 REFUEL 100%', '−420 CR', '#9fe8b0');
  drawPartsCrate(ctx, 168, 452, '2 REPAIR HULL', '−' + formatCr(repairPriceCr(s)) + ' CR', '#ffb37a');
  drawPartsCrate(ctx, 306, 474, '3 STORM HULL', '−900 CR', '#7fd4e8');
  // title + state, top-left
  shadowText(ctx, 'TURNAROUND — PICK 1 OF 3', 26, 52, 40, '#ffe9b0');
  shadowText(ctx, 'HULL ' + Math.round(s.hull) + '% · FUEL ' + Math.round(s.fuel) +
    '% · ' + formatCr(s.campaign.credits) + ' CR · NIGHT ' + s.campaign.night +
    ' · LIGHTS ' + s.campaign.lightsLit + '/' + ISLAND_LIGHTS.length, 28, 78, 17, '#fdf6e0');
  shadowText(ctx, '“' + keeperFor('Saltmarsh').line + '” — ' + keeperFor('Saltmarsh').name,
    28, 106, 16, '#ffd9a0');
  shadowText(ctx, 'HEAT SOAK ' + Math.round(s.heat) + '% · G-PEAK ' + s.gPeak.toFixed(1) +
    ' (LIMIT ' + G_LIMIT + ') · BINGO ' + BINGO_RESERVE_MIN + ' MIN · CHECKLIST 6',
    28, 132, 15.5, s.gPeak > G_LIMIT ? '#ffb37a' : '#9fe8b0');
  const dmg = componentDamage(s);
  shadowText(ctx, 'DAMAGE — ENGINE ' + dmg.engine + '% · FLOATS ' + dmg.floats +
    '% · WING ' + dmg.wing + '% · REPAIR ' + formatCr(repairPriceCr(s)) + ' CR',
    28, 156, 15.5, '#ffb37a');
  // the jetty fork: patch cheap at dawn, or pay and fly tonight
  const options = turnaroundFork(s, s.campaign);
  const x = 660, y = 128, w = 340, h = 252;
  chip(ctx, x, y, w, h, 'rgba(18,16,40,.92)');
  text(ctx, 'BEFORE THE NEXT DUSK', x + 18, y + 34, 19, '#ffb37a');
  options.forEach((opt, i) => {
    const oy = y + 50 + i * 98;
    ctx.beginPath(); ctx.roundRect(x + 14, oy, w - 28, 88, 10);
    ctx.fillStyle = i === 0 ? 'rgba(23,112,140,.55)' : 'rgba(228,87,46,.5)'; ctx.fill();
    ctx.beginPath(); ctx.arc(x + 40, oy + 30, 15, 0, Math.PI * 2);
    ctx.fillStyle = '#ffd24a'; ctx.fill();
    text(ctx, opt.key, x + 40, oy + 38, 20, '#241c2e', 'center');
    text(ctx, opt.label, x + 66, oy + 28, 15, '#ffffff');
    text(ctx, opt.detail, x + 66, oy + 52, 12.5, '#ffe2c4', 'left', 700);
    text(ctx, '−' + formatCr(opt.price) + ' CR', x + w - 20, oy + 78, 21, '#ffd24a', 'right');
  });
  shadowText(ctx, REFITS + ' REFITS · ' + FORKS.length + ' FORKS · 1/2 CHOOSE · T FLY',
    998, 628, 15, '#fdf6e0', 'right', 700);
}
