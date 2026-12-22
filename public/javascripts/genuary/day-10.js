// Genuary Day 10: "Polar coordinates"
// Concentric rings drawn by angle and radius. Each radius is nudged by noise
// sampled around a circle (so rings close seamlessly), and outer rings read
// the noise slightly later, so disturbances ripple outward.

let genuary_day10 = function(p) {
  const RINGS = 42;
  const STEPS = 160;
  const INNER = [74, 14, 38];
  const OUTER = [255, 179, 212];

  p.setup = function() {
    p.createCanvas(800, 600);
    p.noFill();
  };

  p.draw = function() {
    p.background('#170f18');
    p.translate(p.width / 2, p.height / 2);
    const t = p.frameCount * 0.01;

    for (let i = 0; i < RINGS; i++) {
      const k = i / (RINGS - 1);
      p.stroke(
        INNER[0] + (OUTER[0] - INNER[0]) * k,
        INNER[1] + (OUTER[1] - INNER[1]) * k,
        INNER[2] + (OUTER[2] - INNER[2]) * k,
        210
      );
      p.strokeWeight(1.3);
      const base = 14 + i * 6;
      const amp = 4 + i * 1.0;
      p.beginShape();
      for (let s = 0; s < STEPS; s++) {
        const a = (s / STEPS) * p.TWO_PI;
        const n = p.noise(1.5 * Math.cos(a) + 5, 1.5 * Math.sin(a) + 5, t - i * 0.04);
        const r = base + amp * (n - 0.5) * 4;
        p.vertex(r * Math.cos(a), r * Math.sin(a));
      }
      p.endShape(p.CLOSE);
    }
  };
};
