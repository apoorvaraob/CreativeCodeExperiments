// Genuary Day 19: "16x16"
// A new 16 x 16 pixel creature every few seconds: random noise on one half,
// mirrored, smoothed with a cellular rule, then outlined, shaded and given
// eyes. New creatures dissolve in pixel by pixel; past ones line up below.

let genuary_day19 = function(p) {
  const N = 16, PX = 24;
  const LIFE = 210, MORPH = 48;
  // 0 empty, 1 outline, 2 body, 3 highlight, 4 eye, 5 shade
  const COLORS = [null, [149, 110, 47], [209, 165, 86], [247, 228, 187], [18, 16, 13], [111, 79, 31]];
  let current = null, previous = null, rank = [], born = 0;
  const history = [];

  function makeSprite() {
    for (;;) {
      let g = [];
      for (let y = 0; y < N; y++) {
        g.push(new Array(N).fill(0));
        for (let x = 1; x < N / 2; x++) {
          if (y === 0 || y === N - 1) continue;
          const d = Math.hypot(((x - 7.5) / 7.5) * 0.9, (y - 7.5) / 7.5);
          const v = p.random() < 0.95 - d * 0.9 ? 1 : 0;
          g[y][x] = v;
          g[y][N - 1 - x] = v;
        }
      }
      for (let pass = 0; pass < 2; pass++) {
        const n = g.map(r => r.slice());
        for (let y = 1; y < N - 1; y++) {
          for (let x = 1; x < N - 1; x++) {
            let c = 0;
            for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) c += g[y + dy][x + dx];
            n[y][x] = c >= 5 ? 1 : 0;
          }
        }
        g = n;
      }
      const alive = g.flat().reduce((a, b) => a + b, 0);
      if (alive < 40) continue;

      const at = (x, y) => (x >= 0 && y >= 0 && x < N && y < N ? g[y][x] : 0);
      const out = [];
      for (let y = 0; y < N; y++) {
        out.push([]);
        for (let x = 0; x < N; x++) {
          if (g[y][x]) out[y].push(!at(x, y - 1) ? 3 : !at(x, y + 1) ? 5 : 2);
          else out[y].push(at(x - 1, y) || at(x + 1, y) || at(x, y - 1) || at(x, y + 1) ? 1 : 0);
        }
      }
      for (let y = 4; y <= 8; y++) {
        for (let x = 4; x <= 6; x++) {
          if (at(x, y) && at(x - 1, y) && at(x + 1, y) && at(x, y - 1) && at(x, y + 1)) {
            out[y][x] = 4;
            out[y][N - 1 - x] = 4;
            return out;
          }
        }
      }
    }
  }

  function newCreature() {
    if (current) {
      history.push(current);
      if (history.length > 8) history.shift();
    }
    previous = current;
    current = makeSprite();
    rank = p.shuffle([...Array(N * N).keys()]);
    born = p.frameCount;
  }

  function drawSprite(s, ox, oy, size, blink) {
    for (let y = 0; y < N; y++) {
      for (let x = 0; x < N; x++) {
        let v = s[y][x];
        if (!v) continue;
        if (v === 4 && blink) v = 2;
        p.fill(...COLORS[v]);
        p.rect(ox + x * size, oy + y * size, size, size);
      }
    }
  }

  p.setup = function() {
    p.createCanvas(800, 600);
    p.noStroke();
    newCreature();
  };

  p.draw = function() {
    if ((p.frameCount - born) >= LIFE) newCreature();
    p.background('#12100d');

    const age = p.frameCount - born;
    const shown = Math.floor((Math.min(1, age / MORPH)) * N * N);
    const bob = Math.round(Math.sin(p.frameCount * 0.08) * 1.5) * 4;
    const blink = p.frameCount % 150 < 6;
    const ox = 400 - (N * PX) / 2;
    const oy = 265 - (N * PX) / 2 + bob;

    // soft floor shadow
    p.fill(67, 48, 21, 120);
    p.ellipse(400, 470, 260 - bob * 4, 20);

    for (let y = 0; y < N; y++) {
      for (let x = 0; x < N; x++) {
        const useNew = !previous || rank[y * N + x] < shown;
        let v = (useNew ? current : previous)[y][x];
        if (!v) continue;
        if (v === 4 && blink) v = 2;
        p.fill(...COLORS[v]);
        p.rect(ox + x * PX, oy + y * PX, PX, PX);
      }
    }

    // the creatures that came before
    const small = 3;
    const gap = 72;
    const startX = 400 - ((history.length - 1) * gap) / 2 - (N * small) / 2;
    for (let k = 0; k < history.length; k++) {
      if (history[k] === current) continue;
      drawSprite(history[k], startX + k * gap, 520, small, false);
    }
  };
};
