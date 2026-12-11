/* Listing hero: the house photo drifts slowly as you scroll (computers only, gentle). */
(function () {
  var hero = document.querySelector('.lst-hero');
  if (!hero || !window.matchMedia('(min-width: 769px)').matches) return;
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  var url = hero.style.backgroundImage;
  if (!url || url === 'none' || hero.querySelector('.lst-hero-bgvideo')) return;
  var bg = document.createElement('div');
  bg.className = 'lst-hero-parallax';
  bg.style.backgroundImage = url;
  hero.insertBefore(bg, hero.firstChild);
  hero.classList.add('has-parallax');
  var ticking = false;
  function update() {
    ticking = false;
    var r = hero.getBoundingClientRect();
    if (r.bottom < 0 || r.top > innerHeight) return;
    bg.style.transform = 'translate3d(0,' + (-r.top * 0.3).toFixed(1) + 'px,0)';
  }
  addEventListener('scroll', function () { if (!ticking) { ticking = true; requestAnimationFrame(update); } }, { passive: true });
  update();
})();
