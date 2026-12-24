// Genuary Day 15: "Invisible object (shadows only)"
// A turning cube and three orbiting spheres float above a lit floor, but only
// their shadows are drawn. The floor is polished concrete, made once from
// layered noise, aggregate flecks and saw-cut joints, and lit by a warm lamp
// that wanders overhead. Each shadow is projected from that lamp several
// times from jittered positions, to give a soft penumbra.

let genuary_day15 = function(p) {
  const PASSES = 9;
  const ALPHA = 0.18;
  const JITTER = 9;
  const CUBE = [];
  const FACES = [
    [0, 1, 3, 2], [4, 5, 7, 6], [0, 1, 5, 4],
    [2, 3, 7, 6], [0, 2, 6, 4], [1, 3, 7, 5],
  ];
  for (let i = 0; i < 8; i++) CUBE.push([i & 1 ? 1 : -1, i & 2 ? 1 : -1, i & 4 ? 1 : -1]);
  let g, floor;

  // polished concrete: cloudy trowel marks, fine grain, flecks of aggregate,
  // and saw-cut control joints, all baked into one image
  function makeFloor() {
    const img = p.createImage(800, 600);
    img.loadPixels();
    p.noiseDetail(5, 0.5);
    const joints = x => Math.min(Math.abs(x - 267), Math.abs(x - 533));
    for (let y = 0; y < 600; y++) {
      for (let x = 0; x < 800; x++) {
        const cloud = p.noise(x * 0.004, y * 0.004);
        const swirl = p.noise(x * 0.02 + cloud * 3, y * 0.02);
        const grain = Math.random();
        let v = 150 + 150 * (cloud - 0.5) + 60 * (swirl - 0.5) + 22 * (grain - 0.5);
        const dj = Math.min(joints(x), Math.abs(y - 300));
        if (dj < 1) v *= 0.62;
        else if (dj < 2) v *= 1.1;
        const i = 4 * (y * 800 + x);
        img.pixels[i] = v;
        img.pixels[i + 1] = v * 0.985;
        img.pixels[i + 2] = v * 0.96;
        img.pixels[i + 3] = 255;
      }
    }
    img.updatePixels();
    const gfx = p.createGraphics(800, 600);
    gfx.image(img, 0, 0);
    gfx.noStroke();
    for (let k = 0; k < 6000; k++) {
      const light = Math.random() < 0.5;
      gfx.fill(light ? 230 : 70, light ? 224 : 66, light ? 214 : 60, p.random(40, 120));
      gfx.circle(p.random(800), p.random(600), p.random(0.8, 2.6));
    }
    return gfx;
  }

  p.setup = function() {
    p.createCanvas(800, 600);
    g = p.createGraphics(800, 600);
    g.noStroke();
    p.frameRate(30);
    floor = makeFloor();
  };

  function rotate3(v, ax, ay, az) {
    let [x, y, z] = v;
    let c = Math.cos(ax), s = Math.sin(ax);
    [y, z] = [y * c - z * s, y * s + z * c];
    c = Math.cos(ay); s = Math.sin(ay);
    [x, z] = [x * c + z * s, -x * s + z * c];
    c = Math.cos(az); s = Math.sin(az);
    [x, y] = [x * c - y * s, x * s + y * c];
    return [x, y, z];
  }

  // project a 3D point onto the floor (z = 0) away from light L
  function project(P, L) {
    const k = L[2] / (L[2] - P[2]);
    return [L[0] + (P[0] - L[0]) * k, L[1] + (P[1] - L[1]) * k, k];
  }

  p.draw = function() {
    const t = p.frameCount * 0.01;
    const L = [400 + 160 * Math.cos(t * 0.7), 300 + 90 * Math.sin(t * 0.9), 600];

    // the floor, darkened away from the lamp's pool of light
    const ctx = p.drawingContext;
    p.image(floor, 0, 0);
    ctx.globalCompositeOperation = 'multiply';
    let lg = ctx.createRadialGradient(L[0], L[1], 0, L[0], L[1], 620);
    lg.addColorStop(0, 'rgb(255,246,228)');
    lg.addColorStop(0.35, 'rgb(168,150,124)');
    lg.addColorStop(1, 'rgb(12,10,8)');
    ctx.fillStyle = lg;
    ctx.fillRect(0, 0, 800, 600);
    // the lamp's glare on the polished surface
    ctx.globalCompositeOperation = 'lighter';
    lg = ctx.createRadialGradient(L[0] - 30, L[1] - 20, 0, L[0] - 30, L[1] - 20, 170);
    lg.addColorStop(0, 'rgba(255,226,170,0.22)');
    lg.addColorStop(1, 'rgba(255,226,170,0)');
    ctx.fillStyle = lg;
    ctx.fillRect(0, 0, 800, 600);
    ctx.globalCompositeOperation = 'source-over';
    p.noStroke();

    // the hidden objects
    const C = [400, 300, 230 + 40 * Math.sin(t * 1.3)];
    const verts = CUBE.map(v => {
      const r = rotate3(v, t * 0.9, t * 0.6, t * 0.4);
      return [C[0] + r[0] * 60, C[1] + r[1] * 60, C[2] + r[2] * 60];
    });
    const spheres = [];
    for (let k = 0; k < 3; k++) {
      const a = t * 1.1 + (k * p.TWO_PI) / 3;
      spheres.push([C[0] + 190 * Math.cos(a), C[1] + 120 * Math.sin(a), 160 + 70 * Math.sin(t * 1.7 + k)]);
    }

    // soft shadows: one opaque pass per jittered light, blended with low alpha
    for (let j = 0; j < PASSES; j++) {
      const ja = (j / PASSES) * p.TWO_PI;
      const Lj = [L[0] + JITTER * Math.cos(ja), L[1] + JITTER * Math.sin(ja), L[2]];
      g.clear();
      g.fill(10, 7, 5);
      const proj = verts.map(v => project(v, Lj));
      for (const face of FACES) {
        g.beginShape();
        for (const idx of face) g.vertex(proj[idx][0], proj[idx][1]);
        g.endShape(g.CLOSE);
      }
      for (const s of spheres) {
        const sp = project(s, Lj);
        g.circle(sp[0], sp[1], 48 * sp[2]);
      }
      ctx.globalAlpha = ALPHA;
      p.image(g, 0, 0);
      ctx.globalAlpha = 1;
    }
  };
};
