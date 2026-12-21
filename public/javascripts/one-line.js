// Genuary Day 20: "One line"
// A harmonograph-style curve: the whole image is one continuous,
// unbroken line, traced out over time and fading from dark maroon
// (oldest) to light pink (newest). When a trace finishes, it pauses
// briefly, then starts a new one with slightly different parameters.

let one_line_sketch = function(p) {
  let points = [];
  let t = 0;
  const dt = 0.015;
  const tMax = 60;
  const stepsPerFrame = 3;
  let pauseFrames = 0;
  let params;
  let darkCol, lightCol;

  function randomParams() {
    return {
      w1: 3,
      w2: 2 + p.random(-0.004, 0.004),
      w3: 2,
      w4: 3 + p.random(-0.004, 0.004),
      d1: 0.006,
      d2: 0.004,
      d3: 0.005,
      d4: 0.004,
      p1: p.random(p.TWO_PI),
      p2: p.random(p.TWO_PI),
      p3: p.random(p.TWO_PI),
      p4: p.random(p.TWO_PI),
    };
  }

  p.setup = function() {
    p.createCanvas(700, 700);
    p.frameRate(30);
    p.noFill();
    darkCol = p.color('#4A0E26');
    lightCol = p.color('#FF8FC7');
    params = randomParams();
  };

  p.draw = function() {
    p.background('#170f18');

    if (t < tMax) {
      for (let i = 0; i < stepsPerFrame; i++) {
        const scale = p.width * 0.4;
        const x =
          p.width / 2 +
          scale *
            (0.5 * p.sin(params.w1 * t + params.p1) * p.exp(-params.d1 * t) +
              0.5 * p.sin(params.w2 * t + params.p2) * p.exp(-params.d2 * t));
        const y =
          p.height / 2 +
          scale *
            (0.5 * p.sin(params.w3 * t + params.p3) * p.exp(-params.d3 * t) +
              0.5 * p.sin(params.w4 * t + params.p4) * p.exp(-params.d4 * t));
        points.push({ x, y });
        t += dt;
      }
    } else {
      pauseFrames++;
      if (pauseFrames > 90) {
        points = [];
        t = 0;
        pauseFrames = 0;
        params = randomParams();
      }
    }

    for (let i = 1; i < points.length; i++) {
      const amount = i / points.length;
      p.stroke(p.lerpColor(darkCol, lightCol, amount));
      p.strokeWeight(1.3);
      p.line(points[i - 1].x, points[i - 1].y, points[i].x, points[i].y);
    }
  };
};

//new p5(one_line_sketch, 'one-line');
