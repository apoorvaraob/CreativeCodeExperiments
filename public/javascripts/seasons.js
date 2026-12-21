// Seasons: the gallery's pieces merged into one 3D scene. A recursive tree
// grows in, cupped rose-curve flowers blossom on its tips and fade, a
// harmonograph ribbon winds around it, soft clouds drift behind, and
// motes fall through the air - all recolored as the palette cycles
// spring -> summer -> autumn -> winter.

let seasons_sketch = function(p) {
  const SEASONS = [
    { bg: '#1b1420', colors: ['#f7b8d6', '#ff8fc7', '#c9e4a6', '#fff1c1', '#e58fb5'] },
    { bg: '#1c1216', colors: ['#ffb347', '#ff6f61', '#ffd56b', '#4fc1a6', '#e94f7a'] },
    { bg: '#1d120e', colors: ['#e8902c', '#c2410c', '#d9a441', '#8c1844', '#f2c14e'] },
    { bg: '#12131d', colors: ['#c9d8f0', '#8fa9d6', '#eef1f7', '#9b7fb8', '#6b7fb8'] },
  ];
  const SEASON_FRAMES = 540;
  const BLEND_START = 0.7;
  const MAX_DEPTH = 7;
  const BLOOM_COUNT = 70;
  const MOTE_COUNT = 140;
  const MOTE_FALL = [0.35, -0.25, 0.9, 0.5];
  const TRUNK = [43, 20, 24];

  let palettes, bgs;
  let byDepth = [];
  let tips = [];
  let blooms = [];
  let motes = [];
  let clouds = [];
  let ribbonPhase;
  let growth = 0;

  const lerp3 = (a, b, t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t];
  const norm = v => {
    const m = Math.hypot(v[0], v[1], v[2]) || 1;
    return [v[0] / m, v[1] / m, v[2] / m];
  };
  const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];

  function bend(dir, tilt, spin) {
    const ref = Math.abs(dir[1]) < 0.9 ? [0, 1, 0] : [1, 0, 0];
    const u = norm(cross(dir, ref));
    const v = cross(dir, u);
    const s = Math.sin(tilt);
    const c = Math.cos(tilt);
    const cs = Math.cos(spin);
    const sn = Math.sin(spin);
    return norm([
      dir[0] * c + (u[0] * cs + v[0] * sn) * s,
      dir[1] * c + (u[1] * cs + v[1] * sn) * s,
      dir[2] * c + (u[2] * cs + v[2] * sn) * s,
    ]);
  }

  function growTree(start, dir, len, depth) {
    const end = [start[0] + dir[0] * len, start[1] + dir[1] * len, start[2] + dir[2] * len];
    byDepth[depth].push({ a: start, b: end });
    if (depth === MAX_DEPTH) {
      tips.push(end);
      return;
    }
    const n = depth < 2 ? 3 : 2;
    const twist = p.random(p.TWO_PI);
    for (let i = 0; i < n; i++) {
      const next = bend(dir, p.random(0.3, 0.6), twist + (p.TWO_PI / n) * i);
      growTree(end, next, len * p.random(0.66, 0.76), depth + 1);
    }
  }

  function seasonState() {
    const f = p.frameCount / SEASON_FRAMES;
    const idx = Math.floor(f) % 4;
    const frac = f - Math.floor(f);
    const blend = frac < BLEND_START ? 0 : (frac - BLEND_START) / (1 - BLEND_START);
    return { idx, next: (idx + 1) % 4, blend };
  }

  function seasonColor(s, slot) {
    return lerp3(palettes[s.idx][slot], palettes[s.next][slot], s.blend);
  }

  function pickColor(s) {
    const pal = p.random() < s.blend ? palettes[s.next] : palettes[s.idx];
    return p.random(pal);
  }

  function newBloom(s, initial) {
    const tip = p.random(tips);
    return {
      pos: [tip[0] + p.random(-8, 8), tip[1] + p.random(-8, 8), tip[2] + p.random(-8, 8)],
      k: p.random([2, 3, 4, 5]),
      size: p.random(10, 26),
      col: pickColor(s),
      age: initial ? -Math.floor(p.random(0, 240)) : -Math.floor(p.random(0, 40)),
      life: p.random(100, 220),
      rx: p.random(p.TWO_PI),
      ry: p.random(p.TWO_PI),
      rz: p.random(p.TWO_PI),
      spin: p.random(-0.02, 0.02),
    };
  }

  function roseFan(r, k, cup, offset) {
    p.beginShape(p.TRIANGLE_FAN);
    p.vertex(0, 0, 0);
    for (let i = 0; i <= 64; i++) {
      const a = (i / 64) * p.TWO_PI;
      const rr = r * Math.abs(Math.cos(k * (a + offset)));
      p.vertex(rr * Math.cos(a), rr * Math.sin(a), (cup * rr * rr) / Math.max(r, 1));
    }
    p.endShape();
  }

  function drawBloom(b) {
    if (b.age < 0) return;
    const t = b.age / b.life;
    const open = t < 0.35 ? 1 - Math.pow(1 - t / 0.35, 3) : 1;
    const fade = t < 0.6 ? 1 : 1 - (t - 0.6) / 0.4;
    const r = b.size * open * (1 + Math.max(0, t - 0.6) * 0.6);
    const inner = lerp3(b.col, [255, 255, 255], 0.45);

    p.push();
    p.translate(b.pos[0], b.pos[1], b.pos[2]);
    p.rotateX(b.rx);
    p.rotateY(b.ry + b.age * b.spin);
    p.rotateZ(b.rz);
    p.fill(b.col[0], b.col[1], b.col[2], 190 * fade);
    roseFan(r, b.k, 0.9, 0);
    p.fill(inner[0], inner[1], inner[2], 170 * fade);
    roseFan(r * 0.5, b.k, 1.4, p.PI / (4 * b.k));
    p.fill(255, 244, 214, 220 * fade);
    p.sphere(Math.max(r * 0.12, 0.5), 6, 4);
    p.pop();
  }

  function drawClouds(s) {
    const c = lerp3(seasonColor(s, 3), [255, 255, 255], 0.35);
    p.push();
    p.translate(0, 0, -420);
    for (const cl of clouds) {
      cl.x += cl.speed;
      if (cl.x > 700) cl.x = -700;
      const wobble = 20 * (p.noise(cl.seed, p.frameCount * 0.004) - 0.5);
      for (let i = 0; i < 4; i++) {
        const k = 1 - i * 0.2;
        p.fill(c[0], c[1], c[2], 14);
        p.ellipse(cl.x + wobble, cl.y, cl.w * k, cl.h * k, 24);
      }
    }
    p.pop();
  }

  function ribbonPoint(u) {
    return [
      300 * Math.sin(2.01 * u + ribbonPhase[0]),
      -40 + 170 * Math.sin(3.0 * u + ribbonPhase[1]),
      300 * Math.sin(2.49 * u + ribbonPhase[2]),
    ];
  }

  function drawRibbon(s) {
    const head = p.frameCount * 0.012;
    const span = 3.2;
    const chunks = 12;
    const samples = 14;
    p.noFill();
    for (let ci = 0; ci < chunks; ci++) {
      const recency = (ci + 1) / chunks;
      const c = seasonColor(s, Math.min(4, Math.floor(recency * 5)));
      p.stroke(c[0], c[1], c[2], 230 * recency);
      p.strokeWeight(0.5 + 2.5 * recency);
      const t0 = head - span + (span / chunks) * ci;
      p.beginShape(p.LINES);
      for (let j = 0; j < samples; j++) {
        const a = ribbonPoint(t0 + (span / chunks) * (j / samples));
        const b = ribbonPoint(t0 + (span / chunks) * ((j + 1) / samples));
        p.vertex(a[0], a[1], a[2]);
        p.vertex(b[0], b[1], b[2]);
      }
      p.endShape();
    }
  }

  function drawTree(s) {
    const tip = seasonColor(s, 0);
    const reach = growth * (MAX_DEPTH + 1);
    p.noFill();
    for (let d = 0; d <= MAX_DEPTH; d++) {
      const frac = p.constrain(reach - d, 0, 1);
      if (frac <= 0) break;
      const c = lerp3(TRUNK, tip, d / MAX_DEPTH);
      p.stroke(c[0], c[1], c[2], 235);
      p.strokeWeight(p.map(d, 0, MAX_DEPTH, 5, 1));
      p.beginShape(p.LINES);
      for (const seg of byDepth[d]) {
        p.vertex(seg.a[0], seg.a[1], seg.a[2]);
        p.vertex(
          seg.a[0] + (seg.b[0] - seg.a[0]) * frac,
          seg.a[1] + (seg.b[1] - seg.a[1]) * frac,
          seg.a[2] + (seg.b[2] - seg.a[2]) * frac
        );
      }
      p.endShape();
    }
  }

  function drawMotes(s) {
    const fall = p.lerp(MOTE_FALL[s.idx], MOTE_FALL[s.next], s.blend);
    for (const m of motes) {
      m.y += fall * m.speed;
      m.x += Math.sin(p.frameCount * 0.01 + m.seed) * 0.3;
      if (m.y > 320) m.y = -320;
      if (m.y < -320) m.y = 320;
    }
    p.strokeWeight(3.5);
    for (let slot = 0; slot < 5; slot++) {
      const c = seasonColor(s, slot);
      p.stroke(c[0], c[1], c[2], 160);
      p.beginShape(p.POINTS);
      for (const m of motes) {
        if (m.slot === slot) p.vertex(m.x, m.y, m.z);
      }
      p.endShape();
    }
  }

  p.setup = function() {
    p.createCanvas(800, 600, p.WEBGL);
    p.setAttributes({ antialias: true, alpha: false });
    p.frameRate(30);

    palettes = SEASONS.map(s => s.colors.map(h => p.color(h).levels.slice(0, 3)));
    bgs = SEASONS.map(s => p.color(s.bg).levels.slice(0, 3));

    for (let d = 0; d <= MAX_DEPTH; d++) byDepth.push([]);
    growTree([0, 300, 0], [0, -1, 0], 128, 0);

    const s = seasonState();
    for (let i = 0; i < BLOOM_COUNT; i++) blooms.push(newBloom(s, true));
    for (let i = 0; i < MOTE_COUNT; i++) {
      motes.push({
        x: p.random(-380, 380),
        y: p.random(-320, 320),
        z: p.random(-380, 380),
        speed: p.random(0.6, 1.4),
        seed: p.random(1000),
        slot: i % 5,
      });
    }
    for (let i = 0; i < 6; i++) {
      clouds.push({
        x: p.random(-700, 700),
        y: p.random(-420, -60),
        w: p.random(320, 560),
        h: p.random(110, 190),
        speed: p.random(0.2, 0.5),
        seed: p.random(1000),
      });
    }
    ribbonPhase = [p.random(p.TWO_PI), p.random(p.TWO_PI), p.random(p.TWO_PI)];
  };

  p.draw = function() {
    const s = seasonState();
    const bg = lerp3(bgs[s.idx], bgs[s.next], s.blend);
    p.background(bg[0], bg[1], bg[2]);
    // Depth test off so the fading, translucent layers blend in draw order.
    p.drawingContext.disable(p.drawingContext.DEPTH_TEST);

    growth = Math.min(1, growth + 1 / 150);

    p.noStroke();
    drawClouds(s);

    p.rotateX(-0.22 + 0.05 * Math.sin(p.frameCount * 0.004));
    p.rotateY(p.frameCount * 0.0035);

    drawRibbon(s);
    drawTree(s);

    p.noStroke();
    for (let i = 0; i < blooms.length; i++) {
      const b = blooms[i];
      if (growth > 0.7) b.age++;
      if (b.age > b.life) blooms[i] = newBloom(s, false);
      else drawBloom(b);
    }

    drawMotes(s);
  };
};

//new p5(seasons_sketch, 'seasons');
