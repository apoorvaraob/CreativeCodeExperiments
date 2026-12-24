// Genuary Day 11: "Quine"
// A quine prints its own source. This sketch reads its own text and types it
// onto the canvas, so the picture is the very code that draws it.

let genuary_day11 = function(p) {
  const LH = 11.5;          // line height in px
  const TYPE = 320;         // frames spent typing
  const HOLD = 200;         // frames the finished code glows
  const FADE = 40;          // frames to fade before retyping
  let lines = [];
  let total = 0;

  p.setup = function() {
    p.createCanvas(800, 600);
    const src = 'let genuary_day11 = ' + genuary_day11.toString() + ';';
    lines = src.split('\n');
    total = src.length;
    p.textFont('monospace');
    p.textSize(10);
    p.noStroke();
  };

  p.draw = function() {
    p.background('#12100d');
    const f = p.frameCount % (TYPE + HOLD + FADE);
    const typed = Math.min(total, Math.floor((total * f) / TYPE));
    const fade = f > TYPE + HOLD ? 1 - (f - TYPE - HOLD) / FADE : 1;
    const top = (p.height - lines.length * LH) / 2 + LH * 0.8;
    let used = 0;
    for (let i = 0; i < lines.length; i++) {
      const shown = Math.max(0, Math.min(lines[i].length, typed - used));
      used += lines[i].length + 1;
      if (shown === 0 && typed < used - lines[i].length) break;
      const glow = f > TYPE ? 0.5 + 0.5 * Math.sin(p.frameCount * 0.06 - i * 0.35) : 0.35;
      const isComment = lines[i].trim().startsWith('//');
      const a = (isComment ? 120 : 235) * fade;
      p.fill(149 + 98 * glow, 110 + 118 * glow, 47 + 140 * glow, a);
      const text = lines[i].substring(0, shown);
      p.text(text, 40, top + i * LH);
      if (shown < lines[i].length || typed === total) {
        if (Math.floor(p.frameCount / 15) % 2 === 0) {
          p.fill(247, 228, 187, 255 * fade);
          p.rect(40 + p.textWidth(text) + 1, top + i * LH - 9, 6, 11);
        }
        if (typed < total) break;
      }
    }
  };
};
