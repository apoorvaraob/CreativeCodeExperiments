// Genuary Day 8: "A city"
// A procedural night skyline in three parallax layers. Buildings are
// generated as they scroll in, windows switch on and off on their own
// schedules, and antenna lights blink.

let genuary_day08 = function(p) {
  const LAYERS = [
    { speed: 0.3, color: [49, 41, 29], minH: 120, maxH: 260, minW: 40, maxW: 90, windowAlpha: 70, base: 470 },
    { speed: 0.7, color: [25, 22, 18], minH: 160, maxH: 340, minW: 50, maxW: 110, windowAlpha: 140, base: 530 },
    { speed: 1.4, color: [14, 12, 10], minH: 200, maxH: 420, minW: 70, maxW: 140, windowAlpha: 230, base: 600 },
  ];
  const WINDOW_COLORS = [[248, 232, 197], [255, 214, 170]];
  let sky;
  let stars = [];

  function hash(a, b, c) {
    const h = Math.sin(a * 12.9898 + b * 78.233 + c * 37.719) * 43758.5453;
    return h - Math.floor(h);
  }

  function makeBuilding(L, x) {
    return {
      x,
      w: p.random(L.minW, L.maxW),
      h: p.random(L.minH, L.maxH),
      seed: p.random(1000),
      antenna: p.random() < 0.3,
      tower: p.random() < 0.15,
    };
  }

  function drawBuilding(L, b) {
    const sx = b.x - L.offset;
    const top = L.base - b.h;
    p.noStroke();
    p.fill(L.color[0], L.color[1], L.color[2]);
    p.rect(sx, top, b.w, p.height - top);

    const cols = Math.floor((b.w - 10) / 12);
    const rows = Math.floor((b.h - 18) / 16);
    for (let c = 0; c < cols; c++) {
      for (let r = 0; r < rows; r++) {
        const period = 90 + ((c * 31 + r * 17 + Math.floor(b.seed)) % 140);
        const epoch = Math.floor((p.frameCount + b.seed * 10) / period);
        if (hash(b.seed, c * 7 + r * 131, epoch) < 0.38) {
          const wc = WINDOW_COLORS[hash(b.seed, c, r) < 0.5 ? 0 : 1];
          p.fill(wc[0], wc[1], wc[2], L.windowAlpha);
          p.rect(sx + 7 + c * 12, top + 12 + r * 16, 6, 8);
        }
      }
    }

    if (b.antenna) {
      const ax = sx + b.w * 0.5;
      p.stroke(L.color[0], L.color[1], L.color[2]);
      p.strokeWeight(2);
      p.line(ax, top, ax, top - 26);
      p.noStroke();
      if ((Math.floor(p.frameCount / 20 + b.seed) % 3) === 0) {
        p.fill(236, 189, 99, L.windowAlpha);
        p.circle(ax, top - 27, 5);
      }
    }
    if (b.tower) {
      p.fill(L.color[0], L.color[1], L.color[2]);
      p.rect(sx + b.w * 0.2, top - 18, 16, 12, 3);
      p.rect(sx + b.w * 0.2 + 2, top - 6, 2, 6);
      p.rect(sx + b.w * 0.2 + 12, top - 6, 2, 6);
    }
  }

  p.setup = function() {
    p.createCanvas(800, 600);
    sky = p.createGraphics(800, 600);
    const topCol = p.color(13, 10, 26);
    const horizon = p.color(118, 84, 70);
    for (let y = 0; y < 600; y++) {
      sky.stroke(p.lerpColor(topCol, horizon, Math.pow(y / 600, 1.6)));
      sky.line(0, y, 800, y);
    }
    for (let i = 0; i < 90; i++) stars.push([p.random(800), p.random(330), p.random(p.TWO_PI)]);

    for (const L of LAYERS) {
      L.items = [];
      L.offset = 0;
      let x = -50;
      while (x < p.width + 200) {
        const b = makeBuilding(L, x);
        L.items.push(b);
        x += b.w + p.random(0, 14);
      }
    }
  };

  p.draw = function() {
    p.image(sky, 0, 0);

    p.noStroke();
    for (const [x, y, ph] of stars) {
      p.fill(252, 246, 233, 90 + 90 * Math.sin(p.frameCount * 0.05 + ph));
      p.circle(x, y, 2);
    }
    for (let k = 0; k < 5; k++) {
      p.fill(250, 239, 215, 12);
      p.circle(620, 120, 80 + k * 26);
    }
    p.fill(252, 245, 229);
    p.circle(620, 120, 70);

    LAYERS.forEach((L, li) => {
      L.offset += L.speed;
      while (L.items.length && L.items[0].x + L.items[0].w - L.offset < -20) L.items.shift();
      let last = L.items[L.items.length - 1];
      while (last.x - L.offset < p.width + 200) {
        const b = makeBuilding(L, last.x + last.w + p.random(0, 14));
        L.items.push(b);
        last = b;
      }
      for (const b of L.items) drawBuilding(L, b);
      if (li < LAYERS.length - 1) {
        p.noStroke();
        p.fill(102, 79, 44, 35);
        p.rect(0, 300, p.width, 300);
      }
    });
  };
};
