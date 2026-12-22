// Genuary Day 24: "Perfectionist's nightmare"
// A grid of squares slips out of alignment at an ever-faster rate. A single
// fixer, guided by alignment lines, keeps putting the worst one back, but
// errors arrive faster than it can work. Every cycle the grid resets.

let genuary_day24 = function(p) {
  const COLS = 14, ROWS = 10, SP = 50, SIZE = 34;
  const OX = 400 - (COLS * SP) / 2 + SP / 2;
  const OY = 310 - (ROWS * SP) / 2 + SP / 2;
  const CYCLE = 1200;
  let cells = [], fixer = { x: 400, y: 300 }, target = -1, fixed = 0;

  const err = c => Math.abs(c.dx) + Math.abs(c.dy) + 20 * Math.abs(c.r);

  function reset() {
    cells = [];
    for (let k = 0; k < COLS * ROWS; k++) cells.push({ dx: 0, dy: 0, r: 0 });
    target = -1;
    fixed = 0;
  }

  p.setup = function() {
    p.createCanvas(800, 600);
    p.rectMode(p.CENTER);
    reset();
  };

  p.draw = function() {
    const f = p.frameCount % CYCLE;
    if (f === 0) reset();
    p.background('#170f18');

    // errors arrive faster and faster
    const rate = 0.03 + 0.9 * Math.pow(f / CYCLE, 2);
    let n = Math.floor(rate) + (p.random() < rate % 1 ? 1 : 0);
    while (n-- > 0) {
      const c = cells[Math.floor(p.random(cells.length))];
      c.dx += p.random(-3, 3);
      c.dy += p.random(-3, 3);
      c.r += p.random(-0.08, 0.08);
    }

    // the fixer goes after the worst square
    if (target < 0 || err(cells[target]) < 0.05) {
      if (target >= 0) {
        const c = cells[target];
        c.dx = c.dy = c.r = 0;
        fixed++;
      }
      let worst = 0.5;
      target = -1;
      cells.forEach((c, k) => { if (err(c) > worst) { worst = err(c); target = k; } });
    }
    if (target >= 0) {
      const tx = OX + (target % COLS) * SP, ty = OY + Math.floor(target / COLS) * SP;
      fixer.x += (tx - fixer.x) * 0.25;
      fixer.y += (ty - fixer.y) * 0.25;
      if (Math.hypot(tx - fixer.x, ty - fixer.y) < 3) {
        const c = cells[target];
        c.dx *= 0.75; c.dy *= 0.75; c.r *= 0.75;
      }
      // alignment guides
      p.stroke(255, 179, 212, 60);
      p.strokeWeight(1);
      p.line(0, ty, 800, ty);
      p.line(tx, 0, tx, 600);
    }

    let out = 0;
    p.noFill();
    for (let k = 0; k < cells.length; k++) {
      const c = cells[k];
      const e = err(c);
      if (e > 0.5) out++;
      const h = Math.min(1, e / 25);
      p.stroke(255 - 29 * h, 179 - 140 * h, 212 - 120 * h);
      p.strokeWeight(k === target ? 2.6 : 1.8);
      p.push();
      p.translate(OX + (k % COLS) * SP + c.dx, OY + Math.floor(k / COLS) * SP + c.dy);
      p.rotate(c.r);
      p.rect(0, 0, SIZE, SIZE);
      p.pop();
    }

    if (target >= 0) {
      p.stroke(255, 235, 244);
      p.strokeWeight(1.5);
      p.circle(fixer.x, fixer.y, 52);
    }

    p.noStroke();
    p.fill(255, 179, 212);
    p.textFont('Inter, sans-serif');
    p.textSize(13);
    p.textAlign(p.LEFT, p.CENTER);
    p.text(`out of place: ${out}`, 50, 26);
    p.textAlign(p.RIGHT, p.CENTER);
    p.text(`put right: ${fixed}`, 750, 26);
  };
};
