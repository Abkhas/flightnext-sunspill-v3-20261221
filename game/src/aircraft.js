// Aircraft art: the hero seaplane in rear-chase view, the red rival ahead,
// and the cockpit the pilot actually flies from. Drawn, shaded, alive.


// A brass-rimmed instrument pod bolted to the airframe itself: needle,
// red arc, tick marks — the aircraft IS the instrument, read at a glance.
function podGauge(ctx, x, y, r, frac, label, value, color, redFrom) {
  ctx.save(); ctx.translate(x, y);
  ctx.strokeStyle = '#5d4a34'; ctx.lineWidth = 5;           // mounting strut
  ctx.beginPath(); ctx.moveTo(0, r - 4); ctx.lineTo(0, r + 20); ctx.stroke();
  ctx.beginPath(); ctx.arc(0, 0, r + 4, 0, Math.PI * 2);    // brass bezel
  ctx.fillStyle = '#8a6a3d'; ctx.fill();
  ctx.beginPath(); ctx.arc(0, 0, r, 0, Math.PI * 2);
  ctx.fillStyle = '#101a30'; ctx.fill();
  const a0 = Math.PI * 0.75, sweep = Math.PI * 1.5;
  if (redFrom !== null) {                                    // red arc
    ctx.beginPath();
    ctx.arc(0, 0, r - 6, a0 + redFrom * sweep, a0 + sweep);
    ctx.strokeStyle = '#ff4a3d'; ctx.lineWidth = 5; ctx.stroke();
  }
  ctx.strokeStyle = '#cfe0ee'; ctx.lineWidth = 2;            // ticks
  for (let i = 0; i <= 10; i++) {
    const a = a0 + (i / 10) * sweep;
    ctx.beginPath();
    ctx.moveTo(Math.cos(a) * (r - 11), Math.sin(a) * (r - 11));
    ctx.lineTo(Math.cos(a) * (r - 5), Math.sin(a) * (r - 5)); ctx.stroke();
  }
  const na = a0 + clamp(frac, 0, 1) * sweep;                 // needle
  ctx.strokeStyle = color; ctx.lineWidth = 4; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(-Math.cos(na) * 7, -Math.sin(na) * 7);
  ctx.lineTo(Math.cos(na) * (r - 9), Math.sin(na) * (r - 9)); ctx.stroke();
  ctx.beginPath(); ctx.arc(0, 0, 4.6, 0, Math.PI * 2);
  ctx.fillStyle = '#ffd24a'; ctx.fill();
  ctx.fillStyle = '#9fb6c9'; ctx.font = '800 11px system-ui, sans-serif';
  ctx.textAlign = 'center'; ctx.fillText(label, 0, r - 9);
  ctx.fillStyle = '#fdf6e0'; ctx.font = '800 15px system-ui, sans-serif';
  ctx.fillText(value, 0, 17);
  ctx.restore();
}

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
  ctx.beginPath(); ctx.ellipse(0, -40, 25, 13, 0, 0, Math.PI * 2); // shoulders
  ctx.fillStyle = '#17708c'; ctx.fill();
  ctx.beginPath(); ctx.arc(-3, -68, 16.5, 0, Math.PI * 2);    // helmet, head
  ctx.fillStyle = '#8a4b2a'; ctx.fill();                      // turned to the
  ctx.beginPath(); ctx.arc(-3, -73, 16.5, Math.PI, Math.PI * 2); // fuel pod
  ctx.fillStyle = '#5d341e'; ctx.fill();
  ctx.strokeStyle = '#241c2e'; ctx.lineWidth = 4.4;           // goggle strap
  ctx.beginPath(); ctx.moveTo(-19, -70); ctx.quadraticCurveTo(-3, -64, 13, -70); ctx.stroke();
  ctx.strokeStyle = '#17708c'; ctx.lineWidth = 9; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(18, -42);                       // arm to the rail,
  ctx.quadraticCurveTo(34, -38, 38, -52); ctx.stroke();      // bracing in the bank
  ctx.beginPath(); ctx.arc(38, -54, 6, 0, Math.PI * 2);       // gloved hand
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

  // ── CONSEQUENCE ON THE AIRFRAME (opts.s): the plane shows its state ──
  const st = opts.s;
  if (st) {
    // heat shimmer + smoke boiling off the cowling when she runs hot
    if (st.heat > 78) {
      ctx.strokeStyle = `rgba(255,214,150,${0.25 + (st.heat - 78) / 90})`;
      ctx.lineWidth = 3.4; ctx.lineCap = 'round';
      for (let i = -2; i <= 2; i++) {
        ctx.beginPath();
        for (let k = 0; k <= 5; k++) {
          const hx = i * 13 + Math.sin(t * 9 + k * 1.7 + i) * 6, hy = -138 - k * 15;
          if (k === 0) ctx.moveTo(hx, hy); else ctx.lineTo(hx, hy);
        }
        ctx.stroke();
      }
    }
    if (st.heat > 85) {                                       // dark smoke wisps
      for (let i = 0; i < 6; i++) {
        const pp = ((t * 0.55 + i / 6) % 1);
        ctx.beginPath();
        ctx.ellipse(16 + pp * 58, -118 + pp * 66, 7 + pp * 17, 5 + pp * 11, 0.6, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(52,40,44,${0.55 * (1 - pp)})`; ctx.fill();
      }
    }
    // cowl flaps sprung open around the cowling (V) — cooling you can see
    if (st.cowl) {
      ctx.fillStyle = '#8a3220';
      for (const a of [-0.9, -0.45, 0, 0.45, 0.9]) {
        ctx.save(); ctx.translate(Math.sin(a) * 26, -112 + Math.cos(a) * 12);
        ctx.rotate(a * 0.8); ctx.fillRect(-7, 0, 14, 17); ctx.restore();
      }
    }
    // instrument pods on the wing roots: FUEL left, HEAT right, needles live
    podGauge(ctx, -152, -8, 33, st.fuel / 100, 'FUEL', Math.round(st.fuel) + '%',
      st.fuel < 30 ? '#ff6a4a' : '#9fe8b0', null);
    podGauge(ctx, 140, -14, 33, st.heat / 110, 'HEAT', Math.round(st.heat) + '%',
      st.heat > 84 ? '#ff6a4a' : '#ffb37a', 0.84);
    // fuel sight-tube down the fuselage: amber level, red bingo band
    ctx.fillStyle = 'rgba(16,26,48,.9)';
    ctx.beginPath(); ctx.roundRect(-56, -22, 13, 92, 6); ctx.fill();
    ctx.strokeStyle = '#c8a165'; ctx.lineWidth = 2.2; ctx.stroke();
    const fh = 86 * clamp(st.fuel / 100, 0, 1);
    ctx.fillStyle = st.fuel < 30 ? '#ff6a4a' : '#ffb02e';
    ctx.fillRect(-53.5, 67 - fh, 8, fh);
    ctx.fillStyle = 'rgba(255,74,61,.85)'; ctx.fillRect(-56, 44, 13, 4); // bingo line
    ctx.save(); ctx.translate(-63, 24); ctx.rotate(-Math.PI / 2);
    ctx.fillStyle = '#ffe9b0'; ctx.font = '800 11px system-ui, sans-serif';
    ctx.textAlign = 'center'; ctx.fillText('FUEL · BINGO', 0, 0); ctx.restore();
    // hull damage written on the skin: cracks, scorch, a riveted patch
    if (st.hull < 88) {
      const worn = (88 - st.hull) / 88;
      ctx.strokeStyle = 'rgba(40,26,22,.85)'; ctx.lineWidth = 2.2;
      const crack = (x, y, n, seed) => {
        ctx.beginPath(); ctx.moveTo(x, y);
        let cx = x, cy = y;
        for (let i = 0; i < n; i++) {
          cx += (seeded(seed + i) - 0.35) * 34; cy += seeded(seed + i + 9) * 20 - 4;
          ctx.lineTo(cx, cy);
        }
        ctx.stroke();
      };
      crack(168, -34, 5, 11); crack(196, 2, 4, 23); crack(30, 52, 4, 37);
      const sc = ctx.createRadialGradient(212, -16, 2, 212, -16, 44 + worn * 40);
      sc.addColorStop(0, `rgba(46,30,26,${0.35 + worn * 0.4})`);
      sc.addColorStop(1, 'rgba(46,30,26,0)');
      ctx.fillStyle = sc; ctx.beginPath(); ctx.arc(212, -16, 44 + worn * 40, 0, Math.PI * 2); ctx.fill();
      ctx.save(); ctx.translate(-24, 74); ctx.rotate(0.16);   // riveted patch plate
      ctx.fillStyle = '#9aa7b4'; ctx.fillRect(-21, -13, 42, 26);
      ctx.strokeStyle = '#5d6a76'; ctx.lineWidth = 2; ctx.strokeRect(-21, -13, 42, 26);
      ctx.fillStyle = '#3d4854';
      for (const [rx, ry] of [[-16, -8], [0, -8], [16, -8], [-16, 8], [0, 8], [16, 8]]) {
        ctx.beginPath(); ctx.arc(rx, ry, 2.2, 0, Math.PI * 2); ctx.fill();
      }
      ctx.restore();
      ctx.fillStyle = '#ffe9b0'; ctx.font = '800 12px system-ui, sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('HULL ' + Math.round(st.hull) + '%', -24, 104);
    }
    // rudder kicked over by the slip actually flown
    ctx.save(); ctx.translate(8, 62); ctx.rotate(clamp(st.slip, -14, 14) * 0.016);
    ctx.beginPath(); ctx.moveTo(0, -34); ctx.lineTo(15, -26); ctx.lineTo(14, 34); ctx.lineTo(0, 34);
    ctx.closePath(); ctx.fillStyle = 'rgba(179,64,42,.92)'; ctx.fill();
    ctx.restore();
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
  // the engine cowl hump in the windshield, heat boiling off it, prop arc
  ctx.beginPath(); ctx.ellipse(512, 444, 168, 40, 0, Math.PI, Math.PI * 2);
  const cg = ctx.createLinearGradient(0, 424, 0, 470);
  cg.addColorStop(0, '#d9573a'); cg.addColorStop(1, '#8a3220');
  ctx.fillStyle = cg; ctx.fill();
  ctx.strokeStyle = 'rgba(90,30,18,.7)'; ctx.lineWidth = 2.4; ctx.stroke();
  if (s.cowl) { ctx.fillStyle = '#6e2818';                    // cowl flaps open
    for (const dx of [-84, -46, 46, 84]) ctx.fillRect(512 + dx - 13, 448, 26, 15); }
  if (s.heat > 78) {
    ctx.strokeStyle = `rgba(255,220,170,${0.3 + (s.heat - 78) / 80})`;
    ctx.lineWidth = 3.6; ctx.lineCap = 'round';
    for (let i = -3; i <= 3; i++) {
      ctx.beginPath();
      for (let k = 0; k <= 5; k++) {
        const hx = 512 + i * 26 + Math.sin(t * 9 + k * 1.7 + i * 2) * 7, hy = 436 - k * 16;
        if (k === 0) ctx.moveTo(hx, hy); else ctx.lineTo(hx, hy);
      }
      ctx.stroke();
    }
  }
  ctx.beginPath(); ctx.ellipse(512, 300, 330, 262, 0, Math.PI * 1.08, Math.PI * 1.92);
  ctx.strokeStyle = 'rgba(70,50,40,.22)'; ctx.lineWidth = 9; ctx.stroke();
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
  gauge(ctx, 286, 516, 58, s.speed / 140, 'KNOTS', String(Math.round(s.speed)), '#ffd24a');
  // attitude ball: sky/sea horizon that banks and pitches with the plane
  ctx.save(); ctx.translate(428, 508);
  ctx.beginPath(); ctx.arc(0, 0, 62, 0, Math.PI * 2); ctx.clip();
  ctx.rotate(-s.bank); ctx.translate(0, s.pitch * 90);
  ctx.fillStyle = '#7fd4e8'; ctx.fillRect(-80, -90, 160, 90);
  ctx.fillStyle = '#8a5a34'; ctx.fillRect(-80, 0, 160, 90);
  ctx.fillStyle = '#fdf6e0'; ctx.fillRect(-80, -2, 160, 4);
  ctx.restore();
  ctx.beginPath(); ctx.arc(428, 508, 62, 0, Math.PI * 2);
  ctx.strokeStyle = '#c8a165'; ctx.lineWidth = 3; ctx.stroke();
  ctx.strokeStyle = '#ffd24a'; ctx.lineWidth = 4.4; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(428 - 34, 508); ctx.lineTo(428 - 10, 508);
  ctx.moveTo(428 + 10, 508); ctx.lineTo(428 + 34, 508); ctx.stroke();
  ctx.beginPath(); ctx.arc(428, 508, 4.4, 0, Math.PI * 2);
  ctx.fillStyle = '#ffd24a'; ctx.fill();
  ctx.fillStyle = 'rgba(16,26,48,.88)'; ctx.beginPath(); ctx.roundRect(388, 528, 80, 22, 8); ctx.fill();
  ctx.fillStyle = '#ffe9b0'; ctx.font = '800 14px system-ui, sans-serif'; ctx.textAlign = 'center';
  ctx.fillText(s.pitch >= 0 ? 'CLIMB' : 'SINK ' + Math.abs(Math.round(s.pitch * 100)) + '°', 428, 544);
  gauge(ctx, 566, 516, 58, s.alt / 4000, 'ALT FT', formatCr(Math.round(s.alt)), '#ffd24a');
  gauge(ctx, 694, 516, 58, (turnRateDegS(s) + 16) / 32, 'TURN °/S', (turnRateDegS(s) >= 0 ? '+' : '') + Math.round(turnRateDegS(s)), '#9fe8b0');
  gauge(ctx, 176, 538, 48, s.fuel / 100, 'FUEL', Math.round(s.fuel) + '%', s.fuel < 25 ? '#ff6a4a' : '#9fe8b0');
  gauge(ctx, 806, 538, 48, s.hull / 100, 'HULL', Math.round(s.hull) + '%', s.hull < 50 ? '#ff6a4a' : '#7fd4e8');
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
  // fuel sight-tube on the left pillar: amber level the pilot glances at
  ctx.fillStyle = 'rgba(16,26,48,.92)';
  ctx.beginPath(); ctx.roundRect(66, 150, 20, 190, 9); ctx.fill();
  ctx.strokeStyle = '#c8a165'; ctx.lineWidth = 2.6; ctx.stroke();
  const cfh = 178 * clamp(s.fuel / 100, 0, 1);
  ctx.fillStyle = s.fuel < 30 ? '#ff6a4a' : '#ffb02e';
  ctx.fillRect(70, 334 - cfh, 12, cfh);
  ctx.fillStyle = 'rgba(255,74,61,.9)'; ctx.fillRect(66, 334 - 178 * 0.3, 20, 5);
  ctx.save(); ctx.translate(58, 245); ctx.rotate(-Math.PI / 2);
  ctx.fillStyle = '#ffe9b0'; ctx.font = '800 13px system-ui, sans-serif';
  ctx.textAlign = 'center'; ctx.fillText('FUEL ' + Math.round(s.fuel) + '% · BINGO LINE', 0, 0);
  ctx.restore();
  const lamp = (x, y, on, label) => {
    ctx.beginPath(); ctx.arc(x, y, 9, 0, Math.PI * 2);
    ctx.fillStyle = on ? '#ffd24a' : '#3a4460'; ctx.fill();
    ctx.fillStyle = '#cfe0ee'; ctx.font = '700 11px system-ui, sans-serif';
    ctx.fillText(label, x, y + 24);
  };
  lamp(102, 486, s.flaps, 'FLAPS'); lamp(102, 538, s.gear, 'FLOATS');
  lamp(102, 590, s.speed < 68, 'SLOW');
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
  ctx.fillStyle = '#fdf6e0'; ctx.font = '700 15px system-ui, sans-serif';
  ctx.fillText('BINGO ' + Math.round(bingoMinutes(s)) + ' MIN · HEAT ' + Math.round(s.heat) + '% · STALL +' + stallMarginKt(s) + 'KT · SLIP ' + (sideslipDeg(s) >= 0 ? '+' : '') + Math.round(sideslipDeg(s)) + '° Q/E RUDDER · V COWL · C CHASE', 512, 626);
  // the pilot in the seat: yoke canted with the bank, gloved hands working
  const yokeTilt = clamp(s.bank, -0.7, 0.7);
  ctx.strokeStyle = '#3a2c22'; ctx.lineWidth = 13; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(512, 640); ctx.lineTo(512, 566); ctx.stroke();
  ctx.save(); ctx.translate(512, 560); ctx.rotate(yokeTilt);
  ctx.strokeStyle = '#c8a165'; ctx.lineWidth = 12;
  ctx.beginPath(); ctx.moveTo(-66, 10); ctx.quadraticCurveTo(0, -16, 66, 10); ctx.stroke();
  ctx.beginPath(); ctx.arc(0, 0, 13, 0, Math.PI * 2);
  ctx.fillStyle = '#c8a165'; ctx.fill();
  ctx.restore();
  const hand = (hx, hy, ang) => {
    ctx.save(); ctx.translate(hx, hy); ctx.rotate(ang);
    ctx.beginPath(); ctx.ellipse(0, 0, 18, 14, 0, 0, Math.PI * 2);
    ctx.fillStyle = '#8a4b2a'; ctx.fill();                    // glove
    ctx.strokeStyle = '#5d341e'; ctx.lineWidth = 2.4; ctx.stroke();
    ctx.strokeStyle = '#6e3d20'; ctx.lineWidth = 3.4; ctx.lineCap = 'round';
    for (let f = -1; f <= 1; f++) {                           // fingers wrapped
      ctx.beginPath(); ctx.moveTo(f * 9, -9);
      ctx.quadraticCurveTo(f * 11, 2, f * 8, 10); ctx.stroke();
    }
    ctx.restore();
  };
  // left forearm rising from below frame to the yoke grip
  ctx.strokeStyle = '#17708c'; ctx.lineWidth = 22; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(398, 648);
  ctx.quadraticCurveTo(428, 612, 458 + Math.sin(yokeTilt) * -20, 568); ctx.stroke();
  hand(456 + Math.sin(yokeTilt) * -22, 564, yokeTilt);
  // right forearm across to the throttle lever, hand on the knob
  ctx.strokeStyle = '#14607c'; ctx.lineWidth = 20;
  ctx.beginPath(); ctx.moveTo(1010, 648);
  ctx.quadraticCurveTo(968, 612, 936, leverY + 16); ctx.stroke();
  hand(930, leverY, 0.2);
  // bottom systems strip redrawn over the arms so nothing is hidden
  ctx.fillStyle = 'rgba(16,20,40,.92)'; ctx.beginPath(); ctx.roundRect(208, 610, 608, 26, 9); ctx.fill();
  ctx.strokeStyle = '#c8a165'; ctx.lineWidth = 1.6; ctx.stroke();
  ctx.fillStyle = '#fdf6e0'; ctx.font = '800 15px system-ui, sans-serif'; ctx.textAlign = 'center';
  ctx.fillText('BINGO ' + Math.round(bingoMinutes(s)) + ' MIN · HEAT ' + Math.round(s.heat) + '% · STALL +' + stallMarginKt(s) + 'KT · SLIP ' + (sideslipDeg(s) >= 0 ? '+' : '') + Math.round(sideslipDeg(s)) + '° Q/E RUDDER · V COWL · C CHASE', 512, 628);
}
