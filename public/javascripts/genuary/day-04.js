// Genuary Day 4: "Lowres"
// Drifting metaballs rendered at 80x60 with a four-colour palette, using an
// ordered (Bayer) dither to fake the in-between tones, then scaled up with
// smoothing off so every pixel shows.

let genuary_day04 = function(p) {
  const W = 80;
  const H = 60;
  const PALETTE = [[23, 15, 24], [92, 18, 52], [216, 65, 127], [255, 190, 220]];
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map(v => (v + 0.5) / 16);
  let g;

  p.setup = function() {
    p.createCanvas(800, 600);
    p.noSmooth();
    g = p.createGraphics(W, H);
    g.pixelDensity(1);
  };

  p.draw = function() {
    const t = p.frameCount * 0.015;
    const balls = [];
    for (let i = 0; i < 5; i++) {
      balls.push([
        W / 2 + W * 0.32 * Math.sin(t * (0.7 + i * 0.17) + i * 2.1),
        H / 2 + H * 0.32 * Math.cos(t * (0.9 + i * 0.13) + i * 1.3),
        26 + i * 6,
      ]);
    }

    g.loadPixels();
    for (let y = 0; y < H; y++) {
      for (let x = 0; x < W; x++) {
        let f = 0;
        for (const b of balls) {
          const dx = x - b[0];
          const dy = y - b[1];
          f += b[2] / (dx * dx + dy * dy + 1);
        }
        const level = Math.min(1, Math.max(0, (f - 0.35) / 1.4)) * (PALETTE.length - 1);
        let idx = Math.floor(level);
        if (level - idx > BAYER[(y & 3) * 4 + (x & 3)]) idx++;
        const c = PALETTE[Math.min(idx, PALETTE.length - 1)];
        const o = (y * W + x) * 4;
        g.pixels[o] = c[0];
        g.pixels[o + 1] = c[1];
        g.pixels[o + 2] = c[2];
        g.pixels[o + 3] = 255;
      }
    }
    g.updatePixels();
    p.image(g, 0, 0, p.width, p.height);
  };
};
