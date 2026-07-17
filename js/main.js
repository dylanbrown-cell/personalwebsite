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

// Ocean-wave background (injected so every page gets it), gently reactive to scroll
const waves = document.createElement('div');
waves.className = 'bg-waves';
waves.setAttribute('aria-hidden', 'true');
waves.innerHTML =
  '<svg class="wave-a" viewBox="0 0 1440 240" preserveAspectRatio="none"><path fill="currentColor" d="M0,120 C240,40 480,200 720,120 C960,40 1200,200 1440,120 L1440,240 L0,240 Z"></path></svg>' +
  '<svg class="wave-b" viewBox="0 0 1440 260" preserveAspectRatio="none"><path fill="currentColor" d="M0,140 C300,60 520,220 780,140 C1040,60 1240,210 1440,150 L1440,260 L0,260 Z"></path></svg>' +
  '<svg class="wave-c" viewBox="0 0 1440 280" preserveAspectRatio="none"><path fill="currentColor" d="M0,150 C260,230 520,70 760,150 C1000,230 1240,80 1440,150 L1440,280 L0,280 Z"></path></svg>';
document.body.appendChild(waves);
const waveA = waves.querySelector('.wave-a');
const waveB = waves.querySelector('.wave-b');
const waveC = waves.querySelector('.wave-c');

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

  // Parallax the wave layers at different rates so the background drifts as you scroll
  if (!prefersReduced) {
    waveA.style.transform = 'translate3d(' + (scrollTop * 0.020) + 'px,' + (scrollTop * 0.075) + 'px,0)';
    waveB.style.transform = 'translate3d(' + (-scrollTop * 0.028) + 'px,' + (scrollTop * 0.120) + 'px,0)';
    waveC.style.transform = 'translate3d(' + (scrollTop * 0.016) + 'px,' + (scrollTop * 0.045) + 'px,0)';
  }
  ticking = false;
};
const onScroll = () => {
  if (!ticking) { window.requestAnimationFrame(render); ticking = true; }
};
window.addEventListener('scroll', onScroll, { passive: true });
render();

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
