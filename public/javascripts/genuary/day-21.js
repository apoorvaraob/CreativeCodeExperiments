// Genuary Day 21: "Bauhaus poster"
// A 4 x 3 grid of geometric modules (quarter circles, half discs, rings,
// triangles, stripes) in a limited palette. Each cycle some modules turn a
// quarter turn and others are swapped for new ones, re-composing the poster.

let genuary_day21 = function(p) {
  const M = 200, COLS = 4, ROWS = 3;
  const CREAM = [243, 233, 226];
  const INK = [23, 15, 24];
  const FG = [[107, 16, 48], [214, 64, 120], [255, 179, 212], INK];
  const BG = [CREAM, CREAM, CREAM, [255, 179, 212], [107, 16, 48]];
  const CYCLE = 300;
  let mods = [];

  function randomModule() {
    const bg = p.random(BG);
    let fg = p.random(FG);
    while (fg === bg) fg = p.random(FG);
    return { type: Math.floor(p.random(6)), fg, bg, rot: Math.floor(p.random(4)) };
  }

  function plan() {
    for (const m of mods) {
      m.prev = m.cur;
      m.delay = p.random(20, 160);
      m.mode = p.random() < 0.5 ? 'swap' : 'turn';
      m.next = m.mode === 'swap' ? randomModule() : { ...m.cur, rot: m.cur.rot + (p.random() < 0.5 ? 1 : -1) };
    }
  }

  p.setup = function() {
    p.createCanvas(800, 600);
    for (let k = 0; k < COLS * ROWS; k++) {
      const cur = randomModule();
      mods.push({ cur, prev: cur, next: cur, delay: 0, mode: 'turn' });
    }
    plan();
  };

  const easeInOut = u => (u < 0.5 ? 4 * u * u * u : 1 - Math.pow(-2 * u + 2, 3) / 2);
  const clamp = u => Math.max(0, Math.min(1, u));

  function shape(m) {
    p.noStroke();
    p.fill(...m.fg);
    const h = M / 2;
    switch (m.type) {
      case 0: p.arc(-h, -h, M * 2, M * 2, 0, p.HALF_PI, p.PIE); break;
      case 1: p.arc(0, h, M, M, p.PI, p.TWO_PI, p.PIE); break;
      case 2: p.circle(0, 0, M * 0.7); break;
      case 3: p.triangle(-h, h, h, h, -h, -h); break;
      case 4: for (let i = 0; i < 4; i++) p.rect(-h, -h + i * 50, M, 25); break;
      default:
        p.noFill();
        p.stroke(...m.fg);
        p.strokeWeight(24);
        p.circle(0, 0, M * 0.6);
        p.noStroke();
        p.fill(...m.fg);
        p.circle(0, 0, 30);
    }
  }

  p.draw = function() {
    const f = p.frameCount % CYCLE;
    if (f === 0) {
      for (const m of mods) m.cur = m.next;
      plan();
    }
    p.background(...CREAM);

    for (let k = 0; k < mods.length; k++) {
      const m = mods[k];
      const cx = (k % COLS) * M + M / 2;
      const cy = Math.floor(k / COLS) * M + M / 2;
      const u = clamp((f - m.delay) / 50);
      let show = m.cur, angle = m.cur.rot * p.HALF_PI, scale = 1;
      if (m.mode === 'turn') {
        angle = (m.cur.rot + (m.next.rot - m.cur.rot) * easeInOut(u)) * p.HALF_PI;
      } else if (u > 0) {
        if (u < 0.5) scale = 1 - easeInOut(u * 2);
        else { show = m.next; angle = m.next.rot * p.HALF_PI; scale = easeInOut((u - 0.5) * 2); }
      }
      p.noStroke();
      p.fill(...(u >= 0.5 && m.mode === 'swap' ? m.next.bg : m.cur.bg));
      p.rect(cx - M / 2, cy - M / 2, M, M);
      p.push();
      p.translate(cx, cy);
      p.drawingContext.save();
      p.drawingContext.beginPath();
      p.drawingContext.rect(-M / 2, -M / 2, M, M);
      p.drawingContext.clip();
      p.rotate(angle);
      p.scale(scale);
      shape(show);
      p.drawingContext.restore();
      p.pop();
    }

    // typography
    p.noStroke();
    p.fill(...INK);
    p.rect(0, 548, 800, 52);
    p.fill(...CREAM);
    p.textFont('Inter, sans-serif');
    p.textStyle(p.BOLD);
    p.textSize(30);
    p.textAlign(p.LEFT, p.CENTER);
    p.text('BAUHAUS', 24, 575);
    p.textStyle(p.NORMAL);
    p.textSize(13);
    p.textAlign(p.RIGHT, p.CENTER);
    p.text('GENUARY · 21 · FORM FOLLOWS FUNCTION', 776, 575);
  };
};
