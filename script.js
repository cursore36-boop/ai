'use strict';

const $ = (selector, scope = document) => scope.querySelector(selector);
const $$ = (selector, scope = document) => Array.from(scope.querySelectorAll(selector));
const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
const finePointer = window.matchMedia('(pointer: fine)').matches;
const formatCurrency = value => new Intl.NumberFormat('ru-RU', {
  style: 'currency',
  currency: 'RUB',
  maximumFractionDigits: 0
}).format(value);

let toastTimer;

function showToast(message) {
  const toast = $('[data-toast]');
  toast.textContent = message;
  toast.classList.add('is-visible');
  window.clearTimeout(toastTimer);
  toastTimer = window.setTimeout(() => toast.classList.remove('is-visible'), 2400);
}

const header = $('[data-header]');
const scrollProgress = $('[data-scroll-progress]');

function updateScrollUI() {
  const scrollTop = window.scrollY;
  const scrollable = document.documentElement.scrollHeight - window.innerHeight;
  header.classList.toggle('is-scrolled', scrollTop > 24);
  scrollProgress.style.transform = `scaleX(${scrollable > 0 ? Math.min(scrollTop / scrollable, 1) : 0})`;
}

window.addEventListener('scroll', updateScrollUI, { passive: true });
window.addEventListener('resize', updateScrollUI);
updateScrollUI();

const menuToggle = $('[data-menu-toggle]');
const navigation = $('[data-nav]');

function setMenu(open) {
  navigation.classList.toggle('is-open', open);
  menuToggle.setAttribute('aria-expanded', String(open));
  menuToggle.setAttribute('aria-label', open ? 'Закрыть меню' : 'Открыть меню');
  document.body.classList.toggle('menu-open', open);
}

menuToggle.addEventListener('click', () => {
  setMenu(menuToggle.getAttribute('aria-expanded') !== 'true');
});

$$('a', navigation).forEach(link => link.addEventListener('click', () => setMenu(false)));

document.addEventListener('click', event => {
  if (menuToggle.getAttribute('aria-expanded') === 'true' && !navigation.contains(event.target) && !menuToggle.contains(event.target)) {
    setMenu(false);
  }
});

window.addEventListener('resize', () => {
  if (window.innerWidth > 768) setMenu(false);
});

const revealItems = $$('.reveal');

if (reducedMotion || !('IntersectionObserver' in window)) {
  revealItems.forEach(item => item.classList.add('is-visible'));
} else {
  const revealObserver = new IntersectionObserver(entries => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add('is-visible');
        revealObserver.unobserve(entry.target);
      }
    });
  }, { threshold: 0.12, rootMargin: '0px 0px -40px' });
  revealItems.forEach(item => revealObserver.observe(item));
}

const counters = $$('[data-counter]');

function animateCounter(element) {
  if (element.dataset.animated === 'true') return;
  element.dataset.animated = 'true';
  const target = Number(element.dataset.counter);
  const suffix = element.dataset.suffix || '';
  const duration = 1500;
  const start = performance.now();

  function frame(now) {
    const progress = Math.min((now - start) / duration, 1);
    const eased = 1 - Math.pow(1 - progress, 3);
    element.textContent = `${Math.round(target * eased).toLocaleString('ru-RU')}${suffix}`;
    if (progress < 1) requestAnimationFrame(frame);
  }

  requestAnimationFrame(frame);
}

if (!reducedMotion && 'IntersectionObserver' in window) {
  const counterObserver = new IntersectionObserver(entries => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        animateCounter(entry.target);
        counterObserver.unobserve(entry.target);
      }
    });
  }, { threshold: 0.5 });
  counters.forEach(counter => counterObserver.observe(counter));
}

const cursorGlow = $('[data-cursor-glow]');

if (cursorGlow && finePointer && !reducedMotion) {
  let targetX = window.innerWidth / 2;
  let targetY = window.innerHeight / 2;
  let currentX = targetX;
  let currentY = targetY;

  window.addEventListener('pointermove', event => {
    targetX = event.clientX;
    targetY = event.clientY;
    cursorGlow.style.opacity = '1';
  }, { passive: true });

  document.addEventListener('mouseleave', () => {
    cursorGlow.style.opacity = '0';
  });

  function renderGlow() {
    currentX += (targetX - currentX) * 0.14;
    currentY += (targetY - currentY) * 0.14;
    cursorGlow.style.transform = `translate3d(${currentX - 250}px, ${currentY - 250}px, 0)`;
    requestAnimationFrame(renderGlow);
  }

  renderGlow();
}

const hero = $('.hero');
const parallax = $('[data-parallax]');

if (hero && parallax && finePointer && !reducedMotion) {
  hero.addEventListener('pointermove', event => {
    const rect = hero.getBoundingClientRect();
    const x = (event.clientX - rect.left) / rect.width - 0.5;
    const y = (event.clientY - rect.top) / rect.height - 0.5;
    parallax.style.transform = `translate3d(${x * 20}px, ${y * 20}px, 0)`;
  });

  hero.addEventListener('pointerleave', () => {
    parallax.style.transform = '';
  });
}

$$('.tilt').forEach(card => {
  card.addEventListener('pointermove', event => {
    if (!finePointer || reducedMotion || event.pointerType === 'touch') return;
    const rect = card.getBoundingClientRect();
    const x = (event.clientX - rect.left) / rect.width - 0.5;
    const y = (event.clientY - rect.top) / rect.height - 0.5;
    card.style.transform = `perspective(900px) rotateX(${-y * 5}deg) rotateY(${x * 5}deg) translateY(-4px)`;
  });

  card.addEventListener('pointerleave', () => {
    card.style.transform = '';
  });
});

