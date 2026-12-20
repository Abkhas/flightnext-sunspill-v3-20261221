// Living world: sunset sky, layered islands, glittering sea, storm wall,
// lighthouse beam, sailboats, birds — everything moves, nothing is a panel.

function drawSky(ctx, t, storm) {
  const g = ctx.createLinearGradient(0, 0, 0, 400);
  g.addColorStop(0, '#232a52'); g.addColorStop(0.34, '#5b4a7a');
  g.addColorStop(0.62, '#c65f6e'); g.addColorStop(0.86, '#f2994a');
  g.addColorStop(1, '#ffd98a');
  ctx.fillStyle = g; ctx.fillRect(0, 0, 1024, 402);
  // early stars up top
  ctx.fillStyle = 'rgba(255,244,214,.8)';
  for (let i = 0; i < 46; i++) {
    const x = seeded(i) * 1024, y = seeded(i + 90) * 120;
    ctx.globalAlpha = 0.25 + seeded(i + 7) * 0.6;
    ctx.fillRect(x, y, 2, 2);
  }
  ctx.globalAlpha = 1;
  // sun with halo and rays, low over the water
  const sx = 330, sy = 322;
  const halo = ctx.createRadialGradient(sx, sy, 10, sx, sy, 260);
  halo.addColorStop(0, 'rgba(255,226,150,.95)');
  halo.addColorStop(0.25, 'rgba(255,178,92,.45)');
  halo.addColorStop(1, 'rgba(255,150,80,0)');
  ctx.fillStyle = halo; ctx.fillRect(sx - 270, sy - 270, 540, 540);
  ctx.save(); ctx.translate(sx, sy); ctx.rotate(t * 0.01);
  ctx.fillStyle = 'rgba(255,214,140,.16)';
  for (let i = 0; i < 12; i++) {
    ctx.rotate(Math.PI / 6);
    ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(300, -14); ctx.lineTo(300, 14); ctx.closePath(); ctx.fill();
  }
  ctx.restore();
  ctx.beginPath(); ctx.arc(sx, sy, 44, 0, Math.PI * 2);
  ctx.fillStyle = '#ffe9b0'; ctx.fill();
  ctx.beginPath(); ctx.arc(sx, sy, 44, 0, Math.PI * 2);
  ctx.strokeStyle = 'rgba(255,190,90,.9)'; ctx.lineWidth = 3; ctx.stroke();
  drawClouds(ctx, t);
  if (storm > 0) drawStormWall(ctx, t, storm);
}

function cloudPuff(ctx, x, y, w, top, under) {
  ctx.fillStyle = under;
  for (const [dx, dy, r] of [[0, 10, .42], [-.34, 16, .3], [.36, 15, .32], [-.12, 2, .34], [.16, 0, .36]]) {
    ctx.beginPath(); ctx.ellipse(x + dx * w, y + dy, r * w, r * w * 0.58, 0, 0, Math.PI * 2); ctx.fill();
  }
  ctx.fillStyle = top;
  for (const [dx, dy, r] of [[0, 0, .4], [-.3, 6, .28], [.32, 5, .3], [.05, -12, .3]]) {
    ctx.beginPath(); ctx.ellipse(x + dx * w, y + dy, r * w, r * w * 0.56, 0, 0, Math.PI * 2); ctx.fill();
  }
}

function drawClouds(ctx, t) {
  const drift = (t * 6) % 1200;
  const clouds = [
    [140, 84, 170], [440, 56, 200], [690, 96, 180], [270, 150, 140],
    [580, 168, 150], [110, 214, 120],
  ];
  for (let i = 0; i < clouds.length; i++) {
    const [x, y, w] = clouds[i];
    const cx = ((x + drift * (0.4 + i * 0.09)) % 1240) - 110;
    cloudPuff(ctx, cx, y, w, 'rgba(255,205,165,.82)', 'rgba(146,90,116,.62)');
  }
  // low amber cloud band crossing the sun
  cloudPuff(ctx, 270 + Math.sin(t * 0.2) * 8, 330, 250, 'rgba(255,170,105,.75)', 'rgba(160,84,96,.7)');
}

