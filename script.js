document.documentElement.classList.add('js');
const menu = document.querySelector('.menu');
const links = document.getElementById('links');

function setMenu(open) {
  links.classList.toggle('open', open);
  menu.setAttribute('aria-expanded', open);
}
menu.addEventListener('click', () => setMenu(!links.classList.contains('open')));
links.addEventListener('click', () => setMenu(false));

// Highlight the section being read
const spy = new IntersectionObserver(entries => entries.forEach(e => {
  if (!e.isIntersecting) return;
  links.querySelectorAll('a[href^="#"]').forEach(a =>
    a.classList.toggle('active', a.hash === '#' + e.target.id));
}), { rootMargin: '-40% 0px -55% 0px' });
document.querySelectorAll('main section').forEach(s => spy.observe(s));

// Count up once when each figure comes into view
if (!matchMedia('(prefers-reduced-motion: reduce)').matches) {
  const counter = new IntersectionObserver(entries => entries.forEach(e => {
    if (!e.isIntersecting) return;
    counter.unobserve(e.target);
    const el = e.target, end = Number(el.dataset.count);
    const suffix = el.textContent.replace(/\d/g, '');
    const start = performance.now();
    (function tick(now) {
      const p = Math.min(Math.max((now - start) / 1200, 0), 1);
      el.textContent = Math.round(end * p) + suffix;
      if (p < 1) requestAnimationFrame(tick);
    })(start);
  }), { threshold: 0.6 });
  document.querySelectorAll('[data-count]').forEach(el => counter.observe(el));
}
