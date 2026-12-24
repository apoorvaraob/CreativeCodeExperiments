// Genuary Day 2: "Twelve principles of animation"
// A ball with a curl of hair hops between three marks, showing
// anticipation, arcs, slow in/out, squash and stretch, follow-through,
// staging (shadow, ground) and appeal (eyes).

let genuary_day02 = function(p) {
  const STOPS = [170, 420, 640];
  const HOP = 72;
  const GROUND = 440;
  const R = 36;
  let hair = [];
  let trail = [];

  const easeInOut = t => (t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2);

  function flightPos(x0, x1, a) {
    const e = easeInOut(a);
    const height = 120 + Math.abs(x1 - x0) * 0.45;
    return [x0 + (x1 - x0) * e, GROUND - R - height * 4 * e * (1 - e)];
  }

  function pose(frame) {
    const f = frame % (HOP * STOPS.length);
    const hop = Math.floor(f / HOP);
    const local = (f % HOP) / HOP;
    const x0 = STOPS[hop];
    const x1 = STOPS[(hop + 1) % STOPS.length];
    const dir = Math.sign(x1 - x0);

    if (local < 0.2) {
      const sq = Math.sin((local / 0.2) * Math.PI * 0.5) * 0.32;
      return { x: x0, y: GROUND - R * (1 - sq), sx: 1 + sq, sy: 1 - sq, ang: 0, dir, label: 'anticipation' };
    }
    if (local < 0.8) {
      const a = (local - 0.2) / 0.6;
      const [x, y] = flightPos(x0, x1, a);
      const [nx, ny] = flightPos(x0, x1, Math.min(1, a + 0.02));
      const st = Math.min(0.35, Math.hypot(nx - x, ny - y) * 0.03);
      return {
        x, y, sx: 1 + st, sy: 1 - st * 0.7, ang: Math.atan2(ny - y, nx - x), dir,
        label: 'arcs  ·  slow in & slow out  ·  stretch',
      };
    }
    const a = (local - 0.8) / 0.2;
    const sq = 0.38 * Math.exp(-4 * a) * Math.cos(a * 11);
    return { x: x1, y: GROUND - R * (1 - sq), sx: 1 + sq, sy: 1 - sq, ang: 0, dir, label: 'squash  ·  follow-through' };
  }

  p.setup = function() {
    p.createCanvas(800, 600);
    p.textFont('Inter, sans-serif');
    const start = pose(0);
    for (let i = 0; i < 6; i++) hair.push([start.x, start.y - R - i * 8]);
  };

  p.draw = function() {
    p.background('#12100d');
    const b = pose(p.frameCount);

    trail.push([b.x, b.y]);
    if (trail.length > 36) trail.shift();

    p.stroke(243, 214, 155, 60);
    p.strokeWeight(1.5);
    p.line(60, GROUND, 740, GROUND);

    const lift = GROUND - R - b.y;
    p.noStroke();
    p.fill(0, 0, 0, 120 - Math.min(80, lift * 0.3));
    p.ellipse(b.x, GROUND + 4, 2 * R * (1.1 - Math.min(0.6, lift / 400)), 12);

    for (let i = 0; i < trail.length; i++) {
      p.fill(243, 214, 155, (i / trail.length) * 90);
      p.circle(trail[i][0], trail[i][1], 4);
    }

    hair[0] = [b.x, b.y - R * b.sy];
    for (let i = 1; i < hair.length; i++) {
      const tx = hair[i - 1][0] - b.dir * 2;
      const ty = hair[i - 1][1] - 7;
      hair[i][0] += (tx - hair[i][0]) * 0.35;
      hair[i][1] += (ty - hair[i][1]) * 0.35;
      const dx = hair[i][0] - hair[i - 1][0];
      const dy = hair[i][1] - hair[i - 1][1];
      const d = Math.hypot(dx, dy);
      if (d > 8) {
        hair[i][0] = hair[i - 1][0] + (dx / d) * 8;
        hair[i][1] = hair[i - 1][1] + (dy / d) * 8;
      }
    }

    p.push();
    p.translate(b.x, b.y);
    p.rotate(b.ang);
    p.scale(b.sx, b.sy);
    p.fill('#c79d52');
    p.circle(0, 0, R * 2);
    p.fill(248, 232, 197, 160);
    p.circle(-10, -12, 16);
    p.pop();

    p.noFill();
    p.stroke('#f3d69b');
    for (let i = 1; i < hair.length; i++) {
      p.strokeWeight(4 - i * 0.5);
      p.line(hair[i - 1][0], hair[i - 1][1], hair[i][0], hair[i][1]);
    }

    p.noStroke();
    for (const side of [-1, 1]) {
      const ex = b.x + b.dir * 12 + side * 9;
      const ey = b.y - 6;
      p.fill(255);
      p.ellipse(ex, ey, 11, 13 * Math.max(0.3, b.sy));
      p.fill(18, 16, 13);
      p.circle(ex + b.dir * 2, ey, 5);
    }

    p.fill(250, 239, 214, 170);
    p.textSize(14);
    p.textAlign(p.CENTER);
    p.text(b.label, p.width / 2, GROUND + 80);
  };
};