function islandSilhouette(ctx, baseY, amp, color, seedOff, lights) {
  ctx.beginPath(); ctx.moveTo(-20, baseY);
  for (let x = -20; x <= 1044; x += 36) {
    const h = amp * (0.35 + seeded(seedOff + x * 0.13) * 0.85) *
      (0.55 + 0.45 * Math.sin(x * 0.004 + seedOff));
    ctx.lineTo(x, baseY - Math.max(6, h));
  }
  ctx.lineTo(1044, baseY); ctx.closePath();
  ctx.fillStyle = color; ctx.fill();
  if (lights) {
    ctx.fillStyle = '#ffd98a';
    for (let i = 0; i < 60; i++) {
      const x = seeded(seedOff + i * 3) * 1024;
      const y = baseY - 4 - seeded(seedOff + i * 7) * amp * 0.45;
      ctx.globalAlpha = 0.5 + seeded(i) * 0.5;
      ctx.fillRect(x, y, 3, 3);
    }
    ctx.globalAlpha = 1;
  }
}

function drawIslands(ctx, t) {
  islandSilhouette(ctx, 402, 120, 'rgba(84,66,110,.75)', 3, false);
  islandSilhouette(ctx, 406, 78, 'rgba(52,84,96,.9)', 17, true);
  // near green headland, left, with palms and a lit village
  ctx.beginPath();
  ctx.moveTo(-20, 470); ctx.quadraticCurveTo(90, 372, 210, 402);
  ctx.quadraticCurveTo(300, 424, 330, 470); ctx.closePath();
  const g = ctx.createLinearGradient(0, 370, 0, 475);
  g.addColorStop(0, '#3f7d5c'); g.addColorStop(1, '#1e4d3f');
  ctx.fillStyle = g; ctx.fill();
  for (let i = 0; i < 9; i++) drawPalm(ctx, 30 + i * 32 + seeded(i) * 14, 428 - seeded(i + 4) * 26, 30 + seeded(i + 9) * 18, t);
  ctx.fillStyle = '#ffe2a0';
  for (let i = 0; i < 16; i++) ctx.fillRect(36 + seeded(i + 30) * 230, 436 + seeded(i + 40) * 22, 4, 4);
  drawLighthouse(ctx, 238, 398, t);
}

function drawPalm(ctx, x, y, h, t) {
  ctx.strokeStyle = '#173d2e'; ctx.lineWidth = 4; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(x, y);
  ctx.quadraticCurveTo(x + 6, y - h * 0.6, x + 13, y - h); ctx.stroke();
  ctx.lineWidth = 3;
  for (let i = 0; i < 6; i++) {
    const a = -0.4 - i * 0.5 + Math.sin(t * 1.4 + x) * 0.04;
    ctx.beginPath(); ctx.moveTo(x + 13, y - h);
    ctx.quadraticCurveTo(x + 13 + Math.cos(a) * h * 0.55, y - h + Math.sin(a) * h * 0.4 - 6,
      x + 13 + Math.cos(a) * h * 0.8, y - h + Math.sin(a) * h * 0.55 + 8);
    ctx.stroke();
  }
}

