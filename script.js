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

const projectCards = document.querySelectorAll('.experience-item[data-image]');
const projectModal = document.querySelector('.project-modal');
const modalImage = document.querySelector('.modal-image');
const modalTitle = document.querySelector('.modal-title');
const modalClose = document.querySelector('.modal-close');

function openProject(card) {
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
