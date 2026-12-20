// Aircraft art: the hero seaplane in rear-chase view, the red rival ahead,
// and the cockpit the pilot actually flies from. Drawn, shaded, alive.

function drawHeroPlane(ctx, x, y, scale, bank, t, opts = {}) {
  ctx.save(); ctx.translate(x, y); ctx.rotate(bank); ctx.scale(scale, scale);
  const bob = Math.sin(t * 2.1) * 3;
  ctx.translate(0, bob);
  // soft shadow-ellipse glow on the sea far below is drawn by the caller;
  // here: exhaust puffs trailing from the engine
  for (let i = 0; i < 5; i++) {
    const p = ((t * 0.9 + i / 5) % 1);
    ctx.beginPath();
    ctx.ellipse(14 + p * 46, 26 + p * 40, 6 + p * 15, 4 + p * 9, 0.5, 0, Math.PI * 2);
    ctx.fillStyle = `rgba(240,238,232,${0.34 * (1 - p)})`; ctx.fill();
  }
  // main wing: one great tapered span, warm cream over teal underside
  const wingGrad = ctx.createLinearGradient(0, -46, 0, 26);
  wingGrad.addColorStop(0, '#fdf0d2'); wingGrad.addColorStop(0.55, '#f6d9a4');
  wingGrad.addColorStop(1, '#d99a5b');
  ctx.beginPath();
  ctx.moveTo(-318, 6);                       // left tip
  ctx.quadraticCurveTo(-210, -42, -70, -50); // leading edge
  ctx.lineTo(70, -50);
  ctx.quadraticCurveTo(215, -34, 318, 2);    // right tip
  ctx.quadraticCurveTo(220, 26, 90, 32);     // trailing edge
  ctx.lineTo(-90, 32);
  ctx.quadraticCurveTo(-225, 28, -318, 6);
  ctx.closePath();
  ctx.fillStyle = wingGrad; ctx.fill();
  ctx.strokeStyle = 'rgba(122,66,32,.55)'; ctx.lineWidth = 2.4; ctx.stroke();
  // sunset stripes + roundels on the wing
  for (const s of [-1, 1]) {
    ctx.save();
    ctx.beginPath();
    ctx.moveTo(s * 196, -30); ctx.lineTo(s * 252, -20); ctx.lineTo(s * 252, 12); ctx.lineTo(s * 196, 16);
    ctx.closePath(); ctx.clip();
    ctx.fillStyle = '#e4572e'; ctx.fillRect(s > 0 ? 196 : -252, -34, 56, 20);
    ctx.fillStyle = '#17708c'; ctx.fillRect(s > 0 ? 196 : -252, -12, 56, 14);
    ctx.restore();
    ctx.beginPath(); ctx.arc(s * 150, -8, 21, 0, Math.PI * 2);
    ctx.fillStyle = '#17708c'; ctx.fill();
    ctx.beginPath(); ctx.arc(s * 150, -8, 13, 0, Math.PI * 2);
    ctx.fillStyle = '#ffd24a'; ctx.fill();
    ctx.beginPath(); ctx.arc(s * 150, -8, 6, 0, Math.PI * 2);
    ctx.fillStyle = '#e4572e'; ctx.fill();
  }
  // aileron hinge lines, flexing with the bank
  ctx.strokeStyle = 'rgba(122,66,32,.5)'; ctx.lineWidth = 2;
  for (const s of [-1, 1]) {
    ctx.beginPath(); ctx.moveTo(s * 96, 8);
    ctx.quadraticCurveTo(s * 205, 2 + bank * s * 26, s * 300, 4 + bank * s * 30); ctx.stroke();
  }
  // nav lights: red left, green right, strobing white tips
  const strobe = (t % 1.1) < 0.09;
  for (const [lx, col] of [[-318, '#ff4a3d'], [318, '#2ee66b']]) {
    const glow = ctx.createRadialGradient(lx, 4, 1, lx, 4, 26);
    glow.addColorStop(0, col); glow.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = glow; ctx.beginPath(); ctx.arc(lx, 4, 26, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.arc(lx, 4, strobe ? 6 : 4.4, 0, Math.PI * 2);
    ctx.fillStyle = '#fff'; ctx.fill();
  }
  // fuselage: foreshortened teardrop, nose away from us, tail toward us
  const body = ctx.createLinearGradient(-52, 0, 52, 0);
  body.addColorStop(0, '#c97e46'); body.addColorStop(0.28, '#fdf0d2');
  body.addColorStop(0.55, '#fff7e0'); body.addColorStop(0.82, '#eec27f');
  body.addColorStop(1, '#b96f3a');
  ctx.beginPath();
  ctx.moveTo(0, -132);                        // nose
  ctx.quadraticCurveTo(52, -108, 62, -46);
  ctx.quadraticCurveTo(66, 10, 44, 66);
  ctx.quadraticCurveTo(26, 110, 0, 118);      // tail cone
  ctx.quadraticCurveTo(-26, 110, -44, 66);
  ctx.quadraticCurveTo(-66, 10, -62, -46);
  ctx.quadraticCurveTo(-52, -108, 0, -132);
  ctx.closePath(); ctx.fillStyle = body; ctx.fill();
  ctx.strokeStyle = 'rgba(122,66,32,.6)'; ctx.lineWidth = 2.4; ctx.stroke();
  // cheatline sweeping nose to tail
  ctx.beginPath();
  ctx.moveTo(-60, -30); ctx.quadraticCurveTo(0, -12, 60, -30);
  ctx.lineTo(58, -8); ctx.quadraticCurveTo(0, 10, -58, -8); ctx.closePath();
  ctx.fillStyle = '#e4572e'; ctx.fill();
  ctx.beginPath();
  ctx.moveTo(-58, -4); ctx.quadraticCurveTo(0, 14, 58, -4);
  ctx.lineTo(56, 6); ctx.quadraticCurveTo(0, 24, -56, 6); ctx.closePath();
  ctx.fillStyle = '#17708c'; ctx.fill();
  // canopy glass with the pilot's head and scarf inside
  const glass = ctx.createLinearGradient(-30, -96, 30, -40);
  glass.addColorStop(0, '#bfe8f2'); glass.addColorStop(0.5, '#3d7ea6'); glass.addColorStop(1, '#1d4e6e');
  ctx.beginPath();
  ctx.moveTo(0, -106);
  ctx.quadraticCurveTo(40, -96, 41, -58);
  ctx.quadraticCurveTo(40, -34, 0, -30);
  ctx.quadraticCurveTo(-40, -34, -41, -58);
  ctx.quadraticCurveTo(-40, -96, 0, -106);
  ctx.closePath(); ctx.fillStyle = glass; ctx.fill();
  ctx.strokeStyle = '#7a4220'; ctx.lineWidth = 3; ctx.stroke();
  ctx.beginPath(); ctx.arc(0, -66, 13, 0, Math.PI * 2);       // helmet
  ctx.fillStyle = '#8a4b2a'; ctx.fill();
  ctx.beginPath(); ctx.arc(0, -70, 13, Math.PI, Math.PI * 2);
  ctx.fillStyle = '#5d341e'; ctx.fill();
  ctx.strokeStyle = '#e4572e'; ctx.lineWidth = 6; ctx.lineCap = 'round'; // scarf streaming
  ctx.beginPath(); ctx.moveTo(8, -58);
  ctx.quadraticCurveTo(34 + Math.sin(t * 7) * 6, -44, 52 + Math.sin(t * 7 + 1) * 9, -24); ctx.stroke();
  ctx.strokeStyle = 'rgba(255,255,255,.75)'; ctx.lineWidth = 4;  // glass glint
  ctx.beginPath(); ctx.moveTo(-18, -92); ctx.quadraticCurveTo(-8, -70, -14, -48); ctx.stroke();
  // engine cowling + spinning prop disc beyond the nose
  ctx.beginPath(); ctx.ellipse(0, -116, 27, 17, 0, 0, Math.PI * 2);
  ctx.fillStyle = '#b3402a'; ctx.fill();
  ctx.strokeStyle = 'rgba(90,30,18,.7)'; ctx.lineWidth = 2; ctx.stroke();
  ctx.save(); ctx.translate(0, -128);
  ctx.beginPath(); ctx.ellipse(0, 0, 74, 15, 0, 0, Math.PI * 2);
  ctx.fillStyle = 'rgba(70,50,40,.28)'; ctx.fill();
  ctx.rotate(Math.sin(t * 40) * 0.06);
  for (const s of [-1, 1]) {
    ctx.beginPath(); ctx.ellipse(s * 40, 0, 38, 6.5, s * 0.05, 0, Math.PI * 2);
    ctx.fillStyle = 'rgba(60,38,26,.75)'; ctx.fill();
    ctx.beginPath(); ctx.ellipse(s * 68, 0, 9, 5, 0, 0, Math.PI * 2);
    ctx.fillStyle = '#ffd24a'; ctx.fill();
  }
  ctx.beginPath(); ctx.arc(0, 0, 8, 0, Math.PI * 2);
  ctx.fillStyle = '#e8e2d2'; ctx.fill();
  ctx.restore();
  // cabane struts wing-to-body
  ctx.strokeStyle = '#7a4220'; ctx.lineWidth = 4;
  for (const s of [-1, 1]) {
    ctx.beginPath(); ctx.moveTo(s * 26, -34); ctx.lineTo(s * 92, -22); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(s * 30, 6); ctx.lineTo(s * 96, -6); ctx.stroke();
  }
  // tail: tall fin with the sun emblem, wide stabiliser nearest the camera
  ctx.beginPath();
  ctx.moveTo(-7, 96); ctx.quadraticCurveTo(-10, 30, 2, -2);
  ctx.quadraticCurveTo(16, 26, 15, 96); ctx.closePath();
  const fin = ctx.createLinearGradient(0, 0, 0, 100);
  fin.addColorStop(0, '#e4572e'); fin.addColorStop(1, '#b3402a');
  ctx.fillStyle = fin; ctx.fill();
  ctx.strokeStyle = 'rgba(90,30,18,.65)'; ctx.lineWidth = 2.2; ctx.stroke();
  ctx.beginPath(); ctx.arc(3, 38, 15, 0, Math.PI * 2);
  ctx.fillStyle = '#ffd24a'; ctx.fill();
  ctx.strokeStyle = '#ffd24a'; ctx.lineWidth = 3;
  for (let i = 0; i < 8; i++) {
    const a = i * Math.PI / 4 + t * 0.15;
    ctx.beginPath();
    ctx.moveTo(3 + Math.cos(a) * 19, 38 + Math.sin(a) * 19);
    ctx.lineTo(3 + Math.cos(a) * 26, 38 + Math.sin(a) * 26); ctx.stroke();
  }
  ctx.beginPath();
  ctx.moveTo(-128, 92); ctx.quadraticCurveTo(-60, 74, 0, 76);
  ctx.quadraticCurveTo(60, 74, 128, 92);
  ctx.quadraticCurveTo(60, 106, 0, 106);
  ctx.quadraticCurveTo(-60, 106, -128, 92); ctx.closePath();
  ctx.fillStyle = '#f2cf96'; ctx.fill();
  ctx.strokeStyle = 'rgba(122,66,32,.55)'; ctx.lineWidth = 2.2; ctx.stroke();
  for (const s of [-1, 1]) {
    ctx.fillStyle = '#e4572e';
    ctx.beginPath(); ctx.moveTo(s * 96, 84); ctx.lineTo(s * 128, 92); ctx.lineTo(s * 96, 100);
    ctx.closePath(); ctx.fill();
  }
  // twin floats on struts, spray kicking off the steps
  for (const s of [-1, 1]) {
    ctx.strokeStyle = '#5d4a34'; ctx.lineWidth = 4.4;
    ctx.beginPath(); ctx.moveTo(s * 30, 34); ctx.lineTo(s * 74, 92); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(s * 26, -6); ctx.lineTo(s * 70, 84); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(s * 74, 92); ctx.lineTo(s * 116, 30); ctx.stroke();
    const fg = ctx.createLinearGradient(0, 84, 0, 122);
    fg.addColorStop(0, '#fdf0d2'); fg.addColorStop(1, '#c98a52');
    ctx.beginPath();
    ctx.moveTo(s * 78 - 18, 112);
    ctx.quadraticCurveTo(s * 78 - 15, 94, s * 78, 92);
    ctx.quadraticCurveTo(s * 78 + 16, 94, s * 78 + 18, 114);
    ctx.quadraticCurveTo(s * 78 + 13, 136, s * 78, 138);
    ctx.quadraticCurveTo(s * 78 - 14, 136, s * 78 - 18, 112);
    ctx.closePath(); ctx.fillStyle = fg; ctx.fill();
    ctx.strokeStyle = 'rgba(122,66,32,.6)'; ctx.lineWidth = 2.2; ctx.stroke();
    ctx.fillStyle = '#17708c'; ctx.fillRect(s * 78 - 17, 116, 34, 7);
    if (opts.spray) {
      ctx.fillStyle = 'rgba(240,252,252,.9)';
      for (let i = 0; i < 14; i++) {
        const p = seeded(i * 3 + (s > 0 ? 40 : 0) + Math.floor(t * 9));
        ctx.beginPath();
        ctx.arc(s * 74 + (p - 0.5) * 66, 122 + p * 34, 2 + p * 4.4, 0, Math.PI * 2); ctx.fill();
      }
    }
  }
  // mail sacks lashed behind the canopy — the cargo is the mission
  for (const [mx, my, r] of [[-24, 30, 15], [22, 36, 13]]) {
    ctx.beginPath(); ctx.ellipse(mx, my, r, r * 0.82, 0.3, 0, Math.PI * 2);
    ctx.fillStyle = '#c8a165'; ctx.fill();
    ctx.strokeStyle = '#8a6a3d'; ctx.lineWidth = 2; ctx.stroke();
    ctx.strokeStyle = '#7a4220';
    ctx.beginPath(); ctx.moveTo(mx - r, my); ctx.lineTo(mx + r, my); ctx.stroke();
  }
  ctx.restore();
}

function drawRivalPlane(ctx, x, y, scale, bank, t) {
  // SABLE-9: small, red, ahead — the named rival you are racing to the light.
  ctx.save(); ctx.translate(x, y); ctx.rotate(bank); ctx.scale(scale, scale);
  ctx.beginPath();
  ctx.moveTo(-96, 4); ctx.quadraticCurveTo(0, -22, 96, 2);
  ctx.quadraticCurveTo(0, 14, -96, 4); ctx.closePath();
  ctx.fillStyle = '#c22f2f'; ctx.fill();
  ctx.beginPath();
  ctx.moveTo(0, -52); ctx.quadraticCurveTo(17, -20, 13, 26);
  ctx.quadraticCurveTo(0, 40, -13, 26); ctx.quadraticCurveTo(-17, -20, 0, -52);
  ctx.closePath(); ctx.fillStyle = '#e0453a'; ctx.fill();
  ctx.beginPath(); ctx.ellipse(0, -30, 11, 17, 0, 0, Math.PI * 2);
  ctx.fillStyle = '#2c3e50'; ctx.fill();
  ctx.beginPath();
  ctx.moveTo(-4, 34); ctx.lineTo(0, 2); ctx.lineTo(9, 34); ctx.closePath();
  ctx.fillStyle = '#7a1f1f'; ctx.fill();
  ctx.beginPath();
  ctx.moveTo(-40, 32); ctx.quadraticCurveTo(0, 24, 40, 32);
  ctx.quadraticCurveTo(0, 40, -40, 32); ctx.closePath();
  ctx.fillStyle = '#a52828'; ctx.fill();
  ctx.beginPath(); ctx.ellipse(0, -54, 34, 7, 0, 0, Math.PI * 2);
  ctx.fillStyle = 'rgba(60,40,36,.4)'; ctx.fill();
  const strobe = (t % 0.9) < 0.08;
  ctx.beginPath(); ctx.arc(0, 36, strobe ? 5 : 3, 0, Math.PI * 2);
  ctx.fillStyle = '#fff'; ctx.fill();
  ctx.restore();
}

function gauge(ctx, x, y, r, frac, label, value, color) {
  ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2);
  ctx.fillStyle = '#16213a'; ctx.fill();
  ctx.strokeStyle = '#c8a165'; ctx.lineWidth = 2.4; ctx.stroke();
  ctx.beginPath();
  ctx.arc(x, y, r - 5, Math.PI * 0.75, Math.PI * 0.75 + clamp(frac, 0, 1) * Math.PI * 1.5);
  ctx.strokeStyle = color; ctx.lineWidth = 4; ctx.stroke();
  const a = Math.PI * 0.75 + clamp(frac, 0, 1) * Math.PI * 1.5;
  ctx.strokeStyle = '#fdf6e0'; ctx.lineWidth = 2.6;
  ctx.beginPath(); ctx.moveTo(x, y);
  ctx.lineTo(x + Math.cos(a) * (r - 9), y + Math.sin(a) * (r - 9)); ctx.stroke();
  ctx.beginPath(); ctx.arc(x, y, 3.4, 0, Math.PI * 2);
  ctx.fillStyle = '#c8a165'; ctx.fill();
  ctx.fillStyle = '#9fb6c9'; ctx.font = '700 10px system-ui, sans-serif';
  ctx.textAlign = 'center'; ctx.fillText(label, x, y + r - 12);
  ctx.fillStyle = '#fdf6e0'; ctx.font = '800 13px system-ui, sans-serif';
  ctx.fillText(value, x, y + 16);
}

