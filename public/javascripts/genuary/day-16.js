// Genuary Day 16: "Order and disorder"
// A 32 x 24 grid of short strokes. A slow wave passes over the field; where it
// is strong, strokes leave their places, turn at random and grow hotter in
// color, then fall back into line once it has moved on.

let genuary_day16 = function(p) {
  const COLS = 32, ROWS = 24, SP = 25, LEN = 14;
  const CALM = [255, 179, 212];
  const HOT = [214, 64, 120];

  p.setup = function() {
    p.createCanvas(800, 600);
    p.strokeCap(p.ROUND);
  };

  const smooth = (a, b, x) => {
    const u = Math.max(0, Math.min(1, (x - a) / (b - a)));
    return u * u * (3 - 2 * u);
  };

  p.draw = function() {
    p.background('#170f18');
    const t = p.frameCount * 0.008;
    for (let i = 0; i < COLS; i++) {
      for (let j = 0; j < ROWS; j++) {
        const hx = SP / 2 + i * SP;
        const hy = SP / 2 + j * SP;
        const u = hx / p.width, v = hy / p.height;
        const raw = 0.5 + 0.5 * Math.sin(t * 2 + u * 4.5 - v * 2 + 0.8 * Math.sin(t * 1.3 + v * 3));
        const d = smooth(0.35, 0.95, raw);
        const ang = d * (p.noise(i * 0.3, j * 0.3, t * 3) - 0.5) * 3 * Math.PI;
        const dx = d * (p.noise(i * 0.3 + 40, j * 0.3, t * 3) - 0.5) * 44;
        const dy = d * (p.noise(i * 0.3, j * 0.3 + 40, t * 3) - 0.5) * 44;
        const x = hx + dx, y = hy + dy;
        const c = Math.cos(ang) * LEN / 2, s = Math.sin(ang) * LEN / 2;
        p.stroke(
          CALM[0] + (HOT[0] - CALM[0]) * d,
          CALM[1] + (HOT[1] - CALM[1]) * d,
          CALM[2] + (HOT[2] - CALM[2]) * d
        );
        p.strokeWeight(2.4 - d * 0.8);
        p.line(x - c, y - s, x + c, y + s);
      }
    }
  };
};
