// Genuary Day 27: "Lifeform"
// Three glowing jellyfish drift through deep water. Each bell contracts in a
// pulse that pushes it upward, then relaxes and drifts down. Bells are layers
// of translucent membrane lit from within: radial glow, folded ribs, a bright
// rim. Tentacles are rope chains that trail with drag. The nearest animal is
// sharp; the far ones are softened by the water. Marine snow falls past.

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
    jellies.push(Object.assign(makeJelly(220, 380, 1.0, 0.009), { tint: [236, 186, 110], blur: 1.2 }));
    jellies.push(Object.assign(makeJelly(520, 260, 1.35, 0.007), { tint: [255, 222, 170], blur: 0 }));
    jellies.push(Object.assign(makeJelly(680, 470, 0.75, 0.012), { tint: [150, 120, 230], blur: 2.5 }));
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
      p.blendMode(p.ADD);
      for (let s = 1; s < SEGS; s++) {
        const f = 1 - s / SEGS;
        p.stroke(j.tint[0], j.tint[1], j.tint[2], 120 * f);
        p.strokeWeight((k % 3 === 1 ? 2.2 : 1.1) * j.size);
        p.line(ch[s - 1].x, ch[s - 1].y, ch[s].x, ch[s].y);
      }
      p.blendMode(p.BLEND);
    }

    // bell: drawn with the raw canvas API for gradients, blur and additive light
    const W = 60 * j.size * (1 - 0.22 * j.contract);
    const H = 55 * j.size * (1 + 0.15 * j.contract);
    const ctx = p.drawingContext;
    const glow = 0.75 + 0.25 * j.contract;
    ctx.save();
    ctx.globalCompositeOperation = 'lighter';
    if (j.blur) ctx.filter = 'blur(' + j.blur + 'px)';

    // halo in the water
    let g = ctx.createRadialGradient(j.x, j.y - H * 0.4, 0, j.x, j.y - H * 0.4, W * 2.2);
    g.addColorStop(0, `rgba(${j.tint[0]},${j.tint[1]},${j.tint[2]},${0.16 * glow})`);
    g.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = g;
    ctx.fillRect(j.x - W * 2.4, j.y - H * 0.4 - W * 2.4, W * 4.8, W * 4.8);

    // membrane: lit from the crown down, fading toward the scalloped margin
    const bell = () => {
      ctx.beginPath();
      for (let i = 0; i <= 40; i++) {
        const a = Math.PI + (i / 40) * Math.PI;
        const x = j.x + Math.cos(a) * W, y = j.y + Math.sin(a) * H;
        i ? ctx.lineTo(x, y) : ctx.moveTo(x, y);
      }
      for (let i = 0; i <= 24; i++) {
        const u = i / 24;
        ctx.lineTo(j.x + W - u * 2 * W, j.y + 5 * j.size * Math.abs(Math.sin(u * Math.PI * 6 + t * 3)));
      }
      ctx.closePath();
    };
    g = ctx.createRadialGradient(j.x, j.y - H * 0.75, 0, j.x, j.y - H * 0.3, W * 1.15);
    g.addColorStop(0, `rgba(255,246,228,${0.55 * glow})`);
    g.addColorStop(0.45, `rgba(${j.tint[0]},${j.tint[1]},${j.tint[2]},${0.32 * glow})`);
    g.addColorStop(1, `rgba(${j.tint[0] * 0.5 | 0},${j.tint[1] * 0.5 | 0},${j.tint[2] * 0.5 | 0},0.08)`);
    bell();
    ctx.fillStyle = g;
    ctx.fill();

    // ribs: the folds of the bell, curving from crown to margin
    ctx.lineWidth = 0.9;
    for (let r = 1; r < 10; r++) {
      const u = r / 10;
      const xm = j.x - W + u * 2 * W;
      ctx.strokeStyle = `rgba(255,240,210,${0.12 + 0.1 * Math.sin(u * Math.PI)})`;
      ctx.beginPath();
      ctx.moveTo(j.x + (xm - j.x) * 0.15, j.y - H * 0.95);
      ctx.quadraticCurveTo(xm * 0.9 + j.x * 0.1, j.y - H * 0.55, xm, j.y + 2);
      ctx.stroke();
    }

    // inner organs: four soft lobes around the crown
    for (let k = 0; k < 4; k++) {
      const a = (k / 4) * Math.PI * 2 + t * 0.3;
      const ox = j.x + Math.cos(a) * W * 0.22, oy = j.y - H * 0.5 + Math.sin(a) * H * 0.1;
      g = ctx.createRadialGradient(ox, oy, 0, ox, oy, W * 0.24);
      g.addColorStop(0, `rgba(255,214,150,${0.35 * glow})`);
      g.addColorStop(1, 'rgba(0,0,0,0)');
      ctx.fillStyle = g;
      ctx.fillRect(ox - W * 0.3, oy - W * 0.3, W * 0.6, W * 0.6);
    }

    // rim light on the outer edge
    bell();
    ctx.shadowColor = `rgba(${j.tint[0]},${j.tint[1]},${j.tint[2]},0.9)`;
    ctx.shadowBlur = 12;
    ctx.strokeStyle = `rgba(255,244,222,${0.6 * glow})`;
    ctx.lineWidth = 1.3;
    ctx.stroke();
    ctx.restore();
  }

  p.draw = function() {
    const t = p.frameCount * 0.01;
    // deep water: light from far above, falling off into black
    const ctx = p.drawingContext;
    const bg = ctx.createLinearGradient(0, 0, 0, 600);
    bg.addColorStop(0, '#1c1712');
    bg.addColorStop(0.45, '#0b0907');
    bg.addColorStop(1, '#030202');
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, 800, 600);
    p.noStroke();
    for (const s of snow) {
      s.y += s.s;
      if (s.y > 605) { s.y = -5; s.x = p.random(800); }
      p.fill(249, 235, 204, 30 + 50 * s.s);
      p.circle(s.x + Math.sin(t + s.y * 0.02) * 3, s.y, s.r);
    }
    for (const j of jellies) update(j, t);
    for (const j of jellies) drawJelly(j, t);
  };
};
