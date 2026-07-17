// Footer year (present on every page)
const yearEl = document.getElementById('year');
if (yearEl) yearEl.textContent = new Date().getFullYear();

// Theme toggle — respect saved choice, then OS preference
const root = document.documentElement;
const saved = localStorage.getItem('theme');
const prefersDark = window.matchMedia('(prefers-color-scheme: dark)').matches;
root.setAttribute('data-theme', saved || (prefersDark ? 'dark' : 'light'));

const themeToggle = document.querySelector('.theme-toggle');
if (themeToggle) {
  themeToggle.addEventListener('click', () => {
    const next = root.getAttribute('data-theme') === 'dark' ? 'light' : 'dark';
    root.setAttribute('data-theme', next);
    localStorage.setItem('theme', next);
  });
}

// Mobile nav toggle
const toggle = document.querySelector('.nav-toggle');
const navLinks = document.querySelector('.nav-links');

if (toggle && navLinks) {
  toggle.addEventListener('click', () => {
    const open = navLinks.classList.toggle('open');
    toggle.setAttribute('aria-expanded', open);
  });

  // Close the mobile menu after choosing a section
  navLinks.addEventListener('click', (e) => {
    if (e.target.tagName === 'A') {
      navLinks.classList.remove('open');
      toggle.setAttribute('aria-expanded', 'false');
    }
  });
}

// Highlight the nav link for the section currently in view (home page only)
const sections = document.querySelectorAll('main section[id]');
if (navLinks && sections.length) {
  const linkFor = {};
  navLinks.querySelectorAll('a[href^="#"]').forEach((a) => {
    linkFor[a.getAttribute('href').slice(1)] = a;
  });

  if (Object.keys(linkFor).length) {
    const spy = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          const link = linkFor[entry.target.id];
          if (!link) return;
          if (entry.isIntersecting) {
            navLinks.querySelectorAll('a').forEach((a) => a.classList.remove('active'));
            link.classList.add('active');
          }
        });
      },
      { rootMargin: '-40% 0px -55% 0px' }
    );
    sections.forEach((s) => spy.observe(s));
  }
}

// Photo masonry — size each tile to its image and let landscape photos span wider
const photoGrid = document.querySelector('.photo-grid');
if (photoGrid) {
  const layoutPhotos = () => {
    const styles = getComputedStyle(photoGrid);
    const rowH = parseFloat(styles.gridAutoRows) || 8;
    const gap = parseFloat(styles.rowGap) || 14;
    photoGrid.querySelectorAll('.photo-tile').forEach((tile) => {
      const img = tile.querySelector('img');
      // Measure the image (tiles are grid-stretched, so their own height is unreliable)
      const h = img ? img.getBoundingClientRect().height : tile.getBoundingClientRect().height;
      if (!h) return;
      const span = Math.ceil((h + gap) / (rowH + gap));
      tile.style.gridRowEnd = 'span ' + span;
    });
  };
  const tagLandscape = () => {
    photoGrid.querySelectorAll('.photo-tile img').forEach((img) => {
      if (img.naturalWidth && img.naturalWidth / img.naturalHeight > 1.2) {
        img.closest('.photo-tile').classList.add('wide');
      }
    });
  };
  const runPhotoLayout = () => { tagLandscape(); layoutPhotos(); };

  photoGrid.querySelectorAll('.photo-tile img').forEach((img) => {
    if (img.complete) return;
    img.addEventListener('load', runPhotoLayout);
  });
  window.addEventListener('load', runPhotoLayout);
  let photoTimer;
  window.addEventListener('resize', () => {
    clearTimeout(photoTimer);
    photoTimer = setTimeout(runPhotoLayout, 150);
  });
  runPhotoLayout();
}

// Scroll progress bar + back-to-top button (injected so every page gets them)
const progress = document.createElement('div');
progress.className = 'scroll-progress';
document.body.appendChild(progress);

const toTop = document.createElement('button');
toTop.className = 'to-top';
toTop.setAttribute('aria-label', 'Back to top');
toTop.innerHTML = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 19V5M5 12l7-7 7 7"></path></svg>';
document.body.appendChild(toTop);

const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
const siteNav = document.querySelector('.site-nav');
toTop.addEventListener('click', () => {
  window.scrollTo({ top: 0, behavior: prefersReduced ? 'auto' : 'smooth' });
});

let ticking = false;
const render = () => {
  const scrollTop = window.scrollY || document.documentElement.scrollTop;
  const height = document.documentElement.scrollHeight - window.innerHeight;
  const pct = height > 0 ? (scrollTop / height) * 100 : 0;
  progress.style.width = pct + '%';
  toTop.classList.toggle('show', scrollTop > 600);
  siteNav && siteNav.classList.toggle('scrolled', scrollTop > 8);
  ticking = false;
};
const onScroll = () => {
  if (!ticking) { window.requestAnimationFrame(render); ticking = true; }
};
window.addEventListener('scroll', onScroll, { passive: true });
render();

// Spotlight hover — cards softly illuminate under the pointer (mouse only)
if (window.matchMedia('(pointer: fine)').matches && !prefersReduced) {
  document.addEventListener('pointermove', (e) => {
    const card = e.target.closest && e.target.closest('.xp-card, .skill-card, .ach-card, .related-card');
    if (!card) return;
    const r = card.getBoundingClientRect();
    card.style.setProperty('--mx', (e.clientX - r.left) + 'px');
    card.style.setProperty('--my', (e.clientY - r.top) + 'px');
  }, { passive: true });
}

// Scroll reveal — fade elements in as they enter the viewport
const revealEls = document.querySelectorAll('.reveal');
const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

if (revealEls.length && !reduceMotion && 'IntersectionObserver' in window) {
  const revealObserver = new IntersectionObserver(
    (entries, obs) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add('in-view');
          obs.unobserve(entry.target);
        }
      });
    },
    { rootMargin: '0px 0px -10% 0px', threshold: 0.08 }
  );
  revealEls.forEach((el) => revealObserver.observe(el));
} else {
  // No IO support or reduced motion: show everything immediately
  revealEls.forEach((el) => el.classList.add('in-view'));
}
