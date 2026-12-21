// Genuary Day 6: "Lights on/off"
// A wall of bulbs switched by slow waves. Bulbs flicker as they warm up,
// a periodic blackout leaves one light burning, and bulbs near the cursor
// stay on.

let genuary_day06 = function(p) {
  const COLS = 13;
  const ROWS = 8;
  const CYCLE = 330;
  let bulbs = [];
  let hovering = false;

  const lerp3 = (a, b, t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t];

  p.setup = function() {
    const canvas = p.createCanvas(800, 600);
    canvas.mouseOver(() => (hovering = true));
    canvas.mouseOut(() => (hovering = false));
    p.frameRate(30);
    for (let j = 0; j < ROWS; j++) {
      for (let i = 0; i < COLS; i++) {
        bulbs.push({ x: 70 + i * (660 / (COLS - 1)), y: 70 + j * (460 / (ROWS - 1)), level: 0 });
      }
    }
  };

  p.draw = function() {
    const t = p.frameCount;
    const phase = t % CYCLE;
    const blackout = phase > 240 && phase < 290;
    const survivor = (Math.floor(t / CYCLE) * 37) % bulbs.length;
    let total = 0;
    bulbs.forEach((b, i) => {
      const wave = Math.sin(b.x * 0.011 + b.y * 0.008 - t * 0.045) + 0.35 * Math.sin(b.x * 0.03 - t * 0.02);
      let target = wave > 0.2 ? 1 : 0;
      if (hovering && p.dist(p.mouseX, p.mouseY, b.x, b.y) < 110) target = 1;
      if (blackout) target = i === survivor ? 1 : 0;

      if (target > b.level) {
        b.level = Math.min(1, b.level + 0.09);
        if (b.level < 0.9 && p.random() < 0.12) b.level *= 0.5;
      } else {
        b.level = Math.max(0, b.level - 0.07);
      }
      total += b.level;
    });

    const bg = lerp3([12, 8, 13], [40, 22, 34], total / bulbs.length);
    p.background(bg[0], bg[1], bg[2]);

    p.noStroke();
    p.blendMode(p.ADD);
    for (const b of bulbs) {
      if (b.level < 0.02) continue;
      for (let k = 0; k < 5; k++) {
        p.fill(255, 120, 170, 10 * b.level);
        p.circle(b.x, b.y, (70 - k * 13) * 2);
      }
    }
    p.blendMode(p.BLEND);

    for (const b of bulbs) {
      const c = lerp3([52, 30, 42], [255, 232, 240], b.level);
      p.fill(c[0], c[1], c[2]);
      p.circle(b.x, b.y, 18);
      if (b.level > 0.5) {
        p.fill(255, 255, 255, 200 * b.level);
        p.circle(b.x, b.y, 6);
      }
    }
  };
};