function drawLighthouse(ctx, x, y, t) {
  // rock, striped tower, rotating beam, keeper's cottage
  ctx.fillStyle = '#2c3e50';
  ctx.beginPath(); ctx.moveTo(x - 34, y + 34); ctx.lineTo(x - 12, y + 6);
  ctx.lineTo(x + 16, y + 6); ctx.lineTo(x + 38, y + 34); ctx.closePath(); ctx.fill();
  for (let i = 0; i < 5; i++) {
    ctx.fillStyle = i % 2 ? '#e4572e' : '#f6ead2';
    const w = 17 - i * 1.6;
    ctx.fillRect(x - w / 2, y - 12 - i * 15, w, 15);
  }
  ctx.fillStyle = '#22304a'; ctx.fillRect(x - 9, y - 96, 18, 12);
  ctx.beginPath(); ctx.moveTo(x - 12, y - 96); ctx.lineTo(x, y - 112); ctx.lineTo(x + 12, y - 96);
  ctx.closePath(); ctx.fillStyle = '#b3402a'; ctx.fill();
  const beamA = Math.sin(t * 0.55) * 0.5 - 0.18;
  ctx.save(); ctx.translate(x, y - 90); ctx.rotate(beamA);
  const bg = ctx.createLinearGradient(0, 0, 330, 0);
  bg.addColorStop(0, 'rgba(255,236,170,.55)'); bg.addColorStop(1, 'rgba(255,236,170,0)');
  ctx.fillStyle = bg;
  ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(330, -34); ctx.lineTo(330, 34); ctx.closePath(); ctx.fill();
  ctx.restore();
  ctx.beginPath(); ctx.arc(x, y - 90, 7, 0, Math.PI * 2);
  ctx.fillStyle = '#fff3c4'; ctx.fill();
  ctx.fillStyle = '#f6ead2'; ctx.fillRect(x + 20, y + 12, 26, 16);
  ctx.fillStyle = '#b3402a';
  ctx.beginPath(); ctx.moveTo(x + 17, y + 12); ctx.lineTo(x + 33, y + 2); ctx.lineTo(x + 49, y + 12);
  ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#ffd98a'; ctx.fillRect(x + 29, y + 18, 6, 6);
}

function drawSea(ctx, t) {
  const g = ctx.createLinearGradient(0, 400, 0, 640);
  g.addColorStop(0, '#e8906a'); g.addColorStop(0.14, '#3d9db4');
  g.addColorStop(0.45, '#17708c'); g.addColorStop(1, '#0b4460');
  ctx.fillStyle = g; ctx.fillRect(0, 400, 1024, 240);
  // sun glitter lane
  for (let i = 0; i < 130; i++) {
    const y = 404 + seeded(i + 200) * 226;
    const spread = 26 + (y - 400) * 0.55;
    const x = 356 + (seeded(i + 300) - 0.5) * spread * 2 + Math.sin(t * 2 + i) * 4;
    const w = 6 + (y - 400) * 0.16 * seeded(i + 400);
    ctx.fillStyle = `rgba(255,${190 + Math.floor(seeded(i) * 50)},110,${0.35 + seeded(i + 5) * 0.5})`;
    ctx.fillRect(x, y, w, 2.4);
  }
  // perspective wave arcs rushing under the plane
  ctx.strokeStyle = 'rgba(210,244,246,.4)'; ctx.lineWidth = 2;
  for (let i = 0; i < 26; i++) {
    const p = ((i / 26) + (t * 0.14) % (1 / 26) * 26 / 26) % 1;
    const y = 408 + p * p * 228;
    const w = 30 + p * 190;
    for (let j = 0; j < 4; j++) {
      const x = ((seeded(i * 9 + j) * 1100 + t * 26 * (j % 2 ? 1 : -1)) % 1100) - 40;
      ctx.globalAlpha = 0.12 + p * 0.4;
      ctx.beginPath(); ctx.ellipse(x, y, w * 0.32, 3 + p * 6, 0, Math.PI * 1.08, Math.PI * 1.92); ctx.stroke();
    }
  }
  ctx.globalAlpha = 1;
  drawSailboats(ctx, t);
}

