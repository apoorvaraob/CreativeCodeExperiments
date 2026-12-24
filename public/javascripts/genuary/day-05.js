// Genuary Day 5: "Write 'Genuary' (no fonts)"
// Each letter is a few points on a 4x6 grid joined into strokes. A glowing
// pen writes the word stroke by stroke, holds it, then lets it fade.

let genuary_day05 = function(p) {
  const GLYPHS = {
    G: [[[4, 1], [3, 0], [1, 0], [0, 1], [0, 5], [1, 6], [3, 6], [4, 5], [4, 3], [2, 3]]],
    E: [[[4, 0], [0, 0], [0, 6], [4, 6]], [[0, 3], [3, 3]]],
    N: [[[0, 6], [0, 0], [4, 6], [4, 0]]],
    U: [[[0, 0], [0, 5], [1, 6], [3, 6], [4, 5], [4, 0]]],
    A: [[[0, 6], [0, 2], [2, 0], [4, 2], [4, 6]], [[0, 4], [4, 4]]],
    R: [[[0, 6], [0, 0], [3, 0], [4, 1], [4, 2], [3, 3], [0, 3]], [[2, 3], [4, 6]]],
    Y: [[[0, 0], [2, 3], [4, 0]], [[2, 3], [2, 6]]],
  };
  const WORD = 'GENUARY';
  const UNIT = 17;
  const CYCLE = 330;
  const PASSES = [
    { weight: 16, alpha: 25, color: [199, 157, 82] },
    { weight: 8, alpha: 70, color: [243, 214, 155] },
    { weight: 3, alpha: 255, color: [252, 244, 227] },
  ];
  let strokes = [];
  let total = 0;

  const easeInOut = t => (t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2);

  p.setup = function() {
    p.createCanvas(800, 600);
    const wordWidth = (WORD.length * 4 + (WORD.length - 1) * 2) * UNIT;
    const x0 = (p.width - wordWidth) / 2;
    const y0 = (p.height - 6 * UNIT) / 2;
    WORD.split('').forEach((ch, li) => {
      for (const pts of GLYPHS[ch]) {
        const s = pts.map(([gx, gy]) => [x0 + (li * 6 + gx) * UNIT, y0 + gy * UNIT]);
        const lens = [];
        for (let i = 1; i < s.length; i++) lens.push(Math.hypot(s[i][0] - s[i - 1][0], s[i][1] - s[i - 1][1]));
        strokes.push({ pts: s, lens });
        total += lens.reduce((a, b) => a + b, 0);
      }
    });
  };

  p.draw = function() {
    p.background('#12100d');
    const f = p.frameCount % CYCLE;
    const progress = f < 180 ? easeInOut(f / 180) : 1;
    const fade = f < 270 ? 1 : 1 - (f - 270) / 60;

    const wobbly = strokes.map((s, si) =>
      s.pts.map(([x, y], vi) => [
        x + (p.noise(si * 10 + vi, p.frameCount * 0.03) - 0.5) * 3,
        y + (p.noise(si * 10 + vi + 100, p.frameCount * 0.03) - 0.5) * 3,
      ])
    );

    p.noFill();
    p.strokeCap(p.ROUND);
    p.strokeJoin(p.ROUND);
    let pen = null;
    for (const pass of PASSES) {
      p.stroke(pass.color[0], pass.color[1], pass.color[2], pass.alpha * fade);
      p.strokeWeight(pass.weight);
      let remaining = progress * total;
      for (let si = 0; si < strokes.length && remaining > 0; si++) {
        const pts = wobbly[si];
        p.beginShape();
        p.vertex(pts[0][0], pts[0][1]);
        for (let i = 1; i < pts.length; i++) {
          const len = strokes[si].lens[i - 1];
          if (remaining >= len) {
            p.vertex(pts[i][0], pts[i][1]);
            remaining -= len;
          } else {
            const k = remaining / len;
            pen = [pts[i - 1][0] + (pts[i][0] - pts[i - 1][0]) * k, pts[i - 1][1] + (pts[i][1] - pts[i - 1][1]) * k];
            p.vertex(pen[0], pen[1]);
            remaining = 0;
            break;
          }
        }
        p.endShape();
      }
    }

    if (progress < 1 && pen) {
      p.noStroke();
      p.fill(243, 214, 155, 60);
      p.circle(pen[0], pen[1], 26);
      p.fill(253, 250, 242);
      p.circle(pen[0], pen[1], 8);
    }
  };
};
