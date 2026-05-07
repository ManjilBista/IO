/* ===========================
   PORTFOLIO JAVASCRIPT
   Manjil Bista Portfolio
   =========================== */

// ── Nav Scroll Effect ──────────────────────────────────────────
const nav = document.getElementById('nav');

window.addEventListener('scroll', () => {
  if (window.scrollY > 60) {
    nav.classList.add('scrolled');
  } else {
    nav.classList.remove('scrolled');
  }
});

// ── Animated Counter for Hero Stats ───────────────────────────
function animateCounter(el, target, duration = 1800) {
  let start = 0;
  const step = Math.ceil(target / (duration / 16));
  const timer = setInterval(() => {
    start += step;
    if (start >= target) {
      el.textContent = target;
      clearInterval(timer);
    } else {
      el.textContent = start;
    }
  }, 16);
}

// Run counters when hero is visible (or immediately since it's the first section)
function runHeroCounters() {
  const stats = document.querySelectorAll('.stat');
  stats.forEach(stat => {
    const numEl = stat.querySelector('.stat-num');
    const target = parseInt(stat.dataset.target, 10);
    animateCounter(numEl, target);
  });
}

// Start counters after page load with slight delay
window.addEventListener('load', () => {
  setTimeout(runHeroCounters, 900);
});

// ── Intersection Observer for Scroll Animations ───────────────
const observerOptions = {
  threshold: 0.12,
  rootMargin: '0px 0px -50px 0px'
};

const observer = new IntersectionObserver((entries) => {
  entries.forEach(entry => {
    if (entry.isIntersecting) {
      entry.target.classList.add('visible');
      observer.unobserve(entry.target);
    }
  });
}, observerOptions);

// Observe section labels and titles
document.querySelectorAll('.section-label, .section-title').forEach(el => {
  observer.observe(el);
});

// Observe skill cards with staggered delay
document.querySelectorAll('.skill-card').forEach((card, i) => {
  card.style.transitionDelay = `${i * 0.08}s`;
  observer.observe(card);
});

// Observe timeline items
document.querySelectorAll('.timeline-item').forEach((item, i) => {
  item.style.transitionDelay = `${i * 0.15}s`;
  observer.observe(item);
});

// Observe cert cards
document.querySelectorAll('.cert-card').forEach((card, i) => {
  card.style.transitionDelay = `${i * 0.15}s`;
  observer.observe(card);
});

// ── Language Bars Animation ────────────────────────────────────
const langObserver = new IntersectionObserver((entries) => {
  entries.forEach(entry => {
    if (entry.isIntersecting) {
      entry.target.querySelectorAll('.bar-fill').forEach(bar => {
        const targetWidth = bar.style.width;
        bar.style.setProperty('--target-width', targetWidth);
        // Reset then animate
        bar.style.width = '0';
        requestAnimationFrame(() => {
          requestAnimationFrame(() => {
            bar.style.width = targetWidth;
          });
        });
      });
      langObserver.unobserve(entry.target);
    }
  });
}, { threshold: 0.3 });

const langSection = document.querySelector('.lang-section');
if (langSection) langObserver.observe(langSection);

// ── Smooth Active Nav Link Highlighting ───────────────────────
const sections = document.querySelectorAll('section[id]');
const navLinks = document.querySelectorAll('.nav-links a');

const sectionObserver = new IntersectionObserver((entries) => {
  entries.forEach(entry => {
    if (entry.isIntersecting) {
      navLinks.forEach(link => {
        link.style.color = '';
        if (link.getAttribute('href') === `#${entry.target.id}`) {
          link.style.color = 'var(--gold)';
        }
      });
    }
  });
}, { threshold: 0.5 });

sections.forEach(section => sectionObserver.observe(section));

// ── Smooth Scroll for Nav Links ───────────────────────────────
navLinks.forEach(link => {
  link.addEventListener('click', (e) => {
    e.preventDefault();
    const target = document.querySelector(link.getAttribute('href'));
    if (target) {
      target.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  });
});

// ── Cursor Glow Effect ─────────────────────────────────────────
const glow = document.createElement('div');
glow.style.cssText = `
  position: fixed;
  width: 300px;
  height: 300px;
  border-radius: 50%;
  background: radial-gradient(circle, rgba(201,168,76,0.06) 0%, transparent 70%);
  pointer-events: none;
  z-index: 0;
  transform: translate(-50%, -50%);
  transition: opacity 0.3s;
  top: -999px; left: -999px;
`;
document.body.appendChild(glow);

document.addEventListener('mousemove', (e) => {
  glow.style.top = `${e.clientY}px`;
  glow.style.left = `${e.clientX}px`;
});

// ── Page Entry Animation ──────────────────────────────────────
document.body.style.opacity = '0';
document.body.style.transition = 'opacity 0.5s';
window.addEventListener('load', () => {
  document.body.style.opacity = '1';
});
