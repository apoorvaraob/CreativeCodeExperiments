// Mounts a p5 sketch and only animates it while its container is on screen,
// so pages with many live thumbnails stay smooth.
function mountSketch(sketch, id) {
  const instance = new p5(sketch, id);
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
