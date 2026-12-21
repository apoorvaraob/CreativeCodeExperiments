// Genuary Day 27: "Lifeform"
// Three glowing jellyfish. Each bell contracts in a pulse that pushes it
// upward, then relaxes and drifts down. Tentacles are rope chains that trail
// behind with drag. Marine snow falls through the dark.

let genuary_day27 = function(p) {
  const SEGS = 22, SEG_LEN = 6, TENTACLES = 9;
  const jellies = [];
  const snow = [];

  function makeJelly(x, y, size, speed) {
    const j = { x, y, vy: 0, size, speed, phase: p.random(), tent: [] };
    for (let k = 0; k < TENTACLES; k++) {
      const chain = [];
      for (let s = 0; s < SEGS; s++) chain.push({ x, y: y + s * SEG_LEN, ox: x, oy: y + s * SEG_LEN });
      j.tent.push(chain);
    }
    return j;
  }

  p.setup = function() {
    p.createCanvas(800, 600);
    jellies.push(makeJelly(220, 380, 1.0, 0.009));
    jellies.push(makeJelly(520, 260, 1.35, 0.007));
    jellies.push(makeJelly(680, 470, 0.75, 0.012));
    for (let i = 0; i < 90; i++) snow.push({ x: p.random(800), y: p.random(600), s: p.random(0.15, 0.5), r: p.random(1, 2.5) });
  };

  function update(j, t) {
    j.phase = (j.phase + j.speed) % 1;
    const c = j.phase < 0.25 ? Math.sin((j.phase / 0.25) * Math.PI) : 0;
    j.vy -= c * 0.09 * j.size;
    j.vy += 0.012;
    j.vy *= 0.96;
    const prevX = j.x, prevY = j.y;
    j.y += j.vy;
    j.x += (p.noise(j.speed * 100, t * 0.4) - 0.5) * 0.8;
    j.x = Math.max(60, Math.min(740, j.x));
    if (j.y < -140 * j.size) {
      const dy = 600 + 260 * j.size;
      j.y += dy;
      for (const ch of j.tent) for (const q of ch) { q.y += dy; q.oy += dy; }
    }
    j.contract = c;
    return [j.x - prevX, j.y - prevY];
  }

  function rimPoint(j, k) {
    const W = 60 * j.size * (1 - 0.22 * j.contract);
    const u = k / (TENTACLES - 1);
    return [j.x - W * 0.85 + u * W * 1.7, j.y + 4 * j.size];
  }

  function drawJelly(j, t) {
    // tentacles: verlet rope with drag
    for (let k = 0; k < TENTACLES; k++) {
      const ch = j.tent[k];
      const anchor = rimPoint(j, k);
      ch[0].x = anchor[0]; ch[0].y = anchor[1];
      for (let s = 1; s < SEGS; s++) {
        const q = ch[s];
        const vx = (q.x - q.ox) * 0.9, vy = (q.y - q.oy) * 0.9;
        q.ox = q.x; q.oy = q.y;
        q.x += vx + Math.sin(t * 2 + s * 0.4 + k) * 0.08;
        q.y += vy + 0.06;
      }
      for (let iter = 0; iter < 2; iter++) {
        for (let s = 1; s < SEGS; s++) {
          const a = ch[s - 1], b = ch[s];
          const dx = b.x - a.x, dy = b.y - a.y;
          const d = Math.hypot(dx, dy) || 1;
          const L = SEG_LEN * j.size;
          b.x = a.x + (dx / d) * L;
          b.y = a.y + (dy / d) * L;
        }
      }
      p.noFill();
      for (let s = 1; s < SEGS; s++) {
        p.stroke(255, 179, 212, 150 * (1 - s / SEGS));
        p.strokeWeight(1.4);
        p.line(ch[s - 1].x, ch[s - 1].y, ch[s].x, ch[s].y);
      }
    }

    // bell
    const W = 60 * j.size * (1 - 0.22 * j.contract);
    const H = 55 * j.size * (1 + 0.15 * j.contract);
    p.blendMode(p.ADD);
    p.noStroke();
    p.fill(226, 69, 123, 30);
    p.ellipse(j.x, j.y - H * 0.4, W * 3.2, H * 2.6);
    p.blendMode(p.BLEND);
    p.fill(226, 69, 123, 150);
    p.stroke(255, 198, 222, 220);
    p.strokeWeight(1.5);
    p.beginShape();
    for (let i = 0; i <= 40; i++) {
      const a = Math.PI + (i / 40) * Math.PI;
      p.vertex(j.x + Math.cos(a) * W, j.y + Math.sin(a) * H);
    }
    for (let i = 0; i <= 24; i++) {
      const u = i / 24;
      p.vertex(j.x + W - u * 2 * W, j.y + 5 * j.size * Math.abs(Math.sin(u * Math.PI * 6 + t * 3)));
    }
    p.endShape(p.CLOSE);
    p.noStroke();
    p.fill(255, 198, 222, 90);
    p.ellipse(j.x, j.y - H * 0.45, W * 0.9, H * 0.6);
  }

  p.draw = function() {
    p.background('#170f18');
    const t = p.frameCount * 0.01;
    p.noStroke();
    for (const s of snow) {
      s.y += s.s;
      if (s.y > 605) { s.y = -5; s.x = p.random(800); }
      p.fill(255, 198, 222, 45);
      p.circle(s.x + Math.sin(t + s.y * 0.02) * 3, s.y, s.r);
    }
    for (const j of jellies) update(j, t);
    for (const j of jellies) drawJelly(j, t);
  };
};