function drawSailboats(ctx, t) {
  const boats = [[150, 486, 1], [806, 452, 0.72], [660, 528, 1.25], [92, 566, 1.5]];
  for (const [bx, by, s] of boats) {
    const x = bx + Math.sin(t * 0.3 + bx) * 7, y = by + Math.sin(t * 1.7 + bx) * 2.4;
    ctx.save(); ctx.translate(x, y); ctx.scale(s, s); ctx.rotate(Math.sin(t * 1.3 + bx) * 0.03);
    ctx.strokeStyle = 'rgba(230,250,250,.55)'; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.moveTo(-58, 12); ctx.quadraticCurveTo(-26, 18, 0, 13); ctx.stroke();
    ctx.fillStyle = '#7a3b2e';
    ctx.beginPath(); ctx.moveTo(-24, 4); ctx.lineTo(26, 4); ctx.lineTo(17, 13); ctx.lineTo(-16, 13);
    ctx.closePath(); ctx.fill();
    ctx.strokeStyle = '#4a2c20'; ctx.lineWidth = 2.4;
    ctx.beginPath(); ctx.moveTo(0, 4); ctx.lineTo(0, -42); ctx.stroke();
    ctx.fillStyle = '#fdf3da';
    ctx.beginPath(); ctx.moveTo(2, -42); ctx.lineTo(2, 2); ctx.lineTo(24, 2); ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#f2b879';
    ctx.beginPath(); ctx.moveTo(-2, -38); ctx.lineTo(-2, 2); ctx.lineTo(-19, 2); ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#ffd98a'; ctx.fillRect(-3, -3, 5, 5);
    ctx.restore();
  }
}

function drawStormWall(ctx, t, storm) {
  // The Grey Wall: a living squall eating the right of the sky.
  ctx.save(); ctx.globalAlpha = clamp(storm, 0, 1);
  const g = ctx.createLinearGradient(690, 0, 1024, 0);
  g.addColorStop(0, 'rgba(38,46,72,0)'); g.addColorStop(0.45, 'rgba(38,46,72,.82)');
  g.addColorStop(1, 'rgba(24,30,52,.97)');
  ctx.fillStyle = g; ctx.fillRect(680, 0, 344, 470);
  for (let i = 0; i < 16; i++) {
    const x = 740 + seeded(i + 60) * 280, y = 30 + seeded(i + 70) * 250;
    cloudPuff(ctx, x + Math.sin(t * 0.7 + i) * 6, y, 190 + seeded(i) * 130,
      'rgba(74,84,112,.95)', 'rgba(30,38,62,.95)');
  }
  // rain slanting out of the wall
  ctx.strokeStyle = 'rgba(190,220,240,.5)'; ctx.lineWidth = 1.6;
  for (let i = 0; i < 90; i++) {
    const x = 720 + ((seeded(i + 80) * 320 + t * 130) % 320);
    const y = 250 + ((seeded(i + 90) * 240 + t * 330) % 240);
    ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x - 9, y + 22); ctx.stroke();
  }
  // lightning, alive but never strobing the cover
  const flash = Math.sin(t * 2.3) > 0.93;
  ctx.strokeStyle = flash ? '#fff6c8' : 'rgba(255,240,180,.75)';
  ctx.lineWidth = 3; ctx.lineJoin = 'round';
  ctx.beginPath();
  ctx.moveTo(902, 168); ctx.lineTo(878, 238); ctx.lineTo(900, 240);
  ctx.lineTo(864, 330); ctx.lineTo(884, 262); ctx.lineTo(862, 260); ctx.closePath();
  ctx.stroke();
  ctx.restore();
}

function drawBirds(ctx, t) {
  ctx.strokeStyle = 'rgba(34,36,64,.85)'; ctx.lineWidth = 2.6; ctx.lineCap = 'round';
  for (let i = 0; i < 11; i++) {
    const x = ((i * 97 + t * 34) % 1120) - 50;
    const y = 238 + (i % 3) * 22 + Math.sin(t * 2 + i * 1.7) * 6;
    const flap = Math.sin(t * 9 + i * 2.1) * 7;
    ctx.beginPath();
    ctx.moveTo(x - 13, y - flap); ctx.quadraticCurveTo(x - 4, y + 3, x, y);
    ctx.quadraticCurveTo(x + 4, y + 3, x + 13, y - flap); ctx.stroke();
  }
}

