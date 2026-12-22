// Genuary Day 23: "Transparency"
// Six tinted glass panes, each pierced with round holes, turn in perspective
// one behind another. They are multiplied onto paper like colored gels, so
// overlaps deepen and the holes open views through the whole stack.

let genuary_day23 = function(p) {
  const PAPER = [246, 240, 236];
  const F = 900;
  const HW = 110, HH = 170;
  const PANES = [
    { col: [255, 179, 212], holes: [[0, -0.5, 0.35], [-0.3, 0.45, 0.25]] },
    { col: [255, 140, 184], holes: [[0.2, 0.1, 0.4]] },
    { col: [226, 69, 123], holes: [[-0.25, -0.35, 0.3], [0.3, 0.5, 0.3]] },
    { col: [214, 64, 120], holes: [[0, 0.25, 0.5]] },
    { col: [163, 33, 86], holes: [[0.25, -0.45, 0.28], [-0.3, 0.2, 0.22], [0.2, 0.6, 0.18]] },
    { col: [255, 198, 222], holes: [[-0.1, -0.1, 0.45]] },
  ];

  p.setup = function() {
    p.createCanvas(800, 600);
  };

  function project(x, y, pane) {
    const X = x * Math.cos(pane.ang);
    const Z = pane.z + x * Math.sin(pane.ang);
    const s = F / (F + Z);
    return [400 + (pane.cx + X) * s, 300 + y * s];
  }

  p.draw = function() {
    p.background(...PAPER);
    const t = p.frameCount * 0.01;
    const panes = PANES.map((pn, i) => ({
      ...pn,
      cx: -250 + i * 100 + 30 * Math.sin(t * 0.7 + i),
      z: 120 * Math.sin(t * 0.5 + i * 1.1),
      ang: 0.9 * Math.sin(t + i * 0.7),
    }));
    panes.sort((a, b) => b.z - a.z);

    p.blendMode(p.MULTIPLY);
    for (const pane of panes) {
      p.fill(...pane.col, 200);
      p.stroke(pane.col[0] * 0.6, pane.col[1] * 0.6, pane.col[2] * 0.6, 220);
      p.strokeWeight(1.2);
      p.beginShape();
      for (const [x, y] of [[-HW, -HH], [HW, -HH], [HW, HH], [-HW, HH]]) {
        const q = project(x, y, pane);
        p.vertex(q[0], q[1]);
      }
      for (const [hx, hy, hr] of pane.holes) {
        p.beginContour();
        for (let k = 0; k < 28; k++) {
          const a = -(k / 28) * p.TWO_PI;
          const q = project(hx * HW + hr * HW * Math.cos(a), hy * HH + hr * HW * Math.sin(a), pane);
          p.vertex(q[0], q[1]);
        }
        p.endContour();
      }
      p.endShape(p.CLOSE);
    }
    p.blendMode(p.BLEND);
  };
};
