// Genuary Day 7: "Boolean algebra"
// Two orbiting sets of concentric discs and a field of turning bars, all
// drawn with XOR compositing: a pixel is lit only where an odd number of
// shapes overlap it.

let genuary_day07 = function(p) {
  let g;

  function discs(x, y, step) {
    for (let r = 900; r > 0; r -= step) g.circle(x, y, r * 2);
  }

  p.setup = function() {
    p.createCanvas(800, 600);
    g = p.createGraphics(800, 600);
  };

  p.draw = function() {
    const t = p.frameCount * 0.01;
    g.clear();
    g.drawingContext.globalCompositeOperation = 'xor';
    g.noStroke();
    g.fill(216, 65, 127);

    discs(400 + 170 * Math.cos(t), 300 + 90 * Math.sin(t * 1.3), 26);
    discs(400 + 170 * Math.cos(t + Math.PI), 300 + 90 * Math.sin(t * 1.3 + Math.PI), 26);

    g.push();
    g.translate(400, 300);
    g.rotate(t * 0.6);
    for (let i = -25; i <= 25; i++) g.rect(i * 36, -900, 18, 1800);
    g.pop();

    g.drawingContext.globalCompositeOperation = 'source-over';
    p.background('#170f18');
    p.image(g, 0, 0);
  };
};
