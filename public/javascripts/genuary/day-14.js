// Genuary Day 14: "Everything fits perfectly"
// The canvas is cut into rectangles by repeatedly splitting the largest piece.
// The pieces scatter, fly back into place one at a time, close their seams,
// then break apart for a new division.

let genuary_day14 = function(p) {
  const X0 = 60, Y0 = 50, W = 680, H = 500;
  const COUNT = 18;
  const CYCLE = 480;
  const PALETTE = [
    [74, 14, 38], [107, 16, 48], [163, 33, 86],
    [214, 64, 120], [255, 140, 184], [255, 198, 222],
  ];
  let pieces = [];

  function build() {
    let rects = [{ x: X0, y: Y0, w: W, h: H }];
    while (rects.length < COUNT) {
      rects.sort((a, b) => b.w * b.h - a.w * a.h);
      const r = rects.shift();
      const f = p.random(0.3, 0.7);
      if (r.w > r.h) {
        const w1 = Math.round(r.w * f);
        rects.push({ x: r.x, y: r.y, w: w1, h: r.h }, { x: r.x + w1, y: r.y, w: r.w - w1, h: r.h });
      } else {
        const h1 = Math.round(r.h * f);
        rects.push({ x: r.x, y: r.y, w: r.w, h: h1 }, { x: r.x, y: r.y + h1, w: r.w, h: r.h - h1 });
      }
    }
    p.shuffle(rects, true);
    pieces = rects.map((r, i) => ({
      ...r,
      col: PALETTE[Math.floor(p.random(PALETTE.length))],
      delay: (i / COUNT) * 140,
      sx: p.random(80, 720), sy: p.random(80, 520), sr: p.random(-p.PI, p.PI),
      ex: p.random(-100, 900), ey: p.random(-100, 700), er: p.random(-p.PI, p.PI),
    }));
  }

  const easeOutBack = u => {
    const c = 1.4;
    return 1 + (c + 1) * Math.pow(u - 1, 3) + c * Math.pow(u - 1, 2);
  };
  const easeIn = u => u * u * u;
  const clamp = u => Math.max(0, Math.min(1, u));

  p.setup = function() {
    p.createCanvas(800, 600);
    build();
  };

  p.draw = function() {
    const f = p.frameCount % CYCLE;
    if (f === 0) build();
    p.background('#170f18');

    // faint outline of the target
    p.noFill();
    p.stroke(74, 14, 38);
    p.strokeWeight(1);
    p.rect(X0, Y0, W, H);

    // seam width: open while flying, closes once all have landed
    let seam = 2;
    if (f > 230 && f < 270) seam = 2 * (1 - (f - 230) / 40);
    else if (f >= 270 && f < 340) seam = 0;
    else if (f >= 340 && f < 360) seam = 2 * ((f - 340) / 20);

    for (const pc of pieces) {
      const tx = pc.x + pc.w / 2, ty = pc.y + pc.h / 2;
      let x, y, r, s, a;
      if (f < 360) {
        const u = clamp((f - pc.delay) / 70);
        const e = easeOutBack(u);
        x = pc.sx + (tx - pc.sx) * e;
        y = pc.sy + (ty - pc.sy) * e;
        r = pc.sr * (1 - e);
        s = 0.6 + 0.4 * e;
        a = clamp(f / 30);
      } else {
        const u = clamp((f - 360 - pc.delay * 0.3) / 70);
        const e = easeIn(u);
        x = tx + (pc.ex - tx) * e;
        y = ty + (pc.ey - ty) * e;
        r = pc.er * e;
        s = 1 - 0.4 * e;
        a = 1 - u;
      }
      p.push();
      p.translate(x, y);
      p.rotate(r);
      p.scale(s);
      p.fill(pc.col[0], pc.col[1], pc.col[2], 255 * a);
      if (seam > 0.05) {
        p.stroke(23, 15, 24, 255 * a);
        p.strokeWeight(seam);
      } else {
        p.noStroke();
      }
      p.rect(-pc.w / 2, -pc.h / 2, pc.w, pc.h);
      p.pop();
    }
  };
};