function drawRingsAndRunway(ctx, t, state) {
  // Golden sun rings in perspective, then the lit pontoon runway ahead.
  const rings = [[512, 296, 88], [524, 282, 56], [532, 272, 34]];
  rings.forEach(([x, y, r], i) => {
    const pulse = 1 + Math.sin(t * 3 + i * 1.4) * 0.05;
    ctx.beginPath(); ctx.arc(x, y, r * pulse, 0, Math.PI * 2);
    ctx.strokeStyle = i === 0 ? '#ffd24a' : 'rgba(255,196,80,.75)';
    ctx.lineWidth = i === 0 ? 13 : 8; ctx.stroke();
    ctx.beginPath(); ctx.arc(x, y, r * pulse, 0, Math.PI * 2);
    ctx.strokeStyle = 'rgba(255,246,200,.9)'; ctx.lineWidth = 2; ctx.stroke();
  });
  // chevrons pulling the eye through the next ring
  ctx.fillStyle = '#ffd24a';
  for (let i = 0; i < 3; i++) {
    const y = 402 + i * 17 + Math.sin(t * 4) * 2;
    ctx.beginPath(); ctx.moveTo(496, y); ctx.lineTo(512, y - 11); ctx.lineTo(528, y);
    ctx.lineTo(528, y + 7); ctx.lineTo(512, y - 4); ctx.lineTo(496, y + 7); ctx.closePath(); ctx.fill();
  }
  // pontoon runway: perspective strip, threshold bars, edge lights
  const topY = 402, botY = 512, cx = 512;
  ctx.beginPath();
  ctx.moveTo(cx - 34, topY); ctx.lineTo(cx + 34, topY);
  ctx.lineTo(cx + 128, botY); ctx.lineTo(cx - 128, botY); ctx.closePath();
  const g = ctx.createLinearGradient(0, topY, 0, botY);
  g.addColorStop(0, '#4a5a68'); g.addColorStop(1, '#2c3a46');
  ctx.fillStyle = g; ctx.fill();
  ctx.strokeStyle = '#f6ead2'; ctx.lineWidth = 3; ctx.stroke();
  ctx.fillStyle = '#fdf6e0';
  for (let i = 0; i < 6; i++) {
    const p = i / 6, y = lerp(topY + 8, botY - 16, p * p + p * 0.2);
    const w = lerp(7, 30, p);
    ctx.fillRect(cx - w / 2, y, w, lerp(3, 9, p));
  }
  for (let i = 0; i <= 7; i++) {
    const p = i / 7, y = lerp(topY, botY, p);
    const half = lerp(38, 134, p);
    for (const s of [-1, 1]) {
      const glow = 0.65 + 0.35 * Math.sin(t * 5 - p * 9);
      ctx.beginPath(); ctx.arc(cx + s * half, y, lerp(2.4, 5.5, p), 0, Math.PI * 2);
      ctx.fillStyle = `rgba(255,${Math.floor(200 * glow)},90,1)`; ctx.fill();
    }
  }
  // wake foam curling off the pontoons
  ctx.strokeStyle = 'rgba(230,250,250,.6)'; ctx.lineWidth = 3;
  for (const s of [-1, 1]) {
    ctx.beginPath(); ctx.moveTo(cx + s * 128, botY);
    ctx.quadraticCurveTo(cx + s * 196, botY + 22, cx + s * 268, botY + 12); ctx.stroke();
  }
  if (state) state.runwayLabel = { x: cx, y: topY };
}

function drawRainOverlay(ctx, t) {
  // Inside the Grey Wall: rain across the whole frame, sea gone slate.
  ctx.fillStyle = 'rgba(24,30,52,.34)'; ctx.fillRect(0, 0, 1024, 556);
  ctx.strokeStyle = 'rgba(200,228,246,.62)'; ctx.lineWidth = 1.8;
  for (let i = 0; i < 170; i++) {
    const x = (seeded(i + 500) * 1100 + t * 260) % 1100 - 40;
    const y = (seeded(i + 600) * 600 + t * 520) % 600 - 20;
    ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x - 11, y + 27); ctx.stroke();
  }
  ctx.strokeStyle = 'rgba(255,240,180,.9)'; ctx.lineWidth = 3.4; ctx.lineJoin = 'round';
  ctx.beginPath();
  ctx.moveTo(238, 96); ctx.lineTo(206, 188); ctx.lineTo(232, 190);
  ctx.lineTo(188, 292); ctx.lineTo(216, 214); ctx.lineTo(192, 212); ctx.closePath();
  ctx.stroke();
}

