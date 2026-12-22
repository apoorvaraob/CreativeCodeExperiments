// Polar rose curves: r = sin(n * theta)
// Several layered roses in shades of dark pink, slowly morphing petal count.

let rose_sketch = function(p) {
  let n = 2;
  const palette = ['#2B0714', '#4A0E26', '#6B1332', '#8C1844', '#A32156'];

  p.setup = function() {
    p.createCanvas(600, 600);
    p.frameRate(30);
    p.noFill();
  }

  p.draw = function() {
    p.background('#170f18');
    p.translate(p.width / 2, p.height / 2);

    const maxRadius = p.width * 0.42;

    for (let i = 0; i < palette.length; i++) {
      const nVal = n + i * 0.5;

      p.push();
      p.rotate(p.frameCount * 0.0015 * (i + 1));
      p.stroke(palette[i]);
      p.strokeWeight(2);
      p.beginShape();
      for (let theta = 0; theta <= p.TWO_PI * 2; theta += 0.01) {
        const r = maxRadius * p.sin(nVal * theta);
        p.vertex(r * p.cos(theta), r * p.sin(theta));
      }
      p.endShape();
      p.pop();
    }

    n += 0.003;
  }
};

//new p5(rose_sketch, 'rose-curve');
