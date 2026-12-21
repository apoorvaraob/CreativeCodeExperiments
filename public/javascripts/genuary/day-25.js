// Genuary Day 25: "Organic geometry"
// Differential growth: a perfect hexagon becomes a folded, coral-like form.
// Each node is pulled toward its neighbors, pushed away from any other node
// nearby, and long edges split in two. New nodes are also added steadily, so
// the outline keeps lengthening and buckling inside a soft boundary.

let genuary_day25 = function(p) {
  const MAX_EDGE = 7, R = 13, ATTR = 0.3, REP = 0.55, MAX_NODES = 2400;
  const RX = 330, RY = 245;
  let xs = [], ys = [], fadeStart = -1;

  function seed() {
    xs = []; ys = [];
    const rot = p.random(p.TWO_PI);
    for (let s = 0; s < 6; s++) {
      const a0 = rot + (s * p.TWO_PI) / 6, a1 = rot + ((s + 1) * p.TWO_PI) / 6;
      for (let k = 0; k < 8; k++) {
        const u = k / 8;
        xs.push(45 * ((1 - u) * Math.cos(a0) + u * Math.cos(a1)));
        ys.push(45 * ((1 - u) * Math.sin(a0) + u * Math.sin(a1)));
      }
    }
    fadeStart = -1;
  }

  function step() {
    const n = xs.length;
    const grid = new Map();
    for (let i = 0; i < n; i++) {
      const k = Math.floor(xs[i] / R) + ',' + Math.floor(ys[i] / R);
      if (!grid.has(k)) grid.set(k, []);
      grid.get(k).push(i);
    }
    const nx = new Float32Array(n), ny = new Float32Array(n);
    for (let i = 0; i < n; i++) {
      const a = (i - 1 + n) % n, b = (i + 1) % n;
      let fx = ((xs[a] + xs[b]) / 2 - xs[i]) * ATTR;
      let fy = ((ys[a] + ys[b]) / 2 - ys[i]) * ATTR;
      const cx = Math.floor(xs[i] / R), cy = Math.floor(ys[i] / R);
      for (let dx = -1; dx <= 1; dx++) {
        for (let dy = -1; dy <= 1; dy++) {
          const cell = grid.get(cx + dx + ',' + (cy + dy));
          if (!cell) continue;
          for (const j of cell) {
            if (j === i) continue;
            const ex = xs[i] - xs[j], ey = ys[i] - ys[j];
            const d = Math.hypot(ex, ey);
            if (d > 0 && d < R) {
              const s = ((R - d) / R) * REP;
              fx += (ex / d) * s;
              fy += (ey / d) * s;
            }
          }
        }
      }
      const e = (xs[i] / RX) ** 2 + (ys[i] / RY) ** 2;
      if (e > 1) { fx -= xs[i] * 0.02 * (e - 1) * 10; fy -= ys[i] * 0.02 * (e - 1) * 10; }
      nx[i] = xs[i] + fx + p.random(-0.15, 0.15);
      ny[i] = ys[i] + fy + p.random(-0.15, 0.15);
    }
    const ox = [], oy = [];
    for (let i = 0; i < n; i++) {
      const j = (i + 1) % n;
      ox.push(nx[i]); oy.push(ny[i]);
      if (Math.hypot(nx[j] - nx[i], ny[j] - ny[i]) > MAX_EDGE && n + ox.length - i < MAX_NODES + 200) {
        ox.push((nx[i] + nx[j]) / 2 + p.random(-0.3, 0.3));
        oy.push((ny[i] + ny[j]) / 2 + p.random(-0.3, 0.3));
      }
    }
    // steady growth: insert a few extra nodes at random edges
    for (let g = 0; g < 3; g++) {
      const k = Math.floor(p.random(ox.length));
      const k2 = (k + 1) % ox.length;
      ox.splice(k + 1, 0, (ox[k] + ox[k2]) / 2);
      oy.splice(k + 1, 0, (oy[k] + oy[k2]) / 2);
    }
    xs = ox; ys = oy;
  }

  p.setup = function() {
    p.createCanvas(800, 600);
    seed();
  };

  p.draw = function() {
    p.background('#170f18');
    if (fadeStart < 0) {
      step();
      step();
      if (xs.length > MAX_NODES) fadeStart = p.frameCount;
    }
    let alpha = 1;
    if (fadeStart >= 0) {
      const u = (p.frameCount - fadeStart) / 150;
      alpha = u < 0.6 ? 1 : 1 - (u - 0.6) / 0.4;
      if (u >= 1) seed();
    }
    p.translate(400, 300);
    p.fill(107, 16, 48, 255 * alpha);
    p.stroke(255, 179, 212, 255 * alpha);
    p.strokeWeight(1.6);
    p.beginShape();
    for (let i = 0; i < xs.length; i++) p.vertex(xs[i], ys[i]);
    p.endShape(p.CLOSE);
  };
};
