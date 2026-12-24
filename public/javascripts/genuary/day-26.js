// Genuary Day 26: "Recursive grids"
// A 4 x 3 grid whose cells split into 2 x 2 or 3 x 3 grids, and those again,
// up to four levels deep, driven by a slowly drifting noise field. Each final
// cell holds one small mark chosen by a hash of its position.

let genuary_day26 = function(p) {
  const PALETTE = [[67, 48, 21], [149, 110, 47], [209, 165, 86], [242, 213, 153], [249, 235, 204]];

  p.setup = function() {
    p.createCanvas(800, 600);
  };

  const hash = (x, y, w) => {
    const s = Math.sin(x * 12.9898 + y * 78.233 + w * 37.719) * 43758.5453;
    return s - Math.floor(s);
  };

  function leaf(x, y, w, h, depth) {
    const r = hash(x, y, w);
    const c = PALETTE[Math.floor(r * 997) % PALETTE.length];
    const m = Math.floor(r * 6);
    const pad = w * 0.14;
    p.push();
    p.translate(x + w / 2, y + h / 2);
    p.noStroke();
    p.fill(...c);
    const s = w - pad * 2;
    if (m === 0) p.circle(0, 0, s);
    else if (m === 1) p.rect(-s / 2, -s / 2, s, s);
    else if (m === 2) { p.rotate(Math.floor(r * 40) * p.HALF_PI); p.arc(-s / 2, -s / 2, s * 2, s * 2, 0, p.HALF_PI, p.PIE); }
    else if (m === 3) { p.noFill(); p.stroke(...c); p.strokeWeight(Math.max(1.5, s * 0.08)); p.circle(0, 0, s * 0.8); }
    else if (m === 4) { p.stroke(...c); p.strokeWeight(Math.max(1.5, s * 0.08)); p.rotate(Math.floor(r * 30) * p.HALF_PI); p.line(-s / 2, -s / 2, s / 2, s / 2); }
    else { p.circle(0, 0, s * 0.25); }
    p.pop();
  }

  function cell(x, y, w, h, depth, t) {
    const n = p.noise(x * 0.004 + depth * 10, y * 0.004, t);
    p.noFill();
    p.stroke(247, 228, 187, 50 + depth * 25);
    p.strokeWeight(1);
    p.rect(x, y, w, h);
    if (depth < 4 && w > 24 && n > 0.4 + depth * 0.05) {
      const k = n > 0.6 ? 3 : 2;
      for (let i = 0; i < k; i++) {
        for (let j = 0; j < k; j++) cell(x + (i * w) / k, y + (j * h) / k, w / k, h / k, depth + 1, t);
      }
    } else {
      leaf(x, y, w, h, depth);
    }
  }

  p.draw = function() {
    p.background('#12100d');
    const t = p.frameCount * 0.004;
    for (let i = 0; i < 4; i++) {
      for (let j = 0; j < 3; j++) cell(i * 200, j * 200, 200, 200, 0, t);
    }
  };
};
