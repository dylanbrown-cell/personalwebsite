// Footer year
document.getElementById('year').textContent = new Date().getFullYear();

// Mobile nav toggle
const toggle = document.querySelector('.nav-toggle');
const navLinks = document.querySelector('.nav-links');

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

// Highlight the nav link for the section currently in view
const sections = document.querySelectorAll('main section[id]');
const linkFor = {};
navLinks.querySelectorAll('a[href^="#"]').forEach((a) => {
  linkFor[a.getAttribute('href').slice(1)] = a;
});

const observer = new IntersectionObserver(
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

sections.forEach((s) => observer.observe(s));
