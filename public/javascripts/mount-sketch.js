// Mounts a p5 sketch into an element, adds the shared finishing pass, and
// pauses the sketch while it is scrolled out of view.
//
// The finishing pass is a bloom: after each frame the canvas is copied at a
// quarter size, blurred, and screened over the sketch, so bright marks glow
// the way lit fabric or a lamp would. Grain and vignette are added in CSS
// (see .work-thumb-inner::after and .canvas-frame-inner::after), so they also
// cover WebGL pieces. Pass { bloom: 0 } for pieces on light paper.

function addBloom(instance, strength) {
  const draw = instance.draw;
  if (typeof draw !== 'function') return;
  let overlay = null, octx = null, canFilter = false;
  instance.draw = function() {
    draw.call(instance);
    // the canvas is only created in setup
    if (!instance._renderer) return;
    const canvas = instance.canvas;
    // The glow goes on its own small canvas laid over the sketch and screened
    // onto it with CSS, never into the sketch's pixels: many sketches keep
    // drawing over their last frame, and would feed the glow back into itself.
    if (!overlay) {
      overlay = document.createElement('canvas');
      overlay.className = 'bloom-overlay';
      overlay.setAttribute('aria-hidden', 'true');
      overlay.style.cssText = 'position:absolute;left:0;top:0;width:100%;height:100%;pointer-events:none;mix-blend-mode:screen;z-index:1;';
      overlay.style.opacity = String(strength);
      canvas.parentNode.insertBefore(overlay, canvas.nextSibling);
      octx = overlay.getContext('2d');
      canFilter = typeof octx.filter === 'string';
    }
    const div = canFilter ? 4 : 8;   // without CSS filters, a smaller copy blurs as it is scaled up
    const ow = Math.max(1, Math.round(canvas.width / div)), oh = Math.max(1, Math.round(canvas.height / div));
    if (overlay.width !== ow || overlay.height !== oh) { overlay.width = ow; overlay.height = oh; }
    octx.globalCompositeOperation = 'copy';
    if (canFilter) octx.filter = 'blur(' + Math.max(2, ow / 90) + 'px) brightness(0.9) contrast(1.35)';
    // in WebGL this runs in the same frame the scene was drawn, so the
    // drawing buffer can still be read
    octx.drawImage(canvas, 0, 0, ow, oh);
  };
}

// Per-piece bloom strength, by sketch name. Pieces on light paper get none;
// pieces that already light themselves in a shader get a little.
const BLOOM = {
  genuary_day08: 0,
  genuary_day12: 0.2,
  genuary_day16: 0.12,
  genuary_day13: 0.12,
  genuary_day21: 0,
  genuary_day22: 0,
  genuary_day26: 0,
  genuary_day31: 0.35,
  perlin_sketch: 0.35,
};

function mountSketch(sketch, id, options) {
  const preset = sketch.name in BLOOM ? BLOOM[sketch.name] : 0.55;
  const opts = Object.assign({ bloom: preset }, options);
  const instance = new p5(sketch, id);
  if (opts.bloom > 0) addBloom(instance, opts.bloom);
  const el = document.getElementById(id);
  if (!('IntersectionObserver' in window) || !el) return instance;
  new IntersectionObserver(entries => {
    for (const entry of entries) {
      if (entry.isIntersecting) instance.loop();
      else instance.noLoop();
    }
  }).observe(el);
  return instance;
}
