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
  for (const n of nodes) {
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
    ctx.strokeStyle = 'rgba(255,217,138,.75)'; ctx.lineWidth = 2.2; ctx.stroke();
    ctx.beginPath(); ctx.arc(n.x, n.y, 5, 0, Math.PI * 2);
    ctx.fillStyle = '#ffd24a'; ctx.fill();
    const glow = ctx.createRadialGradient(n.x, n.y, 2, n.x, n.y, 30);
    glow.addColorStop(0, 'rgba(255,210,74,.55)'); glow.addColorStop(1, 'rgba(255,210,74,0)');
    ctx.fillStyle = glow; ctx.beginPath(); ctx.arc(n.x, n.y, 30, 0, Math.PI * 2); ctx.fill();
  }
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
  text(ctx, 'THE GREY WALL', 918, 556, 21, '#ffb37a', 'center');
  // hero plane marker mid-route + rival ahead
  drawHeroPlane(ctx, 512, 352, 0.34, -0.12, t, {});
  drawRivalPlane(ctx, 700, 392, 0.5, -0.1, t);
  shadowText(ctx, 'SABLE-9', 700, 352, 17, '#ffb0a0', 'center');
  shadowText(ctx, 'AMBER CAY', nodes[0].x, nodes[0].y + 66, 19, '#ffe9b0', 'center');
  shadowText(ctx, 'LAST LIGHT', nodes[13].x, nodes[13].y + 72, 21, '#ffe9b0', 'center');
  // title block + priced legs
  chip(ctx, 24, 22, 560, 104);
  text(ctx, 'EMBERLIGHT ATLAS', 46, 64, 36, '#ffe9b0');
  text(ctx, ISLAND_LIGHTS.length + ' island lights · ' + formatCr(SORTIES) + ' sorties · ' +
    SKIES.length + ' skies · ' + AIRFRAMES.length + ' airframes', 46, 96, 19, '#cfeef5', 'left', 700);
  chip(ctx, 24, 500, 560, 116);
  text(ctx, 'TONIGHT: AMBER CAY → LAST LIGHT', 46, 536, 22, '#ffffff');
  text(ctx, 'Sun lane +600 FT free, −1,240 CR late   ·   Storm gate saves 38S, hull −22%',
    46, 570, 18, '#ffd9a0', 'left', 700);
  text(ctx, 'M FLY · 1/2 CHOOSE THE FORK BEFORE THE WALL ARRIVES', 46, 600, 15, '#9fb6c9', 'left', 700);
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
