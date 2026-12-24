// Genuary Day 17: "Wallpaper group"
// One animated motif repeated under four of the seventeen wallpaper groups:
// p1 (translations), p2 (half-turns), p4m (square, with mirrors) and
// p6m (hexagonal, with mirrors). Each group's point symmetries are applied
// at every lattice point.

let genuary_day17 = function(p) {
  const DURATION = 420;
  const FADE = 40;
  const dihedral = n => {
    const ops = [];
    for (let k = 0; k < n; k++) {
      ops.push([(k * p.TWO_PI) / n, false]);
      ops.push([(k * p.TWO_PI) / n, true]);
    }
    return ops;
  };
  let GROUPS;

  p.setup = function() {
    p.createCanvas(800, 600);
    p.frameRate(30);
    GROUPS = [
      { name: 'p1', hex: false, S: 110, ops: [[0, false]] },
      { name: 'p2', hex: false, S: 110, ops: [[0, false], [p.PI, false]] },
      { name: 'p4m', hex: false, S: 130, ops: dihedral(4) },
      { name: 'p6m', hex: true, S: 150, ops: dihedral(6) },
    ];
  };

  function motif(S, t) {
    const s = S * 0.8;
    p.noFill();
    p.stroke(209, 165, 86);
    p.strokeWeight(3);
    p.bezier(
      0.12 * s, 0.05 * s,
      (0.3 + 0.15 * Math.sin(t)) * s, (0.35 + 0.15 * Math.cos(t * 0.8)) * s,
      (0.6 + 0.1 * Math.cos(t * 1.1)) * s, (-0.05 + 0.2 * Math.sin(t * 0.7)) * s,
      0.85 * s, 0.3 * s
    );
    p.noStroke();
    p.fill(247, 228, 187);
    p.circle((0.55 + 0.1 * Math.sin(t * 1.3)) * s, 0.2 * s, (0.16 + 0.06 * Math.sin(t * 2)) * s);
    p.fill(149, 110, 47);
    const r = 0.5 + 0.3 * Math.sin(t * 0.9);
    p.triangle(0.2 * s, 0.25 * s, (0.2 + 0.18 * r) * s, 0.22 * s, 0.28 * s, 0.42 * s);
  }

  p.draw = function() {
    p.background('#12100d');
    const gi = Math.floor(p.frameCount / DURATION) % GROUPS.length;
    const f = p.frameCount % DURATION;
    const G = GROUPS[gi];
    const t = p.frameCount * 0.03;
    const a = [G.S, 0];
    const b = G.hex ? [G.S / 2, (G.S * Math.sqrt(3)) / 2] : [0, G.S];

    for (let i = -10; i <= 10; i++) {
      for (let j = -10; j <= 10; j++) {
        const x = 400 + i * a[0] + j * b[0];
        const y = 300 + i * a[1] + j * b[1];
        if (x < -G.S || x > p.width + G.S || y < -G.S || y > p.height + G.S) continue;
        for (const [rot, flip] of G.ops) {
          p.push();
          p.translate(x, y);
          p.rotate(rot);
          if (flip) p.scale(1, -1);
          motif(G.S, t);
          p.pop();
        }
      }
    }

    let fade = 0;
    if (f < FADE) fade = 1 - f / FADE;
    else if (f > DURATION - FADE) fade = (f - (DURATION - FADE)) / FADE;
    if (fade > 0) {
      p.noStroke();
      p.fill(18, 16, 13, 255 * fade);
      p.rect(0, 0, p.width, p.height);
    }

    p.noStroke();
    p.fill(18, 16, 13, 230);
    p.rect(24, 548, 74, 28, 14);
    p.fill(247, 228, 187);
    p.textFont('Inter, sans-serif');
    p.textSize(14);
    p.textAlign(p.CENTER, p.CENTER);
    p.text(G.name, 61, 562);
  };
};
