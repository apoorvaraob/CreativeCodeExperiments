// Genuary Day 3: "Fibonacci forever"
// An endless zoom into the golden-rectangle subdivision. Each square is the
// previous one scaled by 1/phi and turned 90 degrees about a fixed point, so
// zooming by phi while turning back 90 degrees reproduces the picture exactly
// and the loop never shows a seam.

let genuary_day03 = function(p) {
  const PHI = (1 + Math.sqrt(5)) / 2;
  const PALETTE = [[58, 12, 32], [107, 19, 50], [163, 33, 86], [216, 65, 127], [255, 143, 199]];
  // Fixed point of z -> PHI + (i / PHI) z, the spiral's centre.
  const D = 1 + 1 / (PHI * PHI);
  const P = [PHI / D, 1 / D];
  const PERIOD = 160;
  const BASE = 260;
  const CORNERS = [[0, 0], [1, 0], [1, 1], [0, 1]];

  function toScreen(zx, zy, mag, ang) {
    const dx = zx - P[0];
    const dy = zy - P[1];
    const c = Math.cos(ang);
    const s = Math.sin(ang);
    return [p.width / 2 + BASE * mag * (dx * c - dy * s), p.height / 2 + BASE * mag * (dx * s + dy * c)];
  }

  p.setup = function() {
    p.createCanvas(800, 600);
    p.strokeJoin(p.ROUND);
  };

  p.draw = function() {
    p.background('#170f18');
    const time = p.frameCount / PERIOD;
    const loop = Math.floor(time);
    const t = time - loop;
    const levels = [];

    for (let k = -6; k <= 22; k++) {
      const mag = Math.pow(PHI, t - k);
      if (BASE * mag < 0.6) break;
      levels.push({ k, mag, ang: ((k - t) * Math.PI) / 2 });
    }

    p.stroke(23, 15, 24);
    p.strokeWeight(1.5);
    for (const { k, mag, ang } of levels) {
      const c = CORNERS.map(([x, y]) => toScreen(x, y, mag, ang));
      const col = PALETTE[(((k + loop) % 5) + 5) % 5];
      p.fill(col[0], col[1], col[2]);
      p.quad(c[0][0], c[0][1], c[1][0], c[1][1], c[2][0], c[2][1], c[3][0], c[3][1]);
    }

    p.noFill();
    p.stroke(255, 224, 236);
    p.strokeWeight(2.5);
    p.beginShape();
    for (const { mag, ang } of levels) {
      for (let j = 0; j <= 20; j++) {
        const a = Math.PI + (Math.PI / 2) * (j / 20);
        const pt = toScreen(1 + Math.cos(a), 1 + Math.sin(a), mag, ang);
        p.vertex(pt[0], pt[1]);
      }
    }
    p.endShape();
  };
};