function drawCockpit(ctx, t, s) {
  // Windshield world first, then the lit panel the pilot's hands live on.
  drawSky(ctx, t, 0.55); drawIslands(ctx, t); drawSea(ctx, t);
  drawRingsAndRunway(ctx, t, s); drawStageFlags(ctx, t, s);
  drawRivalPlane(ctx, 700, 300 + Math.sin(t * 1.8) * 5, 0.62, -0.16, t);
  // glareshield + panel
  ctx.beginPath();
  ctx.moveTo(0, 640); ctx.lineTo(0, 452);
  ctx.quadraticCurveTo(512, 392, 1024, 452); ctx.lineTo(1024, 640); ctx.closePath();
  const pg = ctx.createLinearGradient(0, 400, 0, 640);
  pg.addColorStop(0, '#3a2c22'); pg.addColorStop(0.16, '#241c2e'); pg.addColorStop(1, '#141126');
  ctx.fillStyle = pg; ctx.fill();
  ctx.strokeStyle = '#c8a165'; ctx.lineWidth = 3;
  ctx.beginPath(); ctx.moveTo(0, 452);
  ctx.quadraticCurveTo(512, 392, 1024, 452); ctx.stroke();
  // windshield pillars
  ctx.fillStyle = 'rgba(36,28,46,.92)';
  ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(54, 0); ctx.lineTo(104, 470); ctx.lineTo(0, 470);
  ctx.closePath(); ctx.fill();
  ctx.beginPath(); ctx.moveTo(1024, 0); ctx.lineTo(970, 0); ctx.lineTo(920, 470); ctx.lineTo(1024, 470);
  ctx.closePath(); ctx.fill();
  ctx.fillRect(0, 0, 1024, 34);
  // six lit instruments
  gauge(ctx, 300, 520, 52, s.speed / 140, 'KNOTS', String(Math.round(s.speed)), '#ffd24a');
  gauge(ctx, 430, 512, 56, 0.5 + s.pitch * 0.5, 'ATTITUDE', s.pitch >= 0 ? 'CLIMB' : 'SINK', '#7fd4e8');
  gauge(ctx, 562, 520, 52, s.alt / 4000, 'ALT FT', formatCr(Math.round(s.alt)), '#ffd24a');
  gauge(ctx, 682, 520, 52, (turnRateDegS(s) + 16) / 32, 'TURN °/S', (turnRateDegS(s) >= 0 ? '+' : '') + Math.round(turnRateDegS(s)), '#9fe8b0');
  gauge(ctx, 190, 540, 44, s.fuel / 100, 'FUEL', Math.round(s.fuel) + '%', s.fuel < 25 ? '#ff6a4a' : '#9fe8b0');
  gauge(ctx, 800, 540, 44, s.hull / 100, 'HULL', Math.round(s.hull) + '%', s.hull < 50 ? '#ff6a4a' : '#7fd4e8');
  // throttle quadrant with the pilot's lever, flaps + floats lamps
  ctx.fillStyle = '#1a1430'; ctx.fillRect(884, 478, 92, 128);
  ctx.strokeStyle = '#c8a165'; ctx.lineWidth = 2; ctx.strokeRect(884, 478, 92, 128);
  ctx.strokeStyle = '#9fb6c9'; ctx.lineWidth = 4;
  ctx.beginPath(); ctx.moveTo(930, 592); ctx.lineTo(930, 496); ctx.stroke();
  const leverY = 592 - s.throttle * 92;
  ctx.beginPath(); ctx.arc(930, leverY, 15, 0, Math.PI * 2);
  ctx.fillStyle = '#e4572e'; ctx.fill();
  ctx.strokeStyle = '#fdf6e0'; ctx.lineWidth = 2.4; ctx.stroke();
  ctx.fillStyle = '#fdf6e0'; ctx.font = '800 13px system-ui, sans-serif'; ctx.textAlign = 'center';
  ctx.fillText('THR ' + Math.round(s.throttle * 100) + '%', 930, 626);
  const lamp = (x, y, on, label) => {
    ctx.beginPath(); ctx.arc(x, y, 9, 0, Math.PI * 2);
    ctx.fillStyle = on ? '#ffd24a' : '#3a4460'; ctx.fill();
    ctx.fillStyle = '#cfe0ee'; ctx.font = '700 11px system-ui, sans-serif';
    ctx.fillText(label, x, y + 24);
  };
  lamp(120, 486, s.flaps, 'FLAPS'); lamp(120, 538, s.gear, 'FLOATS');
  lamp(120, 590, s.speed < 68, 'SLOW');
  // systems annunciators: bingo / heat / stall / G / cowl, live
  const warn = (x, on, label, col) => {
    ctx.beginPath(); ctx.arc(x, 584, 8, 0, Math.PI * 2);
    ctx.fillStyle = on ? col : '#3a4460'; ctx.fill();
    ctx.fillStyle = on ? col : '#8fa5ba'; ctx.font = '800 11px system-ui, sans-serif';
    ctx.fillText(label, x, 608);
  };
  warn(365, bingoMinutes(s) <= BINGO_RESERVE_MIN, 'BINGO', '#ff6a4a');
  warn(496, s.overtemp || s.heat > 84, 'HEAT ' + Math.round(s.heat) + '%', '#ffb37a');
  warn(622, stallMarginKt(s) < 12, 'STALL', '#ffd24a');
  warn(741, gLoad(s) > G_LIMIT, 'G-LIM', '#ff6a4a');
  warn(852, s.cowl, 'COWL', '#9fe8b0');
  // compass card + mission strip on the glareshield
  ctx.fillStyle = 'rgba(20,17,38,.88)';
  ctx.beginPath(); ctx.roundRect(322, 414, 380, 40, 10); ctx.fill();
  ctx.strokeStyle = '#c8a165'; ctx.lineWidth = 2; ctx.stroke();
  ctx.fillStyle = '#ffe9b0'; ctx.font = '800 19px system-ui, sans-serif'; ctx.textAlign = 'center';
  const stg = currentStage(s);
  ctx.fillText('STAGE ' + stg.n + '/5 ' + stg.label + ' ' + stg.pay + ' · COMBO ×' + s.combo +
    ' +' + formatCr(s.comboBonus) + ' · CHECKLIST ' + checklistDone(s) + '/6', 512, 440);
  // final-approach proof: glidepath callout, wind, flare, water stop,
  // and the six-item checklist ticked by live configuration
  if (s.alt < 700) {
    const ap = approachState(s);
    const run = waterRun(s.speed, s.hull);
    ctx.fillStyle = 'rgba(18,16,40,.9)';
    ctx.beginPath(); ctx.roundRect(142, 48, 740, 92, 12); ctx.fill();
    ctx.strokeStyle = '#ffd24a'; ctx.lineWidth = 2.2; ctx.stroke();
    ctx.fillStyle = '#ffe9b0'; ctx.font = '800 25px system-ui, sans-serif'; ctx.textAlign = 'center';
    ctx.fillText('FINAL APPROACH — RWY 09 PONTOON ' + s.runwayDist.toFixed(1) + ' NM', 512, 82);
    ctx.fillStyle = '#fdf6e0'; ctx.font = '700 15.5px system-ui, sans-serif';
    ctx.fillText(ap.callout + ' · WIND 310° GUST 19 · ' + flareWindow(s.alt, s.speed), 512, 108);
    ctx.fillStyle = '#9fe8b0'; ctx.font = '800 14.5px system-ui, sans-serif';
    ctx.fillText('CHECKLIST ' + checklistDone(s) + '/6' +
      (checklistDone(s) === 6 ? ' CLEARED' : '') + ' · FLOATS ✓ FLAPS ✓ ON SPEED ✓ · STOP ' +
      run.seconds + 'S SPRAY TO ' + run.stopsAt.toUpperCase(), 512, 132);
  }
  ctx.fillStyle = '#fdf6e0'; ctx.font = '700 15px system-ui, sans-serif';
  ctx.fillText('BINGO ' + Math.round(bingoMinutes(s)) + ' MIN · STALL +' + stallMarginKt(s) + 'KT · SLIP ' + (sideslipDeg(s) >= 0 ? '+' : '') + Math.round(sideslipDeg(s)) + '° Q/E RUDDER · V COWL · C CHASE', 512, 626);
}
