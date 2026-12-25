// "Not today, Dad" — a 75-second animated film for the Tide School homepage.
// Drawn on a canvas in the 3D Beach Forecast style. Captions are part of the picture.
// Sound (waves and gulls) is made with Web Audio when the viewer presses play.
(() => {
  const W = 1600, H = 900, LEN = 75;
  const C = { navy: "#0C285A", ink: "#20243F", gold: "#FFD700", stream: "#9FE4FF", mist: "#E4F6FF", accent: "#12459C", rip: "#C0392B", sand: "#E9C686", sand2: "#D6AE68" };
  const FONT = '-apple-system, BlinkMacSystemFont, "SF Pro Display", "Helvetica Neue", Arial, sans-serif';

  // ---------- script ----------
  const CAPTIONS = [
    [0.6, 5.8, "Most of us are never taught how the sea works."],
    [6.2, 11.2, "So every year, people get into trouble at the coast."],
    [26.1, 31, "36,213 people needed help from RNLI lifeguards on UK beaches in 2025."],
    [45.2, 51.3, "Sea Sense solves this. Professional watersports coaches go into schools and teach life-saving knowledge of tides, waves, winds and currents."],
    [62.5, 67.8, "And it's free for schools, funded by local sponsors who are committed to supporting their communities."]
  ];
  const LINES = [
    [13, 17, "dad", "Flat calm! Perfect for a paddle."],
    [17.4, 21, "girl", "Dad, wait! The wind's blowing off the beach."],
    [21.2, 26, "girl", "It's only calm here because the land's sheltering us. Out there, it'll push us out and we won't get back."],
    [31, 35, "girl", "And the further out we get pushed, the rougher the sea gets."],
    [35.2, 40, "girl", "You've got no waterproof case for your phone, no VHF… and it's nearly sunset. No one would see us."],
    [40.2, 42.6, "dad", "Where did you learn all this?"],
    [42.8, 45, "girl", "At our Sea Sense Day!"],
    [51.5, 56.6, "girl", "It's deadly for paddleboarding, but perfect for a swim, as long as we stay in our depth."],
    [56.8, 60.4, "girl", "Let's go for a dip now, and paddle tomorrow when the wind's cross-shore."],
    [60.6, 62.4, "dad", "Deal!"]
  ];
  const GULLS = [13.4, 23.6, 33.2, 47.5, 57.8, 64.2];

  // ---------- helpers ----------
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  const lerp = (a, b, k) => a + (b - a) * k;
  const ss = (a, b, v) => { const k = clamp((v - a) / (b - a), 0, 1); return k * k * (3 - 2 * k); };
  const fadeIn = (t, a, b, f = 0.4) => ss(a, a + f, t) * (1 - ss(b - f, b, t));
  const mix = (c1, c2, k) => {
    const p = c => [1, 3, 5].map(i => parseInt(c.slice(i, i + 2), 16));
    const a = p(c1), b = p(c2);
    return "rgb(" + a.map((v, i) => Math.round(lerp(v, b[i], k))).join(",") + ")";
  };
  let seed = 7;
  const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  const PEBBLES = Array.from({ length: 420 }, () => [rnd() * W, 650 + Math.pow(rnd(), 0.8) * 250, 1 + rnd() * 3.2, rnd()]);
  const CAPS = Array.from({ length: 110 }, () => [rnd() * W * 1.6 - W * 0.3, rnd(), rnd()]);
  const STARS = Array.from({ length: 160 }, () => [rnd() * W, rnd() * H, rnd() * 1.6 + 0.3, rnd()]);

  function wrapText(ctx, text, maxW) {
    const words = text.split(" "), lines = [];
    let line = "";
    for (const w of words) {
      const test = line ? line + " " + w : w;
      if (ctx.measureText(test).width > maxW && line) { lines.push(line); line = w; } else line = test;
    }
    if (line) lines.push(line);
    return lines;
  }
  function rr(ctx, x, y, w, h, r) { ctx.beginPath(); ctx.roundRect(x, y, w, h, r); }

  // ---------- globe ----------
  const LAND = [
    [[-5.7,50.0],[-4.2,50.4],[-3.0,50.7],[-1.2,50.75],[0.3,50.75],[1.4,51.15],[1.45,51.4],[0.9,51.5],[1.7,52.6],[1.75,52.9],[0.3,53.1],[0.1,53.6],[-0.4,54.5],[-1.3,54.9],[-1.6,55.6],[-2.0,56.0],[-2.8,56.3],[-2.0,57.0],[-1.8,57.6],[-3.3,57.7],[-4.0,58.6],[-5.0,58.6],[-5.7,57.5],[-5.6,56.5],[-6.2,56.2],[-5.0,55.6],[-4.8,54.9],[-3.4,54.9],[-3.0,54.0],[-3.0,53.4],[-4.6,53.3],[-4.0,52.6],[-4.3,52.0],[-5.3,51.8],[-4.1,51.6],[-3.0,51.5],[-4.2,51.2],[-5.0,51.0]],
    [[-6.0,52.2],[-6.3,53.3],[-6.0,54.0],[-5.6,54.6],[-6.2,55.2],[-7.3,55.3],[-8.5,54.8],[-8.6,54.2],[-10.0,54.2],[-9.9,53.4],[-9.4,52.6],[-10.3,52.0],[-9.8,51.5],[-8.3,51.6],[-6.5,52.0]],
    [[-5.6,36.0],[-9.0,37.0],[-8.9,38.7],[-9.5,39.4],[-8.7,42.0],[-9.3,43.0],[-8.0,43.7],[-3.0,43.4],[-1.5,43.4],[-1.2,44.6],[-1.2,46.0],[-2.2,47.1],[-4.5,47.9],[-4.7,48.5],[-3.0,48.8],[-1.6,48.7],[-1.4,49.6],[0.2,49.5],[1.6,50.2],[1.6,50.9],[2.5,51.1],[3.6,51.4],[4.3,52.3],[4.8,53.2],[6.8,53.5],[8.6,53.9],[8.6,55.0],[8.1,56.6],[9.9,57.6],[10.6,57.2],[10.3,56.2],[12.6,54.4],[14.2,53.9],[18.0,54.8],[21.0,55.4],[22.0,57.5],[24.0,59.0],[28.0,60.0],[40,62],[45,50],[40,40],[26,40],[24,37.8],[21.5,37],[20,39.5],[19.4,41.8],[16,44],[13.5,45.6],[12.4,44.3],[16,41],[15.7,38],[12.4,41.8],[10.2,43.9],[8.7,44.4],[6.6,43.1],[4.0,43.5],[3.2,42.0],[0.8,41.0],[-0.3,39.5],[0.2,38.7],[-0.8,37.6],[-2.1,36.7],[-4.4,36.7]],
    [[7.0,58.0],[5.6,58.8],[5.0,60.5],[5.0,62.0],[8.0,63.5],[12.0,65.8],[15.0,68.5],[20.0,70.0],[28.0,71.0],[30,69.5],[28,66],[25,65.8],[22,63.5],[21.3,61],[19,60],[17.5,59],[16.5,57],[14.5,56.2],[12.8,55.6],[12.5,56.5],[11.2,58.5],[10.6,59.4],[9.5,59]],
    [[-5.9,35.8],[-6.8,34.0],[-9.8,30.5],[-13.0,27.5],[-17.0,21.0],[-17.5,14.7],[-10,8],[0,5],[10,4],[20,10],[33,31],[25,32],[20,31],[15,32],[11,33.5],[10.2,37.2],[3,36.8],[-1,35.5]],
    [[-22,64],[-24,65.5],[-22,66.4],[-16,66.5],[-13.5,65.2],[-15,64.3],[-18,63.4]],
    [[-60,48],[-53,47],[-52.6,50],[-56,52],[-60,55],[-64,60],[-70,62],[-78,62],[-80,52],[-70,45],[-66,44],[-70,41.5],[-75,38],[-76,35],[-81,31],[-80,25],[-82,29],[-90,30],[-97,27],[-97,20],[-88,21],[-87,15],[-77,8],[-60,10],[-50,0],[-35,-6],[-40,-22],[-60,-35],[-70,-55],[-75,-45],[-71,-18],[-81,-5],[-80,2],[-100,17],[-118,32],[-125,48],[-140,60],[-165,65],[-160,72],[-120,75],[-80,75],[-62,66]],
    [[-45,60],[-40,64],[-35,66],[-22,70],[-20,78],[-35,83],[-60,82],[-70,78],[-55,74],[-50,68]]
  ];
  const DEAL = [1.4, 51.22];
  function proj(lon, lat, l0, p0, R, cx, cy) {
    const d = Math.PI / 180, lam = (lon - l0) * d, phi = lat * d, phi0 = p0 * d;
    const cosc = Math.sin(phi0) * Math.sin(phi) + Math.cos(phi0) * Math.cos(phi) * Math.cos(lam);
    return [cx + R * Math.cos(phi) * Math.sin(lam), cy - R * (Math.cos(phi0) * Math.sin(phi) - Math.sin(phi0) * Math.cos(phi) * Math.cos(lam)), cosc];
  }
  function drawSpace(ctx, t, clock) {
    ctx.fillStyle = "#050E22"; ctx.fillRect(0, 0, W, H);
    for (const [x, y, r, k] of STARS) { ctx.globalAlpha = 0.35 + 0.65 * Math.abs(Math.sin(clock * 0.8 + k * 9)); ctx.fillStyle = "#fff"; ctx.fillRect(x, y, r, r); }
    ctx.globalAlpha = 1;
    const k = ss(0, 6.5, t);
    const l0 = lerp(-30, DEAL[0], k), p0 = lerp(28, DEAL[1], k);
    const z = ss(6.3, 11.6, t);
    const R = 300 * Math.pow(70, z);
    const cx = W / 2, cy = H / 2 + lerp(0, 0, z);
    // focus Deal: shift so Deal moves to centre as we zoom
    const dp = proj(DEAL[0], DEAL[1], l0, p0, R, cx, cy);
    const ox = (cx - dp[0]) * ss(5.5, 8, t), oy = (cy - dp[1]) * ss(5.5, 8, t);
    // atmosphere + ocean
    if (R < 6000) {
      const g = ctx.createRadialGradient(cx + ox, cy + oy, R * 0.9, cx + ox, cy + oy, R * 1.12);
      g.addColorStop(0, "rgba(159,228,255,0.35)"); g.addColorStop(1, "rgba(159,228,255,0)");
      ctx.fillStyle = g; ctx.beginPath(); ctx.arc(cx + ox, cy + oy, R * 1.12, 0, 7); ctx.fill();
    }
    const og = ctx.createRadialGradient(cx + ox - R * 0.3, cy + oy - R * 0.3, R * 0.1, cx + ox, cy + oy, R);
    og.addColorStop(0, "#1C5A93"); og.addColorStop(1, C.navy);
    ctx.fillStyle = og; ctx.beginPath(); ctx.arc(cx + ox, cy + oy, R, 0, 7); ctx.fill();
    ctx.save(); ctx.beginPath(); ctx.arc(cx + ox, cy + oy, R, 0, 7); ctx.clip();
    // graticule
    ctx.strokeStyle = "rgba(159,228,255,0.18)"; ctx.lineWidth = 1.2;
    for (let lon = -180; lon < 180; lon += 15) { ctx.beginPath(); let pen = false; for (let lat = -90; lat <= 90; lat += 3) { const p = proj(lon, lat, l0, p0, R, cx + ox, cy + oy); if (p[2] > 0) { pen ? ctx.lineTo(p[0], p[1]) : ctx.moveTo(p[0], p[1]); pen = true; } else pen = false; } ctx.stroke(); }
    for (let lat = -75; lat <= 75; lat += 15) { ctx.beginPath(); let pen = false; for (let lon = -180; lon <= 180; lon += 3) { const p = proj(lon, lat, l0, p0, R, cx + ox, cy + oy); if (p[2] > 0) { pen ? ctx.lineTo(p[0], p[1]) : ctx.moveTo(p[0], p[1]); pen = true; } else pen = false; } ctx.stroke(); }
    // land
    ctx.fillStyle = C.gold; ctx.strokeStyle = "#E8C200"; ctx.lineWidth = 1.5;
    for (const poly of LAND) {
      const pts = poly.map(([lo, la]) => proj(lo, la, l0, p0, R, cx + ox, cy + oy));
      if (!pts.some(p => p[2] > 0.02)) continue;
      ctx.beginPath(); pts.forEach((p, i) => { const q = p[2] > 0 ? p : [lerp(cx + ox, p[0], 1), lerp(cy + oy, p[1], 1)]; i ? ctx.lineTo(q[0], q[1]) : ctx.moveTo(q[0], q[1]); }); ctx.closePath(); ctx.fill(); ctx.stroke();
    }
    ctx.restore();
    // Deal marker
    const m = ss(4.5, 6, t);
    if (m > 0) {
      const p = proj(DEAL[0], DEAL[1], l0, p0, R, cx + ox, cy + oy);
      const pulse = (clock * 0.9) % 1;
      ctx.globalAlpha = m * (1 - pulse); ctx.strokeStyle = C.rip; ctx.lineWidth = 4; ctx.beginPath(); ctx.arc(p[0], p[1], 10 + pulse * 40, 0, 7); ctx.stroke();
      ctx.globalAlpha = m; ctx.fillStyle = C.rip; ctx.beginPath(); ctx.arc(p[0], p[1], 9, 0, 7); ctx.fill();
      ctx.strokeStyle = "#fff"; ctx.lineWidth = 3; ctx.stroke();
      const lab = ss(7.5, 8.5, t);
      if (lab > 0) {
        ctx.globalAlpha = lab; ctx.font = "800 46px " + FONT; ctx.fillStyle = "#fff"; ctx.textAlign = "left";
        ctx.fillText("Deal, Kent", p[0] + 28, p[1] - 14);
        ctx.font = "600 26px " + FONT; ctx.fillStyle = C.stream; ctx.fillText("51.22°N, 1.40°E", p[0] + 30, p[1] + 22);
      }
      ctx.globalAlpha = 1;
    }
  }

  // ---------- beach ----------
  const SHORE = 650, HOR = 330;
  function depthY(d) { return lerp(SHORE - 30, HOR + 4, Math.pow(d, 0.75)); }
  function persX(x, d) { return 800 + (x - 800) * (1 - 0.82 * Math.pow(d, 0.75)); }
  function drawBeach(ctx, t, clock, sun) {
    // sky: Deal faces east, so the sunset is behind the viewer and the sky over the sea turns pink
    const sg = ctx.createLinearGradient(0, 0, 0, HOR);
    sg.addColorStop(0, mix("#6EC6F2", "#45527F", sun)); sg.addColorStop(0.65, mix("#BDE7F7", "#C9829B", sun)); sg.addColorStop(1, mix("#FFF0C2", "#F6B089", sun));
    ctx.fillStyle = sg; ctx.fillRect(0, 0, W, HOR + 2);
    // clouds
    ctx.fillStyle = sun > 0.5 ? "rgba(255,200,190," + (0.55) + ")" : "rgba(255,255,255,0.75)";
    for (let i = 0; i < 4; i++) { const x = ((i * 430 + clock * 6) % 2000) - 200, y = 70 + i * 38; ctx.beginPath(); ctx.ellipse(x, y, 120, 18, 0, 0, 7); ctx.ellipse(x + 60, y - 12, 70, 18, 0, 0, 7); ctx.fill(); }
    // France on the horizon
    ctx.fillStyle = mix("#9DB7C9", "#9E7E9C", sun); ctx.beginPath(); ctx.moveTo(1180, HOR + 1); ctx.quadraticCurveTo(1300, HOR - 10, 1420, HOR - 6); ctx.quadraticCurveTo(1520, HOR - 4, 1600, HOR + 1); ctx.fill();
    // sea
    const sea = ctx.createLinearGradient(0, HOR, 0, SHORE);
    sea.addColorStop(0, mix("#0C285A", "#2A2C5E", sun)); sea.addColorStop(0.45, mix("#1C5A93", "#3E4D86", sun)); sea.addColorStop(0.78, mix("#3D93C4", "#6E86B5", sun)); sea.addColorStop(1, mix("#9FE4FF", "#C7C2DA", sun));
    ctx.fillStyle = sea; ctx.fillRect(0, HOR, W, SHORE - HOR + 10);
    // glassy calm close in
    ctx.strokeStyle = "rgba(255,255,255,0.35)"; ctx.lineWidth = 2;
    for (let i = 0; i < 9; i++) { const y = 560 + i * 9, x = ((i * 233 + clock * 20) % 1900) - 150; ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x + 90 + i * 8, y); ctx.stroke(); }
    // white caps further out, moving away with the wind
    const rough = 1 + 0.9 * fadeIn(t, 30.8, 35.2, 0.6);
    for (const [x0, d0, k] of CAPS) {
      if (k > 0.55 * rough) continue;
      const d = (d0 + clock * 0.018) % 1;
      if (d < 0.32) continue;
      const y = depthY(d), x = persX(x0, d), s = 1 - 0.8 * Math.pow(d, 0.75);
      ctx.globalAlpha = clamp((d - 0.32) * 3, 0, 0.9); ctx.fillStyle = "#fff";
      ctx.beginPath(); ctx.ellipse(x, y, 16 * s + 2, 3 * s + 1, 0, 0, 7); ctx.fill();
    }
    ctx.globalAlpha = 1;
    // pier (Deal Pier runs straight out to sea)
    const px0 = 1290, px1 = 1080, py0 = SHORE + 10, py1 = HOR + 34;
    ctx.fillStyle = mix("#8F9AA6", "#77708C", sun);
    for (let i = 0; i <= 14; i++) { const k = i / 14, kk = Math.pow(k, 0.7); const x = lerp(px0, px1, kk), y = lerp(py0, py1, kk), w = lerp(9, 2, kk), h = lerp(70, 10, kk); ctx.fillRect(x - w / 2, y, w, h); }
    ctx.fillStyle = mix("#DDE3E8", "#BBB0C2", sun);
    ctx.beginPath(); ctx.moveTo(px0 - 34, py0); ctx.lineTo(px1 - 6, py1); ctx.lineTo(px1 + 6, py1); ctx.lineTo(px0 + 34, py0); ctx.fill();
    ctx.fillStyle = mix("#F3F6F8", "#D7CBD9", sun); ctx.fillRect(px1 - 24, py1 - 22, 48, 22);
    ctx.fillStyle = C.navy; ctx.fillRect(px1 - 26, py1 - 26, 52, 5);
    ctx.strokeStyle = mix("#59636E", "#4D4760", sun); ctx.lineWidth = 2;
    for (let i = 1; i < 10; i++) { const kk = Math.pow(i / 10, 0.7), x = lerp(px0 + 30, px1 + 5, kk), y = lerp(py0, py1, kk), h = lerp(56, 10, kk); ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x, y - h); ctx.stroke(); }
    // shoreline foam
    ctx.fillStyle = "rgba(255,255,255,0.85)";
    ctx.beginPath(); ctx.moveTo(0, SHORE); for (let x = 0; x <= W; x += 40) ctx.lineTo(x, SHORE - 4 + Math.sin(x * 0.02 + clock * 1.3) * 3); ctx.lineTo(W, SHORE + 8); ctx.lineTo(0, SHORE + 8); ctx.fill();
    // shingle
    const bg = ctx.createLinearGradient(0, SHORE, 0, H);
    bg.addColorStop(0, mix(C.sand, "#CFA88A", sun)); bg.addColorStop(1, mix(C.sand2, "#9F7F70", sun));
    ctx.fillStyle = bg; ctx.beginPath(); ctx.moveTo(0, SHORE + 6); for (let x = 0; x <= W; x += 40) ctx.lineTo(x, SHORE + 6 + Math.sin(x * 0.02 + clock * 1.3) * 3); ctx.lineTo(W, H); ctx.lineTo(0, H); ctx.fill();
    for (const [x, y, r, k] of PEBBLES) { ctx.fillStyle = k < 0.5 ? "rgba(120,90,60,0.25)" : "rgba(255,255,255,0.35)"; ctx.beginPath(); ctx.ellipse(x, y, r * 1.4, r, 0, 0, 7); ctx.fill(); }
    // fishing boat pulled up on the shingle (as at Deal)
    ctx.save(); ctx.translate(140, 740);
    ctx.fillStyle = "#fff"; ctx.beginPath(); ctx.moveTo(-90, -30); ctx.lineTo(90, -30); ctx.quadraticCurveTo(80, 15, 40, 18); ctx.lineTo(-60, 18); ctx.quadraticCurveTo(-90, 0, -90, -30); ctx.fill();
    ctx.fillStyle = C.accent; ctx.fillRect(-88, -30, 178, 9);
    ctx.fillStyle = C.ink; ctx.fillRect(-10, -74, 5, 46);
    ctx.restore();
    // seal
    const sp = (clock * 0.32) % 1;
    if (sp < 0.62) {
      const up = Math.sin(sp / 0.62 * Math.PI), sx = 900 + Math.sin(clock * 0.1) * 60, sy = 600 - up * 14;
      ctx.save(); ctx.beginPath(); ctx.rect(0, 0, W, 606); ctx.clip();
      ctx.fillStyle = "#4E5560"; ctx.beginPath(); ctx.ellipse(sx, sy, 16, 20, 0, 0, 7); ctx.fill();
      ctx.beginPath(); ctx.ellipse(sx + 10, sy - 4, 12, 8, 0, 0, 7); ctx.fill();
      ctx.fillStyle = "#11151C"; ctx.beginPath(); ctx.arc(sx + 2, sy - 8, 2.4, 0, 7); ctx.arc(sx + 14, sy - 9, 2.4, 0, 7); ctx.fill();
      ctx.restore();
      ctx.strokeStyle = "rgba(255,255,255,0.6)"; ctx.lineWidth = 2; ctx.beginPath(); ctx.ellipse(sx, 606, 26 + up * 6, 4, 0, 0, 7); ctx.stroke();
    }
    // gulls
    ctx.strokeStyle = C.ink; ctx.lineWidth = 4; ctx.lineCap = "round";
    for (let i = 0; i < 3; i++) {
      const x = ((clock * (55 + i * 12) + i * 700) % 2100) - 250, y = 120 + i * 55 + Math.sin(clock * 0.7 + i) * 18, f = Math.sin(clock * 7 + i * 2) * 9;
      ctx.beginPath(); ctx.moveTo(x - 24, y - f); ctx.quadraticCurveTo(x - 10, y - 12, x, y); ctx.quadraticCurveTo(x + 10, y - 12, x + 24, y - f); ctx.stroke();
    }
  }

  function drawWind(ctx, t, clock) {
    const a = ss(17.4, 18.6, t) * (1 - ss(66, 67.5, t));
    if (a <= 0) return;
    for (let i = 0; i < 8; i++) {
      const p = (clock * 0.16 + i / 8) % 1, lane = 120 + i * 190;
      const y = lerp(720, HOR + 40, Math.pow(p, 0.8)), x = persX(lane, p * 0.9), s = 1.15 - 0.85 * p;
      ctx.save(); ctx.globalAlpha = a * Math.min(1, p * 5, (1 - p) * 4); ctx.translate(x, y); ctx.scale(s, s);
      ctx.beginPath(); ctx.moveTo(-9, 34); ctx.lineTo(-9, -6); ctx.lineTo(-22, -6); ctx.lineTo(0, -34); ctx.lineTo(22, -6); ctx.lineTo(9, -6); ctx.lineTo(9, 34); ctx.closePath();
      ctx.fillStyle = C.gold; ctx.fill(); ctx.lineWidth = 4; ctx.strokeStyle = C.navy; ctx.stroke(); ctx.restore();
    }
    // wind badge
    ctx.save(); ctx.globalAlpha = a; ctx.translate(100, 34); rr(ctx, 36, 36, 330, 104, 20); ctx.fillStyle = "rgba(255,255,255,0.94)"; ctx.fill();
    ctx.beginPath(); ctx.arc(92, 88, 34, 0, 7); ctx.fillStyle = C.mist; ctx.fill();
    ctx.beginPath(); ctx.moveTo(92, 62); ctx.lineTo(106, 92); ctx.lineTo(92, 84); ctx.lineTo(78, 92); ctx.closePath(); ctx.fillStyle = C.navy; ctx.fill();
    ctx.fillStyle = C.ink; ctx.font = "800 34px " + FONT; ctx.textAlign = "left"; ctx.fillText("W 15 mph", 142, 84);
    ctx.fillStyle = C.rip; ctx.font = "800 24px " + FONT; ctx.fillText("OFFSHORE WIND", 142, 118);
    ctx.restore();
  }

  function drawDrift(ctx, t) {
    const a = fadeIn(t, 21.6, 26.2, 0.5);
    if (a <= 0) return;
    const k = ss(21.8, 25.6, t);
    const pts = [[760, 640], [820, 520], [900, 420], [960, 360]];
    ctx.save(); ctx.globalAlpha = a; ctx.setLineDash([14, 12]); ctx.lineWidth = 5; ctx.strokeStyle = C.gold;
    ctx.beginPath(); ctx.moveTo(pts[0][0], pts[0][1]); ctx.bezierCurveTo(pts[1][0], pts[1][1], pts[2][0], pts[2][1], pts[3][0], pts[3][1]); ctx.stroke(); ctx.setLineDash([]);
    const b = (q => { const u = 1 - q; return [u*u*u*pts[0][0] + 3*u*u*q*pts[1][0] + 3*u*q*q*pts[2][0] + q*q*q*pts[3][0], u*u*u*pts[0][1] + 3*u*u*q*pts[1][1] + 3*u*q*q*pts[2][1] + q*q*q*pts[3][1]]; })(k);
    const s = 1 - 0.75 * k;
    ctx.translate(b[0], b[1]); ctx.scale(s, s);
    ctx.fillStyle = "#fff"; ctx.strokeStyle = C.navy; ctx.lineWidth = 4; ctx.beginPath(); ctx.ellipse(0, 0, 60, 13, -0.5, 0, 7); ctx.fill(); ctx.stroke();
    ctx.fillStyle = C.ink; ctx.beginPath(); ctx.arc(-4, -26, 9, 0, 7); ctx.fill(); ctx.fillRect(-9, -18, 10, 18);
    if (k > 0.55) { ctx.fillStyle = C.rip; ctx.beginPath(); ctx.arc(44, -50, 22, 0, 7); ctx.fill(); ctx.fillStyle = "#fff"; ctx.font = "900 32px " + FONT; ctx.textAlign = "center"; ctx.fillText("!", 44, -39); }
    ctx.restore();
  }

  // people: dad and daughter
  function person(ctx, x, feet, s, kind, o) {
    const dad = kind === "dad";
    const H2 = (dad ? 270 : 178) * s, leg = H2 * 0.42, body = H2 * 0.36, hr = (dad ? 26 : 22) * s;
    const hip = feet - leg, sh = hip - body, sw = Math.sin(o.walk || 0) * 0.45;
    ctx.lineCap = "round";
    // legs
    ctx.strokeStyle = dad ? "#E2A983" : "#E9B48D"; ctx.lineWidth = (dad ? 16 : 12) * s;
    ctx.beginPath(); ctx.moveTo(x - 7 * s, hip); ctx.lineTo(x - 7 * s + Math.sin(sw) * leg, feet); ctx.moveTo(x + 7 * s, hip); ctx.lineTo(x + 7 * s - Math.sin(sw) * leg, feet); ctx.stroke();
    // shorts
    ctx.fillStyle = C.ink; rr(ctx, x - 20 * s, hip - 8 * s, 40 * s, (dad ? 46 : 34) * s, 8 * s); ctx.fill();
    // arms
    ctx.strokeStyle = dad ? "#E2A983" : "#E9B48D"; ctx.lineWidth = (dad ? 13 : 10) * s;
    ctx.beginPath();
    if (o.point) { ctx.moveTo(x + 14 * s, sh + 10 * s); ctx.lineTo(x + 70 * s, sh - 46 * s); }
    else { ctx.moveTo(x + 16 * s, sh + 8 * s); ctx.lineTo(x + 22 * s - Math.sin(sw) * 20 * s, sh + body * 0.85); }
    ctx.moveTo(x - 16 * s, sh + 8 * s); ctx.lineTo(x - 22 * s + Math.sin(sw) * 20 * s, sh + body * 0.85); ctx.stroke();
    // body
    ctx.fillStyle = dad ? C.accent : "#E8553D"; rr(ctx, x - 22 * s, sh, 44 * s, body + 4 * s, 14 * s); ctx.fill();
    // head
    ctx.fillStyle = dad ? "#E2A983" : "#E9B48D"; ctx.beginPath(); ctx.arc(x, sh - hr - 4 * s, hr, 0, 7); ctx.fill();
    ctx.fillStyle = dad ? "#4A3324" : "#6B4226";
    ctx.beginPath(); ctx.arc(x, sh - hr - 8 * s, hr, Math.PI * 1.05, Math.PI * 1.95); ctx.fill();
    if (!dad) { ctx.beginPath(); ctx.ellipse(x - hr - 4 * s, sh - hr + 2 * s, 7 * s, 16 * s, 0.3, 0, 7); ctx.fill(); }
    // board under dad's arm
    if (o.board) {
      ctx.fillStyle = "#fff"; ctx.strokeStyle = C.navy; ctx.lineWidth = 4 * s;
      rr(ctx, x + 26 * s, feet - 250 * s, 30 * s, 236 * s, 15 * s); ctx.fill(); ctx.stroke();
      ctx.fillStyle = C.stream; ctx.fillRect(x + 38 * s, feet - 230 * s, 6 * s, 196 * s);
    }
  }
  function head(ctx, x, y, kind, clock, k) {
    const dad = kind === "dad", r = dad ? 20 : 16, b = Math.sin(clock * 2 + (dad ? 0 : 1.7)) * 3;
    ctx.save(); ctx.beginPath(); ctx.rect(0, 0, W, y + 4); ctx.clip();
    ctx.fillStyle = dad ? "#E2A983" : "#E9B48D"; ctx.beginPath(); ctx.arc(x, y - r * 0.6 + b, r, 0, 7); ctx.fill();
    ctx.fillStyle = dad ? "#4A3324" : "#6B4226"; ctx.beginPath(); ctx.arc(x, y - r * 0.8 + b, r, Math.PI * 1.05, Math.PI * 1.95); ctx.fill();
    ctx.restore();
    ctx.strokeStyle = "rgba(255,255,255,0.7)"; ctx.lineWidth = 2.5; ctx.beginPath(); ctx.ellipse(x, y + 4, r + 10 + Math.sin(clock * 2) * 3, 5, 0, 0, 7); ctx.stroke();
  }
  function people(ctx, t, clock) {
    const walkIn = ss(12, 15.3, t), toSea = ss(57, 61.6, t), swim = t >= 61.6;
    const dadX = lerp(-160, 590, walkIn), girlX = lerp(-60, 770, walkIn);
    const walking = (t > 12 && t < 15.3) || (t > 57 && t < 61.6);
    const ph = walking ? clock * 9 : 0;
    // board left on the shingle once they head for a swim
    if (t >= 57) { ctx.fillStyle = "#fff"; ctx.strokeStyle = C.navy; ctx.lineWidth = 4; rr(ctx, 470, 812, 300, 36, 18); ctx.fill(); ctx.stroke(); ctx.fillStyle = C.stream; ctx.fillRect(495, 826, 250, 7); }
    if (swim) { head(ctx, 650 + Math.sin(clock * 0.4) * 20, 622, "dad", clock); head(ctx, 760 + Math.sin(clock * 0.4 + 1) * 20, 626, "girl", clock); return { dad: [650, 560], girl: [760, 570] }; }
    const fy = lerp(800, 662, toSea), sc = lerp(1.3, 0.82, toSea);
    const dx = lerp(dadX, 650, toSea), gx = lerp(girlX, 760, toSea);
    const point = (t > 17.4 && t < 26) || (t > 31 && t < 35);
    person(ctx, dx, fy, sc, "dad", { walk: ph, board: t < 57 });
    person(ctx, gx, fy + 4, sc, "girl", { walk: ph + 1.4, point });
    return { dad: [dx, fy - 300 * sc], girl: [gx, fy - 205 * sc] };
  }

  function bubble(ctx, text, ax, ay, side, a, ts = 1) {
    ctx.save(); ctx.globalAlpha = a; ctx.font = "700 " + Math.round(34 * ts) + "px " + FONT;
    const lines = wrapText(ctx, text, Math.min(1000, 520 * ts)), lh = 42 * ts;
    const w = Math.max(...lines.map(l => ctx.measureText(l).width)) + 48 * ts, h = lines.length * lh + 30 * ts;
    let x = side === "left" ? ax - w + 60 : ax - 60; x = clamp(x, 120, W - w - 120);
    const y = clamp(ay - h - 30, ts > 1.3 ? 56 : 160, H);
    rr(ctx, x, y, w, h, 24); ctx.fillStyle = "#fff"; ctx.fill(); ctx.lineWidth = 4; ctx.strokeStyle = C.navy; ctx.stroke();
    ctx.beginPath(); ctx.moveTo(clamp(ax - 18, x + 20, x + w - 50), y + h - 2); ctx.lineTo(ax, Math.min(ay - 6, y + h + 34)); ctx.lineTo(clamp(ax + 16, x + 36, x + w - 20), y + h - 2); ctx.fillStyle = "#fff"; ctx.fill();
    ctx.beginPath(); ctx.moveTo(clamp(ax - 18, x + 20, x + w - 50), y + h); ctx.lineTo(ax, Math.min(ay - 6, y + h + 34)); ctx.lineTo(clamp(ax + 16, x + 36, x + w - 20), y + h); ctx.stroke();
    ctx.fillStyle = C.ink; ctx.textAlign = "left"; lines.forEach((l, i) => ctx.fillText(l, x + 24 * ts, y + (14 + 34) * ts + i * lh));
    ctx.restore();
  }

  function drawInset(ctx, t, clock) {
    const a = ss(44.4, 45.2, t) * (1 - ss(51.2, 52, t));
    if (a <= 0) return;
    const x = lerp(1640, 950, a), y = 170, w = 530, h = 320;
    ctx.save(); ctx.globalAlpha = Math.min(1, a * 1.4);
    rr(ctx, x, y, w, h, 22); ctx.fillStyle = "#fff"; ctx.fill();
    ctx.save(); rr(ctx, x + 10, y + 10, w - 20, h - 20, 16); ctx.clip();
    ctx.fillStyle = "#F4EBDD"; ctx.fillRect(x, y, w, h);
    ctx.fillStyle = "#D7B47C"; ctx.fillRect(x, y + 210, w, h);
    ctx.fillStyle = C.navy; ctx.fillRect(x + 140, y + 34, 250, 120); ctx.fillStyle = C.stream; ctx.font = "800 22px " + FONT; ctx.textAlign = "center";
    ctx.fillText("TIDES · WINDS", x + 265, y + 84); ctx.fillText("WAVES · RIPS", x + 265, y + 116);
    person(ctx, x + 70, y + 290, 0.42, "dad", {});
    for (let i = 0; i < 8; i++) { const k = Math.max(0, Math.sin(clock * 3 - i * 0.7)); person(ctx, x + 150 + i * 46, y + 292 - k * 22, 0.36, "girl", { point: k > 0.6 }); }
    ctx.restore();
    rr(ctx, x + 22, y + h - 52, 210, 40, 20); ctx.fillStyle = C.gold; ctx.fill();
    ctx.fillStyle = C.navy; ctx.font = "800 22px " + FONT; ctx.textAlign = "center"; ctx.fillText("Sea Sense Day", x + 127, y + h - 25);
    ctx.restore();
  }

  function drawCaption(ctx, t, ts = 1, lift = 0) {
    for (const [a, b, text] of CAPTIONS) {
      const k = fadeIn(t, a, b, 0.4); if (k <= 0) continue;
      ctx.save(); ctx.globalAlpha = k; ctx.font = "800 " + Math.round(40 * ts) + "px " + FONT;
      const lines = wrapText(ctx, text, 1240 + (ts > 1 ? 200 : 0)), lh = 50 * ts, w = Math.max(...lines.map(l => ctx.measureText(l).width)) + 64, h = lines.length * lh + 36 * ts;
      const by = H - h - 34 - lift;
      rr(ctx, (W - w) / 2, by, w, h, 22); ctx.fillStyle = "rgba(12,40,90,0.92)"; ctx.fill();
      ctx.fillStyle = "#fff"; ctx.textAlign = "center"; lines.forEach((l, i) => ctx.fillText(l, W / 2, by + (18 + 34) * ts + i * lh));
      ctx.restore();
    }
  }

  function drawEnd(ctx, t, logo) {
    const a = ss(67.6, 68.8, t); if (a <= 0) return;
    ctx.save(); ctx.globalAlpha = a; ctx.fillStyle = C.navy; ctx.fillRect(0, 0, W, H);
    if (logo && logo.complete && logo.naturalWidth) { ctx.save(); ctx.beginPath(); ctx.arc(W / 2, 300, 130, 0, 7); ctx.clip(); ctx.drawImage(logo, W / 2 - 130, 170, 260, 260); ctx.restore(); }
    ctx.textAlign = "center"; ctx.fillStyle = C.gold; ctx.font = "900 84px " + FONT; ctx.fillText("Sea Sense", W / 2, 530);
    ctx.fillStyle = "#fff"; ctx.font = "700 36px " + FONT; ctx.fillText("by Tide School", W / 2, 580);
    ctx.fillStyle = C.stream; ctx.font = "600 30px " + FONT; ctx.fillText("Free for schools · Funded by local sponsors", W / 2, 640);
    ctx.restore();
  }

  function draw(ctx, t, clock, opts = {}) {
    ctx.clearRect(0, 0, W, H);
    const beachA = ss(11.2, 12.3, t);
    if (beachA < 1) drawSpace(ctx, t, clock);
    if (beachA > 0) {
      ctx.save(); ctx.globalAlpha = beachA;
      const sun = ss(14, 66, t);
      drawBeach(ctx, t, clock, sun);
      drawWind(ctx, t, clock);
      drawDrift(ctx, t);
      const pos = people(ctx, t, clock);
      // dusk light over the whole scene
      ctx.fillStyle = "rgba(70,40,110," + (0.2 * sun) + ")"; ctx.fillRect(0, 0, W, H);
      ctx.restore();
      if (!opts.quiet) {
        const chip = fadeIn(t, 12.6, 19.6, 0.5);
        if (chip > 0 && t < 17.4) { ctx.save(); ctx.globalAlpha = chip; rr(ctx, 136, 70, 430, 64, 32); ctx.fillStyle = "rgba(255,255,255,0.94)"; ctx.fill(); ctx.fillStyle = C.ink; ctx.font = "800 28px " + FONT; ctx.textAlign = "center"; ctx.fillText("Deal beach · summer evening", 351, 112); ctx.restore(); }
        for (const [a, b, who, text] of LINES) { const k = fadeIn(t, a, b, 0.3); if (k > 0) bubble(ctx, text, pos[who][0], pos[who][1], who === "dad" ? "left" : "right", k, opts.ts); }
        drawInset(ctx, t, clock);
      }
    }
    if (!opts.quiet) { drawCaption(ctx, t, opts.ts, opts.lift); drawEnd(ctx, t, opts.logo); }
  }

  // ---------- sound: waves and gulls ----------
  function Sound() {
    let ac, master, waves, swell, nodes = [], muted = false;
    function init() {
      ac = new (window.AudioContext || window.webkitAudioContext)();
      master = ac.createGain(); master.gain.value = 0.9; master.connect(ac.destination);
      const len = ac.sampleRate * 4, buf = ac.createBuffer(1, len, ac.sampleRate), d = buf.getChannelData(0);
      let last = 0; for (let i = 0; i < len; i++) { const w = Math.random() * 2 - 1; last = (last + 0.02 * w) / 1.02; d[i] = last * 3.2; }
      const src = ac.createBufferSource(); src.buffer = buf; src.loop = true;
      const lp = ac.createBiquadFilter(); lp.type = "lowpass"; lp.frequency.value = 700;
      waves = ac.createGain(); waves.gain.value = 0;
      swell = ac.createGain(); swell.gain.value = 0.6;
      const lfo = ac.createOscillator(); lfo.frequency.value = 0.13; const lg = ac.createGain(); lg.gain.value = 0.4; lfo.connect(lg); lg.connect(swell.gain); lfo.start();
      src.connect(lp); lp.connect(swell); swell.connect(waves); waves.connect(master); src.start();
    }
    function gull(at) {
      for (let n = 0; n < 3; n++) {
        const t0 = at + n * 0.42, o = ac.createOscillator(), g = ac.createGain(), bp = ac.createBiquadFilter();
        o.type = "triangle"; bp.type = "bandpass"; bp.frequency.value = 1900; bp.Q.value = 2.5;
        o.frequency.setValueAtTime(1300, t0); o.frequency.linearRampToValueAtTime(2300, t0 + 0.08); o.frequency.exponentialRampToValueAtTime(900, t0 + 0.34);
        g.gain.setValueAtTime(0, t0); g.gain.linearRampToValueAtTime(0.16, t0 + 0.04); g.gain.exponentialRampToValueAtTime(0.001, t0 + 0.36);
        o.connect(bp); bp.connect(g); g.connect(master); o.start(t0); o.stop(t0 + 0.4); nodes.push(o);
      }
    }
    return {
      play(t) { if (!ac) init(); ac.resume(); this.clear(); const now = ac.currentTime; for (const g of GULLS) if (g > t) gull(now + g - t); },
      clear() { nodes.forEach(n => { try { n.stop(); } catch (e) {} }); nodes = []; },
      pause() { this.clear(); if (ac) ac.suspend(); },
      level(t) { if (!ac) return; const v = muted ? 0 : 0.38 * ss(11, 13, t) * (1 - ss(70, 75, t)); waves.gain.setTargetAtTime(v, ac.currentTime, 0.3); master.gain.setTargetAtTime(muted ? 0 : 0.9, ac.currentTime, 0.05); },
      mute(m) { muted = m; },
      get muted() { return muted; }
    };
  }

  // ---------- voices: the device's own British voices, via speech synthesis ----------
  function Voices() {
    const sy = window.speechSynthesis;
    let list = [], on = false;
    const load = () => { list = sy ? sy.getVoices() : []; };
    if (sy) { load(); sy.addEventListener?.("voiceschanged", load); }
    const pick = names => {
      const gb = list.filter(v => /en[-_]GB/i.test(v.lang));
      for (const n of names) { const v = gb.find(v => v.name.includes(n)) || list.find(v => v.name.includes(n)); if (v) return v; }
      return gb[0] || list.find(v => /^en/i.test(v.lang)) || null;
    };
    const GIRL = ["Martha", "Serena", "Stephanie", "Kate", "Libby", "Sonia", "Maisie", "Google UK English Female", "Hazel", "Female"];
    const DAD = ["Daniel", "Arthur", "Oliver", "Ryan", "Google UK English Male", "George", "Thomas", "Male"];
    return {
      get ok() { return !!sy; },
      set on(v) { on = v; if (!v) this.stop(); },
      get on() { return on; },
      unlock() { if (!sy) return; const u = new SpeechSynthesisUtterance(" "); u.volume = 0; sy.speak(u); load(); },
      say(text, who, done) {
        if (!sy || !on) return done && done();
        const u = new SpeechSynthesisUtterance(text.replace("…", ","));
        const girl = who === "girl";
        u.voice = pick(girl ? GIRL : DAD); u.lang = "en-GB";
        u.pitch = girl ? 1.55 : 0.85; u.rate = girl ? 1.08 : 0.98; u.volume = 1;
        u.onend = u.onerror = () => done && done();
        sy.speak(u);
      },
      stop() { if (sy) sy.cancel(); }
    };
  }

  // ---------- player: autoplays silently, sound and voices on request ----------
  function mount(root) {
    const cv = root.querySelector("canvas"), ctx = cv.getContext("2d");
    const end = root.querySelector(".f-end"), btnSound = root.querySelector(".f-sound"), btnPause = root.querySelector(".f-pause");
    const logo = new Image(); logo.src = "logo.png";
    const still = matchMedia("(prefers-reduced-motion: reduce)").matches;
    const snd = Sound(), vo = Voices();
    let playing = false, t = still ? 16.2 : 0, t0 = 0, p0 = t, visible = true, raf = 0, ts = 1, lift = 0, sound = false, userPaused = still;
    let spoken = -1, talking = -1;
    const clockStart = performance.now();

    function size() { const w = cv.clientWidth || 800; ts = clamp(1000 / w, 1, 2.0); lift = 95; const r = Math.min(window.devicePixelRatio || 1, 2); cv.width = Math.round(w * r); cv.height = Math.round(w * r * 9 / 16); ctx.setTransform(cv.width / W, 0, 0, cv.width / W, 0, 0); }
    new ResizeObserver(() => { size(); frame(); }).observe(cv);

    function setT(v) { t = v; p0 = v; t0 = performance.now(); }
    function frame() {
      const now = performance.now(), clock = (now - clockStart) / 1000;
      if (playing) {
        let nt = p0 + (now - t0) / 1000;
        // hold the picture while a voice is still speaking its line
        if (talking >= 0) { const hold = LINES[talking][1] - 0.35; if (nt > hold) { nt = hold; p0 = hold; t0 = now; } }
        t = Math.min(LEN, nt);
        if (sound) LINES.forEach(([a, b, who, text], i) => { if (i > spoken && t >= a && t < b) { spoken = i; talking = i; const fin = () => { if (talking === i) talking = -1; }; vo.say(text, who, fin); setTimeout(fin, (b - a + 3.5) * 1000); } });
        if (t >= LEN) {
          if (sound) { playing = false; snd.pause(); setBtn(); }
          else { setT(0); spoken = -1; }   // silent version loops
        }
      }
      draw(ctx, t, still && !playing ? 5 : clock, { logo, ts, lift });
      snd.level(t);
      end.hidden = t < 69;
    }
    function loop() { raf = 0; if (!visible) return; frame(); if (playing) raf = requestAnimationFrame(loop); }
    const kick = () => { if (!raf) raf = requestAnimationFrame(loop); };
    function setBtn() {
      btnPause.setAttribute("aria-label", playing ? "Pause film" : "Play film"); btnPause.dataset.state = playing ? "playing" : "paused";
      btnSound.setAttribute("aria-pressed", sound); btnSound.querySelector("span").textContent = sound ? "Sound off" : "Sound on";
    }
    function play() { if (t >= LEN) { setT(0); spoken = -1; } else setT(t); playing = true; if (sound) snd.play(t); setBtn(); kick(); }
    function pause() { playing = false; snd.pause(); vo.stop(); talking = -1; setBtn(); frame(); }

    btnPause.addEventListener("click", () => { userPaused = playing; playing ? pause() : play(); });
    btnSound.addEventListener("click", () => {
      sound = !sound;
      if (sound) {
        vo.unlock(); vo.on = true;
        // start the story from the beginning with sound, so the voices make sense
        if (t > 12.5 && t < 69) { setT(12.4); }
        spoken = LINES.findIndex(l => l[0] >= t) - 1; if (spoken < -1) spoken = LINES.length;
        if (t >= LEN) { setT(0); spoken = -1; }
        talking = -1; userPaused = false; play();
      } else { vo.on = false; talking = -1; snd.pause(); setBtn(); }
    });
    root.querySelector(".f-again").addEventListener("click", () => { setT(0); spoken = -1; talking = -1; userPaused = false; play(); });

    new IntersectionObserver(es => {
      visible = es[0].isIntersecting;
      if (!visible && playing) { pause(); }
      else if (visible && !playing && !userPaused && t < LEN) play();
      if (visible) kick();
    }, { threshold: 0.35 }).observe(root);
    document.addEventListener("visibilitychange", () => { if (document.hidden && playing) pause(); else if (!document.hidden && visible && !userPaused && t < LEN) play(); });
    root.pauseFilm = () => { if (playing) pause(); };
    root.resumeFilm = () => { if (!playing && !userPaused && visible && t < LEN) play(); };
    size(); setBtn(); frame(); kick();
  }

  window.TideFilm = { mount, draw, W, H, LEN };
  document.querySelectorAll("[data-film]").forEach(mount);
})();
