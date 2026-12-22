// Genuary Day 1: "One color, one shape"
// Only circles, only one pink. Two wave sources drift over a grid and
// swell or shrink each disc; overlaps build deeper tones from one color.

let genuary_day01 = function(p) {
  const COLOR = [226, 69, 123];
  const SPACING = 36;

  p.setup = function() {
    p.createCanvas(800, 600);
    p.noStroke();
  };

  p.draw = function() {
    p.background('#170f18');
    const t = p.frameCount * 0.03;
    const ax = 400 + 220 * Math.cos(t * 0.31);
    const ay = 300 + 140 * Math.sin(t * 0.43);
    const bx = 400 + 220 * Math.cos(t * 0.27 + 2);
    const by = 300 + 140 * Math.sin(t * 0.37 + 1);

    for (let y = SPACING / 2; y < p.height + SPACING; y += SPACING) {
      for (let x = SPACING / 2; x < p.width + SPACING; x += SPACING) {
        const wa = Math.sin(Math.hypot(x - ax, y - ay) * 0.03 - t * 2);
        const wb = Math.sin(Math.hypot(x - bx, y - by) * 0.03 - t * 2);
        const w = (wa + wb) / 4 + 0.5;
        p.fill(COLOR[0], COLOR[1], COLOR[2], 40 + 120 * w);
        p.circle(x, y, SPACING * (0.25 + 1.35 * w));
      }
    }
  };
};
