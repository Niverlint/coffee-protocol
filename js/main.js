/* Интерфейс: загрузчик, навигация при прокрутке, появление блоков, параллакс заголовка */
(function () {
  'use strict';
  var loader = document.getElementById('loader');
  function hideLoader() { if (loader) loader.classList.add('done'); }
  if (document.readyState === 'complete') setTimeout(hideLoader, 400);
  else { window.addEventListener('load', function () { setTimeout(hideLoader, 400); }); setTimeout(hideLoader, 3500); }

  var nav = document.getElementById('nav');
  var hero = document.querySelector('.hero-content');
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  window.addEventListener('scroll', function () {
    var y = window.scrollY;
    if (nav) nav.classList.toggle('scrolled', y > 40);
    if (hero && !reduce && y < window.innerHeight) {
      hero.style.transform = 'translateY(calc(-4vh + ' + y * 0.28 + 'px))';
      hero.style.opacity = Math.max(0, 1 - y / (window.innerHeight * 0.65));
    }
  }, { passive: true });

  var items = document.querySelectorAll('.reveal');
  if ('IntersectionObserver' in window) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add('visible'); io.unobserve(e.target); } });
    }, { threshold: 0.12, rootMargin: '0px 0px -40px 0px' });
    items.forEach(function (el) { io.observe(el); });
  } else items.forEach(function (el) { el.classList.add('visible'); });
})();

/* Счётчики с цифрами и мобильное меню */
(function () {
  'use strict';
  function format(el, v) {
    if (el.dataset.format === 'space') return Math.round(v).toString().replace(/\B(?=(\d{3})+(?!\d))/g, '\u00a0');
    return Math.round(v).toString();
  }
  function animate(el) {
    var target = parseFloat(el.dataset.target || '0'), start = null;
    function tick(now) {
      if (start === null) start = now;
      var p = Math.min((now - start) / 2200, 1);
      el.textContent = format(el, target * (p === 1 ? 1 : 1 - Math.pow(2, -10 * p)));
      if (p < 1) requestAnimationFrame(tick);
    }
    requestAnimationFrame(tick);
  }
  var counters = document.querySelectorAll('.counter');
  if ('IntersectionObserver' in window) {
    var cio = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) { if (e.isIntersecting) { animate(e.target); cio.unobserve(e.target); } });
    }, { threshold: 0.4 });
    counters.forEach(function (el) { cio.observe(el); });
  } else counters.forEach(function (el) { el.textContent = format(el, parseFloat(el.dataset.target || '0')); });

  var nav = document.getElementById('nav'), btn = document.getElementById('navToggle');
  if (nav && btn) {
    btn.addEventListener('click', function () { btn.setAttribute('aria-expanded', String(nav.classList.toggle('open'))); });
    nav.querySelectorAll('.nav-links a').forEach(function (a) {
      a.addEventListener('click', function () { nav.classList.remove('open'); btn.setAttribute('aria-expanded', 'false'); });
    });
  }
})();
