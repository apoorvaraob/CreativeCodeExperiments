// Genuary Day 13: "Self portrait"
// A portrait of the collection made from its own motifs: recursive branching
// for hair, rose curves for eyes, a noise-wavering outline, translucent discs
// for cheeks and several restless lines for the mouth.

let genuary_day13 = function(p) {
  const CX = 400;
  const CY = 265;
  const RX = 130;
  const RY = 170;
  const motes = [];

  p.setup = function() {
    p.createCanvas(800, 600);
    for (let i = 0; i < 70; i++) {
      motes.push({ x: p.random(800), y: p.random(600), s: p.random(0.2, 0.7), r: p.random(1, 3) });
    }
  };

  function headPoint(a, s, t, c) {
    const n = p.noise(Math.cos(a) * 1.2 + 3, Math.sin(a) * 1.2 + 3, t + c * 0.15);
    const r = s * (1 + (n - 0.5) * 0.12);
    const sa = Math.sin(a);
    const chin = sa > 0 ? 1 - 0.2 * sa : 1;
    return [CX + RX * r * Math.cos(a) * chin, CY + RY * r * sa];
  }

  function branch(x, y, ang, len, depth, t) {
    const sway = (p.noise(x * 0.01, y * 0.01, t) - 0.5) * 0.5;
    const a = ang + sway;
    const x2 = x + Math.cos(a) * len;
    const y2 = y + Math.sin(a) * len;
    const k = 1 - depth / 5;
    p.stroke(97 + 150 * k, 69 + 159 * k, 26 + 161 * k, 210);
    p.strokeWeight(0.8 + depth * 0.5);
    p.line(x, y, x2, y2);
    if (depth > 0) {
      branch(x2, y2, a - 0.42, len * 0.72, depth - 1, t);
      branch(x2, y2, a + 0.42, len * 0.72, depth - 1, t);
    }
  }

  function roseEye(x, y, rot, sy) {
    p.push();
    p.translate(x, y);
    p.scale(1, sy);
    p.rotate(rot);
    p.noFill();
    p.stroke(209, 165, 86);
    p.strokeWeight(1.4);
    p.beginShape();
    for (let i = 0; i <= 160; i++) {
      const th = (i / 160) * p.TWO_PI;
      const r = 20 * Math.cos(4 * th);
      p.vertex(r * Math.cos(th), r * Math.sin(th));
    }
    p.endShape();
    p.noStroke();
    p.fill(247, 228, 187);
    p.circle(0, 0, 7);
    p.pop();
  }

  p.draw = function() {
    p.background('#12100d');
    const t = p.frameCount * 0.01;

    // drifting motes
    p.noStroke();
    for (const m of motes) {
      m.y -= m.s;
      m.x += (p.noise(m.y * 0.01, t) - 0.5) * 0.6;
      if (m.y < -5) { m.y = 605; m.x = p.random(800); }
      p.fill(209, 165, 86, 50);
      p.circle(m.x, m.y, m.r);
    }

    // neck and shoulders
    p.noFill();
    p.stroke(149, 110, 47);
    p.strokeWeight(1.6);
    p.line(CX - 36, CY + 150, CX - 40, CY + 215);
    p.line(CX + 36, CY + 150, CX + 40, CY + 215);
    p.bezier(CX - 40, CY + 215, CX - 90, CY + 240, CX - 220, CY + 250, CX - 270, CY + 340);
    p.bezier(CX + 40, CY + 215, CX + 90, CY + 240, CX + 220, CY + 250, CX + 270, CY + 340);

    // head outline as a few wavering contours
    for (let c = 0; c < 5; c++) {
      p.stroke(209, 165, 86, 230 - c * 45);
      p.strokeWeight(c === 0 ? 1.8 : 1);
      p.beginShape();
      for (let s = 0; s < 120; s++) {
        const pt = headPoint((s / 120) * p.TWO_PI, 1 + c * 0.045, t, c);
        p.vertex(pt[0], pt[1]);
      }
      p.endShape(p.CLOSE);
    }

    // hair: recursive branches along the crown
    for (let r = 0; r < 11; r++) {
      const a = p.PI + 0.35 + (r / 10) * (p.PI - 0.7);
      const pt = headPoint(a, 1, t, 0);
      const ang = Math.atan2(Math.sin(a) / RY, Math.cos(a) / RX);
      branch(pt[0], pt[1], ang, 40, 5, t + r);
    }

    // cheeks
    p.noStroke();
    p.fill(209, 165, 86, 40);
    p.circle(CX - 78, CY + 55, 54);
    p.circle(CX + 78, CY + 55, 54);

    // eyes blink every ~4 seconds
    const bp = p.frameCount % 230;
    const sy = bp < 12 ? Math.max(0.08, 1 - Math.sin((Math.PI * bp) / 12)) : 1;
    roseEye(CX - 55, CY - 8, t * 0.6, sy);
    roseEye(CX + 55, CY - 8, -t * 0.6, sy);

    // brows
    p.noFill();
    p.stroke(247, 228, 187, 200);
    p.strokeWeight(1.6);
    p.arc(CX - 55, CY - 34, 56, 20, p.PI + 0.4, p.TWO_PI - 0.4);
    p.arc(CX + 55, CY - 34, 56, 20, p.PI + 0.4, p.TWO_PI - 0.4);

    // nose
    p.stroke(209, 165, 86);
    p.bezier(CX + 2, CY + 5, CX - 10, CY + 40, CX - 16, CY + 60, CX + 8, CY + 64);

    // mouth: several lines that never quite agree
    for (let k = 0; k < 5; k++) {
      p.stroke(247, 228, 187, 90);
      p.strokeWeight(1.2);
      p.beginShape();
      for (let x = -44; x <= 44; x += 4) {
        const y = CY + 100 + 7 * (1 - (x / 44) * (x / 44)) + Math.sin(x * 0.12 + t * 3 + k * 1.3) * 1.5;
        p.vertex(CX + x, y);
      }
      p.endShape();
    }
  };
};
