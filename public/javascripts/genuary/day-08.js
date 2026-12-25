// Genuary Day 8: "A city"
// An editorial street drawn in brush and ink with loose watercolour washes.
// Every few seconds a new street is generated: a row of buildings of random
// size and style (window grids, arched windows, banded modern fronts,
// awnings, water towers, chimneys, hanging plants), a lamp post, birds and a
// sun, then drawn in: washes first, slightly out of register with the lines,
// then the ink, left to right. The ink lines "boil" a little, redrawn with a
// new wobble a few times a second, as in hand-drawn animation.
// On the detail page, click for a new street.

let genuary_day08 = function(p) {
  const PAPER = [251, 248, 242];
  const INK = [26, 24, 27];
  const CORAL = [238, 124, 102];
  const TEAL = [158, 198, 192];
  const DEEP = [40, 108, 96];
  const GREY = [128, 126, 126];
  const STREET = 470;
  const HOLD = 16000;      // ms each street stays
  const DRAW_IN = 3800;    // ms to draw it in

  let marks = [];
  let born = 0;
  let paper;
  let id = 0;

  const R = (a, b) => a + Math.random() * (b - a);
  const chance = q => Math.random() < q;

  // ---- building the list of marks ------------------------------------------

  function line(x1, y1, x2, y2) {
    const n = Math.max(2, Math.ceil(Math.hypot(x2 - x1, y2 - y1) / 9));
    const pts = [];
    for (let i = 0; i <= n; i++) pts.push([x1 + (x2 - x1) * (i / n), y1 + (y2 - y1) * (i / n)]);
    return pts;
  }

  function ink(pts, w, opt = {}) {
    marks.push({ k: 'ink', pts, w, dry: !!opt.dry, col: opt.col || INK, id: id++, order: opt.order });
  }

  // a sketchy stroke: overshoots its ends a little, like a quick pen
  function stroke(x1, y1, x2, y2, w, opt) {
    const len = Math.hypot(x2 - x1, y2 - y1) || 1;
    const ux = (x2 - x1) / len, uy = (y2 - y1) / len;
    const a = R(-2, 6), b = R(-2, 7);
    ink(line(x1 - ux * a, y1 - uy * a, x2 + ux * b, y2 + uy * b), w, opt);
  }

  function box(x, y, w, h, wt, opt) {
    if (!chance(0.1)) stroke(x, y, x + w, y, wt, opt);
    if (!chance(0.1)) stroke(x + w, y, x + w, y + h, wt, opt);
    stroke(x, y + h, x + w, y + h, wt, opt);
    if (!chance(0.15)) stroke(x, y, x, y + h, wt, opt);
  }

  // a watercolour wash: a ragged blob that pools darker at its edge
  function wash(x, y, w, h, col, a, rag = 10) {
    const pts = [];
    const per = 2 * (w + h);
    const n = Math.max(16, Math.floor(per / 10));
    const s1 = R(0, 500), s2 = R(500, 1000);
    for (let i = 0; i < n; i++) {
      let d = (i / n) * per, px, py;
      if (d < w) { px = x + d; py = y; }
      else if (d < w + h) { px = x + w; py = y + d - w; }
      else if (d < 2 * w + h) { px = x + w - (d - w - h); py = y + h; }
      else { px = x; py = y + h - (d - 2 * w - h); }
      // soft, wandering edges rather than torn ones
      pts.push([px + (p.noise(s1, d * 0.02) - 0.5) * 3 * rag, py + (p.noise(s2, d * 0.02) - 0.5) * 3 * rag]);
    }
    marks.push({ k: 'wash', pts, col, a, id: id++, order: R(0, 0.45) });
  }

  function blob(cx, cy, rx, ry, col, a) {
    const pts = [];
    const n = 18;
    for (let i = 0; i < n; i++) {
      const t = (i / n) * Math.PI * 2;
      const k = R(0.8, 1.15);
      pts.push([cx + Math.cos(t) * rx * k, cy + Math.sin(t) * ry * k]);
    }
    marks.push({ k: 'wash', pts, col, a, id: id++, order: R(0, 0.45) });
  }

  function plant(x, y, hang) {
    // vines of ink and leaves of wash, hanging down from a ledge or up from a pot
    for (let v = 0; v < 3; v++) {
      const pts = [];
      let px = x + R(-8, 8), py = y;
      const dir = hang ? 1 : -1;
      const L = R(30, 70);
      for (let s = 0; s <= 8; s++) {
        pts.push([px + Math.sin(s * 0.9 + v) * 5, py]);
        py += dir * L / 8;
        if (s % 2 === 1) blob(px + R(-7, 7), py, R(5, 8), R(3, 5), chance(0.5) ? DEEP : TEAL, 0.8);
      }
      ink(pts, 1.4);
    }
  }

  function building(x, w, h) {
    const y0 = STREET - h;
    // the facade wash, misregistered from the outline
    if (chance(0.6)) {
      const col = chance(0.55) ? CORAL : chance(0.6) ? TEAL : [200, 214, 208];
      wash(x + R(-10, 14), y0 + R(-8, 40), w * R(0.65, 1.05), h * R(0.45, 1.0), col, R(0.6, 0.85));
    }
    // outline and cornice
    stroke(x, y0, x, STREET, R(3.6, 5));
    stroke(x + w, y0, x + w, STREET, R(3.6, 5));
    stroke(x - 3, y0, x + w + 3, y0, R(3.2, 4.4));
    if (chance(0.6)) {
      stroke(x - 7, y0 + 9, x + w + 7, y0 + 9, 2.2);
      for (let k = x; k < x + w; k += 12) stroke(k, y0 + 9, k, y0 + 14, 1.1);
    }
    if (chance(0.3)) {   // a stepped parapet
      const pw = w * R(0.3, 0.5), px = x + (w - pw) / 2;
      box(px, y0 - 18, pw, 18, 2);
    }

    const style = Math.random();
    const top = y0 + 30, bottom = STREET - 96;
    if (style < 0.55) {
      // a grid of windows
      const cols = Math.max(2, Math.floor((w - 20) / 36));
      const rows = Math.max(1, Math.floor((bottom - top) / 50));
      const gx = (w - cols * 36) / 2 + 8;
      const tall = chance(0.35);
      for (let r = 0; r < rows; r++) {
        for (let c = 0; c < cols; c++) {
          const wx = x + gx + c * 36, wy = top + r * 50;
          const ww = 20, wh = tall ? 34 : 26;
          if (chance(0.22)) blob(wx + ww / 2 + R(-4, 4), wy + wh / 2 + R(-3, 5), ww * 0.55, wh * 0.5, chance(0.6) ? CORAL : TEAL, 0.85);
          if (tall) {
            const arc = [];
            for (let s = 0; s <= 8; s++) {
              const t = Math.PI + (s / 8) * Math.PI;
              arc.push([wx + ww / 2 + Math.cos(t) * ww / 2, wy + 8 + Math.sin(t) * 8]);
            }
            ink(arc, 1.5);
            stroke(wx, wy + 8, wx, wy + wh, 1.5);
            stroke(wx + ww, wy + 8, wx + ww, wy + wh, 1.5);
            stroke(wx, wy + wh, wx + ww, wy + wh, 1.5);
          } else box(wx, wy, ww, wh, 1.5);
          if (chance(0.5)) stroke(wx + ww / 2, wy + 3, wx + ww / 2, wy + wh, 1);
          if (chance(0.1)) plant(wx + ww / 2, wy + wh, true);
        }
      }
    } else if (style < 0.8) {
      // a banded modern front, in dry grey brush like knitted stripes
      for (let yy = top; yy < bottom; yy += 15) ink(line(x + 8, yy, x + w - 8, yy + R(-2, 2)), 5, { dry: true, col: GREY });
    } else {
      // big studio windows with mullions
      const cols = Math.max(1, Math.floor(w / 70));
      const ww = (w - 20) / cols - 10;
      for (let r = top; r + 70 < bottom; r += 84) {
        for (let c = 0; c < cols; c++) {
          const wx = x + 14 + c * (ww + 10);
          if (chance(0.3)) wash(wx, r, ww, 70, TEAL, 0.6, 5);
          box(wx, r, ww, 70, 1.8);
          stroke(wx + ww / 2, r, wx + ww / 2, r + 70, 1.1);
          stroke(wx, r + 35, wx + ww, r + 35, 1.1);
        }
      }
    }

    // the ground floor: a shop with an awning, or a door
    if (chance(0.6)) {
      const ay = STREET - 84;
      const aw = w - 12;
      const col = chance(0.5) ? CORAL : DEEP;
      wash(x + 6, ay, aw, 16, col, 0.85, 3);
      stroke(x + 4, ay, x + w - 4, ay, 2.4);
      const sc = [];
      const n = Math.max(3, Math.round(aw / 16));
      for (let i = 0; i <= n * 4; i++) {
        const u = i / (n * 4);
        sc.push([x + 6 + u * aw, ay + 16 + 4 * Math.abs(Math.sin(u * n * Math.PI))]);
      }
      ink(sc, 1.8);
      box(x + 12, ay + 30, w * 0.55, 46, 1.8);
      box(x + w * 0.7, ay + 26, w * 0.2, 58, 1.8);
      if (chance(0.5)) {   // a cocktail glass in the window
        const gx = x + 12 + w * 0.27, gy = ay + 40;
        ink([[gx - 9, gy], [gx, gy + 10], [gx + 9, gy]], 1.4, { col: CORAL });
        stroke(gx - 9, gy, gx + 9, gy, 1.4, { col: CORAL });
        stroke(gx, gy + 10, gx, gy + 22, 1.4, { col: CORAL });
        stroke(gx - 6, gy + 22, gx + 6, gy + 22, 1.4, { col: CORAL });
      }
    } else {
      box(x + w / 2 - 14, STREET - 56, 28, 56, 2);
      stroke(x + w / 2 - 22, STREET - 60, x + w / 2 + 22, STREET - 60, 2.2);
    }

    // roof furniture
    if (chance(0.32) && w > 100) {
      const tx = x + R(14, w - 48), ty = y0 - 34;
      box(tx, ty, 28, 26, 2);
      ink([[tx - 2, ty], [tx + 14, ty - 16], [tx + 30, ty]], 2);
      for (let k = 0; k < 3; k++) stroke(tx + 3 + k * 11, ty + 26, tx + 3 + k * 11, y0, 1.3);
      for (let k = ty + 6; k < ty + 24; k += 6) ink(line(tx + 2, k, tx + 26, k), 2.2, { dry: true, col: GREY });
    } else if (chance(0.35)) {
      const cx = x + R(10, w - 24);
      box(cx, y0 - 26, 14, 26, 1.8);
    }
    if (chance(0.25)) plant(x + R(20, w - 20), y0 + 9, true);
  }

  function generate() {
    marks = [];
    id = 0;
    // a wall of colour behind part of the skyline
    if (chance(0.8)) {
      const bx = R(-60, 420);
      wash(bx, R(-40, 60), R(260, 480), R(260, 380), chance(0.7) ? CORAL : TEAL, 0.7, 20);
    }
    // the sun, in coral line and wash
    const sx = R(120, 680), sy = R(50, 140), sr = R(26, 44);
    blob(sx + 6, sy + 5, sr, sr, CORAL, 0.55);
    const sun = [];
    for (let i = 0; i <= 24; i++) sun.push([sx + Math.cos((i / 24) * Math.PI * 2) * sr, sy + Math.sin((i / 24) * Math.PI * 2) * sr]);
    ink(sun, 1.8, { col: CORAL });
    // birds
    for (let b = 0; b < Math.floor(R(2, 6)); b++) {
      const bx = R(60, 740), by = R(40, 160), s = R(5, 9);
      ink([[bx - s, by - s * 0.5], [bx, by], [bx + s, by - s * 0.6]], 1.3);
    }
    // the row of buildings
    let x = R(-60, -10);
    while (x < 820) {
      const w = R(96, 176);
      const h = chance(0.2) ? R(330, 420) : R(170, 320);
      building(x, w, h);
      x += w + R(-4, 6);
    }
    // the street: a fat brush edge, a curb and a wash of shadow
    wash(-30, STREET + 8, 860, 150, TEAL, 0.5, 16);
    ink(line(-20, STREET + 4, 820, STREET + 1), 12);
    ink(line(-20, STREET + 46, 820, STREET + 50), 4, { dry: true });
    // a lamp post and a potted tree in the foreground
    const lx = R(80, 720);
    ink(line(lx, STREET + 70, lx + R(-2, 2), STREET - 230), 6);
    ink([[lx - 4, STREET - 230], [lx + 10, STREET - 246], [lx + 30, STREET - 240]], 4);
    blob(lx + 32, STREET - 232, 12, 9, CORAL, 0.7);
    box(lx + 24, STREET - 240, 16, 14, 2);
    const px = R(60, 740);
    box(px - 16, STREET + 30, 32, 30, 2.4);
    wash(px - 15, STREET + 32, 30, 26, CORAL, 0.75, 3);
    plant(px, STREET + 30, false);
    blob(px, STREET - 30, 34, 30, DEEP, 0.65);
    blob(px + 10, STREET - 44, 26, 22, TEAL, 0.75);

    // ink is drawn in left to right, after the washes
    for (const m of marks) {
      if (m.k === 'ink' && m.order === undefined) {
        const mx = m.pts[0][0];
        m.order = 0.25 + 0.6 * Math.max(0, Math.min(1, mx / 800)) + R(0, 0.15);
      }
    }
    born = p.millis();
  }

  // ---- drawing --------------------------------------------------------------

  function drawWash(ctx, m, reveal) {
    const a = m.a * Math.min(1, reveal);
    // a smooth closed curve through the midpoints
    const P = m.pts, N = P.length;
    ctx.beginPath();
    ctx.moveTo((P[N - 1][0] + P[0][0]) / 2, (P[N - 1][1] + P[0][1]) / 2);
    for (let i = 0; i < N; i++) {
      const a = P[i], b = P[(i + 1) % N];
      ctx.quadraticCurveTo(a[0], a[1], (a[0] + b[0]) / 2, (a[1] + b[1]) / 2);
    }
    ctx.closePath();
    ctx.fillStyle = `rgba(${m.col[0]},${m.col[1]},${m.col[2]},${a})`;
    ctx.fill();
    // pigment pools at the edge as the water dries
    ctx.strokeStyle = `rgba(${m.col[0] * 0.85 | 0},${m.col[1] * 0.85 | 0},${m.col[2] * 0.85 | 0},${a * 0.5})`;
    ctx.lineWidth = 1.6;
    ctx.stroke();
  }

  function drawInk(ctx, m, boil, reveal) {
    const pts = m.pts, n = pts.length;
    const upto = Math.max(2, Math.ceil(n * Math.min(1, reveal)));
    const L = [], Rr = [], C = [];
    for (let i = 0; i < upto; i++) {
      const a = pts[Math.max(0, i - 1)], b = pts[Math.min(n - 1, i + 1)];
      let nx = -(b[1] - a[1]), ny = b[0] - a[0];
      const len = Math.hypot(nx, ny) || 1;
      nx /= len; ny /= len;
      const t = i / (n - 1);
      const j = (p.noise(m.id * 3.1 + boil * 7.7, i * 0.25) - 0.5) * 2.4;
      const press = m.w * (0.3 + 0.7 * Math.pow(Math.sin(Math.PI * t), 0.4)) * (0.75 + 0.5 * p.noise(m.id, i * 0.15));
      const cx = pts[i][0] + nx * j, cy = pts[i][1] + ny * j;
      C.push([cx, cy, nx, ny, press]);
      L.push([cx + nx * press / 2, cy + ny * press / 2]);
      Rr.push([cx - nx * press / 2, cy - ny * press / 2]);
    }
    const col = `rgba(${m.col[0]},${m.col[1]},${m.col[2]},0.92)`;
    if (m.dry) {
      // dry brush: separate bristle lines that skip where the brush ran dry
      ctx.strokeStyle = col;
      for (let k = 0; k < 4; k++) {
        const off = (k / 3 - 0.5);
        ctx.lineWidth = Math.max(0.8, m.w * 0.2);
        ctx.beginPath();
        let down = false;
        for (let i = 0; i < C.length; i++) {
          const [cx, cy, nx, ny, pr] = C[i];
          const x = cx + nx * off * pr, y = cy + ny * off * pr;
          const on = p.noise(m.id + k * 5.3, i * 0.35) > 0.33;
          if (on && down) ctx.lineTo(x, y);
          else if (on) { ctx.moveTo(x, y); down = true; }
          else down = false;
        }
        ctx.stroke();
      }
      return;
    }
    ctx.beginPath();
    L.forEach(([x, y], i) => (i ? ctx.lineTo(x, y) : ctx.moveTo(x, y)));
    for (let i = Rr.length - 1; i >= 0; i--) ctx.lineTo(Rr[i][0], Rr[i][1]);
    ctx.closePath();
    ctx.fillStyle = col;
    ctx.fill();
  }

  p.setup = function() {
    p.createCanvas(800, 600);
    p.frameRate(12);
    // paper with a faint tooth, made once
    paper = p.createGraphics(800, 600);
    paper.background(...PAPER);
    paper.noStroke();
    for (let i = 0; i < 9000; i++) {
      paper.fill(120, 110, 90, Math.random() * 14);
      paper.rect(Math.random() * 800, Math.random() * 600, 1, 1);
    }
    generate();
  };

  p.mousePressed = function() {
    if (p.canvas.parentElement && p.canvas.parentElement.id === 'day-08' &&
        p.mouseX >= 0 && p.mouseX <= p.width && p.mouseY >= 0 && p.mouseY <= p.height) generate();
  };

  p.draw = function() {
    const age = p.millis() - born;
    if (age > HOLD) generate();
    const r = Math.min(1.2, (p.millis() - born) / DRAW_IN);
    const boil = Math.floor(p.millis() / 170) % 3;
    p.image(paper, 0, 0);
    const ctx = p.drawingContext;
    ctx.save();
    ctx.globalCompositeOperation = 'multiply';
    for (const m of marks) if (m.k === 'wash' && m.order < r) drawWash(ctx, m, (r - m.order) * 4);
    ctx.globalCompositeOperation = 'source-over';
    for (const m of marks) if (m.k === 'ink' && m.order < r) drawInk(ctx, m, boil, (r - m.order) * 6);
    ctx.restore();
  };
};
