// Genuary Day 22: "Pen plotter ready"
// Evenly spaced flow-field lines built only from polylines (no fills), ordered
// to keep pen-up travel short, then "plotted" on screen stroke by stroke.
// On the detail page, press S to download the drawing as an SVG.

let genuary_day22 = function(p) {
  const PAPER = [246, 240, 236];
  const INK = [107, 16, 48];
  const SEP = 7, STEP = 3, MAXSTEPS = 260, MARGIN = 50;
  const SPEED = 1800;   // px of line plotted per frame
  const HOLD = 150;
  let g, paths = [], buckets, pi = 0, pk = 0, pen = [MARGIN, MARGIN], doneAt = -1;

  const key = (x, y) => Math.floor(x / SEP) + ',' + Math.floor(y / SEP);

  function crowded(x, y, id, idx) {
    const cx = Math.floor(x / SEP), cy = Math.floor(y / SEP);
    for (let dx = -1; dx <= 1; dx++) {
      for (let dy = -1; dy <= 1; dy++) {
        const b = buckets.get(cx + dx + ',' + (cy + dy));
        if (!b) continue;
        for (const q of b) {
          if (q.id === id && Math.abs(q.idx - idx) < 12) continue;
          if ((q.x - x) ** 2 + (q.y - y) ** 2 < SEP * SEP) return true;
        }
      }
    }
    return false;
  }

  function add(x, y, id, idx) {
    const k = key(x, y);
    if (!buckets.has(k)) buckets.set(k, []);
    buckets.get(k).push({ x, y, id, idx });
  }

  function build() {
    const z = p.random(1000);
    const ang = (x, y) => p.noise(x * 0.0025, y * 0.0025, z) * 4 * Math.PI;
    buckets = new Map();
    const lines = [];
    for (let attempt = 0; attempt < 1400; attempt++) {
      const sx = p.random(MARGIN, 800 - MARGIN), sy = p.random(MARGIN, 600 - MARGIN);
      const id = lines.length;
      if (crowded(sx, sy, -1, 0)) continue;
      const halves = [];
      for (const dir of [1, -1]) {
        const pts = [];
        let x = sx, y = sy;
        for (let s = 1; s < MAXSTEPS; s++) {
          const a = ang(x, y);
          x += Math.cos(a) * STEP * dir;
          y += Math.sin(a) * STEP * dir;
          if (x < MARGIN || x > 800 - MARGIN || y < MARGIN || y > 600 - MARGIN) break;
          if (crowded(x, y, id, s * dir)) break;
          pts.push([x, y, s * dir]);
        }
        halves.push(pts);
      }
      const line = [...halves[1].reverse(), [sx, sy, 0], ...halves[0]];
      if (line.length < 12) continue;
      for (const q of line) add(q[0], q[1], id, q[2]);
      lines.push(line.map(q => [q[0], q[1]]));
    }
    // greedy ordering to shorten pen-up travel
    paths = [];
    let at = [MARGIN, MARGIN];
    const left = lines.slice();
    while (left.length) {
      let best = 0, bestD = Infinity, flip = false;
      for (let i = 0; i < left.length; i++) {
        const a = left[i][0], b = left[i][left[i].length - 1];
        const da = (a[0] - at[0]) ** 2 + (a[1] - at[1]) ** 2;
        const db = (b[0] - at[0]) ** 2 + (b[1] - at[1]) ** 2;
        if (da < bestD) { bestD = da; best = i; flip = false; }
        if (db < bestD) { bestD = db; best = i; flip = true; }
      }
      const line = left.splice(best, 1)[0];
      if (flip) line.reverse();
      paths.push(line);
      at = line[line.length - 1];
    }
    g.background(...PAPER);
    pi = 0; pk = 0; doneAt = -1;
  }

  function downloadSVG() {
    const body = paths
      .map(l => `<polyline points="${l.map(q => q[0].toFixed(1) + ',' + q[1].toFixed(1)).join(' ')}"/>`)
      .join('\n');
    const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="800" height="600" viewBox="0 0 800 600">\n<g fill="none" stroke="#6b1030" stroke-width="1" stroke-linecap="round">\n${body}\n</g>\n</svg>\n`;
    const a = document.createElement('a');
    a.href = URL.createObjectURL(new Blob([svg], { type: 'image/svg+xml' }));
    a.download = 'genuary-day-22.svg';
    a.click();
    setTimeout(() => URL.revokeObjectURL(a.href), 1000);
  }

  p.setup = function() {
    p.createCanvas(800, 600);
    g = p.createGraphics(800, 600);
    g.stroke(...INK);
    g.strokeWeight(1);
    build();
  };

  p.keyPressed = function() {
    const host = p.canvas.parentElement;
    if ((p.key === 's' || p.key === 'S') && host && host.id === 'day-22') downloadSVG();
  };

  p.draw = function() {
    if (doneAt >= 0 && p.frameCount - doneAt > HOLD) build();

    let budget = SPEED;
    while (budget > 0 && pi < paths.length) {
      const line = paths[pi];
      if (pk === 0) {
        budget -= Math.hypot(line[0][0] - pen[0], line[0][1] - pen[1]) / 4;
        pen = line[0];
        pk = 1;
      }
      while (pk < line.length && budget > 0) {
        g.line(line[pk - 1][0], line[pk - 1][1], line[pk][0], line[pk][1]);
        budget -= STEP;
        pen = line[pk];
        pk++;
      }
      if (pk >= line.length) { pi++; pk = 0; }
    }
    if (pi >= paths.length && doneAt < 0) doneAt = p.frameCount;

    p.image(g, 0, 0);
    p.noFill();
    p.stroke(...INK, doneAt < 0 ? 255 : 60);
    p.strokeWeight(1.5);
    p.circle(pen[0], pen[1], 10);
  };
};
