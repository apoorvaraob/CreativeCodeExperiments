// Polar rose curves: r = sin(n * theta)
// Several layered roses in shades of bronze and gold, slowly morphing petal count.

let rose_sketch = function(p) {
  let n = 2;
  const palette = ['#181410', '#433015', '#61461d', '#7f5c25', '#956e2f'];

  p.setup = function() {
    p.createCanvas(600, 600);
    p.frameRate(30);
    p.noFill();
  }

  p.draw = function() {
    p.background('#12100d');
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
