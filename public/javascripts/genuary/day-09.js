// Genuary Day 9: "Crazy automaton"
// A cyclic cellular automaton: each cell advances to the next of four states
// when at least three of its eight neighbours already hold that state.
// Random noise self-organises into competing spirals. Click to reseed.

let genuary_day09 = function(p) {
  const W = 200;
  const H = 150;
  const STATES = 4;
  const THRESHOLD = 3;
  const COLORS = [[54, 38, 15], [127, 92, 37], [199, 157, 82], [247, 228, 187]];
  let cur;
  let nxt;
  let age;
  let g;
  let quiet = 0;
  let born = 0;

  function seed() {
    for (let i = 0; i < W * H; i++) cur[i] = Math.floor(p.random(STATES));
    age.fill(255);
    quiet = 0;
    born = p.frameCount;
  }

  function step() {
    let changes = 0;
    for (let y = 0; y < H; y++) {
      for (let x = 0; x < W; x++) {
        const i = y * W + x;
        const s = cur[i];
        const ns = (s + 1) % STATES;
        let count = 0;
        for (let dy = -1; dy <= 1; dy++) {
          const yy = (y + dy + H) % H;
          for (let dx = -1; dx <= 1; dx++) {
            if (dx === 0 && dy === 0) continue;
            if (cur[yy * W + ((x + dx + W) % W)] === ns) count++;
          }
        }
        if (count >= THRESHOLD) {
          nxt[i] = ns;
          age[i] = 0;
          changes++;
        } else {
          nxt[i] = s;
          if (age[i] < 255) age[i]++;
        }
      }
    }
    [cur, nxt] = [nxt, cur];
    return changes;
  }

  p.setup = function() {
    p.createCanvas(800, 600);
    p.noSmooth();
    g = p.createGraphics(W, H);
    g.pixelDensity(1);
    cur = new Uint8Array(W * H);
    nxt = new Uint8Array(W * H);
    age = new Uint8Array(W * H);
    seed();
  };

  p.mousePressed = function() {
    if (p.mouseX >= 0 && p.mouseX <= p.width && p.mouseY >= 0 && p.mouseY <= p.height) seed();
  };

  p.draw = function() {
    const changes = step() + step();
    quiet = changes < W * H * 0.002 ? quiet + 1 : 0;
    if (quiet > 90 || p.frameCount - born > 2400) seed();

    g.loadPixels();
    for (let i = 0; i < W * H; i++) {
      const c = COLORS[cur[i]];
      const glow = Math.max(0, 1 - age[i] / 10) * 0.45;
      const o = i * 4;
      g.pixels[o] = c[0] + (255 - c[0]) * glow;
      g.pixels[o + 1] = c[1] + (255 - c[1]) * glow;
      g.pixels[o + 2] = c[2] + (255 - c[2]) * glow;
      g.pixels[o + 3] = 255;
    }
    g.updatePixels();
    p.image(g, 0, 0, p.width, p.height);
  };
};
