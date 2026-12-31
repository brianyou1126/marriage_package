/* 2027 신년 프레임 5종 — 모두 코드로 그려요 (외부 그림 없음)
   각 프레임: layout('strip' 세로 네컷 1080x3240 | 'grid' 2x2 1200x1600)
   bg(ctx, L)  : 사진 아래에 깔리는 배경
   fg(ctx, L, info) : 사진 위에 올라가는 장식·글씨 (info.date, info.church)
*/
(function () {
  const CHURCH = '혜린교회';

  /* ---------- 레이아웃 ---------- */
  const LAYOUTS = {
    strip: (() => {
      const W = 1080, H = 3240, x = 60, w = 960, h = 640, gap = 28, y0 = 180;
      return { W, H, aspect: w / h, slots: [0, 1, 2, 3].map(i => ({ x, y: y0 + i * (h + gap), w, h })) };
    })(),
    grid: (() => {
      const W = 1200, H = 1600, x0 = 60, w = 528, h = 396, gap = 24, y0 = 330;
      return { W, H, aspect: w / h, slots: [0, 1, 2, 3].map(i => ({ x: x0 + (i % 2) * (w + gap), y: y0 + Math.floor(i / 2) * (h + gap), w, h })) };
    })()
  };

  /* ---------- 그리기 도구 ---------- */
  const TAU = Math.PI * 2;
  function rng(seed) { return () => { seed |= 0; seed = seed + 0x6D2B79F5 | 0; let t = Math.imul(seed ^ seed >>> 15, 1 | seed); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
  function rr(c, x, y, w, h, r) { c.beginPath(); c.roundRect ? c.roundRect(x, y, w, h, r) : (c.moveTo(x + r, y), c.arcTo(x + w, y, x + w, y + h, r), c.arcTo(x + w, y + h, x, y + h, r), c.arcTo(x, y + h, x, y, r), c.arcTo(x, y, x + w, y, r), c.closePath()); }
  function inSlots(L, x, y, pad = 0) { return L.slots.some(s => x > s.x - pad && x < s.x + s.w + pad && y > s.y - pad && y < s.y + s.h + pad); }
  function text(c, s, x, y, font, color, opts = {}) {
    c.save(); c.font = font; c.fillStyle = color; c.textAlign = opts.align || 'center'; c.textBaseline = opts.base || 'alphabetic';
    if (opts.ls && 'letterSpacing' in c) c.letterSpacing = opts.ls + 'px';
    if (opts.shadow) { c.shadowColor = opts.shadow; c.shadowBlur = opts.blur || 12; }
    if (opts.stroke) { c.lineWidth = opts.lw || 8; c.strokeStyle = opts.stroke; c.lineJoin = 'round'; c.strokeText(s, x, y); }
    c.fillText(s, x, y); c.restore();
  }
  function star(c, x, y, r1, r2, n, color) { c.beginPath(); for (let i = 0; i < n * 2; i++) { const r = i % 2 ? r2 : r1, a = -Math.PI / 2 + i * Math.PI / n; c.lineTo(x + Math.cos(a) * r, y + Math.sin(a) * r); } c.closePath(); c.fillStyle = color; c.fill(); }
  function sparkle(c, x, y, r, color) { c.beginPath(); c.moveTo(x, y - r); c.quadraticCurveTo(x, y, x + r, y); c.quadraticCurveTo(x, y, x, y + r); c.quadraticCurveTo(x, y, x - r, y); c.quadraticCurveTo(x, y, x, y - r); c.fillStyle = color; c.fill(); }
  function snowflake(c, x, y, r, color, lw = 3) {
    c.save(); c.translate(x, y); c.strokeStyle = color; c.lineWidth = lw; c.lineCap = 'round';
    for (let i = 0; i < 6; i++) { c.rotate(TAU / 6); c.beginPath(); c.moveTo(0, 0); c.lineTo(0, -r); c.moveTo(0, -r * .55); c.lineTo(-r * .22, -r * .75); c.moveTo(0, -r * .55); c.lineTo(r * .22, -r * .75); c.stroke(); }
    c.restore();
  }
  function firework(c, x, y, r, color, rays = 18, seed = 1) {
    const R = rng(seed); c.save(); c.lineCap = 'round';
    for (let i = 0; i < rays; i++) {
      const a = i / rays * TAU + R() * .08, r0 = r * (.25 + R() * .1), r1 = r * (.8 + R() * .25);
      c.strokeStyle = color; c.globalAlpha = .85; c.lineWidth = Math.max(2, r * .025);
      c.beginPath(); c.moveTo(x + Math.cos(a) * r0, y + Math.sin(a) * r0); c.lineTo(x + Math.cos(a) * r1, y + Math.sin(a) * r1); c.stroke();
      c.globalAlpha = 1; c.beginPath(); c.arc(x + Math.cos(a) * (r1 + r * .07), y + Math.sin(a) * (r1 + r * .07), Math.max(2.5, r * .03), 0, TAU); c.fillStyle = color; c.fill();
    }
    c.restore();
  }
  function cloudMotif(c, x, y, s, color, lw) {
    // 전통 구름무늬 느낌의 소용돌이 구름
    c.save(); c.translate(x, y); c.scale(s, s); c.strokeStyle = color; c.lineWidth = lw / s; c.lineCap = 'round';
    c.beginPath(); c.arc(0, 0, 22, Math.PI * .9, Math.PI * 2.2); c.stroke();
    c.beginPath(); c.arc(34, -10, 28, Math.PI * .95, Math.PI * 2.05); c.stroke();
    c.beginPath(); c.arc(70, 2, 20, Math.PI * 1.1, Math.PI * 2.3); c.stroke();
    c.beginPath(); c.moveTo(-22, 6); c.quadraticCurveTo(30, 30, 88, 12); c.stroke();
    c.beginPath(); c.arc(0, 0, 9, 0, Math.PI * 1.4); c.stroke();
    c.restore();
  }
  // 귀여운 양 (몸 전체). x,y = 몸 중심, s = 크기
  function sheep(c, x, y, s, o = {}) {
    const wool = o.wool || '#fff', face = o.face || '#4a3a36', scarf = o.scarf || '#D2373E', line = o.line || 'rgba(0,0,0,.08)';
    c.save(); c.translate(x, y); c.scale(s, s);
    // 다리
    c.fillStyle = face; [[-38, 0], [-14, 6], [16, 6], [40, 0]].forEach(([lx, ly]) => { rr(c, lx - 7, 30 + ly, 14, 40, 7); c.fill(); });
    // 몸통 털
    c.fillStyle = wool; c.strokeStyle = line; c.lineWidth = 3;
    const puffs = [[-50, -8, 30], [-22, -30, 32], [12, -32, 32], [44, -14, 30], [52, 16, 26], [22, 34, 28], [-14, 36, 28], [-46, 22, 26], [0, 0, 44]];
    puffs.forEach(([px, py, pr]) => { c.beginPath(); c.arc(px, py, pr, 0, TAU); c.fill(); c.stroke(); });
    puffs.forEach(([px, py, pr]) => { c.beginPath(); c.arc(px, py, pr - 1.5, 0, TAU); c.fill(); });
    // 꼬리
    c.beginPath(); c.arc(74, -6, 12, 0, TAU); c.fill();
    // 머리
    c.save(); c.translate(-64, -30);
    c.fillStyle = face; c.beginPath(); c.ellipse(-34, -2, 18, 9, -.5, 0, TAU); c.fill(); // 귀
    c.beginPath(); c.ellipse(30, -4, 18, 9, .5, 0, TAU); c.fill();
    c.beginPath(); c.ellipse(-2, 8, 27, 33, 0, 0, TAU); c.fill(); // 얼굴
    c.fillStyle = wool; [[-14, -24, 13], [0, -30, 14], [14, -24, 13]].forEach(([px, py, pr]) => { c.beginPath(); c.arc(px, py, pr, 0, TAU); c.fill(); }); // 앞머리 털
    c.fillStyle = '#fff'; c.beginPath(); c.arc(-11, 6, 6, 0, TAU); c.arc(9, 6, 6, 0, TAU); c.fill(); // 눈
    c.fillStyle = '#1d1514'; c.beginPath(); c.arc(-10, 7, 3.4, 0, TAU); c.arc(10, 7, 3.4, 0, TAU); c.fill();
    c.fillStyle = 'rgba(255,140,150,.75)'; c.beginPath(); c.ellipse(-18, 22, 6, 4, 0, 0, TAU); c.ellipse(16, 22, 6, 4, 0, 0, TAU); c.fill(); // 볼터치
    c.strokeStyle = '#f3e3dc'; c.lineWidth = 2.5; c.beginPath(); c.arc(-1, 26, 5, .2 * Math.PI, .8 * Math.PI); c.stroke(); // 입
    c.restore();
    // 목도리 (붉은 양)
    if (scarf) {
      c.fillStyle = scarf; c.beginPath(); c.ellipse(-48, 2, 26, 11, -.35, 0, TAU); c.fill();
      c.beginPath(); c.moveTo(-36, 6); c.lineTo(-20, 38); c.lineTo(-30, 42); c.lineTo(-44, 10); c.closePath(); c.fill();
      c.fillStyle = 'rgba(255,255,255,.35)'; c.fillRect(-28, 30, 9, 3); c.fillRect(-32, 22, 9, 3);
    }
    c.restore();
  }
  // 양 얼굴만 (스티커)
  function sheepFace(c, x, y, s, o = {}) {
    const wool = o.wool || '#fff', face = o.face || '#4a3a36';
    c.save(); c.translate(x, y); c.scale(s, s);
    c.fillStyle = wool; c.strokeStyle = 'rgba(0,0,0,.08)'; c.lineWidth = 3;
    [[-30, -30, 20], [0, -40, 22], [30, -30, 20], [-38, -6, 18], [38, -6, 18]].forEach(([px, py, pr]) => { c.beginPath(); c.arc(px, py, pr, 0, TAU); c.fill(); c.stroke(); });
    [[-30, -30, 18.5], [0, -40, 20.5], [30, -30, 18.5], [-38, -6, 16.5], [38, -6, 16.5]].forEach(([px, py, pr]) => { c.beginPath(); c.arc(px, py, pr, 0, TAU); c.fill(); });
    c.fillStyle = face; c.beginPath(); c.ellipse(-46, 4, 18, 9, -.45, 0, TAU); c.ellipse(46, 4, 18, 9, .45, 0, TAU); c.fill();
    c.beginPath(); c.ellipse(0, 6, 30, 34, 0, 0, TAU); c.fill();
    c.fillStyle = wool; [[-14, -22, 13], [0, -27, 14], [14, -22, 13]].forEach(([px, py, pr]) => { c.beginPath(); c.arc(px, py, pr, 0, TAU); c.fill(); });
    c.fillStyle = '#fff'; c.beginPath(); c.arc(-12, 4, 6.5, 0, TAU); c.arc(12, 4, 6.5, 0, TAU); c.fill();
    c.fillStyle = '#1d1514'; c.beginPath(); c.arc(-11, 5, 3.6, 0, TAU); c.arc(11, 5, 3.6, 0, TAU); c.fill();
    c.fillStyle = 'rgba(255,140,150,.8)'; c.beginPath(); c.ellipse(-20, 20, 6, 4, 0, 0, TAU); c.ellipse(20, 20, 6, 4, 0, 0, TAU); c.fill();
    c.strokeStyle = '#f3e3dc'; c.lineWidth = 2.5; c.beginPath(); c.arc(0, 24, 5, .2 * Math.PI, .8 * Math.PI); c.stroke();
    c.restore();
  }
  // 복주머니
  function pouch(c, x, y, s, body, trim) {
    c.save(); c.translate(x, y); c.scale(s, s);
    c.fillStyle = body; c.beginPath(); c.moveTo(-22, -30); c.quadraticCurveTo(-58, 8, -44, 38); c.quadraticCurveTo(0, 62, 44, 38); c.quadraticCurveTo(58, 8, 22, -30); c.closePath(); c.fill();
    c.beginPath(); c.moveTo(-22, -30); c.quadraticCurveTo(-34, -48, -18, -52); c.lineTo(18, -52); c.quadraticCurveTo(34, -48, 22, -30); c.closePath(); c.fill();
    c.strokeStyle = trim; c.lineWidth = 5; c.beginPath(); c.moveTo(-24, -30); c.quadraticCurveTo(0, -22, 24, -30); c.stroke();
    c.beginPath(); c.arc(-8, -28, 6, 0, TAU); c.arc(8, -28, 6, 0, TAU); c.stroke();
    c.fillStyle = trim; c.font = '700 30px "Noto Serif KR", serif'; c.textAlign = 'center'; c.fillText('福', 0, 22);
    c.restore();
  }
  function olive(c, x, y, len, ang, color, flip = 1) {
    c.save(); c.translate(x, y); c.rotate(ang); c.strokeStyle = color; c.fillStyle = color; c.lineWidth = 3;
    c.beginPath(); c.moveTo(0, 0); c.quadraticCurveTo(len * .5, -len * .08 * flip, len, 0); c.stroke();
    for (let i = 1; i <= 6; i++) {
      const t = i / 7, px = len * t, py = -len * .06 * flip * Math.sin(t * Math.PI);
      [-1, 1].forEach(sd => { c.save(); c.translate(px, py); c.rotate(sd * (.7 - t * .2)); c.beginPath(); c.ellipse(len * .055, 0, len * .06, len * .022, 0, 0, TAU); c.globalAlpha = .9; c.fill(); c.restore(); });
    }
    c.restore();
  }
  function confetti(c, L, n, colors, seed, avoidPad = 6, avoid = []) {
    const R = rng(seed);
    for (let i = 0; i < n; i++) {
      const x = R() * L.W, y = R() * L.H; if (inSlots(L, x, y, avoidPad) || avoid.some(a => x > a[0] && x < a[0] + a[2] && y > a[1] && y < a[1] + a[3])) continue;
      const col = colors[Math.floor(R() * colors.length)], k = R(), sz = 6 + R() * 12;
      c.save(); c.translate(x, y); c.rotate(R() * TAU); c.globalAlpha = .55 + R() * .45;
      if (k < .4) { c.beginPath(); c.arc(0, 0, sz * .5, 0, TAU); c.fillStyle = col; c.fill(); }
      else if (k < .75) { rr(c, -sz, -sz * .3, sz * 2, sz * .6, sz * .3); c.fillStyle = col; c.fill(); }
      else sparkle(c, 0, 0, sz * 1.1, col);
      c.restore();
    }
  }
  function slotCards(c, L, pad, r, color, shadow) {
    L.slots.forEach(s => { c.save(); if (shadow) { c.shadowColor = shadow; c.shadowBlur = 18; c.shadowOffsetY = 6; } rr(c, s.x - pad, s.y - pad, s.w + pad * 2, s.h + pad * 2, r + pad); c.fillStyle = color; c.fill(); c.restore(); });
  }

  /* ---------- 프레임 5종 ---------- */
  const FRAMES = [
    {
      id: 'hello', name: 'Hello 2027', desc: '크림 · 레드 · 꽃가루', layout: 'strip', radius: 16,
      bg(c, L) {
        c.fillStyle = '#FBF5EC'; c.fillRect(0, 0, L.W, L.H);
        const fy = L.slots[3].y + L.slots[3].h;
        confetti(c, L, 260, ['#E0474C', '#F2B33D', '#F08CA0', '#7FB3A6'], 7, 30, [[90, 20, 900, 140], [430, fy + 70, 560, 300], [100, fy + 90, 300, 230]]);
        slotCards(c, L, 10, 16, '#fff', 'rgba(120,80,40,.18)');
      },
      fg(c, L, info) {
        text(c, 'HELLO 2027', L.W / 2, 128, 'italic 900 104px "Playfair Display", Georgia, serif', '#D2373E', { ls: 4 });
        sparkle(c, 120, 80, 22, '#F2B33D'); sparkle(c, 962, 70, 16, '#F2B33D'); sparkle(c, 1000, 120, 10, '#F08CA0');
        const fy = L.slots[3].y + L.slots[3].h;
        sheep(c, 250, fy + 210, 1.45);
        text(c, '새해 복', 700, fy + 160, '82px "Jua", "Noto Sans KR", sans-serif', '#D2373E');
        text(c, '많이 받으세요', 700, fy + 258, '82px "Jua", "Noto Sans KR", sans-serif', '#D2373E');
        text(c, `${info.church} · ${info.date}`, 700, fy + 340, '700 34px "Gowun Batang", serif', '#9a8573', { ls: 2 });
        sparkle(c, 455, fy + 70, 18, '#F2B33D'); sparkle(c, 1000, fy + 300, 14, '#F08CA0');
      }
    },
    {
      id: 'red', name: '근하신년', desc: '붉은 양의 해 · 금박', layout: 'strip', radius: 6,
      bg(c, L) {
        const g = c.createLinearGradient(0, 0, 0, L.H); g.addColorStop(0, '#C4262F'); g.addColorStop(1, '#951A22'); c.fillStyle = g; c.fillRect(0, 0, L.W, L.H);
        const R = rng(3);
        for (let i = 0; i < 46; i++) { const x = R() * L.W, y = R() * L.H; if (inSlots(L, x, y, 70)) continue; cloudMotif(c, x - 40, y, .9 + R() * .6, 'rgba(255,210,150,.13)', 4); }
        c.strokeStyle = '#E2B75E'; c.lineWidth = 6; c.strokeRect(22, 22, L.W - 44, L.H - 44); c.lineWidth = 2; c.strokeRect(36, 36, L.W - 72, L.H - 72);
        slotCards(c, L, 6, 6, '#E2B75E');
      },
      fg(c, L, info) {
        text(c, '근 하 신 년', L.W / 2, 132, '900 92px "Noto Serif KR", "Gowun Batang", serif', '#F1CD7A', { shadow: 'rgba(0,0,0,.25)', blur: 10 });
        [[86, 98], [994, 98]].forEach(([x, y]) => star(c, x, y, 16, 7, 4, '#F1CD7A'));
        const fy = L.slots[3].y + L.slots[3].h, cx = L.W / 2, cy = fy + 150;
        c.save(); c.beginPath(); c.arc(cx, cy, 118, 0, TAU); c.fillStyle = '#F1CD7A'; c.fill(); c.lineWidth = 5; c.strokeStyle = '#fff3d6'; c.stroke();
        c.beginPath(); c.arc(cx, cy, 104, 0, TAU); c.fillStyle = '#B0222B'; c.fill(); c.restore();
        sheep(c, cx + 18, cy + 8, .95, { scarf: '#F1CD7A' });
        pouch(c, 180, cy + 10, 1.2, '#F1CD7A', '#B0222B'); pouch(c, 900, cy + 10, 1.2, '#F1CD7A', '#B0222B');
        text(c, '2027 정미년 · 붉은 양의 해', cx, fy + 318, '700 40px "Gowun Batang", serif', '#F1CD7A', { ls: 2 });
        text(c, `${info.church}  ${info.date}`, cx, fy + 364, '400 28px "Gowun Batang", serif', '#FBE7C7', { ls: 4 });
      }
    },
    {
      id: 'night', name: '새해 첫 밤', desc: '밤하늘 · 불꽃놀이', layout: 'strip', radius: 12,
      bg(c, L) {
        const g = c.createLinearGradient(0, 0, 0, L.H); g.addColorStop(0, '#0B1433'); g.addColorStop(.55, '#1E2D5C'); g.addColorStop(1, '#2E2350'); c.fillStyle = g; c.fillRect(0, 0, L.W, L.H);
        const R = rng(11);
        for (let i = 0; i < 420; i++) { const x = R() * L.W, y = R() * L.H; c.globalAlpha = .25 + R() * .7; c.beginPath(); c.arc(x, y, .8 + R() * 2.2, 0, TAU); c.fillStyle = '#fff'; c.fill(); }
        c.globalAlpha = 1;
        for (let i = 0; i < 26; i++) { const x = R() * L.W, y = R() * L.H; if (inSlots(L, x, y, 20)) continue; sparkle(c, x, y, 8 + R() * 14, R() < .5 ? '#F3D27A' : '#fff'); }
        slotCards(c, L, 8, 12, '#fff');
      },
      fg(c, L, info) {
        firework(c, 110, 60, 110, '#F3D27A', 20, 2); firework(c, 980, 70, 90, '#F59AB5', 16, 5);
        text(c, 'HAPPY NEW YEAR', L.W / 2, 116, '700 66px "Playfair Display", Georgia, serif', '#F3D27A', { ls: 6, shadow: 'rgba(243,210,122,.5)', blur: 18 });
        const fy = L.slots[3].y + L.slots[3].h;
        firework(c, 860, fy + 170, 130, '#F3D27A', 22, 9); firework(c, 960, fy + 90, 60, '#9DD6F5', 14, 4);
        // 초승달
        c.save(); c.beginPath(); c.arc(170, fy + 150, 66, 0, TAU); c.fillStyle = '#F7E3A3'; c.shadowColor = 'rgba(247,227,163,.6)'; c.shadowBlur = 30; c.fill(); c.restore();
        c.save(); c.beginPath(); c.arc(198, fy + 132, 60, 0, TAU); c.fillStyle = '#1f2b57'; c.fill(); c.restore();
        text(c, '2027', 470, fy + 205, '900 150px "Playfair Display", Georgia, serif', '#F3D27A', { shadow: 'rgba(243,210,122,.45)', blur: 24 });
        text(c, '새해에도 함께해요', L.W / 2, fy + 310, '700 52px "Gowun Batang", serif', '#FFF4D6');
        text(c, `${info.church} · ${info.date}`, L.W / 2, fy + 368, '400 30px "Gowun Batang", serif', '#C9C2E8', { ls: 3 });
      }
    },
    {
      id: 'snow', name: '포근한 겨울', desc: '핑크 · 눈송이 · 양 친구들', layout: 'grid', radius: 28,
      bg(c, L) {
        const g = c.createLinearGradient(0, 0, 0, L.H); g.addColorStop(0, '#FCE9E7'); g.addColorStop(1, '#F6D9DC'); c.fillStyle = g; c.fillRect(0, 0, L.W, L.H);
        const R = rng(21);
        const fy = L.slots[3].y + L.slots[3].h;
        for (let i = 0; i < 70; i++) { const x = R() * L.W, y = R() * L.H; if (inSlots(L, x, y, 30) || (x > 440 && y > fy + 90 && y < fy + 300) || (y < 290 && x > 220 && x < 980)) continue; snowflake(c, x, y, 10 + R() * 18, 'rgba(255,255,255,.95)', 3 + R() * 2); }
        for (let i = 0; i < 160; i++) { const x = R() * L.W, y = R() * L.H; c.beginPath(); c.arc(x, y, 2 + R() * 4, 0, TAU); c.fillStyle = 'rgba(255,255,255,.8)'; c.fill(); }
        slotCards(c, L, 14, 28, '#fff', 'rgba(210,90,110,.18)');
      },
      fg(c, L, info) {
        text(c, '2027', L.W / 2, 160, '130px "Jua", "Noto Sans KR", sans-serif', '#E25B6E', { stroke: '#fff', lw: 14 });
        text(c, 'Happy New Year', L.W / 2, 262, '700 72px "Gaegu", "Jua", sans-serif', '#8C5E66');
        // 사진 모서리에서 빼꼼 나온 양들
        const s = L.slots;
        sheepFace(c, s[0].x + 36, s[0].y - 10, 1.05); sheepFace(c, s[1].x + s[1].w - 36, s[1].y - 10, 1.05);
        sheepFace(c, s[2].x - 4, s[2].y + s[2].h - 30, .85);
        // 리본
        c.save(); c.translate(L.W / 2, s[0].y + s[0].h + 12); c.fillStyle = '#E25B6E';
        c.beginPath(); c.moveTo(0, 0); c.quadraticCurveTo(-60, -44, -70, 0); c.quadraticCurveTo(-60, 44, 0, 0); c.fill();
        c.beginPath(); c.moveTo(0, 0); c.quadraticCurveTo(60, -44, 70, 0); c.quadraticCurveTo(60, 44, 0, 0); c.fill();
        c.beginPath(); c.arc(0, 0, 14, 0, TAU); c.fillStyle = '#C9465A'; c.fill(); c.restore();
        const fy = s[3].y + s[3].h;
        sheep(c, 250, fy + 220, 1.25, { scarf: '#E25B6E' });
        text(c, '올해도 잘 부탁해!', 760, fy + 190, '74px "Jua", "Noto Sans KR", sans-serif', '#D9485C');
        text(c, `${info.church} · ${info.date}`, 760, fy + 268, '700 42px "Gaegu", "Gowun Batang", sans-serif', '#9B7176');
        snowflake(c, 1110, fy + 90, 22, '#fff', 4); snowflake(c, 470, fy + 80, 16, '#fff', 3);
      }
    },
    {
      id: 'bless', name: '새 일을 행하리니', desc: '베이지 · 올리브 · 말씀', layout: 'grid', radius: 6,
      bg(c, L) {
        c.fillStyle = '#F3ECDF'; c.fillRect(0, 0, L.W, L.H);
        const R = rng(31);
        for (let i = 0; i < 900; i++) { c.fillStyle = `rgba(120,100,70,${.03 + R() * .05})`; c.fillRect(R() * L.W, R() * L.H, 2, 2); }
        L.slots.forEach(s => { c.fillStyle = '#fffaf1'; c.fillRect(s.x - 8, s.y - 8, s.w + 16, s.h + 16); });
      },
      fg(c, L, info) {
        const ol = '#4F5D33', mute = '#9C8B6E';
        text(c, 'HYERIN CHURCH', L.W / 2, 100, '700 30px "Playfair Display", Georgia, serif', mute, { ls: 10 });
        text(c, 'Blessed 2027', L.W / 2, 222, 'italic 700 110px "Playfair Display", Georgia, serif', ol);
        c.strokeStyle = mute; c.lineWidth = 2; c.beginPath(); c.moveTo(330, 276); c.lineTo(570, 276); c.moveTo(630, 276); c.lineTo(870, 276); c.stroke();
        c.fillStyle = ol; c.fillRect(L.W / 2 - 2.5, 256, 5, 40); c.fillRect(L.W / 2 - 13, 266, 26, 5);
        L.slots.forEach(s => { c.strokeStyle = ol; c.lineWidth = 3; c.strokeRect(s.x - 8, s.y - 8, s.w + 16, s.h + 16); });
        olive(c, 30, 60, 230, .5, '#7D8A55'); olive(c, L.W - 30, 60, 230, Math.PI - .5, '#7D8A55', -1);
        const fy = L.slots[3].y + L.slots[3].h;
        text(c, '보라 내가 새 일을 행하리니', L.W / 2, fy + 150, '700 60px "Gowun Batang", serif', ol);
        text(c, '이사야 43:19', L.W / 2, fy + 214, '400 32px "Gowun Batang", serif', mute, { ls: 4 });
        olive(c, 150, fy + 360, 200, -.25, '#7D8A55'); olive(c, L.W - 150, fy + 360, 200, Math.PI + .25, '#7D8A55', -1);
        text(c, `${info.church} · ${info.date}`, L.W / 2, fy + 352, '400 30px "Gowun Batang", serif', mute, { ls: 4 });
      }
    }
  ];

  /* ---------- 합성 ---------- */
  function drawCover(c, src, sw, sh, s, mirror) {
    const ar = s.w / s.h; let cw = sw, ch = sw / ar; if (ch > sh) { ch = sh; cw = sh * ar; }
    const cx = (sw - cw) / 2, cy = (sh - ch) / 2;
    c.save(); if (mirror) { c.translate(s.x + s.w, s.y); c.scale(-1, 1); c.drawImage(src, cx, cy, cw, ch, 0, 0, s.w, s.h); }
    else c.drawImage(src, cx, cy, cw, ch, s.x, s.y, s.w, s.h);
    c.restore();
  }
  function clipSlot(c, s, r) { rr(c, s.x, s.y, s.w, s.h, r); c.clip(); }
  // 한 장의 사진(또는 미리보기) 그리기. media[i] = {src, w, h, mirror} 또는 null(빈칸)
  function render(canvas, frame, media, info, scale = 1) {
    const L = LAYOUTS[frame.layout]; canvas.width = Math.round(L.W * scale); canvas.height = Math.round(L.H * scale);
    const c = canvas.getContext('2d'); c.setTransform(scale, 0, 0, scale, 0, 0);
    frame.bg(c, L);
    L.slots.forEach((s, i) => {
      c.save(); clipSlot(c, s, frame.radius);
      const m = media && media[i];
      if (m) drawCover(c, m.src, m.w, m.h, s, m.mirror);
      else { const g = c.createLinearGradient(s.x, s.y, s.x, s.y + s.h); g.addColorStop(0, '#e9e4dc'); g.addColorStop(1, '#d6cfc3'); c.fillStyle = g; c.fillRect(s.x, s.y, s.w, s.h);
        c.fillStyle = 'rgba(255,255,255,.7)'; c.beginPath(); c.arc(s.x + s.w / 2, s.y + s.h * .42, s.h * .13, 0, TAU); c.fill(); c.beginPath(); c.ellipse(s.x + s.w / 2, s.y + s.h * .86, s.h * .26, s.h * .24, 0, Math.PI, TAU); c.fill(); }
      c.restore();
    });
    frame.fg(c, L, info);
    return canvas;
  }
  // 영상용: 배경/장식을 미리 그려 두고, 매 프레임 영상만 바꿔 끼움
  function layers(frame, info, scale) {
    const L = LAYOUTS[frame.layout], mk = () => { const k = document.createElement('canvas'); k.width = Math.round(L.W * scale); k.height = Math.round(L.H * scale); const c = k.getContext('2d'); c.setTransform(scale, 0, 0, scale, 0, 0); return [k, c]; };
    const [bg, bc] = mk(); frame.bg(bc, L);
    const [fg, fc] = mk(); frame.fg(fc, L, info);
    return { bg, fg, L, scale,
      draw(c, media) {
        c.setTransform(1, 0, 0, 1, 0, 0); c.drawImage(bg, 0, 0); c.setTransform(scale, 0, 0, scale, 0, 0);
        L.slots.forEach((s, i) => { const m = media[i]; if (!m) return; c.save(); clipSlot(c, s, frame.radius); drawCover(c, m.src, m.w, m.h, s, m.mirror); c.restore(); });
        c.setTransform(1, 0, 0, 1, 0, 0); c.drawImage(fg, 0, 0);
      } };
  }

  window.NECUT = { FRAMES, LAYOUTS, CHURCH, render, layers };
})();