$$('.magnetic').forEach(button => {
  button.addEventListener('pointermove', event => {
    if (!finePointer || reducedMotion || event.pointerType === 'touch') return;
    const rect = button.getBoundingClientRect();
    const x = (event.clientX - rect.left) / rect.width - 0.5;
    const y = (event.clientY - rect.top) / rect.height - 0.5;
    button.style.transform = `translate(${x * 8}px, ${y * 8}px)`;
  });

  button.addEventListener('pointerleave', () => {
    button.style.transform = '';
  });
});

const filterButtons = $$('[data-filter]');
const carCards = $$('[data-category]');
const emptyState = $('[data-empty-state]');

filterButtons.forEach(button => {
  button.addEventListener('click', () => {
    filterButtons.forEach(item => {
      const active = item === button;
      item.classList.toggle('is-active', active);
      item.setAttribute('aria-pressed', String(active));
    });

    const filter = button.dataset.filter;
    let visibleCards = 0;

    carCards.forEach(card => {
      const show = filter === 'all' || card.dataset.category === filter;
      card.hidden = !show;
      if (show) {
        visibleCards += 1;
        card.classList.remove('filter-in');
        void card.offsetWidth;
        card.classList.add('filter-in');
      }
    });

    emptyState.hidden = visibleCards !== 0;
  });
});

$$('[data-favorite]').forEach(button => {
  button.addEventListener('click', () => {
    const active = button.classList.toggle('is-active');
    button.setAttribute('aria-pressed', String(active));
    showToast(active ? 'Авто добавлено в избранное' : 'Авто удалено из избранного');
  });
});

const budgetInput = $('[data-budget]');
const downPaymentInput = $('[data-down-payment]');
const loanTermInput = $('[data-loan-term]');
const budgetOutput = $('[data-budget-output]');
const downOutput = $('[data-down-output]');
const monthlyOutput = $('[data-monthly]');
const overpayOutput = $('[data-overpay]');

function updateRangeProgress(input) {
  const min = Number(input.min);
  const max = Number(input.max);
  const value = Number(input.value);
  const progress = ((value - min) / (max - min)) * 100;
  input.style.setProperty('--range-progress', `${progress}%`);
}

function calculateLoan() {
  const price = Number(budgetInput.value);
  const downPercent = Number(downPaymentInput.value);
  const downPayment = price * downPercent / 100;
  const principal = price - downPayment;
  const months = Number(loanTermInput.value);
  const monthlyRate = 0.12 / 12;
  const factor = Math.pow(1 + monthlyRate, months);
  const monthlyPayment = principal * monthlyRate * factor / (factor - 1);
  const totalPayment = monthlyPayment * months;

  budgetOutput.textContent = formatCurrency(price);
  downOutput.textContent = `${downPercent}% · ${formatCurrency(downPayment)}`;
  monthlyOutput.textContent = formatCurrency(Math.round(monthlyPayment));
  overpayOutput.textContent = `Переплата: ${formatCurrency(Math.round(totalPayment - principal))} · ${months} мес.`;
  updateRangeProgress(budgetInput);
  updateRangeProgress(downPaymentInput);
}

[budgetInput, downPaymentInput, loanTermInput].forEach(input => input.addEventListener('input', calculateLoan));
calculateLoan();

const dialog = $('[data-application-dialog]');
const applicationForm = $('[data-application-form]');
const formWrap = $('[data-dialog-form-wrap]');
const dialogSuccess = $('[data-dialog-success]');
const carSelect = $('[data-application-car]');
const loanForm = $('[data-loan-form]');

function openApplication(car = '') {
  setMenu(false);
  applicationForm.reset();
  formWrap.hidden = false;
  dialogSuccess.hidden = true;
  if (car) carSelect.value = car;
  if (typeof dialog.showModal === 'function') {
    if (!dialog.open) dialog.showModal();
  } else {
    dialog.setAttribute('open', '');
  }
  document.body.classList.add('dialog-open');
}

function closeApplication() {
  if (typeof dialog.close === 'function') {
    dialog.close();
  } else {
    dialog.removeAttribute('open');
  }
  document.body.classList.remove('dialog-open');
}

$$('[data-open-application]').forEach(button => button.addEventListener('click', () => openApplication()));
$$('[data-select-car]').forEach(button => button.addEventListener('click', () => openApplication(button.dataset.selectCar)));
$$('[data-close-dialog]').forEach(button => button.addEventListener('click', closeApplication));

dialog.addEventListener('click', event => {
  if (event.target === dialog) closeApplication();
});

dialog.addEventListener('close', () => document.body.classList.remove('dialog-open'));

applicationForm.addEventListener('submit', event => {
  event.preventDefault();
  formWrap.hidden = true;
  dialogSuccess.hidden = false;
});

loanForm.addEventListener('submit', event => {
  event.preventDefault();
  openApplication();
});

$$('.faq-item').forEach(item => {
  item.addEventListener('toggle', () => {
    if (item.open) {
      $$('.faq-item').forEach(otherItem => {
        if (otherItem !== item) otherItem.open = false;
      });
    }
  });
});

$('[data-year]').textContent = new Date().getFullYear();
