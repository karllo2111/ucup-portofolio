const scrollElements = document.querySelectorAll('.scroll-hidden');

const themeToggle = document.querySelector('.theme-toggle');
const savedTheme = localStorage.getItem('portfolio-theme');
const prefersLight = window.matchMedia('(prefers-color-scheme: light)').matches;

function setTheme(theme) {
  const isLight = theme === 'light';
  document.documentElement.dataset.theme = isLight ? 'light' : 'dark';
  themeToggle.setAttribute('aria-pressed', String(isLight));
  themeToggle.setAttribute('aria-label', isLight ? 'Switch to dark mode' : 'Switch to light mode');
  themeToggle.querySelector('.theme-icon').textContent = isLight ? '☾' : '☼';
  themeToggle.querySelector('.theme-label').textContent = isLight ? 'Dark' : 'Light';
}

setTheme(savedTheme || (prefersLight ? 'light' : 'dark'));
themeToggle.addEventListener('click', () => {
  const nextTheme = document.documentElement.dataset.theme === 'light' ? 'dark' : 'light';
  localStorage.setItem('portfolio-theme', nextTheme);
  setTheme(nextTheme);
});

// Small, pointer-driven depth cues make cards feel tactile without adding a library.
const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
const tiltItems = document.querySelectorAll('[data-tilt]');
if (!reduceMotion && window.matchMedia('(hover: hover)').matches) {
  tiltItems.forEach((item) => {
    item.addEventListener('pointermove', (event) => {
      const bounds = item.getBoundingClientRect();
      const x = (event.clientX - bounds.left) / bounds.width;
      const y = (event.clientY - bounds.top) / bounds.height;
      const tiltX = (0.5 - y) * 8;
      const tiltY = (x - 0.5) * 8;
      item.style.transform = `perspective(900px) rotateX(${tiltX}deg) rotateY(${tiltY}deg) translateY(-6px)`;
      item.style.setProperty('--spot-x', `${x * 100}%`);
      item.style.setProperty('--spot-y', `${y * 100}%`);
    });
    item.addEventListener('pointerleave', () => { item.style.transform = ''; });
  });
}

const cursorGlow = document.querySelector('.cursor-glow');
if (cursorGlow && !reduceMotion && window.matchMedia('(hover: hover)').matches) {
  window.addEventListener('pointermove', (event) => {
    cursorGlow.style.left = `${event.clientX}px`;
    cursorGlow.style.top = `${event.clientY}px`;
    document.body.style.setProperty('--mouse-x', `${event.clientX}px`);
    document.body.style.setProperty('--mouse-y', `${event.clientY}px`);
  }, { passive: true });
}

const heroImage = document.querySelector('.home-img');
if (heroImage && !reduceMotion) {
  let ticking = false;
  window.addEventListener('scroll', () => {
    if (ticking) return;
    ticking = true;
    window.requestAnimationFrame(() => {
      const offset = Math.min(window.scrollY * 0.16, 110);
      heroImage.style.setProperty('--parallax-y', `${offset}px`);
      heroImage.querySelectorAll('[data-float]').forEach((item) => {
        const factor = Number(item.dataset.float) || 0;
        item.style.translate = `0 ${Math.min(window.scrollY * factor / 100, factor > 0 ? 28 : -22)}px`;
      });
      ticking = false;
    });
  }, { passive: true });
}

const contactForm = document.querySelector('[data-contact-form]');
if (contactForm) {
  contactForm.addEventListener('submit', (event) => {
    event.preventDefault();
    const data = new FormData(contactForm);
    const subject = encodeURIComponent(`Project enquiry from ${data.get('name')}`);
    const body = encodeURIComponent(`${data.get('message')}\n\nReply to: ${data.get('email')}`);
    window.location.href = `mailto:hello@gilangramadhan.dev?subject=${subject}&body=${body}`;
    contactForm.querySelector('.form-status').textContent = 'Opening your email app…';
  });
}

const projectCards = document.querySelectorAll('.experience-item[data-image]');
const projectModal = document.querySelector('.project-modal');
const modalImage = document.querySelector('.modal-image');
const modalTitle = document.querySelector('.modal-title');
const modalClose = document.querySelector('.modal-close');
let lastFocusedElement = null;

function openProject(card) {
  lastFocusedElement = document.activeElement;
  modalImage.src = card.dataset.image;
  modalImage.alt = `${card.dataset.title} project preview`;
  modalTitle.textContent = card.dataset.title;
  projectModal.classList.add('is-open');
  projectModal.setAttribute('aria-hidden', 'false');
  document.body.style.overflow = 'hidden';
  modalClose.focus();
}

function closeProject() {
  projectModal.classList.remove('is-open');
  projectModal.setAttribute('aria-hidden', 'true');
  document.body.style.overflow = '';
  if (lastFocusedElement && typeof lastFocusedElement.focus === 'function') lastFocusedElement.focus();
}

projectCards.forEach((card) => {
  card.addEventListener('click', () => openProject(card));
  card.addEventListener('keydown', (event) => {
    if (event.key === 'Enter' || event.key === ' ') {
      event.preventDefault();
      openProject(card);
    }
  });
});

modalClose.addEventListener('click', closeProject);
document.querySelector('.modal-backdrop').addEventListener('click', closeProject);
document.addEventListener('keydown', (event) => {
  if (event.key === 'Escape' && projectModal.classList.contains('is-open')) closeProject();
});

// Reveal each element once. Keeping it visible after reveal prevents content
// from unexpectedly disappearing when a user scrolls back up the page.
if ('IntersectionObserver' in window) {
  const observer = new IntersectionObserver((entries, itemObserver) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        entry.target.classList.add('scroll-show');
        itemObserver.unobserve(entry.target);
      }
    });
  }, { threshold: 0.12 });

  scrollElements.forEach((element) => observer.observe(element));
} else {
  scrollElements.forEach((element) => element.classList.add('scroll-show'));
}
