// Genuary Day 30: "It's not a bug, it's a feature"
// A clean image is drawn off-screen, then copied to the canvas with a
// deliberate bug: the wrong row width (stride) is used when stepping through
// the pixel buffer. The image is copied in 40-row strips, each restarting the
// bad stride, so every strip shears into a diagonal. Horizontal bands
// are also misread at an offset. Now and then the bug is "fixed" for a moment.

let genuary_day30 = function(p) {
  const W = 800, H = 600;
  const CYCLE = 420;
  const STRIP = 40;
  let g;

  p.setup = function() {
    p.createCanvas(W, H);
    p.pixelDensity(1);
    g = p.createGraphics(W, H);
    g.pixelDensity(1);
    p.frameRate(30);
  };

  function base(t) {
    g.background(18, 16, 13);
    g.noFill();
    g.stroke(67, 48, 21);
    g.strokeWeight(2);
    for (let y = 20; y < H; y += 40) g.line(0, y, W, y);
    g.push();
    g.translate(W / 2, H / 2);
    g.rotate(t * 0.2);
    const cols = [[149, 110, 47], [209, 165, 86], [247, 228, 187]];
    for (let k = 0; k < 3; k++) {
      g.stroke(...cols[k]);
      g.strokeWeight(3 - k * 0.6);
      g.beginShape();
      for (let i = 0; i <= 720; i++) {
        const th = (i / 720) * 3 * p.TWO_PI;
        const rr = (230 - k * 55) * Math.cos((5 / 3) * th);
        g.vertex(rr * Math.cos(th), rr * Math.sin(th));
      }
      g.endShape();
    }
    g.noStroke();
    g.fill(249, 235, 204);
    g.circle(0, 0, 26);
    g.pop();
  }

  p.draw = function() {
    const t = p.frameCount / 30;
    const f = p.frameCount % CYCLE;
    base(t);

    // how wrong the stride is: clean for a while, then increasingly buggy
    let e = 0;
    if (f > 60) e = Math.round(3 * Math.sin(((f - 60) / (CYCLE - 60)) * Math.PI) * Math.sin(t * 0.9));
    const glitchy = f > 60;

    g.loadPixels();
    p.loadPixels();
    const src = new Uint32Array(g.pixels.buffer);
    const dst = new Uint32Array(p.pixels.buffer);
    const N = W * H;
    const bands = [];
    if (glitchy) {
      for (let b = 0; b < 4; b++) {
        if (p.noise(b * 10, t * 2) > 0.55) {
          const y0 = Math.floor(p.noise(b * 10 + 5, t * 0.7) * H);
          bands.push([y0, y0 + 8 + Math.floor(p.noise(b, t) * 40), Math.floor((p.noise(b + 3, t * 3) - 0.5) * 300)]);
        }
      }
    }
    for (let y = 0; y < H; y++) {
      let shift = 0;
      for (const [a, b, s] of bands) if (y >= a && y < b) shift = s;
      const si = y * W + (y % STRIP) * e + shift;
      const di = y * W;
      for (let x = 0; x < W; x++) {
        let k = (si + x) % N;
        if (k < 0) k += N;
        dst[di + x] = src[k];
      }
    }
    p.updatePixels();

    p.noStroke();
    p.fill(18, 16, 13, 200);
    p.rect(20, 556, 170, 28, 14);
    p.fill(247, 228, 187);
    p.textFont('monospace');
    p.textSize(12);
    p.textAlign(p.LEFT, p.CENTER);
    p.text(`stride = width ${e >= 0 ? '+' : '−'} ${Math.abs(e)}`, 34, 570);
  };
};
