// Genuary Day 23: "Transparency"
// Six panes of lit, frosted acrylic turn in perspective one behind another in
// a dark room. Each is pierced with round holes. The panes add their light
// where they overlap, so the stack glows brighter where it is deep, and the
// holes open views through to the darkness. Every edge catches a fine line
// of light, as cut acrylic does.
let genuary_day23 = function(p) {
  const F = 900;
  const HW = 110, HH = 170;
  const PANES = [
    { col: [255, 236, 200], holes: [[0, -0.5, 0.35], [-0.3, 0.45, 0.25]] },
    { col: [232, 172, 82], holes: [[0.2, 0.1, 0.4]] },
    { col: [126, 92, 210], holes: [[-0.25, -0.35, 0.3], [0.3, 0.5, 0.3]] },
    { col: [214, 150, 60], holes: [[0, 0.25, 0.5]] },
    { col: [168, 164, 158], holes: [[0.25, -0.45, 0.28], [-0.3, 0.2, 0.22], [0.2, 0.6, 0.18]] },
    { col: [255, 228, 178], holes: [[-0.1, -0.1, 0.45]] },
  ];

  p.setup = function() {
    p.createCanvas(800, 600);
  };

  function project(x, y, pane) {
    const X = x * Math.cos(pane.ang);
    const Z = pane.z + x * Math.sin(pane.ang);
    const s = F / (F + Z);
    return [400 + (pane.cx + X) * s, 300 + y * s];
  }

  const rgba = (c, a) => `rgba(${c[0] | 0},${c[1] | 0},${c[2] | 0},${a})`;

  // trace a pane with its holes as one path; holes cut out by the even-odd rule
  function panePath(ctx, pane) {
    ctx.beginPath();
    [[-HW, -HH], [HW, -HH], [HW, HH], [-HW, HH]].forEach(([x, y], i) => {
      const q = project(x, y, pane);
      i ? ctx.lineTo(q[0], q[1]) : ctx.moveTo(q[0], q[1]);
    });
    ctx.closePath();
    for (const [hx, hy, hr] of pane.holes) {
      for (let k = 0; k <= 36; k++) {
        const a = (k / 36) * Math.PI * 2;
        const q = project(hx * HW + hr * HW * Math.cos(a), hy * HH + hr * HW * Math.sin(a), pane);
        k ? ctx.lineTo(q[0], q[1]) : ctx.moveTo(q[0], q[1]);
      }
      ctx.closePath();
    }
  }

  p.draw = function() {
    const ctx = p.drawingContext;
    const t = p.frameCount * 0.01;
    // dark room with a faint warm floor of light
    const bg = ctx.createRadialGradient(400, 420, 20, 400, 360, 520);
    bg.addColorStop(0, '#2a1f14');
    bg.addColorStop(0.5, '#120e0a');
    bg.addColorStop(1, '#050403');
    ctx.globalCompositeOperation = 'source-over';
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, 800, 600);

    const panes = PANES.map((pn, i) => ({
      ...pn,
      cx: -250 + i * 100 + 30 * Math.sin(t * 0.7 + i),
      z: 120 * Math.sin(t * 0.5 + i * 1.1),
      ang: 0.9 * Math.sin(t + i * 0.7),
    }));
    panes.sort((a, b) => b.z - a.z);

    for (const pane of panes) {
      const near = 1 - (pane.z + 120) / 240;            // 0 far .. 1 near
      // light falls across each pane from its top-left corner, and a pane
      // turned toward the viewer catches more of it
      const facing = 0.55 + 0.45 * Math.cos(pane.ang);
      const a = project(-HW, -HH, pane), b = project(HW, HH, pane);
      const g = ctx.createLinearGradient(a[0], a[1], b[0], b[1]);
      g.addColorStop(0, rgba(pane.col, 0.62 * facing));
      g.addColorStop(0.55, rgba(pane.col, 0.30 * facing));
      g.addColorStop(1, rgba(pane.col.map(v => v * 0.5), 0.16 * facing));

      ctx.globalCompositeOperation = 'lighter';
      panePath(ctx, pane);
      ctx.fillStyle = g;
      ctx.fill('evenodd');

      // the cut edges: a soft glow and a bright core line
      ctx.globalCompositeOperation = 'lighter';
      ctx.shadowColor = rgba(pane.col, 0.9);
      ctx.shadowBlur = 10 + 8 * near;
      ctx.strokeStyle = rgba(pane.col.map(v => Math.min(255, v * 1.15 + 30)), 0.55 + 0.35 * facing);
      ctx.lineWidth = 1.1;
      ctx.stroke();
      ctx.shadowBlur = 0;
    }

    // a faint sheen of light on the floor
    ctx.globalCompositeOperation = 'lighter';
    const fl = ctx.createLinearGradient(0, 470, 0, 600);
    fl.addColorStop(0, 'rgba(255,220,170,0)');
    fl.addColorStop(0.3, 'rgba(255,220,170,0.05)');
    fl.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = fl;
    ctx.fillRect(0, 470, 800, 130);
    ctx.globalCompositeOperation = 'source-over';
  };
};
