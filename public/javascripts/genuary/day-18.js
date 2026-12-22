// Genuary Day 18: "Unexpected path"
// Truchet tiles: each square holds one of two pairs of quarter-circle arcs,
// which always join into continuous paths. Three travelers follow the paths
// while tiles keep flipping ahead of them, rerouting them without warning.

let genuary_day18 = function(p) {
  const S = 50, COLS = 16, ROWS = 12;
  const SPEED = 0.06;
  const TRAIL = 260;
  const STEP = { N: [0, -1], E: [1, 0], S: [0, 1], W: [-1, 0] };
  const OPP = { N: 'S', S: 'N', E: 'W', W: 'E' };
  // type 0 joins N-E and S-W, type 1 joins N-W and S-E
  const EXIT = [
    { N: 'E', E: 'N', S: 'W', W: 'S' },
    { N: 'W', W: 'N', S: 'E', E: 'S' },
  ];
  const COLORS = [[255, 179, 212], [226, 69, 123], [255, 140, 184]];
  let tiles = [], flipped = [], walkers = [];

  p.setup = function() {
    p.createCanvas(800, 600);
    for (let k = 0; k < COLS * ROWS; k++) {
      tiles.push(p.random() < 0.5 ? 0 : 1);
      flipped.push(-999);
    }
    for (let w = 0; w < 3; w++) {
      walkers.push({ i: Math.floor(p.random(COLS)), j: Math.floor(p.random(ROWS)), entry: 'W', u: 0, trail: [], col: COLORS[w] });
    }
  };

  function mid(i, j, e) {
    const x0 = i * S, y0 = j * S;
    if (e === 'N') return [x0 + S / 2, y0];
    if (e === 'S') return [x0 + S / 2, y0 + S];
    if (e === 'E') return [x0 + S, y0 + S / 2];
    return [x0, y0 + S / 2];
  }

  function arcPoint(i, j, a, b, u) {
    const cx = i * S + (a === 'E' || b === 'E' ? S : 0);
    const cy = j * S + (a === 'S' || b === 'S' ? S : 0);
    const m0 = mid(i, j, a), m1 = mid(i, j, b);
    const a0 = Math.atan2(m0[1] - cy, m0[0] - cx);
    let da = Math.atan2(m1[1] - cy, m1[0] - cx) - a0;
    if (da > Math.PI) da -= p.TWO_PI;
    if (da < -Math.PI) da += p.TWO_PI;
    const ang = a0 + da * u;
    return [cx + (S / 2) * Math.cos(ang), cy + (S / 2) * Math.sin(ang)];
  }

  function step(w) {
    w.u += SPEED;
    while (w.u >= 1) {
      w.u -= 1;
      const exit = EXIT[tiles[w.j * COLS + w.i]][w.entry];
      let ni = w.i + STEP[exit][0], nj = w.j + STEP[exit][1];
      if (ni < 0 || nj < 0 || ni >= COLS || nj >= ROWS) {
        ni = (ni + COLS) % COLS;
        nj = (nj + ROWS) % ROWS;
        w.trail.push(null);
      }
      w.i = ni; w.j = nj;
      w.entry = OPP[exit];
    }
    const exit = EXIT[tiles[w.j * COLS + w.i]][w.entry];
    w.trail.push(arcPoint(w.i, w.j, w.entry, exit, w.u));
    while (w.trail.length > TRAIL) w.trail.shift();
  }

  p.draw = function() {
    p.background('#170f18');

    // flip a tile now and then, never one a traveler is inside
    if (p.random() < 0.4) {
      const k = Math.floor(p.random(COLS * ROWS));
      if (!walkers.some(w => w.j * COLS + w.i === k)) {
        tiles[k] ^= 1;
        flipped[k] = p.frameCount;
      }
    }

    p.noFill();
    for (let j = 0; j < ROWS; j++) {
      for (let i = 0; i < COLS; i++) {
        const k = j * COLS + i;
        const age = Math.min(1, (p.frameCount - flipped[k]) / 30);
        p.stroke(74 + 89 * (1 - age), 14 + 19 * (1 - age), 38 + 48 * (1 - age));
        p.strokeWeight(2);
        const x0 = i * S, y0 = j * S;
        if (tiles[k] === 0) {
          p.arc(x0 + S, y0, S, S, p.HALF_PI, p.PI);
          p.arc(x0, y0 + S, S, S, -p.HALF_PI, 0);
        } else {
          p.arc(x0, y0, S, S, 0, p.HALF_PI);
          p.arc(x0 + S, y0 + S, S, S, p.PI, p.PI + p.HALF_PI);
        }
      }
    }

    for (const w of walkers) {
      step(w);
      const n = w.trail.length;
      p.strokeWeight(3);
      for (let k = 1; k < n; k++) {
        const a = w.trail[k - 1], b = w.trail[k];
        if (!a || !b) continue;
        p.stroke(w.col[0], w.col[1], w.col[2], 255 * (k / n));
        p.line(a[0], a[1], b[0], b[1]);
      }
      const head = w.trail[n - 1];
      if (head) {
        p.noStroke();
        p.fill(w.col[0], w.col[1], w.col[2], 60);
        p.circle(head[0], head[1], 22);
        p.fill(255, 235, 244);
        p.circle(head[0], head[1], 7);
        p.noFill();
      }
    }
  };
};
