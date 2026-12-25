// Genuary Day 26: "Recursive grids"
// A 4 x 3 grid whose cells split into 2 x 2 or 3 x 3 grids, and those again,
// up to four levels deep, driven by a slowly drifting noise field. Every cell
// that is not divided is crammed with a sticker in the manner of a busy pop
// illustration: thick black outlines, flat red, yellow, green and cream,
// halftone grounds and glossy highlights. Ornaments, candy-striped tubes,
// starburst tags, checkered bands, halftone discs, price tags and comic eyes
// that follow the pointer. The arrangement changes as the field drifts.
// On the detail page, click to reshuffle every sticker.

let genuary_day26 = function(p) {
  const RED = [230, 52, 42], DRED = [168, 28, 30], YEL = [252, 206, 42], DYEL = [226, 150, 24];
  const GRN = [74, 172, 74], DGRN = [30, 112, 54], CREAM = [252, 242, 218], PINK = [246, 176, 162];
  const BLK = [22, 16, 16];
  const GROUNDS = [[RED, DRED], [CREAM, PINK], [YEL, DYEL], [GRN, DGRN], [PINK, RED]];
  const FILLS = [RED, YEL, GRN, CREAM, PINK];
  const WORDS = ['SALE', 'WOW', 'NEW', 'YES', '!!', 'POP', 'HI'];
  let patterns = [];
  let shuffle = 0;

  const rgb = c => `rgb(${c[0]},${c[1]},${c[2]})`;
  const hash = (x, y, w) => {
    const s = Math.sin(x * 12.9898 + y * 78.233 + w * 37.719 + shuffle * 17.17) * 43758.5453;
    return s - Math.floor(s);
  };

  p.setup = function() {
    p.createCanvas(800, 600);
    p.frameRate(30);
    // a halftone tile for each ground: dots of the darker shade on the lighter
    const ctx = p.drawingContext;
    patterns = GROUNDS.map(([a, b]) => {
      const t = document.createElement('canvas');
      t.width = t.height = 10;
      const g = t.getContext('2d');
      g.fillStyle = rgb(a); g.fillRect(0, 0, 10, 10);
      g.fillStyle = rgb(b);
      g.beginPath(); g.arc(2.5, 2.5, 1.7, 0, 7); g.arc(7.5, 7.5, 1.7, 0, 7); g.fill();
      return ctx.createPattern(t, 'repeat');
    });
  };

  p.mousePressed = function() {
    if (p.canvas.parentElement && p.canvas.parentElement.id === 'day-26' &&
        p.mouseX >= 0 && p.mouseX <= p.width && p.mouseY >= 0 && p.mouseY <= p.height) shuffle++;
  };

  // thick outline, the line every shape shares
  function ink(ctx, s) {
    ctx.lineWidth = Math.max(2, s * 0.06);
    ctx.strokeStyle = rgb(BLK);
    ctx.lineJoin = 'round';
    ctx.stroke();
  }

  function shine(ctx, r) {
    // a glossy highlight: a cream arc and a dot
    ctx.strokeStyle = rgb(CREAM);
    ctx.lineCap = 'round';
    ctx.lineWidth = Math.max(1.5, r * 0.12);
    ctx.beginPath(); ctx.arc(0, 0, r * 0.68, Math.PI * 1.08, Math.PI * 1.42); ctx.stroke();
    ctx.fillStyle = rgb(CREAM);
    ctx.beginPath(); ctx.arc(-r * 0.2, -r * 0.62, Math.max(1, r * 0.07), 0, 7); ctx.fill();
  }

  function sticker(ctx, x, y, w, h, t) {
    const r0 = hash(x, y, w);
    const r1 = hash(y, x, w + 1);
    const kind = Math.floor(r0 * 8);
    const s = Math.min(w, h);
    const c = FILLS[Math.floor(r1 * FILLS.length)];
    ctx.save();
    ctx.translate(x + w / 2, y + h / 2);
    ctx.rotate(Math.sin(t * 2 + r0 * 20) * 0.06);
    // stickers spill a little past their cells, so neighbours overlap
    const R = s * (0.42 + 0.1 * r1);

    if (kind === 0) {
      // ornament ball with a cap and a loop
      ctx.beginPath(); ctx.arc(0, R * 0.12, R * 0.88, 0, 7);
      ctx.fillStyle = rgb(c === CREAM ? RED : c); ctx.fill(); ink(ctx, s);
      ctx.beginPath(); ctx.rect(-R * 0.28, -R * 0.95, R * 0.56, R * 0.3);
      ctx.fillStyle = rgb(YEL); ctx.fill(); ink(ctx, s);
      ctx.beginPath(); ctx.arc(0, -R * 1.05, R * 0.14, 0, 7); ink(ctx, s * 0.6);
      ctx.save(); ctx.translate(0, R * 0.12); shine(ctx, R * 0.88); ctx.restore();
    } else if (kind === 1) {
      // candy-striped tube
      ctx.rotate(r1 > 0.5 ? Math.PI / 4 : -Math.PI / 4);
      const L = s * 0.62, T = s * 0.2;
      ctx.beginPath(); ctx.roundRect ? ctx.roundRect(-L / 2, -T / 2, L, T, T / 2) : ctx.rect(-L / 2, -T / 2, L, T);
      ctx.save(); ctx.clip();
      ctx.fillStyle = rgb(CREAM); ctx.fillRect(-L / 2, -T / 2, L, T);
      ctx.fillStyle = rgb(RED);
      for (let k = -L; k < L; k += T * 0.8) {
        ctx.beginPath(); ctx.moveTo(k, -T / 2); ctx.lineTo(k + T * 0.4, -T / 2); ctx.lineTo(k + T * 0.4 - T, T / 2); ctx.lineTo(k - T, T / 2); ctx.fill();
      }
      ctx.restore();
      ctx.beginPath(); ctx.roundRect ? ctx.roundRect(-L / 2, -T / 2, L, T, T / 2) : ctx.rect(-L / 2, -T / 2, L, T);
      ink(ctx, s);
    } else if (kind === 2) {
      // starburst tag with a word, when there is room for one
      const n = 14;
      ctx.beginPath();
      for (let i = 0; i <= n * 2; i++) {
        const a = (i / (n * 2)) * Math.PI * 2;
        const rr = i % 2 ? R * 0.72 : R * 1.02;
        ctx.lineTo(Math.cos(a) * rr, Math.sin(a) * rr);
      }
      ctx.fillStyle = rgb(c === YEL ? RED : YEL); ctx.fill(); ink(ctx, s);
      if (s > 50) {
        ctx.rotate(-0.18);
        ctx.fillStyle = rgb(c === YEL ? YEL : RED);
        ctx.font = `900 ${Math.round(R * 0.5)}px Impact, "Arial Black", "Helvetica Neue", Arial, sans-serif`;
        ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
        ctx.fillText(WORDS[Math.floor(r1 * WORDS.length)], 0, R * 0.04);
      }
    } else if (kind === 3) {
      // a comic eye that follows the pointer, under a heavy brow
      const mx = p.mouseX - (x + w / 2), my = p.mouseY - (y + h / 2);
      const md = Math.hypot(mx, my) || 1;
      const look = Math.min(1, md / 200) * R * 0.28;
      ctx.beginPath(); ctx.ellipse(0, 0, R * 0.95, R * 0.7, 0, 0, 7);
      ctx.fillStyle = rgb(CREAM); ctx.fill(); ink(ctx, s);
      ctx.save(); ctx.beginPath(); ctx.ellipse(0, 0, R * 0.95, R * 0.7, 0, 0, 7); ctx.clip();
      ctx.beginPath(); ctx.arc(mx / md * look, my / md * look, R * 0.42, 0, 7);
      ctx.fillStyle = rgb(YEL); ctx.fill(); ink(ctx, s * 0.7);
      ctx.beginPath(); ctx.arc(mx / md * look * 1.2, my / md * look * 1.2, R * 0.18, 0, 7);
      ctx.fillStyle = rgb(BLK); ctx.fill();
      ctx.fillStyle = rgb(CREAM);
      ctx.beginPath(); ctx.arc(mx / md * look - R * 0.08, my / md * look - R * 0.12, R * 0.06, 0, 7); ctx.fill();
      // the lid, closing a little now and then
      const blink = Math.max(0, Math.sin(t * 3 + r0 * 40) - 0.92) * 12;
      ctx.fillStyle = rgb(c === CREAM || c === YEL ? GRN : c);
      ctx.fillRect(-R, -R * 0.7, R * 2, R * (0.35 + blink * 0.9));
      ctx.restore();
      ctx.beginPath(); ctx.moveTo(-R * 1.05, -R * 0.55); ctx.quadraticCurveTo(0, -R * 0.2, R * 1.05, -R * 0.3);
      ctx.lineWidth = Math.max(2.5, s * 0.09); ctx.strokeStyle = rgb(BLK); ctx.stroke();
    } else if (kind === 4) {
      // a stepped checker band across a disc
      ctx.beginPath(); ctx.arc(0, 0, R * 0.92, 0, 7);
      ctx.fillStyle = rgb(RED); ctx.fill();
      ctx.save(); ctx.clip();
      const q = R * 0.24;
      for (let i = -5; i < 5; i++) {
        for (let j = 0; j < 2; j++) {
          if ((i + j) % 2 === 0) continue;
          ctx.fillStyle = rgb(CREAM);
          ctx.fillRect(i * q, -q + j * q + (Math.abs(i) % 3 === 1 ? q * 0.5 : 0) - q * 0.25, q, q);
        }
      }
      ctx.restore();
      ctx.beginPath(); ctx.arc(0, 0, R * 0.92, 0, 7); ink(ctx, s);
      shine(ctx, R * 0.92);
    } else if (kind === 5) {
      // a halftone disc, dots swelling toward its shaded side
      ctx.beginPath(); ctx.arc(0, 0, R * 0.92, 0, 7);
      ctx.fillStyle = rgb(c === CREAM ? GRN : c); ctx.fill();
      ctx.save(); ctx.clip();
      ctx.fillStyle = rgb(c === GRN || c === CREAM ? DGRN : c === RED ? DRED : DYEL);
      const g = Math.max(4, R * 0.18);
      for (let gx = -R; gx < R; gx += g) {
        for (let gy = -R; gy < R; gy += g) {
          const k = Math.max(0, (gx + gy) / (2 * R) + 0.3);
          ctx.beginPath(); ctx.arc(gx, gy, g * 0.48 * Math.min(1, k), 0, 7); ctx.fill();
        }
      }
      ctx.restore();
      ctx.beginPath(); ctx.arc(0, 0, R * 0.92, 0, 7); ink(ctx, s);
      shine(ctx, R * 0.92);
    } else if (kind === 6) {
      // a price tag on a string
      ctx.rotate(r1 * 1.2 - 0.6);
      const W = R * 1.5, H = R * 0.85;
      ctx.beginPath();
      ctx.moveTo(-W / 2 + H / 2, -H / 2); ctx.lineTo(W / 2, -H / 2); ctx.lineTo(W / 2, H / 2);
      ctx.lineTo(-W / 2 + H / 2, H / 2); ctx.lineTo(-W / 2, 0); ctx.closePath();
      ctx.fillStyle = rgb(YEL); ctx.fill(); ink(ctx, s);
      ctx.beginPath(); ctx.arc(-W / 2 + H * 0.45, 0, H * 0.12, 0, 7); ink(ctx, s * 0.6);
      ctx.beginPath(); ctx.moveTo(-W / 2 + H * 0.4, 0); ctx.quadraticCurveTo(-W * 0.8, -H, -W * 0.7, -H * 1.3);
      ctx.lineWidth = Math.max(1.2, s * 0.025); ctx.strokeStyle = rgb(DRED); ctx.stroke();
      if (s > 44) {
        ctx.fillStyle = rgb(RED);
        ctx.font = `900 ${Math.round(H * 0.5)}px Impact, "Arial Black", "Helvetica Neue", Arial, sans-serif`;
        ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
        ctx.fillText('$' + (1 + Math.floor(r1 * 9)), H * 0.2, 0);
      }
    } else {
      // a fat wavy ribbon of colour
      ctx.beginPath();
      for (let i = 0; i <= 24; i++) {
        const u = i / 24;
        ctx.lineTo(-R + u * 2 * R, Math.sin(u * Math.PI * 2 + t * 3 + r0 * 9) * R * 0.25 - R * 0.18);
      }
      for (let i = 24; i >= 0; i--) {
        const u = i / 24;
        ctx.lineTo(-R + u * 2 * R, Math.sin(u * Math.PI * 2 + t * 3 + r0 * 9) * R * 0.25 + R * 0.18);
      }
      ctx.closePath();
      ctx.fillStyle = rgb(c === RED ? GRN : c === CREAM ? RED : c); ctx.fill(); ink(ctx, s);
    }
    ctx.restore();
  }

  // ground: halftone in one of the pop pairs, with a heavy border
  function ground(ctx, x, y, w, h) {
    ctx.fillStyle = patterns[Math.floor(hash(x + 3, y, w) * patterns.length)];
    ctx.fillRect(x, y, w, h);
    ctx.lineWidth = Math.max(2, Math.min(w, h) * 0.035);
    ctx.strokeStyle = rgb(BLK);
    ctx.strokeRect(x, y, w, h);
  }

  function cell(out, x, y, w, h, depth, t) {
    const n = p.noise(x * 0.004 + depth * 10 + shuffle * 3.3, y * 0.004, t);
    if (depth < 3 && w > 40 && n > 0.38 + depth * 0.06) {
      const k = n > 0.62 ? 3 : 2;
      for (let i = 0; i < k; i++) {
        for (let j = 0; j < k; j++) cell(out, x + (i * w) / k, y + (j * h) / k, w / k, h / k, depth + 1, t);
      }
    } else {
      out.push([x, y, w, h]);
    }
  }

  p.draw = function() {
    const ctx = p.drawingContext;
    ctx.fillStyle = rgb(BLK);
    ctx.fillRect(0, 0, 800, 600);
    const t = p.millis() / 1000 * 0.06;
    const cells = [];
    for (let i = 0; i < 4; i++) {
      for (let j = 0; j < 3; j++) cell(cells, i * 200, j * 200, 200, 200, 0, t);
    }
    for (const c of cells) ground(ctx, ...c);
    // big stickers first, small ones piled on top
    cells.sort((a, b) => b[2] - a[2]);
    for (const c of cells) sticker(ctx, ...c, t);
    ctx.lineWidth = 8;
    ctx.strokeStyle = rgb(BLK);
    ctx.strokeRect(0, 0, 800, 600);
  };
};