function drawHarbourJetty(ctx, t) {
  // Mail jetty foreground-left: crates, crane, lantern string, gulls.
  ctx.fillStyle = '#4a3423';
  ctx.beginPath();
  ctx.moveTo(-10, 640); ctx.lineTo(150, 540); ctx.lineTo(236, 556); ctx.lineTo(120, 640);
  ctx.closePath(); ctx.fill();
  ctx.strokeStyle = 'rgba(255,217,138,.35)'; ctx.lineWidth = 2;
  for (let i = 0; i < 6; i++) {
    ctx.beginPath(); ctx.moveTo(8 + i * 22, 632 - i * 13);
    ctx.lineTo(128 + i * 18, 640 - i * 12); ctx.stroke();
  }
  const crate = (x, y, w, col) => {
    ctx.fillStyle = col; ctx.fillRect(x, y, w, w * 0.78);
    ctx.strokeStyle = 'rgba(60,38,20,.8)'; ctx.lineWidth = 2;
    ctx.strokeRect(x, y, w, w * 0.78);
    ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x + w, y + w * 0.78);
    ctx.moveTo(x + w, y); ctx.lineTo(x, y + w * 0.78); ctx.stroke();
  };
  crate(34, 588, 44, '#a9763f'); crate(84, 596, 36, '#c8a165'); crate(52, 556, 34, '#8a6a3d');
  // sacks waiting for the dawn run
  for (const [x, y] of [[132, 596], [162, 606], [146, 578]]) {
    ctx.beginPath(); ctx.ellipse(x, y, 17, 13, 0.2, 0, Math.PI * 2);
    ctx.fillStyle = '#c8a165'; ctx.fill();
    ctx.strokeStyle = '#8a6a3d'; ctx.lineWidth = 2; ctx.stroke();
  }
  // crane with a swinging crate
  ctx.strokeStyle = '#2c3e50'; ctx.lineWidth = 7; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(150, 566); ctx.lineTo(150, 486); ctx.lineTo(224, 468); ctx.stroke();
  ctx.lineWidth = 2.4;
  const swing = Math.sin(t * 0.8) * 12;
  ctx.beginPath(); ctx.moveTo(212, 470); ctx.lineTo(212 + swing, 516); ctx.stroke();
  crate(194 + swing, 516, 36, '#b98a4e');
  // lantern string along the jetty, lit one by one as dark falls
  for (let i = 0; i < 7; i++) {
    const x = 16 + i * 34, y = 552 - i * 4 + Math.sin(i * 1.2) * 5;
    const glow = ctx.createRadialGradient(x, y, 1, x, y, 17);
    glow.addColorStop(0, 'rgba(255,214,120,.95)'); glow.addColorStop(1, 'rgba(255,180,80,0)');
    ctx.fillStyle = glow; ctx.beginPath(); ctx.arc(x, y, 17, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.arc(x, y, 4.4, 0, Math.PI * 2);
    ctx.fillStyle = '#ffe9b0'; ctx.fill();
  }
}

