// Genuary Day 29: "Genetic evolution"
// A population of forty curves evolves toward a hidden target rose.
// Each curve's genes set the sizes, frequencies and phases of two waves in
// r(theta). The fittest breed through tournament selection, crossover and
// mutation. Once the target is matched, a new one is chosen.

let genuary_day29 = function(p) {
  const POP = 40, SAMPLES = 180, GEN_EVERY = 3, SCALE = 170;
  const RANGES = [[0, 1], [1, 9], [0, 6.283], [0, 1], [1, 9], [0, 6.283]];
  let target, pop = [], gen = 0, best = null, solvedAt = -1;

  const rand = () => RANGES.map(([a, b]) => p.random(a, b));
  const r = (g, th) => SCALE * (g[0] * Math.cos(g[1] * th + g[2]) + g[3] * Math.cos(g[4] * th + g[5]));

  function fitness(g) {
    let e = 0;
    for (let i = 0; i < SAMPLES; i++) {
      const th = (i / SAMPLES) * p.TWO_PI;
      e += (r(g, th) - r(target, th)) ** 2;
    }
    return 1 / (1 + Math.sqrt(e / SAMPLES) / 10);
  }

  function newTarget() {
    target = [p.random(0.55, 1), Math.floor(p.random(2, 8)), p.random(p.TWO_PI), p.random(0, 0.4), Math.floor(p.random(1, 10)), p.random(p.TWO_PI)];
    pop = [];
    for (let i = 0; i < POP; i++) pop.push({ g: rand(), f: 0 });
    for (const c of pop) c.f = fitness(c.g);
    gen = 0;
    solvedAt = -1;
  }

  function pick() {
    let b = null;
    for (let k = 0; k < 3; k++) {
      const c = pop[Math.floor(p.random(POP))];
      if (!b || c.f > b.f) b = c;
    }
    return b;
  }

  function generation() {
    pop.sort((a, b) => b.f - a.f);
    const next = [pop[0], pop[1]];
    while (next.length < POP) {
      const a = pick(), b = pick();
      const g = a.g.map((v, i) => {
        let x = p.random() < 0.5 ? v : b.g[i];
        const [lo, hi] = RANGES[i];
        if (p.random() < 0.3) x += p.randomGaussian() * (hi - lo) * 0.04;
        if (p.random() < 0.02) x = p.random(lo, hi);
        return Math.max(lo, Math.min(hi, x));
      });
      next.push({ g, f: fitness(g) });
    }
    pop = next;
    gen++;
  }

  function curve(g) {
    p.beginShape();
    for (let i = 0; i <= SAMPLES; i++) {
      const th = (i / SAMPLES) * p.TWO_PI;
      const rr = r(g, th);
      p.vertex(rr * Math.cos(th), rr * Math.sin(th));
    }
    p.endShape();
  }

  p.setup = function() {
    p.createCanvas(800, 600);
    newTarget();
  };

  p.draw = function() {
    p.background('#12100d');
    if (solvedAt < 0 && p.frameCount % GEN_EVERY === 0) generation();
    best = pop.reduce((a, b) => (b.f > a.f ? b : a));
    if (solvedAt < 0 && (best.f > 0.97 || gen > 500)) solvedAt = p.frameCount;
    if (solvedAt >= 0 && p.frameCount - solvedAt > 120) newTarget();

    p.push();
    p.translate(400, 290);
    // target, as a faint dotted ghost
    p.noStroke();
    p.fill(249, 235, 204, 90);
    for (let i = 0; i < SAMPLES; i += 2) {
      const th = (i / SAMPLES) * p.TWO_PI;
      const rr = r(target, th);
      p.circle(rr * Math.cos(th), rr * Math.sin(th), 2.5);
    }
    p.noFill();
    p.stroke(149, 110, 47, 45);
    p.strokeWeight(1);
    for (const c of pop) curve(c.g);
    p.stroke(247, 228, 187);
    p.strokeWeight(2);
    curve(best.g);
    p.pop();

    p.noStroke();
    p.fill(247, 228, 187);
    p.textFont('Inter, sans-serif');
    p.textSize(13);
    p.textAlign(p.LEFT, p.CENTER);
    p.text(`generation ${gen}`, 24, 574);
    p.textAlign(p.RIGHT, p.CENTER);
    p.text(`fitness ${best.f.toFixed(3)}${solvedAt >= 0 ? ' · matched' : ''}`, 776, 574);
  };
};
