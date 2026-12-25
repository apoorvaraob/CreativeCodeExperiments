// Genuary Day 16: "Order and disorder"
// A sunlit glade painted in dry-brush dabs: mossy trunks, a canopy of
// greens, pale trees in the distance, lavender shadows and pools of light on
// the ground. The ground holds an orderly field of grass strokes, each with a
// fixed place and direction. A slow gust passes over it; where it is strong
// the strokes leave their places, turn and catch the light, then fall back
// into line. Leaves drift down through the dappled light.
// Every half minute a new glade is painted. On the detail page, click for one.

let genuary_day16 = function(p) {
  const HOLD = 30000;
  const GROUND = 330;
  let bg, blades = [], leaves = [], born = 0, seed = 0;
  let trunks = [];

  const R = (a, b) => a + Math.random() * (b - a);
  const mix = (a, b, t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t];
  const smooth = (a, b, x) => {
    const u = Math.max(0, Math.min(1, (x - a) / (b - a)));
    return u * u * (3 - 2 * u);
  };

  // palette, from deep shade to full sun, with lavender for cool shadow
  const SHADE = [44, 72, 56], MID = [92, 134, 82], LIT = [176, 204, 98], SUN = [222, 236, 132];
  const LAV = [124, 116, 168], LAVD = [88, 80, 128], PALE = [160, 196, 176];
  const LEAF = [[226, 176, 84], [240, 204, 132], [208, 128, 76], [232, 214, 170]];

  // where the light falls: soft shafts and pools, from layered noise
  function light(x, y) {
    const shaft = p.noise(x * 0.004 + seed, 7.0) * 0.8 + 0.2 * Math.sin(x * 0.01 + seed);
    const pool = p.noise(x * 0.009 + seed, y * 0.014 + 3.0);
    return Math.max(0, Math.min(1, shaft * 0.55 + pool * 0.75 - 0.25));
  }
  function shadow(x, y) {
    return smooth(0.55, 0.75, p.noise(x * 0.006 + 40 + seed, y * 0.012));
  }

  // one dry-brush dab: a few thin bristle lines side by side
  function dab(ctx, x, y, len, ang, w, c, a) {
    const ux = Math.cos(ang), uy = Math.sin(ang);
    const nx = -uy, ny = ux;
    ctx.lineWidth = w / 2.2;
    for (let b = 0; b < 3; b++) {
      const o = (b - 1) * w / 3 + R(-0.6, 0.6);
      const j = R(-14, 14);
      ctx.strokeStyle = `rgba(${c[0] + j | 0},${c[1] + j | 0},${c[2] + j | 0},${a * R(0.6, 1)})`;
      const l = len * R(0.7, 1);
      ctx.beginPath();
      ctx.moveTo(x + nx * o - ux * l / 2, y + ny * o - uy * l / 2);
      ctx.lineTo(x + nx * o + ux * l / 2, y + ny * o + uy * l / 2);
      ctx.stroke();
    }
  }

  function paint() {
    seed = R(0, 1000);
    const g = bg;
    const ctx = g.drawingContext;
    ctx.lineCap = 'round';
    // underpainting
    const grad = ctx.createLinearGradient(0, 0, 0, 600);
    grad.addColorStop(0, 'rgb(84,116,82)');
    grad.addColorStop(0.5, 'rgb(48,76,58)');
    grad.addColorStop(0.56, 'rgb(98,134,82)');
    grad.addColorStop(1, 'rgb(88,120,84)');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, 800, 600);

    // distant pale trunks
    for (let t = 0; t < 8; t++) {
      const x = R(0, 800), w = R(8, 22), lean = R(-0.06, 0.06);
      for (let y = 40; y < GROUND + 20; y += 5) dab(ctx, x + (y - GROUND) * lean, y, 8, Math.PI / 2, w, mix(PALE, MID, R(0, 0.4)), 0.5);
    }
    // canopy and undergrowth
    for (let i = 0; i < 7000; i++) {
      const x = R(-10, 810), y = R(-10, GROUND + 40);
      const L = light(x, y) * (1 - y / 900) * 0.9;
      let c = L > 0.62 ? mix(LIT, SUN, (L - 0.62) * 2.5) : L > 0.3 ? mix(MID, LIT, (L - 0.3) * 3) : mix(SHADE, MID, L * 3.3);
      if (p.noise(x * 0.01 + 90 + seed, y * 0.01) > 0.68) c = mix(c, LAV, 0.5);
      dab(ctx, x, y, R(6, 16), R(-0.8, 0.8) + (Math.random() < 0.5 ? 0 : Math.PI / 2), R(5, 11), c, 0.55);
    }
    // the ground: lit grass, cool lavender shadow pools
    for (let i = 0; i < 6500; i++) {
      const x = R(-10, 810), y = R(GROUND - 10, 610);
      const L = light(x, y), S = shadow(x, y);
      let c = L > 0.55 ? mix(LIT, SUN, (L - 0.55) * 2) : mix(MID, LIT, L * 1.8);
      c = mix(c, S > 0.5 ? LAVD : LAV, S * 0.85);
      const sc = 0.6 + (y - GROUND) / 300;
      dab(ctx, x, y, R(8, 18) * sc, R(-0.25, 0.25), R(5, 10) * sc, c, 0.6);
    }
    // dapples of full sun on the ground
    for (let i = 0; i < 2200; i++) {
      const x = R(-10, 810), y = R(GROUND, 610);
      const L = light(x, y);
      if (L < 0.58 || shadow(x, y) > 0.4) continue;
      const sc = 0.6 + (y - GROUND) / 300;
      dab(ctx, x, y, R(8, 16) * sc, R(-0.2, 0.2), R(5, 9) * sc, mix(LIT, SUN, R(0.5, 1)), 0.8);
    }
    // big mossy trunks, in front
    trunks = [];
    const n = Math.floor(R(2, 5));
    for (let t = 0; t < n; t++) trunks.push({ x: t === 0 ? R(40, 200) : R(0, 800), w: R(34, 80), lean: R(-0.08, 0.08) });
    // their shadows fall across the ground first, so the trunks stand on them
    for (const T of trunks) {
      for (let i = 0; i < 260; i++) {
        dab(ctx, T.x + (560 - 300) * T.lean + R(-T.w, T.w * 3), R(480, 610), R(10, 20), R(-0.2, 0.2), R(6, 10), LAVD, 0.35);
      }
    }
    for (const T of trunks) {
      const { x, w, lean } = T;
      // a dark silhouette first, then moss and bark dabbed over it
      const top = (y) => x + (y - 300) * lean;
      const base = 610;
      ctx.fillStyle = 'rgb(34,50,38)';
      ctx.beginPath();
      ctx.moveTo(top(-10) - w * 0.45, -10);
      ctx.lineTo(top(-10) + w * 0.45, -10);
      ctx.lineTo(top(460) + w * 0.45, 460);
      ctx.quadraticCurveTo(top(560) + w * 0.6, 560, top(base) + w * 1.1, base);
      ctx.lineTo(top(base) - w * 1.1, base);
      ctx.quadraticCurveTo(top(560) - w * 0.6, 560, top(460) - w * 0.45, 460);
      ctx.closePath();
      ctx.fill();
      for (let y = -10; y < 610; y += 3) {
        const cx = x + (y - 300) * lean;
        const ww = w * (1 + Math.max(0, (y - 460) / 300));
        for (let k = 0; k < 3; k++) {
          const u = R(-0.45, 0.45);
          const lit = u < -0.15 ? 0.5 + light(cx, y) * 0.5 : 0.15;
          const c = mix([30, 46, 34], [104, 122, 60], lit * R(0.6, 1));
          dab(ctx, cx + u * ww, y, R(6, 12), Math.PI / 2 + R(-0.2, 0.2), R(5, 9), c, 0.7);
        }
      }
    }

    // the orderly field of grass strokes over the ground
    blades = [];
    for (let j = 0; j < 14; j++) {
      const v = j / 13;
      const y = GROUND + 12 + Math.pow(v, 1.3) * 262;
      const s = 0.6 + v * 1.1;
      const sp = 13 * s;
      for (let x0 = (j % 2) * sp / 2; x0 < 800; x0 += sp) {
        const x = x0 + R(-0.3, 0.3) * sp;
        // no grass in front of a trunk
        if (trunks.some(T => {
          const cx = T.x + (y - 300) * T.lean;
          const half = y < 460 ? T.w * 0.45 : T.w * (0.45 + 0.65 * Math.pow((y - 460) / 150, 2));
          return Math.abs(x - cx) < half + 3;
        })) continue;
        const L = light(x, y), S = shadow(x, y);
        let c = L > 0.5 ? mix(LIT, SUN, (L - 0.5) * 2) : mix(MID, LIT, L * 2);
        c = mix(c, LAV, S * 0.7);
        blades.push({ x, y, s: s * R(0.75, 1.25), c, tilt: R(-0.3, 0.3), i: blades.length });
      }
    }
    leaves = [];
    for (let i = 0; i < 16; i++) leaves.push(newLeaf(true));
    born = p.millis();
  }

  function newLeaf(anywhere) {
    return {
      x: R(0, 800), y: anywhere ? R(0, 600) : -20,
      vy: R(0.3, 0.8), ph: R(0, 6.28), rot: R(0, 6.28), spin: R(-0.04, 0.04),
      s: R(7, 13), c: LEAF[Math.floor(R(0, LEAF.length))],
    };
  }

  p.setup = function() {
    p.createCanvas(800, 600);
    p.frameRate(30);
    bg = p.createGraphics(800, 600);
    bg.pixelDensity(1);
    paint();
  };

  p.mousePressed = function() {
    if (p.canvas.parentElement && p.canvas.parentElement.id === 'day-16' &&
        p.mouseX >= 0 && p.mouseX <= p.width && p.mouseY >= 0 && p.mouseY <= p.height) paint();
  };

  p.draw = function() {
    if (p.millis() - born > HOLD) paint();
    const t = p.millis() / 1000 * 0.24;
    p.image(bg, 0, 0);
    const ctx = p.drawingContext;
    ctx.lineCap = 'round';

    // pools of sun drift slowly over the glade
    ctx.globalCompositeOperation = 'screen';
    for (let k = 0; k < 9; k++) {
      const x = 400 + 380 * Math.sin(t * 0.35 + k * 1.9), y = 380 + 200 * Math.sin(t * 0.27 + k * 2.7);
      const r = 40 + 30 * Math.sin(k);
      const g = ctx.createRadialGradient(x, y, 0, x, y, r);
      g.addColorStop(0, 'rgba(240,244,160,0.16)');
      g.addColorStop(1, 'rgba(240,244,160,0)');
      ctx.fillStyle = g;
      ctx.fillRect(x - r, y - r, r * 2, r * 2);
    }
    ctx.globalCompositeOperation = 'source-over';

    // the field: order where the gust is calm, disorder where it is strong
    for (const b of blades) {
      const u = b.x / 800, v = (b.y - GROUND) / 270;
      const raw = 0.5 + 0.5 * Math.sin(t * 2 + u * 4.5 - v * 2 + 0.8 * Math.sin(t * 1.3 + v * 3));
      const d = smooth(0.35, 0.95, raw);
      const ang = -Math.PI / 2 + b.tilt + d * (p.noise(b.i * 0.07, t * 3) - 0.5) * 3.2;
      const dx = d * (p.noise(b.i * 0.07 + 40, t * 3) - 0.5) * 36 * b.s;
      const dy = d * (p.noise(b.i * 0.07, t * 3 + 40) - 0.5) * 18 * b.s;
      const len = 13 * b.s;
      const x = b.x + dx, y = b.y + dy;
      const c = mix(b.c, SUN, d * 0.75);
      const ex = x + Math.cos(ang) * len, ey = y + Math.sin(ang) * len;
      ctx.strokeStyle = `rgba(${c[0] * 0.8 | 0},${c[1] * 0.8 | 0},${c[2] * 0.8 | 0},0.6)`;
      ctx.lineWidth = 2.6 * b.s;
      ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(ex, ey); ctx.stroke();
      ctx.strokeStyle = `rgba(${c[0] | 0},${c[1] | 0},${c[2] | 0},0.9)`;
      ctx.lineWidth = 1.4 * b.s;
      ctx.beginPath(); ctx.moveTo(x + 1, y - 2); ctx.lineTo(ex + 1, ey); ctx.stroke();
    }

    // drifting leaves
    for (let i = 0; i < leaves.length; i++) {
      const L = leaves[i];
      L.y += L.vy; L.ph += 0.03; L.rot += L.spin;
      const x = L.x + Math.sin(L.ph) * 18;
      if (L.y > 620) leaves[i] = newLeaf(false);
      ctx.save();
      ctx.translate(x, L.y);
      ctx.rotate(L.rot);
      ctx.scale(1, 0.55 + 0.45 * Math.sin(L.ph * 1.7));
      ctx.fillStyle = `rgba(${L.c[0]},${L.c[1]},${L.c[2]},0.9)`;
      ctx.beginPath();
      ctx.moveTo(-L.s, 0);
      ctx.quadraticCurveTo(0, -L.s * 0.8, L.s, 0);
      ctx.quadraticCurveTo(0, L.s * 0.8, -L.s, 0);
      ctx.fill();
      ctx.restore();
    }
  };
};
