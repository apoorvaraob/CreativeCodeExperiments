// Genuary Day 12: "Boxes only"
// Every form is a box. A 13 x 13 grid of lit boxes, seen in axonometric
// projection, rises and settles under a drifting noise field and a ripple.

let genuary_day12 = function(p) {
  const N = 13;
  const CELL = 38;
  const SIZE = 32;
  const LOW = [74, 14, 38];
  const HIGH = [255, 179, 212];

  p.setup = function() {
    p.createCanvas(800, 600, p.WEBGL);
    p.setAttributes({ antialias: true, alpha: false });
    p.noStroke();
  };

  p.draw = function() {
    p.background('#170f18');
    // A very narrow field of view from far away reads as axonometric, and keeps
    // depth testing well behaved (ortho() in p5 1.1.9 does not).
    p.perspective(0.18, p.width / p.height, 500, 8000);
    p.camera(0, 0, 300 / Math.tan(0.09), 0, 0, 0, 0, 1, 0);
    const t = p.frameCount * 0.012;

    p.ambientLight(90, 50, 70);
    p.directionalLight(255, 228, 238, 0.5, 1, -0.4);
    p.directionalLight(120, 40, 80, -0.8, 0.3, 0.5);

    p.translate(0, 40, 0);
    p.rotateX(-0.6);
    p.rotateY(p.QUARTER_PI + t * 0.15);

    const off = ((N - 1) * CELL) / 2;
    for (let i = 0; i < N; i++) {
      for (let j = 0; j < N; j++) {
        const x = i * CELL - off;
        const z = j * CELL - off;
        const d = Math.hypot(x, z);
        const n = p.noise(i * 0.18, j * 0.18, t * 0.6);
        const ripple = 0.5 + 0.5 * Math.sin(d * 0.035 - t * 2.4);
        const k = 0.55 * n + 0.45 * ripple;
        const h = 14 + 200 * k;
        p.push();
        p.translate(x, -h / 2, z);
        p.fill(
          LOW[0] + (HIGH[0] - LOW[0]) * k,
          LOW[1] + (HIGH[1] - LOW[1]) * k,
          LOW[2] + (HIGH[2] - LOW[2]) * k
        );
        p.box(SIZE, h, SIZE);
        p.pop();
      }
    }
  };
};
