// Genuary Day 15: "Invisible object (shadows only)"
// A turning cube and three orbiting spheres float above a lit floor, but only
// their shadows are drawn. Each shadow is projected from a moving point light,
// several times from jittered light positions, to give a soft penumbra.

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
  let g;

  p.setup = function() {
    p.createCanvas(800, 600);
    g = p.createGraphics(800, 600);
    g.noStroke();
    p.frameRate(30);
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

    // the floor and its pool of light
    p.background(48, 22, 38);
    p.noStroke();
    for (let i = 24; i > 0; i--) {
      p.fill(255, 170, 205, 9);
      p.circle(L[0], L[1], 1200 * (i / 24));
    }
    p.stroke(255, 200, 225, 16);
    p.strokeWeight(1);
    for (let x = 0; x <= 800; x += 50) p.line(x, 0, x, 600);
    for (let y = 0; y <= 600; y += 50) p.line(0, y, 800, y);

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
      g.fill(30, 6, 18);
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
      p.drawingContext.globalAlpha = ALPHA;
      p.image(g, 0, 0);
      p.drawingContext.globalAlpha = 1;
    }
  };
};