function drawGulls(ctx, t) {
  // Harbour gulls wheeling over the jetty, white against the sunset.
  for (let i = 0; i < 7; i++) {
    const a = t * 0.35 + i * 0.9;
    const x = 210 + Math.cos(a) * (70 + i * 16);
    const y = 300 + Math.sin(a * 1.7) * 30 - i * 7;
    const flap = Math.sin(t * 8 + i * 2.4) * 6;
    ctx.strokeStyle = 'rgba(253,246,224,.92)'; ctx.lineWidth = 3; ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(x - 15, y - flap); ctx.quadraticCurveTo(x - 5, y + 4, x, y);
    ctx.quadraticCurveTo(x + 5, y + 4, x + 15, y - flap); ctx.stroke();
    ctx.beginPath(); ctx.ellipse(x, y + 2, 7, 3.4, 0, 0, Math.PI * 2);
    ctx.fillStyle = '#fdf6e0'; ctx.fill();
  }
}

// Numbered stage pennants planted on the physical gates themselves:
// lighthouse (1 climb), sun ring (2), harbour mail circle (3), the
// Grey Wall edge (4 fork), pontoon threshold (5 land). Done = green,
// current = pulsing gold, locked = slate. The ladder prices each one.
function drawStageFlags(ctx, t, s) {
  const stages = stageList(s);
  const spots = [[352, 138], [596, 214], [176, 452], [648, 250], [618, 340]];
  // harbour mail circle on the water: stage 3's physical target
  ctx.beginPath(); ctx.ellipse(318, 508, 74, 17, 0, 0, Math.PI * 2);
  ctx.strokeStyle = stages[2].state === 'done' ? '#9fe8b0' : '#ffd24a';
  ctx.lineWidth = 4; ctx.setLineDash([14, 8]); ctx.lineDashOffset = -t * 30;
  ctx.stroke(); ctx.setLineDash([]);
  ctx.beginPath(); ctx.ellipse(318, 508, 30, 8, 0, 0, Math.PI * 2);
  ctx.strokeStyle = 'rgba(253,246,224,.85)'; ctx.lineWidth = 2.4; ctx.stroke();
  stages.forEach((g, i) => {
    const [x, y] = spots[i];
    const pulse = g.state === 'current' ? 1 + Math.sin(t * 4.5) * 0.12 : 1;
    const col = g.state === 'done' ? '#2e9e5b' : (g.state === 'current' ? '#ffd24a' : '#8fa6bc');
    ctx.strokeStyle = '#2c2418'; ctx.lineWidth = 3.4; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(x, y + 44); ctx.lineTo(x, y); ctx.stroke();
    ctx.save(); ctx.translate(x, y); ctx.scale(pulse, pulse);
    ctx.beginPath();
    ctx.moveTo(0, 0); ctx.lineTo(46, 11); ctx.lineTo(0, 24); ctx.closePath();
    ctx.fillStyle = col; ctx.fill();
    ctx.strokeStyle = 'rgba(36,28,46,.7)'; ctx.lineWidth = 1.8; ctx.stroke();
    ctx.fillStyle = g.state === 'current' ? '#241c2e' : '#fdf6e0'; ctx.font = '800 16px system-ui, sans-serif';
    ctx.textAlign = 'left'; ctx.fillText(g.state === 'done' ? '✓' : String(g.n), 7, 18);
    ctx.restore();
  });
}

// Slipstream ribbons off both wingtips: they stream straight when the
// ball is centred and bend sideways, hard, when the plane skids.
function drawSlipRibbons(ctx, t, s) {
  const bend = clamp(sideslipDeg(s), -14, 14) * 7;
  for (const side of [-1, 1]) {
    const x0 = 462 + side * 284, y0 = 394 + side * s.bank * -80;
    for (let k = 0; k < 3; k++) {
      ctx.beginPath(); ctx.moveTo(x0, y0 + k * 7);
      ctx.quadraticCurveTo(x0 - side * 34 + bend * 0.5, y0 + 26 + k * 8,
        x0 - side * 58 + bend + Math.sin(t * 6 + k + side) * 6, y0 + 62 + k * 10);
      ctx.strokeStyle = Math.abs(sideslipDeg(s)) > 9
        ? 'rgba(255,106,74,.9)' : 'rgba(159,232,176,.85)';
      ctx.lineWidth = 4.6 - k * 0.9; ctx.lineCap = 'round'; ctx.stroke();
    }
  }
}
